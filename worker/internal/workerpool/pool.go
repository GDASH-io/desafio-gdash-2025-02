package workerpool

import (
	"sync"
)

type Job func()

func StartFixedPool(n int, jobs <-chan Job, wg *sync.WaitGroup) {
	for i := 0; i < n; i++ {
		wg.Add(1)
		go func(workerID int) {
			defer wg.Done()
			for job := range jobs {
				job()
			}
		}(i)
	}
}
