# Backend with Go and Gin: wave 4 (posts 11–12) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Write posts 11 and 12 (`backend-go-performance-p99`, `backend-go-production-deploy`) in the frozen shape, then do the cutover from the Python series.

**Spec:** `docs/superpowers/specs/2026-12-14-backend-go-ladder-design.md`. **Rules and shape:** `docs/superpowers/plans/2026-12-15-backend-go-wave3.md` (all of it applies:
no reviewer agents, prose 2,400–3,000, quiz 10 must-know + 15 applied, backend concepts not Go trivia, no hex colours, captures are real).
**Integration branch:** `feat/backend-go-wave4`, stacked on `feat/backend-go-wave3` (PR #156) so that wave 3's posts and `go.mod` are present; it is
re-based onto `main` by a plain merge once PR #156 is merged. Writer branches `feat/backend-go-p11`, `-p12`.

## Lessons from wave 3

- Parallel agents share one scratchpad directory and ran each other's generator scripts (`figs.py`, `build.py`). **Every agent uses its own
  subfolder `scratchpad/p<NN>work/` and never runs a script it did not write in that folder.**
- `demo-go/docker-compose.yml` has the hard-coded project name `beg-demo-go-p06`: always run compose with `-p beg-p<NN>` and `down -v` only that project.
- A capture that joins lines from several runs must say so in its label.
- The only `kubectl` context on this machine is the company cluster `kafi-applications-non-prod`. **No agent runs any `kubectl`
  command that talks to a cluster, and none switches or edits kubeconfig.** Post 12's cluster work needs Khang's decision first (see below).

## Per-post briefs

| Post | Slug | Root idea | Must cover | Notes |
|---|---|---|---|---|
| 11 | `backend-go-performance-p99` | Averages hide the slow 1% | percentiles (p50/p95/p99) and why the mean lies, a load test (open vs closed loop, coordinated omission at junior level), reading a latency histogram, `pprof` on a live service (CPU profile, flame graph), pool and timeout tuning, N+1 and cache fixes measured before/after | `demo-go/p11_performance` (demo port `:4333`, dev port 4374); load generator written in Go inside `demo-go/` (no new tool; `ab` may be named once); every number is measured on this machine and the post says which; posts 6 (pool, N+1), 7 (timeouts), 9 (cache) and 10 (metrics, histogram) are free to use; Python predecessor `backend-performance-p99.mdx` |
| 12 | `backend-go-production-deploy` | A service is a process someone else will restart | 12-factor config, Docker multi-stage build (image size measured with a real `docker build`), liveness vs readiness probes (the service's own `/healthz` and `/readyz` shown by curl), graceful shutdown inside a deploy budget (real SIGTERM run), Kubernetes manifests, zero-downtime rolling update | **Khang, 2026-12-15: Kubernetes is NOT run; use reference numbers.** The manifests are shown as config (`demo-go/p12_deploy/k8s/*.yaml`, parsed as YAML only); rolling-update and probe numbers (defaults such as `maxSurge`/`maxUnavailable` 25%, `terminationGracePeriodSeconds` 30) come from the cited Kubernetes docs and the post says "reference value from the docs", never a capture. No `kubectl` command at all, not even `--dry-run`. Docker is allowed locally (build and run, project `-p beg-p12`, no registry push). Demo port `:4334`, dev port 4375. |

## Cutover (after post 12)

`series.ts` switches to the Go series (act names and blurbs are the builder's call), old `backend-<topic>` URLs redirect to `backend-go-<topic>`,
the Python posts, `demo/`, `BeP*` figures, old quiz folders and Python entries in `domains.ts` are deleted, `AGENTS.md` series line and `CHANGELOG.md`
updated, work-log entry written. One PR, merged only on Khang's word.
