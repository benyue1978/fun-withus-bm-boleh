# Research review follow-up

| Comment | Priority | Disposition |
| --- | --- | --- |
| 4963486720 | S2 | Use the maximum of device time, persisted research observations and the progress profile high-water. |
| 4963486737 | S2 | Clear rejected database open promises so deletion can retry. Withdrawal remains locked until cleanup succeeds. |
| 4963486757 | S2 | Use the saved review timezone for event dates, falling back to the existing Kuala Lumpur profile default. |
| 4963486770 | S2 | Mark learning opens before checking the study plan. |
| 4963486783 | S2 | Bind retry to the original schedule snapshot, preventing a later stage from being falsely reported as answered or deferred. |
| 4963486798 | S2 | Record completion after the Spark opening is confirmed and the journey reports completion. Queue research facts in order. |
| 4963486811 | S2 | Refresh consent state after a failed operation that may have partially committed. |
| 4963486823 | S2 | Probe storage writability before permitting an anchor and retain a failed-write flag in memory. |

The storage probe fails closed when storage is unavailable or full. A browser that loses all durable storage cannot preserve a historical marker across a complete storage reset. No timing evidence should be inferred after such a reset.

Verification includes focused research clock, anchor, transition and review-session unit tests, research browser tests including open failure and retry, typecheck and lint. Independent recheck of the current revision remains pending.

## Independent recheck

Reviewer /root/game_synthesis_author reviewed `4e3f04b028d6472182191f1f8adca35184785891`.

The eight listed findings are resolved on source inspection. Effective time and timezone use the stored profile and research observations. A failed database open clears its cached promise, and consent controls refresh after failure. Learning-open marking runs before the study-plan guard and the storage probe fails closed. Review retries bind the original schedule. Confirmed Spark opening checks completion and queues the facts in order.

The Spark save callback emits only after a persisted save is read back with matching content version, checksum and highlight. Undo does not emit a save event.

Five focused Vitest files passed (10 tests), as did typecheck, lint and three research browser tests using an isolated Vite server. Actual study approval and configured full-study journey validation remain separate.

## Further CodeRabbit findings

| Comment | Disposition |
| --- | --- |
| 4964021876 | Resolve the story opening after the progress write. Check research completion in a detached task. |
| 4964021926 | Capture the consent epoch at enqueue and preserve it across profile reads and detached overview work. Stale epochs are rejected. |
| 4964021938 | Read the current review head on a mismatched pending schedule and discard superseded memory-only actions. |
| 4963486823 | Preserve a failed marker in session storage where available. The writability probe still fails closed while local storage is unavailable. |
| 4964021866 | This record distinguishes earlier fixes from the pending independent recheck of the new revision. |

## Independent follow-up recheck

Reviewer /root/game_synthesis_author reviewed `7182f3737b6b1e1fc506f8cbee32bcdab1e0f4c2`. The consent epoch is captured at enqueue and checked after asynchronous reads, including detached Spark completion work. Story opening returns after the progress write without waiting on research. Superseded pending review actions are discarded when the current head has advanced. The storage failure marker persists in session storage where available.

The listed follow-up findings are resolved within the documented local-storage limitations. Five focused Vitest files passed (12 tests), as did typecheck, lint and three isolated research browser tests.

## Foreground and clock follow-up

| ID | Severity | Evidence | Disposition |
| --- | --- | --- | --- |
| RESEARCH-F9 | S3 | PR #266 imported UTC strings with and without fractional seconds sort incorrectly | Compare parsed instants and serialize the maximum; added both ordering regressions |
| RESEARCH-F10 | S3 | PR #266 read-only foreground returns could miss a session start | Observe focus and visibility changes under the existing approved-plan and consent guards; test cleanup |

Focused tests, typecheck and lint passed. Independent recheck pending.

## Independent clock and foreground recheck

Reviewer /root/game_synthesis_author reviewed `db64cf7a3ab5e90689f87a079493be144a8c80b7` and follow-up `b9b7daba358337a2312ca0727f8100dcc1eda822`. F9 required a further fix because the interaction high-water still compared UTC strings. The follow-up compares parsed instants and regression-tests a fractional-second update. F10 adds focus and visibility listeners, retains the approved-plan and hidden-document guards and removes listeners on cleanup. Both findings are resolved within the existing consent and local-storage limits. The focused clock and foreground tests passed (4 tests); typecheck and lint passed on the preceding revision.
