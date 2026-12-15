package main

import (
	"context"
	"encoding/json"
	"errors"
	"log"
	"time"

	"github.com/redis/go-redis/v9"
	"golang.org/x/sync/singleflight"
)

// CaseCache is cache-aside: the code around the database decides when to look, fetch and remember.
type CaseCache struct {
	rdb          *redis.Client
	db           *slowDB
	ttl          time.Duration
	group        singleflight.Group
	collapseMiss bool
}

func cacheKey(id string) string { return "case:" + id }

// Get returns the case and where it came from: "HIT" (Redis) or "MISS" (database).
func (c *CaseCache) Get(ctx context.Context, id string) (Case, string, error) {
	raw, err := c.rdb.Get(ctx, cacheKey(id)).Bytes()
	if err == nil {
		var found Case
		if json.Unmarshal(raw, &found) == nil {
			return found, "HIT", nil
		}
	} else if !errors.Is(err, redis.Nil) {
		// Redis is a separate process and can be down: that is a miss, not a 500.
		log.Printf("cache: read %s failed, going to the database: %v", cacheKey(id), err)
	}

	if !c.collapseMiss {
		found, err := c.rebuild(ctx, id)
		return found, "MISS", err
	}
	v, err, _ := c.group.Do(id, func() (any, error) { return c.rebuild(ctx, id) })
	if err != nil {
		return Case{}, "MISS", err
	}
	return v.(Case), "MISS", nil
}

// rebuild reads the database and remembers the answer for `ttl`.
func (c *CaseCache) rebuild(ctx context.Context, id string) (Case, error) {
	found, err := c.db.Get(ctx, id)
	if err != nil {
		return Case{}, err
	}
	raw, _ := json.Marshal(found)
	if err := c.rdb.Set(ctx, cacheKey(id), raw, c.ttl).Err(); err != nil {
		log.Printf("cache: write %s failed: %v", cacheKey(id), err)
	}
	return found, nil
}

// Forget drops the cached copy so the next read fetches the new truth.
func (c *CaseCache) Forget(ctx context.Context, id string) {
	if err := c.rdb.Del(ctx, cacheKey(id)).Err(); err != nil {
		log.Printf("cache: delete %s failed: %v", cacheKey(id), err)
	}
}
