
# P3 advice evaluation record

Automatic checks (shape, legality, unchanged state) and human usefulness judgments are recorded
separately. A local stub validates the application flow; it does not establish real model quality.
Any previously recorded model example must be labelled explicitly as **recorded**.

Reference board: start (0,0), wall (1,1), treasure t1 (2,0), exit (2,2), 6 moves. Shortest win:
E, E, S, S (4 moves).

| Case | State (position, moves, collected, status) | Mode | Actual suggestion + explanation | Legal? (automatic) | Helpful? (human) | Why (board fact / consequence) |
|---|---|---|---|---|---|---|
| Initial state | (0,0), 6, [], playing | success | east: "Treasure is two squares east" | Yes | Yes | East starts the shortest route (E, E, S, S = 4 moves). South is legal but costs extra moves around the wall |
| Beside a wall | (1,0), 5, [], playing | success | east: "Continue east to the treasure" | Yes | Yes | South would hit the wall at (1,1) and be rejected. East reaches t1 next move |
| Near goal | (2,1), 3, [t1], playing | success | south: "Exit is directly south" | Yes | Yes | South wins with t1 held. North is legal but wastes a move |
| Completed game | (2,2), 2, [t1], won | success | null: "No action available" | Yes (null expected) | Yes | No move is permitted after a win. Showing a move would mislead |
| Deliberately irrelevant explanation | (0,0), 6, [], playing | irrelevant | A legal move with an explanation unrelated to the board | Yes, if the suggested move is permitted | No | The move can be legal, but the explanation gives the player no useful board fact. Legality alone is not usefulness |

Source of each row: **local stub** (deterministic adapter response). The local stub validates the
application flow; it does not establish real model quality. The human usefulness judgments are
separate from the automatic legality checks.

---

# P3 evidence record

Pair / personal branch: `p3-personal`

| Milestone | Commit | Command(s) run | Actual result | Observed / unverified |
|---|---|---|---|---|
| Baseline (`make test CANDIDATE=project/game`) | `4040db0` (initial project setup) | `make test CANDIDATE=project/game` | TypeScript compilation passed; 29 supplied adapter checks passed | Observed in terminal output |
| Refactor: interface + normal/boundary tests | Not completed as a personal change | Inspected `src/presentation.ts` and `tests/presentation.test.mjs`; ran `make test CANDIDATE=project/game` | The supplied presentation module and its tests are present and pass. Git history shows they were already included in `4040db0`. No separate personal refactor change has been identified | Supplied code/tests observed; personal refactor unverified |
| Hint integrated (state unchanged after advice) | `4040db0` (initial project setup) | `make test CANDIDATE=project/game`; local browser success-mode demonstration | Tests cover that advice leaves the posted position, moves, score and collected items unchanged. The success mode returned model-success advice | Automated test result observed; browser success demonstration previously performed |
| Peer trace browser → adapter → validator → display | Not identified | Inspected `browser/client.mjs`, `browser/app.mjs`, `src/request-hint.ts`, `src/handler.ts`, `src/validation.ts` and `src/presentation.ts` | The request and display path was inspected. A separate peer-review trace record has not been captured | Code path inspected; peer trace/review evidence unverified |
| Rejection, fallback, UI failure states, stale discard | `4040db0` (initial project setup) | `make test CANDIDATE=project/game`; `make serve CANDIDATE=project/game MODE=validation`; `make serve CANDIDATE=project/game MODE=timeout`; server-unavailable browser demonstration | Automated tests cover malformed and illegal advice, timeout, provider failure and no-action states. Browser demonstrations previously showed validation fallback, timeout fallback, server-unavailable message and stale-response discard | Automated tests observed; browser demonstrations previously observed |
| Own unit/integration checks (`node --test tests/*.test.mjs`) | Working-tree evidence update; no separate implementation commit identified | `make test CANDIDATE=project/game` | TypeScript passed; 29 tests passed, 0 failed, 0 skipped. Supplied adapter checks passed | Observed in terminal output |
| Seeded failure diagnosed (request ID → event) | Not identified | `make serve CANDIDATE=project/game MODE=success`; `make serve CANDIDATE=project/game MODE=validation`; `make serve CANDIDATE=project/game MODE=timeout` | Success request ID: `hint-72884fbb`. Validation request ID: `hint-44e185d7`. Timeout request ID: `hint-5bf7b143`. Terminal outcomes were `model-success`, `validation-failure` and `timeout` respectively | Request IDs and terminal outcomes observed; exact browser-to-terminal screenshot/link not recorded |
| PR / local review decision | Not applicable / not recorded | No PR or local review command supplied | No PR or formal local review decision has been recorded in the available project evidence | Unverified |
| Release candidate in local host (URL, restart command) | Not identified | `make serve CANDIDATE=project/game MODE=success` | Local host started at `http://127.0.0.1:4310`. The terminal confirmed the hint host was running. The server was stopped with Ctrl+C | Local host observed; exact final browser release-candidate demonstration not fully recorded |

