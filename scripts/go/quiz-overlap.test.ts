import test from 'node:test';
import assert from 'node:assert/strict';
import { codeBlocks, sharedRun } from './quiz-overlap.ts';

const post = `func worker(jobs <-chan int, out chan<- int) {
	for j := range jobs {
		r := j * 2
		out <- r
	}
}`;

test('a copy with renamed variables and other numbers is flagged', () => {
  const copy = `func w(in <-chan int, res chan<- int) {
	for v := range in {
		x := v * 3
		res <- x
	}
}`;
  assert.ok(sharedRun(copy, post));
});

test('a different snippet passes', () => {
  const other = `func main() {
	var wg sync.WaitGroup
	for i := 0; i < 3; i++ {
		wg.Add(1)
		go func() { defer wg.Done() }()
	}
	wg.Wait()
}`;
  assert.equal(sharedRun(other, post), null);
});

test('codeBlocks reads fenced go blocks only', () => {
  assert.deepEqual(codeBlocks('x\n```go\nfoo()\n```\n```text\nbar\n```\n'), ['foo()\n']);
});
