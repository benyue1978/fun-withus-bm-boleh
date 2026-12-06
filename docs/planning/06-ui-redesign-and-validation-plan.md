# BM Boleh UI 重设计与验证计划

> **目标：**把研究文章的方法转成 BM Boleh 可交接的视觉系统、完整 MVP 学习旅程、可编辑 Figma 原型和可复核验证材料。
>
> **约束：**按代理能力角色拆任务，不假设真人团队人数或 agent 容量。每项均有依赖、产出和证据；作者不能审核自己的产物。没有应用源码时，Figma 验证不等于浏览器实现或用户测试。

| ID | 角色能力 | 依赖 | 小任务 | 独立产出与可验证条件 | Reviewer |
|---|---|---|---|---|---|
| UIR-01 | Research/documentation | 用户附件 | 原样保存研究全文并整理应用说明。 | 原文档总字节/行数与附件一致；记录附件 SHA-256、字节/行数并完成字节级比较；保留原始表格、占位链接、结尾；应用说明区分方法与未核实事实。 | 静态文档 reviewer |
| UIR-02 | Design system | UIR-01、MVP 章程 | 写产品专用语义 tokens、字体/来源/授权/版本/校验状态、资产来源、版式、状态、断点和 handoff rule。 | 根目录 DESIGN.md 有 9 个章节；docs/design/ui-design-tokens.json 覆盖 token 值、line-height、mapping、font license/source/version/checksum/coverage status、asset ID/MIME/checksum/rights status。设计提案允许字体 binary version/hash/coverage 为 null，但要明确 implementation-blocked 状态；实现前必须 pin 二进制、填 SHA-256 和字形覆盖，完成授权/通知审查。JSON 是所有数值 token 的唯一机器权威。 | 可移植性/视觉 reviewer |
| UIR-03 | UX design/time model | UIR-02、产品章程、Day 08 fixture | 固化首访、今日、路由、错答/提示、保存、复习、回流/离线/时区/Day30 旅程。 | UX_REDESIGN_AND_LEARNER_JOURNEY.md 有入口/动作/离开/恢复、静态 ID 图和时间矩阵；每条规则链接其权威文档。 | 静态关系、时间、旅程 reviewer |
| UIR-04 | Visual design | UIR-02、UIR-03 | 在现有 Figma 中做三方向对照，并给推荐方向制作可编辑高保真主流程和原型连接。 | frame 使用同一 fixture；列明名称/ID/视口/token 映射；发布前、Today、Route、Puzzle、Feedback、Spark、Complete、Review、Empty、Recovery 全部规定状态可编辑；五个 flow start 分别覆盖发布前、发布后首访、回流/catch-up、due review、offline/pending-save；first-run、wrong/retry、hint、save-retry、due/empty、catch-up 点击路径可验证；重复部件为实例。交付唯一 Figma page URL 和 frame ID 清单。 | Figma/tool + visual reviewer |
| UIR-05 | Responsive/accessibility design | UIR-04 | 对 320/390/768/1440 CSS px 主流程与组件状态做适配。 | 关键屏的源 frame 与 dated export；阅读、按钮、选项、due、empty、offline 状态均有证据；无截断/重叠；200% browser zoom 和 safe-area/reflow 规格留有记录。 | 可访问性/视觉 reviewer |
| UIR-06 | Design QA | UIR-02、UIR-04、UIR-05 | 按 token manifest 计算 color pairs，核查截图与 frame、字体、文案和状态。 | 记录 pair、未舍入 ratio、屏幕/frame、严重度、截图路径；核对两份设计文档中的数值与 manifest 一致；检查字体 pin/hash/coverage 状态、无外部资产或逐项登记；未完成字体 pin 时保留实现阻塞；无通过声明超出 checked scope。 | 独立视觉 reviewer |
| UIR-07 | Journey QA | UIR-03、UIR-04 | 用确定性场景走查可点击 Figma 首访、错答、提示、成功、保存失败、复习、空队列和 catch-up 原型；另外核对 timezone 与 pack-complete 状态向量。 | 原型路径起止 frame、action label、断链/死路报告和时间输入/预期结果均有记录；单条 due-item 用于 due→answered→empty；Day 09 五条 fixture 首答后必须显示 4 items、position 2/5；不把原型跳转或 agent 模拟当持久化、时钟行为或 learner session。 | 独立 learner journey + time reviewer |
| UIR-08 | Review + correction | UIR-04–UIR-07 | 完成五视角审查、修复 P0/P1 并同 reviewer recheck。 | 05-review-protocol-and-log.md 记录 artifact revision、finding ID、修复证据和 recheck；关键问题清零或明确列为阻塞。 | 不同于作者的 agent |
| UIR-09 | Handoff/release docs | UIR-01–UIR-08 | 更新文档索引、现有概念状态、MVP backlog 和 review log，核对提交包。 | 所有新文件在 docs/README.md 可发现；旧候选稿不被误称为新规格；链接有效；git diff --check 干净；提交记录可复核。 | 独立 portability/process reviewer |

