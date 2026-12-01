# W3.10 Lab brief — contextual hint design template

Copy this file into your working notes. Mark every runtime observation as **observed**, **predicted** or
**unverified (setup blocked)**. Use synthetic game state only.

## 1. Feature (8 min)



| Field | Your answer |
|---|---|
| Game | Treasure Hunt |
| Player objective | Collect the treasure and reach the exit before running out of moves. |
| One advice question (observable answer) | Which permitted move can I try next? |
| One example of useful advice (state + suggestion + why it helps) | Player is at position (0,0) with 6 moves remaining. Suggestion: Move East. Why it helps: East is a permitted move and takes the player closer to the treasure at (2,0). |

## 2. Boundary (10 min)
| Item | Your answer |
|---|---|
| Selected state fields posted by the browser | boardId, position (x, y), movesRemaining, score, collected treasure IDs, and game status. |
| Fields projected into model input | boardId, position (x, y), movesRemaining, and allowedActions. |
| Who derives permitted actions (file/function) | `src/rules.ts` – `allowedActions()`. The handler in `src/handler.ts` derives the permitted actions using the current board and game state. |
| Trace: browser client → handler → validator → event (files) | `browser/client.mjs` sends the hint request to `src/server.ts` through POST `/api/hint`. `src/handler.ts` reads and processes the request, `src/request-hint.ts` projects the required fields into model input, `src/validation.ts` validates the response using `validHint()`, and `src/instrumentation.ts` records the event and outcome. |
| Extra context your own game needs (if any) and the projection/contract/tests that change with it | The game uses a 3×3 board with a wall, treasure, and exit. The board ID, player position, remaining moves, and permitted actions provide the required context for advice. The projection and validation tests check that advice uses the current game state and only suggests permitted moves. |
| One component to integrate or refactor in P3 (name, interface, why bounded) | `src/presentation.ts` – `getMoveAnalysis(board, state, suggestedDirection)`. It is bounded because it only analyses permitted and blocked moves and explains whether the suggested move is legal. It does not modify the original game state or control game movement. |

## 3. Acceptance examples (12 min)
| # | Initial state | Action / input | Observable result | Automatic check or human review? |
|---|---|---|---|---|
| A1 valid advice | Player at (0,0), 6 moves remaining; permitted moves are East and South. | Request a hint using success mode. | East is suggested with the explanation "A permitted next move." The hint is accepted. | Automatic check (H01) |
| A2 structurally valid illegal advice | Player at (0,0), 6 moves remaining; permitted moves are East and South. | Request a hint using validation mode, which suggests an illegal direction. | The illegal suggestion is rejected and a fallback hint is returned. | Automatic check (H02, H03) |
| A3 timeout | Player at (0,0), 6 moves remaining. | Request a hint using timeout mode. | The request times out and a fallback hint is returned. The game remains playable. | Automatic check (H04) |
| A4 unavailable server | Game is at its initial state. | Stop the hint server and request a hint. | The browser displays an advice-unavailable message. The game can still be played using movement controls. | Browser check / human review |
| A5 unchanged state after advice | Player at (0,0), 6 moves remaining, score 0. | Request a hint. | The hint request does not change the player's position, score, moves remaining, or collected treasures. | Automatic check (presentation tests) |
| A6 null / no permitted action | Game is already won or lost. | Request a hint. | No move is suggested. A null hint is returned without calling the advice client. | Automatic check (H05) |
| A7 stale response (move or reset while waiting) | A hint request is still waiting for a response. | Move the player or reset the game before the response arrives. | The old response is ignored and does not overwrite the current game state or display outdated advice. | Browser implementation check / human review |
| A8 usefulness of an explanation | Player at (0,0), 6 moves remaining; East and South are permitted. | Review the explanation accompanying the suggested move. | "A permitted next move" is relevant but generic. "Bananas are yellow" passes structural validation but is not useful advice. | Human review; automatic checks cannot judge semantic usefulness. |

Deterministic fallback order: North → East → South → West (the first permitted direction in this order is selected), and the result when no action is permitted: a null hint with no suggested direction.

## 4. UI states

| Condition | Player sees | State/rule behaviour |
|---|---|---|
| Waiting | Hint request is being processed; Get Hint button is disabled. | Game state remains unchanged while the request is pending. |
| Valid current advice | Suggested direction and its explanation are displayed. | Advice is checked against the currently permitted moves. It does not move the player automatically. |
| Fails shape/legality | A fallback hint with a permitted direction is displayed. | Invalid or illegal advice is rejected. The game state remains unchanged. |
| Client timeout/failure | A fallback hint with a permitted direction is displayed. | The failure is handled by the server, which returns fallback advice. Gameplay can continue. |
| Server unreachable | An advice-unavailable message is displayed. | The game state is unchanged. The player can continue using the movement controls. |
| State changed during request | The outdated hint is not displayed as current advice. | The response is ignored when the game state version has changed. |
| No permitted actions | No direction is suggested; a no-action result is displayed. | A null hint is returned without calling the advice client. The game state remains unchanged. |

## 5. Try the design (10 min)

| Mode | Displayed source | Displayed request ID | Terminal event (outcome, fallback) | Matches my criterion? |
|---|---|---|---|---|
| success | model | hint-0b131017 | model-success, false | Yes. A permitted move with an explanation is accepted. |
| validation | fallback | hint-e7e9c7a4 | validation-failure, true | Yes. Structurally invalid or illegal advice is rejected and fallback advice is returned. |
| timeout | fallback |  hint-76afeba4 | timeout, true | Yes. A timed-out request returns fallback advice and gameplay can continue. |

Mismatches between my criteria and supplied behaviour / reference assumptions that change for my game:

The runtime validation checks the response structure, explanation length, and whether the suggested direction is permitted. It does not check whether the explanation is actually meaningful. The irrelevant mode demonstrated this because "Bananas are yellow" passed the runtime checks when paired with a permitted move. Therefore, human review is still needed to judge the usefulness of advice. The game also uses its own 3×3 Treasure Hunt board, wall, treasure, exit, and move limit.
## 6. Individual explanation (5 min)

Rejected north advice at (0,0): outcome recorded = validation-failure; the player can still move because the invalid advice is rejected and the game rules independently control movement.
- Why displaying advice must not invoke the move operation: Advice is only a suggestion. The player should decide whether to follow it. Automatically moving would change the game state without the player's action.
- One difference between legal and useful advice: Legal advice suggests a permitted move, while useful advice also gives a meaningful explanation that helps the player reach the treasure or exit.
- One concrete acceptance criterion and the test or observation that establishes it: When the player is at (0,0), a suggested North move must be rejected because it is outside the board. Test H02 verifies that the system returns the permitted fallback direction East.

## Support used

Independent / prompted / guided / not yet demonstrated; environment blocked (describe):

Guided. I completed the implementation and testing with step-by-step guidance. I independently ran the project commands, checked the browser behaviour, tested the different advice modes, and verified the test results. No environment-related blockers prevented completion.