## Bounded refactor

- **Component and interface (signature, inputs, outputs, no mutation):**

  The supplied `src/presentation.ts` contains:

  `allowedMovesView(board, state): AllowedMovesView`

  This returns the permitted directions and display text.

  It also contains:

  `permittedHintReason(board, state, direction): string | null`

  This returns an explanation for a permitted direction or `null` when the direction is not permitted.

  Both functions use `allowedActions()` from `src/rules.ts` and do not mutate the board or game state.

- **Exactly what changed from supplied code (files/functions):**

  No separate personal source-code refactor has been identified in the available Git history. The files `src/presentation.ts` and `tests/presentation.test.mjs` were already included in the initial project setup commit `4040db0`.

  The presentation module and its tests were inspected during the project work, but they should not be described as a personally implemented refactor.

- **Tests (normal, boundary) and their independent expectations:**

  The supplied `tests/presentation.test.mjs` contains 10 tests covering:

  - The starting square.
  - Wall and edge boundaries.
  - Near-goal and corner positions.
  - A completed game.
  - State remaining unchanged.
  - Permitted and illegal hint explanations.

  These supplied tests passed as part of the project test run. They are supplied tests, not evidence of a personally added refactor.

## Failure linked to its event

| Mode | Browser request ID | Displayed result | Terminal event line | Cause |
|---|---|---|---|---|
| success | `hint-72884fbb` | A valid hint was returned by the success-mode local stub | `{"requestId":"hint-72884fbb","latencyMs":4.902893999998923,"outcome":"model-success","fallback":false}` | The local success-mode response passed validation and was returned without fallback |
| validation | `hint-44e185d7` | Validation fallback was displayed; the invalid suggestion was rejected and a permitted fallback was used | `{"requestId":"hint-44e185d7","latencyMs":5.245343000000048,"outcome":"validation-failure","fallback":true}` | The local validation-mode response failed the validation/legality checks, so the fallback path was used |
| timeout | `hint-5bf7b143` | Timeout fallback was displayed; the browser remained usable | `{"requestId":"hint-5bf7b143","latencyMs":2008.8575529999998,"outcome":"timeout","fallback":true}` | The advice client did not respond before the configured timeout, so the fallback path was used |

> **Look-for:** The same request ID should appear in the browser response and the corresponding
> terminal event. Timeout and validation failure are distinguished by `outcome`. The event records
> request ID, latency, outcome and fallback. These are local terminal events, not Grafana records.

Unfinished criteria (honest list):

- Complete and document a personal bounded refactor behind a clear interface, with normal and boundary tests personally added.
- Record a separate peer trace/review if the exercise requires another learner to trace the browser-to-adapter-to-validator-to-display path.
- Record a PR or formal local review decision if required by the exercise.
- Capture the final browser demonstration and its matching request ID alongside the terminal event.
- Keep the exact local host URL and restart command in the final demonstration evidence.

## Individual demonstration notes

- **Personal branch:** `p3-personal`.

- **Hint request:** The browser uses the Hint button to request advice through the supplied server boundary. The browser code saves a copy of the current state and its version before the request.

- **State preservation:** Requesting a hint does not itself apply a move. Only the player's movement action invokes the game rule evaluator to update the state.

- **Validation:** The hint response is checked before a suggested direction is displayed as permitted. An invalid suggestion is rejected and the fallback path is used.

- **Failure handling:** Local modes include `success`, `validation`, `timeout`, `malformed`, `provider-failure` and `irrelevant`.

- **Stale response handling:** The browser compares the saved state version with the current version after the hint request completes. If the state changed while waiting, the old advice is not displayed as current advice.

- **Server unavailable:** The browser displays an advice-unavailable message when the request fails. The normal movement controls remain available.

- **Request IDs recorded from terminal output:**
  - Success: `hint-72884fbb`
  - Validation: `hint-44e185d7`
  - Timeout: `hint-5bf7b143`

- **Testing:** Ran `make test CANDIDATE=project/game`. TypeScript compilation passed, 29 tests passed, 0 failed and 0 were skipped. The supplied adapter checks also passed.

- **Local server:** The command used to start the local hint host was:

  `make serve CANDIDATE=project/game MODE=success`

  The terminal showed:

  `Hint host (mode: success) on http://127.0.0.1:4310`

  The server was stopped using Ctrl+C.

- **Demonstration sequence:** Start the game, request a hint, check that the game state has not changed, make a move using the normal controls, and then demonstrate the validation and timeout modes. Also show that normal movement remains available when advice is unavailable.

> **Look-for:**
> - At least the five required evaluation cases.
> - Legal (automatic) and Helpful (human) kept in separate columns.
> - At least one case where legality and usefulness disagree.
> - The reason for each judgment must refer to a board fact such as the wall, treasure, exit or remaining moves.
> - Local stub results must not be presented as proof of real model quality.
> - Test counts, commit identifiers, request IDs and observed results must match the actual terminal output.
> - Unfinished work must be listed honestly rather than marked complete without evidence.
