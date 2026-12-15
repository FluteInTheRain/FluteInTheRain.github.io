package main

import (
	"log"
	"sync"
	"time"
)

// ReportJob carries plain values. It holds no *gin.Context: that belongs to the request.
type ReportJob struct {
	CaseID string
	Title  string
}

// Reporter is a bounded channel in front of a small set of workers.
type Reporter struct {
	jobs chan ReportJob
	wg   sync.WaitGroup
}

func NewReporter(workers, buffer int, buildTime time.Duration) *Reporter {
	r := &Reporter{jobs: make(chan ReportJob, buffer)}
	for i := 1; i <= workers; i++ {
		r.wg.Add(1)
		go func() {
			defer r.wg.Done()
			for job := range r.jobs {
				log.Printf("worker %d: building report for %s", i, job.CaseID)
				time.Sleep(buildTime) // stands in for a PDF, a mail, a data export
				log.Printf("worker %d: report for %s done", i, job.CaseID)
			}
		}()
	}
	return r
}

// Submit never waits: it hands the job over, or says the channel is full.
func (r *Reporter) Submit(job ReportJob) bool {
	select {
	case r.jobs <- job:
		return true
	default:
		return false
	}
}

// Stop lets the workers finish what is already in the channel, then returns.
func (r *Reporter) Stop() {
	close(r.jobs)
	r.wg.Wait()
}
