# BM Boleh UI 重设计与验证计划

> **目标：**将随附研究中关于反分布收敛、视觉差异和验证闭环的方法，落实为可移植的设计任务、完整 MVP 学习旅程、仓库内可编辑原型和可复核的浏览器证据。UI 是产品体验的一部分，必须和教学目标、内容图、复习时间、保存/恢复过程一起设计。
>
> **执行规则：**GitHub Issues 是任务真源；角色表示 agent 能力，不代表真人团队规模。每个小任务都要有依赖、有限产出、验收证据和不同于作者的 reviewer。仓库内的可编辑源码、文档、JSON 和浏览器证据是验收依据。Figma 可选，无须订阅或云端同步。

## 设计基线与用户可见边界

- 方向 A「Jalan Kata」是当前 agent 推荐方案，方向 B「City Signal」与方向 C「Pocket Quest Log」作为同一 Day 08 任务的对照。没有真实概念参与者时，只能记录基于证据的 agent 推荐和不确定性，不能把 agent 偏好写成用户偏好。
- 设计必须覆盖发布前、首访、答题、错答/重试、提示、反馈、Spark 阅读/保存、断网待保存/恢复、到期复习、队列清空、错过后回流，以及不同 profile timezone/Day 30 未完成旧内容等状态。不能只评一张主屏或静态卡片关系。
- **内容生产状态是内部数据：**`draft`、`agent-review-pending`、`agent-reviewed`、`release-eligible`、`released` 只供仓库内容工具和构建/发布门禁使用。它们不得出现在学习者界面的文案、徽标、导航、可访问性名称、DOM/可访问性树或面向学习者的导出中。界面只呈现有意义的产品状态，例如“今天可练习”“复习已到期”“保存失败，请重试”。
- 内部候选包只从符合 agent 独立评审和机器门禁的内容构建；用户侧应用只接收明确选入产品包的内容。候选、待审核、阻塞、可发布等内部状态不创建用户可见页面或路由。
- 设计原型评审不能证明生产实现、真实辅助技术、持久化/时钟行为、马来语编辑批准或学习效果。

## 可移植任务与验收

以下沿用 `03-task-backlog.md` 中的 canonical ID。旧草案的 `UIR-*` 编号已退休，不能新建 Issues 或作为实施依赖；已完成研究归档/设计规格是输入证据，不是待办任务。

| ID | 小任务 | 依赖 | 产出和验收证据 | 独立 reviewer |
|---|---|---|---|---|
| DES-01 | 固化首访、今日、错过/回流、到期复习和恢复旅程；每步写清触发、状态、动作、出口和恢复。 | DISC-04 | `UX_REDESIGN_AND_LEARNER_JOURNEY.md` 的旅程表与静态关系图；规则链接到唯一权威规格。 | Journey reviewer |
| DES-02 | 固化共享 Day 08 练习 fixture 和内容关系。 | DISC-05 | `MVP_GAME_UI_CONCEPTS.md` 含稳定候选 ID、prompt、选项、答案变体、提示、反馈、迁移练习和 provenance。 | Malay/content reviewer |
| DES-03 | 完成方向 A「Jalan Kata」可编辑设计，覆盖 MVP 全旅程、四种模板交互、错答/恢复/时间状态和 320/390/768/1440。 | DES-01, DES-02 | 同一 fixture 的清晰层级、组件/状态、token 映射、frame 清单和可导出的设计；最终验收仍依赖 DES-08–11。 | Visual-design reviewer |
| DES-04 | 制作方向 B「City Signal」对照屏。 | DES-01, DES-02 | 相同任务/内容的可编辑仓库源码及浏览器截图；说明游戏线索、层级、可读性成本与是否推荐。 | Visual-design reviewer |
| DES-05 | 制作方向 C「Pocket Quest Log」对照屏。 | DES-01, DES-02 | 相同任务/内容的可编辑仓库源码及浏览器截图；说明文字优先/材料质感、游戏可读性成本与是否推荐。 | Visual-design reviewer |
| DES-06 | 若可招募，做 5–8 次概念任务；不以偏好票数单独选方案。 | DES-03–05 | 固定任务、理解/偏好观察、n/N、分歧与局限；若没有参与者，写明不可用，不得以 agent 模拟补数。 | Independent research reviewer |
| DES-07 | 作方向决策。 | DES-06, RES-01 | `artifacts/DES-07/` 有五视角评分依据、取舍、推荐方向、未决问题和重开条件；若没有用户研究，结论标注为 agent recommendation。 | Independent design reviewer |
| ARC-06 | 形成响应式/无障碍设计状态矩阵。 | DES-01 | 320/390/768/1440、键盘、屏幕阅读器、减少动态、200% zoom、44×44 最小触控区域和 WCAG 对比证据要求明确。 | Accessibility reviewer |
| DES-08 | 从干净检出复现设计并修复已知错误。 | DES-03, ARC-05 | 修正 pre-release 日期/布局、未选择选项时 Hint 1/2 的启用按钮、非到期时的 “Review now”、桌面 Today/Review 标题重叠；`artifacts/DES-08/` 有源文件、版本、日期、截图和修改清单。 | Independent visual reviewer |
| DES-09 | 补齐关键时间态/响应式变体和导出。 | DES-08, ARC-06 | 加入非 MYT profile-local due 和 Day 30 尚有旧任务未完成的变体；核心状态在四个视口有 dated export；记录 safe-area、reflow、focus/status/reduced-motion 和实际色对。 | Independent accessibility/visual reviewer |
| DES-10 | 连通并确定性走查五个可运行原型的旅程起点。 | DES-09, ARC-05 | pre-release、首访、return/catch-up、due review、offline/pending save 均可开始；包含错答/重试/正确、提示、保存重试、5→4 队列、单条→empty 和 catch-up；列出 action/source/destination、时间输入和预期结果；没有死路或越权进入未发布内容。 | Independent journey/time reviewer |
| DES-11 | 设计交接最终五视角审查。 | DES-08–10, ARC-06 | `artifacts/DES-11/`、`DESIGN_HANDOFF.md` 和评审日志绑定确切 revision；静态关系、动态时间、学习者旅程、制作/交接过程、可移植性/无障碍均审；修复并复查所有阻断项。 | 非作者 reviewer |
| FONT-01 | 固定离线字体资产。 | STACK-01, DES-03 | 本地 Barlow Condensed/Karla 二进制、上游版本、许可证通知、SHA-256、UI 和 Malay fixture 字形覆盖、渲染证据；运行时不得请求外部字体。 | Independent licensing/portability reviewer |

