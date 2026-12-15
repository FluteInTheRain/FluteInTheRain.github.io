package main

import (
	"context"
	"encoding/json"
	"errors"
	"log"
	"math/rand/v2"
	"time"

	"github.com/redis/go-redis/v9"
)

const (
	queueKey      = "jobs"
	processingKey = "jobs:processing"
	deadKey       = "jobs:dead"
	outboxKey     = "outbox"
)

// Job carries plain values. FailTimes makes the first attempts fail, so a run can show the retries.
type Job struct {
	ID        string `json:"id"`
	CaseID    string `json:"case_id"`
	FailTimes int    `json:"fail_times"`
	Attempt   int    `json:"attempt"`
}

// Queue is a Redis list plus a worker written by hand.
type Queue struct {
	rdb         *redis.Client
	ackDelay    time.Duration // pause between the side effect and the acknowledgement
	dedupe      bool
	maxAttempts int
	baseDelay   time.Duration
}

func (q *Queue) Enqueue(ctx context.Context, job Job) error {
	raw, _ := json.Marshal(job)
	return q.rdb.LPush(ctx, queueKey, raw).Err()
}

// Recover puts back what a dead worker had taken but never acknowledged.
func (q *Queue) Recover(ctx context.Context) {
	for {
		raw, err := q.rdb.LMove(ctx, processingKey, queueKey, "RIGHT", "RIGHT").Result()
		if err != nil {
			return
		}
		log.Printf("worker: recovered unacknowledged job %s", raw)
	}
}

// Run takes a job and moves it to the processing list in one step; it is removed only after the work is done.
func (q *Queue) Run(ctx context.Context) {
	for ctx.Err() == nil {
		raw, err := q.rdb.BLMove(ctx, queueKey, processingKey, "RIGHT", "LEFT", time.Second).Result()
		if errors.Is(err, redis.Nil) {
			continue
		}
		if err != nil {
			log.Printf("worker: cannot read the queue: %v", err)
			time.Sleep(500 * time.Millisecond)
			continue
		}
		q.handle(ctx, raw)
	}
}

func (q *Queue) handle(ctx context.Context, raw string) {
	var job Job
	if err := json.Unmarshal([]byte(raw), &job); err != nil {
		log.Printf("worker: unreadable job moved to %s: %v", deadKey, err)
		q.rdb.LPush(ctx, deadKey, raw)
		q.rdb.LRem(ctx, processingKey, 1, raw)
		return
	}
	err := q.process(ctx, job)
	switch {
	case err == nil:
		q.rdb.LRem(ctx, processingKey, 1, raw) // the acknowledgement
	case job.Attempt+1 >= q.maxAttempts:
		log.Printf("worker: job %s gave up after %d attempts: %v", job.ID, job.Attempt+1, err)
		q.rdb.LPush(ctx, deadKey, raw)
		q.rdb.LRem(ctx, processingKey, 1, raw)
	default:
		wait := q.backoff(job.Attempt)
		log.Printf("worker: job %s attempt %d failed (%v), retry in %v", job.ID, job.Attempt+1, err, wait.Round(time.Millisecond))
		job.Attempt++
		q.rdb.LRem(ctx, processingKey, 1, raw)
		time.AfterFunc(wait, func() { q.Enqueue(context.Background(), job) })
	}
}

// backoff doubles the wait on each attempt and adds up to half of it at random,
// so jobs that failed together do not come back together.
func (q *Queue) backoff(attempt int) time.Duration {
	wait := q.baseDelay << attempt
	return wait + rand.N(wait/2)
}

// deliver is the side effect. With dedupe on, the job id is the idempotency key:
// the check and the send happen in one step, so a second delivery of the same job sends nothing.
var deliverOnce = redis.NewScript(`
if redis.call('SET', KEYS[1], 1, 'NX', 'EX', 86400) then
  redis.call('RPUSH', KEYS[2], ARGV[1])
  return 1
end
return 0`)

func (q *Queue) process(ctx context.Context, job Job) error {
	if job.Attempt < job.FailTimes {
		return errors.New("mail provider timed out")
	}
	msg := "case " + job.CaseID + " needs attention"
	if q.dedupe {
		sent, err := deliverOnce.Run(ctx, q.rdb, []string{"sent:" + job.ID, outboxKey}, msg).Int()
		if err != nil {
			return err
		}
		if sent == 0 {
			log.Printf("worker: job %s already delivered, nothing sent", job.ID)
			return nil
		}
	} else if err := q.rdb.RPush(ctx, outboxKey, msg).Err(); err != nil {
		return err
	}
	log.Printf("worker: job %s delivered %q", job.ID, msg)
	time.Sleep(q.ackDelay) // a crash here: the work is done but not acknowledged
	return nil
}
