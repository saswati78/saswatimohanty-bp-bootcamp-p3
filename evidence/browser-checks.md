# P3 real-browser checks

| Check | Steps | Expected | Observed (date, browser) |
|---|---|---|---|
| Loading | Start the application using `MODE=timeout`; click Hint | "Loading advice..." should appear and Hint should be disabled while waiting. Game movement buttons should remain usable. | 2026-12-01, Google Chrome on Linux: "Loading advice..." appeared and Hint was disabled while the request was pending. Screenshot: `timeout-mode.png` |
| Unavailable server | Load the page, stop the server using Ctrl+C, click Hint, then click East | "Advice unavailable; keep playing." Game controls should remain usable. | 2026-12-01, Google Chrome on Linux: "Advice unavailable; keep playing." appeared. East moved the player from (0,0) to (1,0), with 5 moves remaining. Screenshot: `server-unavailable.png` |
| Stale state - move | Start the application using `MODE=timeout`; click Hint, then move East before the response returns. | "State changed while waiting; request fresh advice." Old advice should not appear. | 2026-12-01, Google Chrome on Linux: Player moved from (0,0) to (1,0), moves changed from 6 to 5, and score remained 0. The stale-response message appeared and the old response was discarded. Screenshot: `browser-stale-move.png` |
| Stale state - Reset | Start the application using `MODE=timeout`; click Hint, then click Reset before the response returns. | Old advice should not appear after Reset. The game should return to its initial state. | 2026-12-01, Google Chrome on Linux: Reset restored position (0,0), 6 moves and score 0. The stale-response message appeared. Screenshot: `browser-reset.png` |
| Advice does not move | Note the current position, moves remaining and score; click Hint and compare the state afterwards. | Position, moves remaining, score and collected treasure should remain unchanged. | Hint behaviour was checked, but a separate before-and-after state comparison is not confirmed in the available record. Add the exact values after verification. |
| Validation mode | Start the application using `MODE=validation`; click Hint. | Invalid advice should be rejected and a deterministic legal fallback should be selected. | 2026-12-01: Validation mode was tested. Screenshot: `validation-mode.png`. Add the exact rejected action and fallback response from the terminal output. |
| Successful advice | Start the application using `MODE=success`; click Hint. | A valid permitted hint should be displayed with an explanation. | 2026-12-01, Google Chrome on Linux: Hint suggested East with explanation "Explore the open eastern square." Terminal showed `outcome: model-success fallback: false`. Screenshot: `success-mode.png` |
| Move clears hint | Display a hint, then make a game move. | The previous hint should be cleared when the game state changes. | 2026-12-01, Google Chrome on Linux: The hint was cleared after the player moved. Screenshot: `browser-move-clears-hint.png` |

> **Look-for:**
> * Observations describe actual browser behaviour, not only expected behaviour.
> * Date and browser are recorded.
> * Loading feedback and disabled Hint button are checked.
> * Game controls remain usable when the advice server is unavailable.
> * Stale responses are checked after both a move and Reset.
> * Hint requests must not change the game state.
> * Validation failures must use a permitted fallback or return null when no action is available.
> * The visible hint includes an explanation.
> * Automated tests and manual browser observations are recorded separately.

## Automated test result

Previously recorded test results:

- `npm run check:browser` — 10 Playwright tests passed, 0 failed.
- `make test CANDIDATE=project/game` — 29 tests passed, 0 failed.

The browser tests covered game events, restart, collector failure, game lifecycle, rejected actions, API loading, HTTP failure, malformed JSON, unexpected game definition and failed reload.

These automated results are separate from the manual browser checks above.