## 执行顺序

先交付 UIR-01–03 给 subagent 审稿，修正产品规则/可移植性/旅程问题后再进入 UIR-04。Figma 主稿完成后分给不同 agent 审查静态关系、动态时间、学习者旅程、制作流程和可移植性/无障碍；按具体 finding 修改并重新交同一 reviewer。最后对完整文档与 Figma 证据做一次整体复核。

## 验证范围声明

- 原型质量：Figma 可编辑结构、视觉层级、内容流、规定视口、token 对比、日期 fixture 与键盘/减少动态行为规格。
- 不包含：真实浏览器渲染的产品代码、实际 assistive technology、存储/断网运行、真实学习效果、目标学习者偏好或合格马来语编辑批准。前端实现后的 Playwright 截图 loop 和外部验证继续保留在主 12 周路线中。

## 当前交付快照（2026-12-06）

| 任务 | 当前状态 | 已见产物 | 尚未通过/未核实 |
|---|---|---|---|
| UIR-01 | 完成 | 原研究全文逐字归档、SHA-256 与应用说明；见 `docs/research/`。 | 不代表文中工具/价格/版本等事实已全部外部核验。 |
| UIR-02 | 规格完成 | `DESIGN.md`、token manifest、字体/授权/portable handoff 规则。 | 字体版本/二进制/hash/马来语字形覆盖未 pin；实现仍 blocked。 |
| UIR-03 | 规格完成 | 内容和运行关系、journey/time matrix 与独立规格审查。 | 无真实用户或 scheduler/storage 执行。 |
| UIR-04 | 部分完成 | Figma Page 02 可见 42 个编号状态/注释画板，含三方向比较及 Jalan Kata 全状态稿；见 [`FIGMA_HANDOFF.md`](../design/FIGMA_HANDOFF.md)。 | Figma 显示待重新连接/同步；未验证 5 个 flow starts 或任何可点路径。known visual findings 见评审日志 §11。 |
| UIR-05 | 部分完成 | 320×720、390×844、768×1024、1440×900 画板存在，作者在 Figma 中检视代表状态。 | dated repo export、200% zoom、safe-area、文字重排、完整视口/状态矩阵未通过；desktop header overlap 为已知问题。 |
| UIR-06 | 部分完成 | 色彩/文字/target-size 规则及 semantic token authority 已记录；token manifest 与规格 reviewer 对齐。 | 尚无当前 Figma 全部实际 text/control pairs 的对比报告；颜色状态不能据此获完整 sign-off。 |
| UIR-07 | 规格已审；原型未跑 | 确定性的时间/队列向量通过文档审查；Figma 有 due/empty/return 等独立状态画板。 | 没有点击路径证据；非 MYT due、Day 30-with-backlog 尚无独立画板；不代表真实 scheduler、持久化或 learner session。 |
| UIR-08 | 文档层通过；视觉 sign-off withheld | 五个 review lenses 已回报；发现已进入 [`05-review-protocol-and-log.md` §11](05-review-protocol-and-log.md#11-jalan-kata-current-design-review-2026-12-06)。 | Figma 同步、prototype wiring、已知视觉错误仍是 S2；设计不能宣称最终批准。 |
| UIR-09 | 文档提交前 | README、handoff 索引及 12-week backlog/roadmap 正在同步。 | 等复审 recheck、断链/差异核验与 commit。 |

**交接边界：**Figma 页面在当前 Chrome 会话可见，但同步状态提示未清；保留该标签页，云端重连后从新会话复开确认。界面稿验证仅覆盖所见静态屏幕和合同映射，不能冒称原型交互、存储/网络/时钟、可访问性实现或学习效果验证通过。