## 实施门槛和分阶段并行

### 当前任务证据快照（2026-12-15）

DES-08 PR #72、DES-09 PR #86 和 DES-10 PR #89 已合并。三个 task packet 分别记录了独立 source review 和复查 finding。DES-11 五视角 handoff 在 [`artifacts/DES-11/`](../../artifacts/DES-11/README.md)；独立审查在 5ae88366f8c488af2181a3003a0fc45bd86726c8 通过。DES11-R2 已关闭，DES11-R1 为后续修正 Issue 路径的非阻断项。FONT-01 已单独通过。生产行为、真实辅助技术和学习者验证仍需各自证据。

1. REPO-02 可以先交付中性构建/浏览器 smoke shell；它不是已批准的游戏 UI，不得以此宣称设计完成。
2. ARC-04、VS-04 等不依赖视觉定稿的存储/领域工作可并行推进；所有玩家可见的 VS-01/02/05、模板 UI 和 journey 页面必须依赖 DES-11 与 FONT-01。
3. DES-08→DES-09→DES-10→DES-11 是 UI 签收链。任何阻断性 S1/S2 问题未关闭，或仓库源码与浏览器证据无法复现，都会阻断最终设计 handoff 和游戏界面实现。
4. QA-03 和后续浏览器测试必须检查生产 bundle/界面/DOM/可访问性树没有泄漏内部 workflow labels。自动扫描不能替代静态关系、时序、journey、流程和可移植性人工评审。
5. 每次设计产出要记录仓库源文件、revision、日期、视口、token/content 版本、运行命令及截图。用户必须能仅凭仓库证据理解行为。

## 当前设计预检快照（2026-12-06）

| 范围 | 当前发现 | 计划处置 |
|---|---|---|
| 方案/静态内容关系 | 三方向和共享 fixture 可见；Jalan Kata 是 agent 推荐。 | 保持候选状态，确认内容 ID 与运行时状态关系。 |
| 源文件/视觉 | 历史 Figma 显示有更改尚未同步；pre-release 日期、Hint 1/2 按钮、非到期 CTA、桌面 header 有明确缺陷。 | DES-08 从仓库源码复现并修复，截图交独立 reviewer。 |
| 时间/状态 | 非 MYT due、Day 30-with-backlog 尚无视觉变体。 | DES-09 把状态矩阵及时间向量视觉化，DES-10 连到具体 journey。 |
| 动态 journey | 42 个编号状态/注释画板不证明原型可点击。 | DES-10 用路径报告证明起点、动作、目的地与无死路。 |
| 响应式/访问 | 现有画板不能证明四视口全状态、200% zoom、reflow、safe-area、键盘/屏幕阅读器/减少动态或完整对比度通过。 | DES-09 提交设计态证据；ACC-01 另验真实实现。 |
| 字体/可移植性 | 规格写了字体栈，但精确二进制/hash/glyph coverage 尚未固定。 | FONT-01 在玩家可见 UI 开发前完成并独立审查。 |
| 用户状态边界 | 内部审核/候选发布状态不是学习体验。 | 所有 mock/组件只使用用户可理解的进度、due、保存和恢复状态；QA-03 增加泄漏检查。 |

## 评审范围声明

- 设计侧：信息层级、真实内容关系、到期/释放时间、首访至回流旅程、过程/交接、响应式、色彩与交互状态。
- 原型侧：仓库可编辑结构、规定视口、确定性点击路径和带版本的截图。
- 实现侧：由 VS/TPL/JOUR/REV/OFF/EXP/ACC/QA tasks 用本地应用与浏览器证据验证。设计审查不得冒称实现完成。
- 外部证据：真实用户偏好/效果、合格 Malay 编辑审校和授权权利仍需真实来源；没有样本就明确写不可用。

## 相关文档

- [Task backlog](03-task-backlog.md)
- [Roadmap](02-12-week-roadmap.md)
- [Design handoff](../design/DESIGN_HANDOFF.md) · [Historical Figma handoff](../design/FIGMA_HANDOFF.md)
- [Review protocol and log](05-review-protocol-and-log.md)
