# DES-03 evidence — Jalan Kata

Inspected 2026-12-15 (Asia/Shanghai). Source [page 35:119](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=35-119). Issue #48 requests an editable source and dated exports. The MCP returned the page and its native frame/component inventory. The coordinator also inspected the existing authenticated editor and exported selected layers at 1x PNG. Opening export settings may have added PNG export settings to the selected layers; no text or shape edits were made.

## Pins

- DES-01 accepted `docs/design/LEARNER_JOURNEY_MAP.md` SHA-256 `7e51734ca6ca09b9cc60fe68c17f22ea220ac7495be6fd39fc0adf0b84a4e213` (the earlier UX proposal is a historical input)
- DES-02 fixture `f851a39f71e5ed9abd579b6d439c59e69b7c2f30940f59367a4159c81cb8c673`
- Base handoff before this update `da8832fac3d356127c76772c1fdb2fff158b36b03cdee209406e244d869e7737`
- Source file `cwUY3KdHl2cvPVztpe6Vu7` · page `35:119` · comparison `38:119`

## Source export inventory

PNG files are source renders. SHA-256 identifies the local export bytes. The source remains editable in Figma. Frames 00–12 were exported through MCP; 13–42 were exported from the authenticated Figma editor. The [editor manifest](editor-export-manifest.json) records dimensions, source mapping and hashes. The archive also contained an extra disabled-button component, excluded here. Reimport with `python3 artifacts/DES-03/import-figma-export.py /path/to/export.zip`.

