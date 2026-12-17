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

Verification includes focused research clock, anchor, transition and review-session unit tests, research browser tests including open failure and retry, typecheck and lint. Independent recheck is pending.
