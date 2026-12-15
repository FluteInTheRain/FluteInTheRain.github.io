// loadgen sends requests to the demo service and prints the latency distribution.
// closed: a fixed number of workers, each sends its next request only after the previous reply.
// open:   requests start on a fixed schedule whatever the replies do, like users who do not wait for each other.
package main

import (
	"flag"
	"fmt"
	"io"
	"math"
	"math/rand"
	"net/http"
	"sort"
	"strings"
	"sync"
	"time"
)

func main() {
	base := flag.String("base", "http://127.0.0.1:4333", "service address")
	path := flag.String("path", "/cases/%d", "request path; %d is replaced by a random id")
	ids := flag.Int("ids", 1000, "random ids are 1..ids")
	mode := flag.String("mode", "open", "open or closed")
	workers := flag.Int("workers", 1, "closed mode: concurrent workers")
	rate := flag.Int("rate", 200, "open mode: requests per second")
	dur := flag.Duration("duration", 5*time.Second, "how long to send")
	total := flag.Int("n", 0, "stop after this many requests (overrides -duration)")
	freezeAt := flag.Duration("freeze-at", 0, "ask the service to freeze this long after the start")
	freezeFor := flag.Duration("freeze", 0, "how long the freeze lasts")
	hist := flag.Bool("hist", false, "print a histogram")
	seed := flag.Int64("seed", 1, "random seed")
	flag.Parse()

	client := &http.Client{Transport: &http.Transport{MaxIdleConnsPerHost: 1024}}
	rng := rand.New(rand.NewSource(*seed))
	var rngMu sync.Mutex
	url := func() string {
		rngMu.Lock()
		defer rngMu.Unlock()
		if strings.Contains(*path, "%d") {
			return *base + fmt.Sprintf(*path, rng.Intn(*ids)+1)
		}
		return *base + *path
	}

	var mu sync.Mutex
	var lat []time.Duration
	var errs, shed int
	record := func(started time.Time, code int, err error) {
		d := time.Since(started)
		mu.Lock()
		defer mu.Unlock()
		switch {
		case err != nil:
			errs++
		case code == http.StatusServiceUnavailable:
			shed++
		default:
			lat = append(lat, d)
		}
	}
	send := func(started time.Time) {
		resp, err := client.Get(url())
		code := 0
		if err == nil {
			io.Copy(io.Discard, resp.Body)
			resp.Body.Close()
			code = resp.StatusCode
		}
		record(started, code, err)
	}

	begin := time.Now()
	if *freezeFor > 0 {
		time.AfterFunc(*freezeAt, func() {
			client.Post(fmt.Sprintf("%s/admin/freeze?ms=%d", *base, freezeFor.Milliseconds()), "", nil)
		})
	}
	var wg sync.WaitGroup
	sent := 0
	switch *mode {
	case "closed":
		var cm sync.Mutex
		for w := 0; w < *workers; w++ {
			wg.Add(1)
			go func() {
				defer wg.Done()
				for {
					cm.Lock()
					stop := (*total > 0 && sent >= *total) || (*total == 0 && time.Since(begin) >= *dur)
					if !stop {
						sent++
					}
					cm.Unlock()
					if stop {
						return
					}
					send(time.Now()) // the clock starts when the request really leaves
				}
			}()
		}
	case "open":
		interval := time.Second / time.Duration(*rate)
		for i := 0; ; i++ {
			intended := begin.Add(time.Duration(i) * interval)
			if (*total > 0 && i >= *total) || (*total == 0 && intended.Sub(begin) >= *dur) {
				break
			}
			time.Sleep(time.Until(intended))
			sent++
			wg.Add(1)
			go func() { defer wg.Done(); send(intended) }() // the clock starts at the schedule, not at the reply
		}
	}
	wg.Wait()
	elapsed := time.Since(begin)

	sort.Slice(lat, func(i, j int) bool { return lat[i] < lat[j] })
	fmt.Printf("mode=%s requests=%d ok=%d shed(503)=%d errors=%d elapsed=%.1fs throughput=%.0f/s\n",
		*mode, sent, len(lat), shed, errs, elapsed.Seconds(), float64(len(lat))/elapsed.Seconds())
	if len(lat) == 0 {
		return
	}
	var sum time.Duration
	for _, d := range lat {
		sum += d
	}
	fmt.Printf("mean %s  p50 %s  p90 %s  p95 %s  p99 %s  max %s\n", ms(sum/time.Duration(len(lat))),
		ms(pct(lat, 50)), ms(pct(lat, 90)), ms(pct(lat, 95)), ms(pct(lat, 99)), ms(lat[len(lat)-1]))
	if *hist {
		printHist(lat)
	}
}

// pct is the nearest-rank percentile of a sorted slice.
func pct(sorted []time.Duration, p float64) time.Duration {
	return sorted[int(math.Ceil(p/100*float64(len(sorted))))-1]
}

func ms(d time.Duration) string { return fmt.Sprintf("%.1fms", float64(d.Microseconds())/1000) }

func printHist(sorted []time.Duration) {
	edges := []time.Duration{5, 7, 10, 25, 50, 100, 150, 250, 500, 1000}
	counts := make([]int, len(edges)+1)
	for _, d := range sorted {
		i := sort.Search(len(edges), func(i int) bool { return d <= edges[i]*time.Millisecond })
		counts[i]++
	}
	for i, c := range counts {
		label := "  > 1000ms"
		if i < len(edges) {
			label = fmt.Sprintf("<= %5dms", edges[i])
		}
		fmt.Printf("%s %6d  %s\n", label, c, strings.Repeat("#", (c*50+len(sorted)-1)/len(sorted)))
	}
}