| State | Source | Export / SHA-256 |
|---|---|---|
| 00 · Three-direction comparison | [`38:119`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=38-119) | [PNG](2026-12-15/38-119.png) · `f8786440c2739374328a3b33e4026e1a92cc8add4d598335ea53bfa49794dbb9` |
| 01 · Pre-release / route only | [`41:119`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=41-119) | [PNG](2026-12-15/41-119.png) · `5f26e4238cd9250b3667db1c1a737bd765f6b7937b29e20c85fe5c204faf566c` |
| 02 · Today / released first run / Day 08 | [`41:149`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=41-149) | [PNG](2026-12-15/41-149.png) · `c0c11d408c9d6d4a466003124824afc2466fc08bd9b02ed30438a2ebf59bc2a3` |
| 03 · Today / returning / Day 09 with five due | [`41:188`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=41-188) | [PNG](2026-12-15/41-188.png) · `25a3419f39a5ab13100e5571eeab6adcc846ac65a313a7d42fc0a69b1bcdd76d` |
| 04 · Route / archive / older stop available | [`41:229`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=41-229) | [PNG](2026-12-15/41-229.png) · `b948142febabb9876a5f8a8f2c3c7798b809dfc9fbda8bd6ec6269700208d216` |
| 05 · Catch-up / Day 07 content-version entry | [`41:263`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=41-263) | [PNG](2026-12-15/41-263.png) · `29f2ddd2f50a69e7db665088b5a89fb2d8831f6e5fe53c9393875147b114dfc4` |
| 06 · Puzzle / step 1 default | [`42:176`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=42-176) | [PNG](2026-12-15/42-176.png) · `90f6ffe25621b0de12d7274be72be945030615ececad53ca81a6cfe7d601067b` |
| 07 · Puzzle / selected B / wrong-answer branch | [`42:206`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=42-206) | [PNG](2026-12-15/42-206.png) · `c3b46a37c59ba1e78b72444bee6a109b7adaa6a74e437c5b05830305d69e9802` |
| 08 · Puzzle / Hint 1 open | [`42:236`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=42-236) | [PNG](2026-12-15/42-236.png) · `98bb446a8c441a1b1a08adfdde9395b9f3c9189eb9c6f511d1692ca03d88468b` |
| 09 · Puzzle / Hint 2 open | [`42:269`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=42-269) | [PNG](2026-12-15/42-269.png) · `676ac6461654444908e87b7c578e90207f5dafb8fb4f48d691997be7464a4160` |
| 10 · Feedback / incorrect choice B | [`42:302`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=42-302) | [PNG](2026-12-15/42-302.png) · `8cab2536a441ff2e8fb7436b55f9f3ca7d3f53d1ef09e5fb1c895513cafec577` |
| 11 · Puzzle / retry with A selected | [`42:330`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=42-330) | [PNG](2026-12-15/42-330.png) · `69fb2cd4c685bbe234e8cc2245c5053ba62be1eef9e751487ae52de86c2a2988` |
| 12 · Feedback / correct step 1 | [`42:360`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=42-360) | [PNG](2026-12-15/42-360.png) · `4e213061a571f2009362965c00de68956ad875f7a3b0d7349aedd494dcbcaff0` |
| 13 · Template / word meaning / sample copy | [`43:269`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=43-269) | [PNG](2026-12-15/43-269.png) · `6cedc70880c3a122d670df938eeb4d6468245b08df4125f1f30eae97c70a25b0` |
| 14 · Feedback / word meaning / draft | [`43:299`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=43-299) | [PNG](2026-12-15/43-299.png) · `306fe85a0ab6d41ead8ced524315608429d17c40d3befa831eb245dea5ae7858` |
| 15 · Template / sentence order / sample | [`43:322`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=43-322) | [PNG](2026-12-15/43-322.png) · `b9e4d8d5dcea68148338a0fa564a9f92175270b7d56016f6ed390a899c6ee3b3` |
| 16 · Feedback / sentence order / draft | [`43:350`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=43-350) | [PNG](2026-12-15/43-350.png) · `8c941acdee0b2b5b465bba348a2ca437a97b15e7a8787548964c58d3aaa5bb12` |
| 17 · Template / context match / sample | [`43:373`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=43-373) | [PNG](2026-12-15/43-373.png) · `d0095a05e30b045c8eb1901b10ff34a5e49ccfd955d458c40e3b9915f82442dd` |
| 18 · Feedback / context match / draft | [`43:403`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=43-403) | [PNG](2026-12-15/43-403.png) · `ee3a5089cf35a1ff9332e48d3420d62fee1a305e4eabe85fa6198d394276b6e5` |
| 19 · Template / situation choice / sample | [`43:426`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=43-426) | [PNG](2026-12-15/43-426.png) · `3bb3db042e700b602455af69370b81250865378131bc0ccd896d8cba0f12c247` |
| 20 · Feedback / final step / draft copy | [`43:456`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=43-456) | [PNG](2026-12-15/43-456.png) · `ffbe7cefe9f2460854a52fe3eb6d5315c14ab39c14c29d504abc251122816edb` |
| 21 · Spark / unsaved | [`43:479`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=43-479) | [PNG](2026-12-15/43-479.png) · `c57048f2408d86a826725256e176bfa69534d1b928d1751196167c24507ae525` |
| 22 · Spark / saved after acknowledgement | [`43:507`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=43-507) | [PNG](2026-12-15/43-507.png) · `d15929f44afbdac99a86336ac1d57c52e4464cfc8d2fe5ed1246bb6a1d4ec852` |
| 23 · Offline / pending save / recovery | [`43:534`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=43-534) | [PNG](2026-12-15/43-534.png) · `c2bab786349cb04b2fa83e73713e840616cc8cef046e1f5cf983b6b0b066e6ce` |
| 24 · Edition complete / saved target / next review | [`43:558`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=43-558) | [PNG](2026-12-15/43-558.png) · `a90688f82c8b83512525c04dc8ee95e6a52d6dbe8734982434424f5faaf12731` |
| 25 · Review due / Day 09 / five-item queue | [`44:397`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=44-397) | [PNG](2026-12-15/44-397.png) · `b5cfc2de807ec66bdb99322217c4695446df77ccba7262935bc9367755af1c71` |
| 26 · Review answered / four remain | [`44:430`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=44-430) | [PNG](2026-12-15/44-430.png) · `c2aa96256c68cc1d2554856cc5ca303186c2725e94ef44a44f9473bc5db0c967` |
| 27 · Review due / single-item test branch | [`44:455`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=44-455) | [PNG](2026-12-15/44-455.png) · `b495467a4776e7298258470d8717a1bcf6b65301018a30cfbf04e4d169077c41` |
| 28 · Review empty / after single item | [`44:488`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=44-488) | [PNG](2026-12-15/44-488.png) · `0462a2b3e32b0abf9d3b41bf3b7646f5dde6b255a32fccd77649f2493c7dcd16` |
| 29 · Today / desktop | [`44:516`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=44-516) | [PNG](2026-12-15/44-516.png) · `c7fff29c1a0f0843c653deb029660572f964ab2a7e63c2bd14390e57aa8f1703` |
| 30 · Review due / desktop | [`44:541`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=44-541) | [PNG](2026-12-15/44-541.png) · `23029b8b3892b7652a173bdf2ec7f09387cf3f2a6281ce1117b8294cb817ff55` |
| 31 · Puzzle / tablet | [`44:567`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=44-567) | [PNG](2026-12-15/44-567.png) · `b3a6c84c8682e80f5ab6659991a6221ed0259d0cd68252aea554e45cefa0925a` |
| 32 · Puzzle / step 1 default | [`49:457`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=49-457) | [PNG](2026-12-15/49-457.png) · `0c8848353d4ce553414c7a9d979284937631ea1abac27ed6c3de26f9c87328c9` |
| 33 · Puzzle / Hint 2 / selected A | [`49:488`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=49-488) | [PNG](2026-12-15/49-488.png) · `0e24c5bc1640b0bab7728461f62b8b8098ce1b58ee3e7867cdf6cf6b040b4865` |
| 34 · Feedback / correct with hint | [`49:521`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=49-521) | [PNG](2026-12-15/49-521.png) · `e99c83b5fe1d57b8a1d64ad86d1ea712d18f19db809649a3d8236f078820f30d` |
| 35 · Feedback / incorrect choice C | [`49:546`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=49-546) | [PNG](2026-12-15/49-546.png) · `8c3a801eb9d5dbb5a0971588bab81b500627c5fe4e7ca1d224eb740f08bf7955` |
| 36 · Pre-release / route explanation | [`49:570`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=49-570) | [PNG](2026-12-15/49-570.png) · `9f22e16699aa7b68b60bb053bdb313549301ec42ddc366e80262d957eecbebad` |
| 37 · Catch-up / Day 07 generic template shell | [`49:596`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=49-596) | [PNG](2026-12-15/49-596.png) · `bfd5cc96881a2e5d84aaa11ad3075f99727a87b74d94b1ec2517c0b50ef26639` |
| 38 · Review deferred / return at 20:00 | [`49:626`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=49-626) | [PNG](2026-12-15/49-626.png) · `e9d840c107ffc1fada414108bb351c9bb841ecea86e1a40014fab4a207adfe9c` |
| 39 · Review / position 2 of 5 / four remain | [`49:650`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=49-650) | [PNG](2026-12-15/49-650.png) · `d454e99fb1034f77cef52f5718f0bc2cd4159ebb822d1b7ea3c9b96e085c186f` |
| 40 · Puzzle / step 1 / selected C | [`51:547`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=51-547) | [PNG](2026-12-15/51-547.png) · `08d8668ff6b2eac79ca7ac25642ddd8e649fa7b35d3b0b8c5136ea3e3e7edf1c` |
| 41 · Today / after Day 08 completion / review due tomorrow | [`51:577`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=51-577) | [PNG](2026-12-15/51-577.png) · `b0022ef90c605bfbf07b822dced70564400b4c91875ac5e88200fd439ccbb695` |
| 42 · Content and validation status annotation | [`51:603`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=51-603) | [PNG](2026-12-15/51-603.png) · `0df7dda2269be5307d657602f59059c5449b529427caa59c04202d1d48637707` |

