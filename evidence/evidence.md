# P3 evidence record (REFERENCE EXEMPLAR: keep yours this short)

> Illustrative values only (EXAMPLE). The refactored component and tests are described, not supplied.

Pair / personal branch: `p3-team-a` / `learner-01/allowed-moves-panel`

| Milestone | Commit | Command(s) run | Actual result | Observed / unverified |
|---|---|---|---|---|
| Baseline (`make test CANDIDATE=project/game`) | `EXAMPLE0a1` | `make test CANDIDATE=project/game`; `make serve … MODE=success` | 29 supplied adapter checks pass; page at :4310 plays | Observed |
| Refactor: interface + normal/boundary tests | `EXAMPLE1b2` | `tsc -p tsconfig.json`; `node --test tests/*.test.mjs` | `describeAllowedMoves(state, allowed)` extracted; 2 new tests pass (normal at (0,0), boundary at a completed game) | Observed |
| Hint integrated (state unchanged after advice) | `EXAMPLE2c3` | serve `MODE=success`; Hint at (0,0) | Advice "east" shown; moves 6, position, score and collected unchanged | Observed |
| Peer trace browser → adapter → validator → display | `EXAMPLE2c3` | — | `learner-02` traced it. Unfinished: stale discard, fallback test | Observed |
| Rejection, fallback, UI failure states, stale discard | `EXAMPLE3d4` | `MODE=validation`, `MODE=timeout`, server stopped | Fallback legal move shown; "Advice unavailable; keep playing."; stale message shown | Observed (see browser-checks.md) |
| Own unit/integration checks (`node --test tests/*.test.mjs`) | `EXAMPLE4e5` | `node --test tests/*.test.mjs` | Fixed + 7 own tests pass (summary pasted below) | Observed |
| Seeded failure diagnosed (request ID → event) | `EXAMPLE4e5` | serve `MODE=validation` then `MODE=timeout` | See table below | Observed (terminal, not Grafana) |
| PR / local review decision | `EXAMPLE5f6` | `git diff --name-only EXAMPLE0a1 EXAMPLE5f6` | Approved after 1 finding fixed (review-record.md) | Observed (local review) |
| Release candidate in local host (URL, restart command) | `EXAMPLE5f6` | `make serve CANDIDATE=project/game MODE=success` | http://127.0.0.1:4310 plays; restart = same command | Observed (local only) |

> **Look-for:** a commit for every milestone; the Actual column is real output; "Observed" vs
> "unverified" is used honestly; local is not called BP/hosted.

## Bounded refactor

- Component and interface: `describeAllowedMoves(state, allowed) → { moves: string[], reason: string }`.
  Input: the current game state and the server-derived allowed list. Output: display data only. It does
  not mutate its inputs and has no DOM access.
- Changed from supplied code: the inline allowed-moves text in `browser/app.mjs` moved into
  `src/<component>.ts`. `app.mjs` now calls it. The adapter, validator and rules are unchanged.
- Tests and their independent expectations: normal, at (0,0) with `[east, south]`, expects both listed
  (from the board: wall at (1,1), edge to the north and west). Boundary: a completed game with `[]` expects
  no moves and the reason "game finished". Both expectations come from the board definition, not from
  running the function.

> **Look-for:** exactly what changed vs supplied code, and expectations derived from the acceptance
> examples. Copying the supplied browser unchanged is insufficient.

### Own tests (required coverage → test name)

| Required case | Own test (example name) |
|---|---|
| Extracted component, normal input | `allowed moves at start lists east and south` |
| Extracted component, boundary input | `completed game lists no moves` |
| Integrated hint with a permitted response | `success mode returns a permitted move` |
| Valid-shaped but illegal action | `west at start is rejected and falls back` |
| Timeout → deterministic fallback | `timeout returns the same fallback every run` |
| No permitted action | `completed game yields null suggestion` |
| State unchanged after advice | `requesting advice does not change state` |

## Failure linked to its event

| Mode | Browser request ID | Displayed result | Terminal event line | Cause |
|---|---|---|---|---|
| validation | `EXAMPLE-req-9a1` | Fallback "east" (legal), labelled fallback | `{"requestId":"EXAMPLE-req-9a1","latencyMs":3,"outcome":"validation-failure","fallback":true}` | Response was valid-shaped but named an illegal move |
| timeout | `EXAMPLE-req-9b2` | Fallback "east" after the deadline | `{"requestId":"EXAMPLE-req-9b2","latencyMs":1500,"outcome":"timeout","fallback":true}` | Adapter exceeded the deadline. **Not** a validation problem |

> **Look-for:** the same request ID in the browser and the event; timeout and validation failure
> distinguished by `outcome`; the event holds only id/latency/outcome/fallback. Terminal lines are
> labelled local, not Grafana.

Unfinished criteria (honest list): none. *(If something is unfinished, name the criterion and the
failing check, e.g. "stale discard not demonstrated after Reset; only after a move".)*

## Individual demonstration notes (each learner)

- **learner-01:** owned `describeAllowedMoves` + 2 tests. Demo: Hint without consuming a move;
  `MODE=validation` illegal response → event above; server stopped → East still moves. Fallback choice:
  the first server-permitted move in a fixed order, so it is deterministic. Meaningful test: "west at
  start is rejected". Usefulness judgment: case 2 in evaluation-record.md. Work: refactor independent;
  stale-state check guided.
- **learner-02:** *(own entry, same structure)*
