# Independent calendar and ordering recheck

## Disposition

MET-401-01 is resolved for the new workflow. The reconciler and operator runbook explicitly use metrics-v2, which shares the pinned 2026f calendar helper. The historical metrics.mjs and its test remain unchanged from HEAD. The prior decision packet retains its original byte pins. Historical metrics must not be used for new observations.

MET-401 ordering risk is resolved for the tested sequence. The first edition start, matching completion and matching story must occur in array order, including when timestamps are equal. An activation outside verified coverage cannot authorize extension. The helper mirrors the runtime's earliest fold and gap-forward midnight rules, rejecting nonexistent dates.

## Reproduction

From repository root, run the following with Node 24.21.0:

~~~sh
node --input-type=module <<'JS'
import moment from 'moment-timezone';
import {localDateTimeAt, addLocalDays, resolveWallTime, TIME_ZONE_RULES_VERSION as V} from './src/domain/calendar.ts';
import {pilotLocalDate,pilotDayEnd} from './tools/pilot-metrics/calendar.mjs';
let comparisons=0, mismatches=[];
for(const z of moment.tz.names()) for(const at of ['2027-01-01T04:30:00Z','2027-03-01T12:00:00Z','2027-11-01T05:00:00Z','2028-10-01T00:00:00Z']) {
 const ms=Date.parse(at);
 try {
  const d=localDateTimeAt(at,z,V).localDate;
  const end=Date.parse(resolveWallTime(addLocalDays(d,31),'00:00',z,V).instantUtc);
  if(pilotLocalDate(ms,z)!==d||pilotDayEnd(ms,z,31)!==end) mismatches.push([z,at]);
  comparisons++;
 } catch(e) { mismatches.push([z,at,e.message]); }
}
console.log(JSON.stringify({comparisons,mismatchCount:mismatches.length}));
JS
node --test tests/pilot-metrics/reconcile.test.mjs tests/pilot-metrics/metrics.test.mjs
~~~

Result was 2,388 comparisons with zero mismatches and 23 passing tests. Tests include Havana's pinned rules, DST, v1 compatibility, same-millisecond ordering and activation beyond verified coverage. Comparison samples dates across all available zones and does not exhaust every transition.

The Chinese owner checklist accurately distinguishes local usability from approved research and v1 from v2. Minor wording finding DOC-401-04 · S3 · Step 4 asks operators to verify the displayed timezone and latest cutoff without limiting that instruction to v2. The runtime displays these fields for v2. Recommend qualifying the instruction with “使用 v2 时”. No documentation edits made during review.

## Reviewed SHA-256

```
427619580f9f06f962bad086851b4dbe1a74d08db6f9f045919ca02139c80acd  tools/pilot-metrics/calendar.mjs
dc7604277c92a74a34b94de3cb4db6b570b6a197ca9848b43dd6dc707d35211a  tools/pilot-metrics/metrics.mjs
84aaf871a404648afcb1c74b3880e66241b59c7c3d85026befae4e10f36a6927  tools/pilot-metrics/metrics-v2.mjs
42b67b14d5b248c9fd258cf2297464fae245a6ef491936e052c9c1ba23c70cfc  tools/pilot-metrics/reconcile.mjs
5c655a83eaa16477d46f1b176002c4b8840c7322f331ea5968e03f530c859186  tests/pilot-metrics/metrics.test.mjs
774b4d4625dd0a9b731c930a9d1cf25219fceb07612cd6fb430ff66944f66721  tests/pilot-metrics/reconcile.test.mjs
48b8e107bde62f3ba7bb4a65838e09e002619fe560ad43d682c3932cfbbe2d33  src/domain/calendar.ts
7bb77789f41758ed9c3739593ec9fb3f2216c34abcb00e1bf13f5bd4ba63e82f  src/adapters/local-research.ts
38f93ccddd1c4785678c160ff6ef2bd515328e3747f403a1a7588d519ee383ca  docs/research/validation-operator-runbook.md
8394ea20adc7c17bf268660d202f379d5fd0327b04f27c0b1fe34caa3bae8947  docs/research/validation-owner-checklist-zh.md

```