## Evidence and limits

The comparison uses the same Day 08 kopitiam task and A/B/C options. Jalan Kata connects the route to real editions; City Signal emphasizes short arcade turns, and Pocket Quest Log emphasizes reading and saved phrases. The recommendation is an agent judgment. Learner research remains open.

The source inventory contains 42 numbered frames/annotations, one comparison board and ten components. Representative native text and component instances were inspected through the Plugin API. The exports cover the comparison and frames 01–42. MCP stopped after frame 12 with the Starter limit. The authenticated editor then exported frames 13–42. The browser layer list showed the same 42 named frames and the same page as the server inventory; the editor exposed native frame controls and color variables. A fresh Chrome tab initially timed out, then fully loaded the same page and 42 named frames with native controls. This corroborates visual source identity at inspection time; version history and cloud sync guarantees remain unverified. No source text or shapes were changed.

Frame 01 and 36 launch-date/overlap, 08/09 unselected submit, 24 non-due action, and 29/30 desktop headers need correction. Non-MYT due and Day 30 backlog variants remain unrepresented. Frame map and behavior contracts are in [the handoff](../../docs/design/FIGMA_HANDOFF.md).

## Independent review

`/root/des03_review` reviewed `90a03af6b492f1b82e6c6af3186f24a1428a2a9f`. The reviewer checked the original 13 PNG hashes and visually inspected the comparison and available mobile/narrow screens. The verdict is **changes requested**:

| Finding | Severity | Evidence and disposition |
| --- | --- | --- |
| DES03-R1 | S2 | Originally frames 13–42 lacked dated exports. Editor exports and source mapping are now recorded in the manifest; independent recheck is pending. |
| DES03-R2 | S2 | Originally browser source and native-layer verification were unconfirmed. The authenticated editor now shows the same page and named frames as the server inventory, with native controls. A fresh Chrome tab loaded after an initial timeout and showed the same named frames and native controls. Independent recheck remains pending. See [source-inspection.json](source-inspection.json). |
| DES03-R3 | S3 | `41:119` overlaps heading/date and shows the wrong first-stop date; `42:236` and `42:269` enable submit without selection. Route corrections to DES-08 and recheck the affected frames. |

The reviewer confirmed the shared fixture and base handoff hashes and the comparison direction. DES-08–11 retain their separate correction, accessibility, prototype and final handoff gates. The fresh tab corroborates visual source identity at inspection time. This evidence does not establish cloud version history, coverage of the additional variants, runnable prototypes, editorial approval, or learner preference.

### Independent recheck and disposition

`/root/des03_review` reviewed `5146694bf12808f0fed9bcef98b26b2376e4d9ef`. The scoped design proposal is accepted subject to recording the following dispositions. The reviewer checked the 30 new hashes, dimensions and frame mappings and visually inspected the exports with the earlier 13. The editor and server corroborate source identity. A later fresh tab loaded the same named frames after an initial timeout; the updated evidence awaits independent recheck.

| Finding | Severity | Disposition and owner |
|---|---|---|
| DES03-R1 | S2 | Closed for the existing 42 numbered frames plus comparison: source-linked exports and independent visual recheck complete. Additional variants remain DES-09. |
| DES03-R2 | S2 | Closed for DES-03 source identity using server inventory and authenticated editor controls/exports. The fresh tab corroborates visual identity at inspection time. DES-08 must reopen after corrections and verify changed exports; cloud history remains unverified. |
| DES03-R3 | S3 | Open in DES-08: `41:119` and `49:570` date/overlap; `42:236/269` unselected submit; `43:558` premature review action; `44:516/541` header overlap. Re-export and recheck after correction. |
| DES03-R4 | S3 | Open in DES-08: `43:269/322/373/426`, `43:479`, `44:397/455` expose draft or editor labels in learner screen designs. Move them to annotations and recheck exports. |
| DES03-R5 | S3 | Open in DES-08: `44:397/455` and `43:322` show enabled checks before a response. Disable until interaction and recheck. |

The acceptance applies to the visual proposal and its evidence. It does not authorize player UI implementation; DES-11 and FONT-01 remain hard gates.

Figma documents the [Starter MCP limits](https://developers.figma.com/docs/figma-mcp-server/rate-limits-access/) and [bulk static export in the editor](https://help.figma.com/hc/en-us/articles/360040028114-Export-static-designs-from-Figma). The authenticated editor bulk export succeeded. A new browser tab initially timed out, then loaded the same page and named frames with native controls. DES-08 still requires a fresh reopen after corrections. Frame 01/36, 08/09, 24 and 29/30 still need DES-08 corrections. No prototype, learner validation, or accessibility conformance is claimed.

## Review comment disposition

The importer now specifies UTF-8 for text reads and writes. The Figma handoff links to the accepted learner journey map. The earlier scoped review and the later browser observation remain recorded separately; the updated evidence awaits independent recheck.

The importer also accepts numbered PNG members at the ZIP root and in nested folders. The review finding about skipped root members was fixed by matching each member basename. Run `python3 artifacts/DES-03/test-import-figma-export.py` to check both layouts.
