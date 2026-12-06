# BM Boleh UI 重设计与学习者旅程

> **状态：**按本轮界面重做提出的设计规格；建议视觉方向为“Jalan Kata 路线任务”，还未经过真实学习者概念测试、合格马来语编辑审校或产品代码实现。它取代旧 A/B/C 画板作为当前视觉提案，但不改变 fixture、MVP 功能和时间权威来源。[产品章程](../planning/00-mvp-charter.md)及[可移植架构](../planning/01-portable-architecture.md)仍是范围、数据、学习状态和时间规则的权威文件。

## 目标

把 BM Boleh 从一组独立答题屏改成一段可理解、可继续、能恢复的语言任务：玩家先知道今天能做什么，进入一个具体生活场景，做出语言选择，看懂表达为什么合适，再在短文里遇到同一学习目标、保存词句，之后在不同情境中再次使用。游戏感来自移动、选择、解锁的真实内容路线；学习价值来自语境和解释。不要添加积分、连续签到或必须清空的积压任务。

## 方案比较

| 方向 | 可看到的核心画面 | 强项 | 代价 | 决策 |
|---|---|---|---|---|
| A. Jalan Kata 路线任务 | 一条穿过街区的路线串起交通、饮食、校园、工作和日常服务；当前点成为一张可操作的任务票，语言对象就在路边对话里出现。 | 把路线进度、场景和解锁变成玩法；可随 30 天包继续增加地点；不依赖人物插画或分数。 | 需要把地图节点与 edition ID 精确绑定；不能画成装饰性假地图。 | 推荐方向；按下文完整屏幕/状态契约制作主流程和分支，不限屏幕数量。 |
| B. City Signal 街机 | 高对比城市告示牌和快速回合面板，强调短时挑战和节奏。 | 首屏冲击强、快速再玩直观。 | 容易滑向通用街机/排行榜，阅读与错误解释容易被挤压。 | 保留为候选视觉，不作为完整流程方向。 |
| C. Pocket Quest Log 任务手册 | 用收集的车票/短笺、文字叙事和行程印记表现学习记录。 | 适合 Spark 长文和保存词句；数据易导出。 | 视觉可能退回阅读应用，答题玩法弱；与旧版 Editorial Field Notes 重叠。 | 保留为候选视觉，不作为完整流程方向。 |

三种方向必须使用同一个内容 fixture 比较。选择 A 是本轮设计判断，不是用户偏好研究结果。Figma 先展示方向对照，再制作 A 的完整状态稿；若真实学习者测试显著偏好其他方向，应保留内容/时间契约并重新检查视觉提案。设计参考和禁止照搬项记录在[视觉参考](./VISUAL_REFERENCES.md)。本轮权威视觉稿位于现有 Figma 文件的新页面 [`02 — Jalan Kata / Product Journey`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=35-119)；[handoff/frame 清单](./FIGMA_HANDOFF.md)列出状态组、ID 和限制。旧 `Page 1` 仅用于历史方向探索。Figma 当前显示待重连同步状态，因此云端持久化尚未确认。

## 视觉方向：Jalan Kata

- **一句话：**跟着路线发现马来语在日常生活里怎么用。
- **记忆点：**街区路线从 Today 延伸到任务场景；进度点、路牌、对话和复习地点都对应真实内容。主操作使用太阳黄，背景是清爽薄荷色，深墨文字保持阅读清晰。
- **调性：**有动作、有地方感、有成年人可读的编辑秩序；不是儿童角色游戏，不是课程 SaaS 仪表盘。
- **字体：**Barlow Condensed 用作短标题与路线牌；Karla 用于正文、选项和解释。指定 fallback 与实现审查见根目录 DESIGN.md。
- **层级：**今日任务 → 场景 → 问题和选项 → 解释 → Spark → 保存与复习。每屏只保留一个主要动作。
- **动效：**任务开始时路线聚焦当前站；选择时边框/图标明确变化；提交后反馈进入视线。没有持续漂浮、卡片上浮和自动滚动动画。减少动态模式仍完整表达状态。
- **token 数据：**语义颜色、尺寸、字体授权与状态记录在[ui-design-tokens.json](./ui-design-tokens.json)；Figma 不作为唯一规范。

## 共享内容 fixture 和关系图

使用[游戏界面备选稿](./MVP_GAME_UI_CONCEPTS.md)中的 Day 08 kopitiam fixture：学习目标是外带语境中的 bungkus。设计中固定同一道题、选项顺序、解释、Spark 片段、保存目标和复习新语境，使不同视觉方向只比较体验表达，不偷换任务难度。所有马来语 copy 继续标注为编辑待审。

**静态内容关系（内容包中存在的实体）：**

```mermaid
flowchart LR
  E[edition-08] --> P[edition-08-puzzle-01]
  P --> S[edition-08-puzzle-01-step-01]
  S --> O1[Option A · target candidate]
  S --> O2[Option B · distractor]
  S --> O3[Option C · distractor]
  S --> T[lex-bm-bungkus-001]
  E --> X[spark-08]
  X --> H[highlight-08-01 / HighlightRef]
  H --> T
  E --> RP[ReviewPrompt · review-08-01]
  RP[ReviewPrompt · review-08-01] --> T
```

**学习者运行状态关系（用户作答/保存后产生）：**

```mermaid
flowchart LR
  A[attempt-…] --> S[edition-08-puzzle-01-step-01]
  A --> AV[answerVariantId · selected from content pack]
  AV --> S
  U[SavedTarget] --> T[lex-bm-bungkus-001]
  RS[ReviewSchedule] --> RP[ReviewPrompt · review-08-01]
  RE[ReviewEvent] --> RS
```

两张图分开表示内容定义和用户状态。Spark 由 Edition 引用，与 Puzzle 同级，不是 Puzzle 子实体。共享 fixture 已明确 prompt ID `review-08-01`；类型标签写成 ReviewPrompt，不在 ID 前拼接另一套命名。图中的 Option A/B/C 是共享 fixture 的候选项标签，尚不宣称其稳定选项 ID；落入内容包时必须按架构分配 Option/AnswerVariant ID。用户的 puzzle 作答由 Attempt 记录所选 answerVariantId、outcome 与 answeredAt；架构没有独立 AnswerEvent 表。不能把 answer option 或 review prompt 当作运行事件。一个或多个各有稳定 ID 的 HighlightRef 指向一个 target 和 Spark 正文范围；保存关系也指向 canonical target。Pocket/保存短语是 UI 标签，不另造 SavedPhrase 存储模型。Figma 的层名不是数据主键。完成状态应由产品规则推导，不能靠界面累计一个来源不清楚的数字。

## 核心旅程和界面契约

| 屏幕 | 玩家要完成什么 | 必须显示/操作 | 主要动作及离开条件 |
|---|---|---|---|
| Research consent / external study only | 知道研究记录哪些事件、保存多久、如何撤回。 | study-assigned pseudonymous participant code、consent version/time、字段/保留说明；不是普通产品 onboarding。 | 只有同意记录已写入本机后才记录研究事件；拒绝时正常使用 app 但不开事件记录；撤回会清除本机研究事件。 |
| Pre-release / first open | 了解 pack 何时开放；不会误以为当前已有可玩的未来题目。 | Pack 开始日期、路线说明、不可开始的 upcoming stop；不出现可进入 Puzzle 的主 CTA。 | “See the route”打开 Route/Archive 说明；等首个发行时间后 Today 才可进入任务。 |
| Today / first run after release | 知道这是一段可以从当前已发布 edition 开始的路线。 | 当前 edition、简短价值说明、今天一项真实任务、路线预览、实际 due count（如有）、无连续签到压力提示。 | “Start today’s route”进入任务；第一次打开不强迫过长 onboarding。 |
| Today / returning | 选择今天内容或恢复旧进度。 | 当前 Day N、日历日期、完成步数、due 复习数、最早未完成 edition 的 catch-up 路径。 | “Continue today”优先；旧内容始终可选，不阻挡新内容。 |
| Route / archive | 查找已发布地点与内容历史。 | 已发布、当前、未开放的 edition 状态；完整度来自 progress store；不按用户本地日期错排 Day N。 | 选任一已发布 edition；未来日期不可进入 puzzle。 |
| Puzzle | 在真实场景中选择自然表达。 | 场景、问题、三个真实选项、五步中的当前位置、可选两级提示、返回/退出。 | 未选择时提交禁用；选择后可修改；提交进入 feedback。 |
| Feedback | 理解选择与正确表达的语义/语用差异。 | 正误用文字说明；目标词；针对所选干扰项的解释；若已提示则说明。 | “Continue to the story”进入同一目标的 Spark，不跳到与目标无关的奖励页。 |
| Spark / save | 在短文上下文中认出并保存目标表达。 | 180–250 词长文在后续内容阶段提供；高亮绑定目标 ID；查看简释；Save/Undo/已保存/保存失败。 | 只有本地仓库确认后显示已保存；继续可回 Today 或查看复习预期。 |
| Edition complete | 知道这一期完成、保存了什么、下一步可做什么。 | 五步及 Spark 完成条件；保存数量取自实际状态；下次复习按规则计算；下一 edition 或退出。 | “Back to today”或前往 Review，不强制立即复习。 |
| Review / due | 在新语境中再次回忆表达。 | 队列最早到期优先，一次一条新语境 prompt，位置/剩余数、当地到期时间、defer today。 | 答案后看解释并更新 schedule；错误或使用提示按 review-v1 规则安排重试。 |
| Review / empty | 知道现在没有待复习项目。 | 清楚说明 no items due、已保存短语入口和 Today 入口；不假造紧迫感。 | 去 Today 或打开 Pocket，不留空白死路。 |
| Offline / pending save | 弱网或断网时保留答案并恢复。 | 离线状态、待保存或保存失败的事实、已保留的选择、重试操作。 | Retry 后只有确认成功才改为 saved/completed。已写入本地 `pendingActions` journal 的动作，刷新后恢复 pending 并可重试；已确认的进度仍显示 saved/completed。若 journal 写入本身未确认，草稿只在当前内存中，必须提示刷新/关闭可能丢失，并提供当前会话内重试。 |
| Research export / withdrawal (external study only) | 选择是否提供已同意的研究事件，或撤回并删除本机事件。 | 导出前显示 `research-events-v1.json` 范围和文件离开设备后的保留说明；与 progress export 分开。 | 用户明确下载才导出；撤回后停止记录并清除本机研究日志；没有同意/导出时相关 metrics 标记 unavailable。 |

主导航建议为 Today、Route、Review、Pocket。Pocket 聚合保存的短语；Route 包含 Archive；任何导航重命名都要同步文案、Figma 和实现，不新造重复入口。

## 时间和状态矩阵

| 时刻/事件 | 今日页 | 路线 | 复习/记录 |
|---|---|---|---|
| Pack 首次发布前 | 显示 pack 开始日期/准备状态，不显示可以抢跑的 Puzzle 主按钮。 | 已发布状态为空或只有内容说明；未来 edition 不可玩。 | 不展示虚构 due 项。[章程 §Time rules](../planning/00-mvp-charter.md#time-rules-and-return-behavior)；[架构 §5](../planning/01-portable-architecture.md#5-time-and-review-contract)。 |
| Day N 发布边界前一毫秒 | 仍为 Day N−1；不泄漏未来内容。 | Day N 仍标 upcoming。 | 既有 due schedule 不因内容发布重写。[架构 §5](../planning/01-portable-architecture.md#5-time-and-review-contract)。 |
| Pack 时区到达本地 00:00 | 展示新的 Day N，即使 learner profile timezone 不是 KL；日期标签明确区分 edition Day 和当地日历。 | 当前 stop 变为可用。 | Review 使用保存的 profile timezone 展示日期/时间。[架构 §5](../planning/01-portable-architecture.md#5-time-and-review-contract)。 |
| 2027-02-09 05:00 MYT fixture | 显示 DAY 09/30 和 9 Feb 2027；若在其他 timezone，另显示 profile-local due instant。 | Day 08 的来源日期保持 8 Feb 2027。 | 旧版队列保留 5 条 oldest-first，Day 08 transfer item 是首条；这是静态 fixture，不代表真实用户数据。[架构 §5 队列向量](../planning/01-portable-architecture.md#5-time-and-review-contract)。 |
| 用户错过多天 | 当前 edition 和 oldest-incomplete 都可操作；可直接开始今天，不要求清空 backlog。 | 旧 stop 标记 incomplete，可进入任何已发布期。 | overdue item 标为 due；defer 不抹除历史。[章程 §Time rules](../planning/00-mvp-charter.md#time-rules-and-return-behavior)；[架构 §5](../planning/01-portable-architecture.md#5-time-and-review-contract)。 |
| 离线打开/保存失败 | 缓存内容可继续使用；状态说明何时有未确认写入。 | 已下载/缓存与未下载状态要区分。 | 保留 answer 和 save 操作；重连后显示 retry/result。[架构 §6](../planning/01-portable-architecture.md#6-progress-and-offline-contract)。 |
| 时区切换 | Pack 的 Day N 不重排；当前 issue date 保持固定。 | 历史日期/版次不被改写。 | 绝对 dueAt 不重算，使用当前 profile timezone 格式化显示日期。[章程 §Time rules](../planning/00-mvp-charter.md#time-rules-and-return-behavior)；[架构 §5](../planning/01-portable-architecture.md#5-time-and-review-contract)。 |
| Day 30 已完成但较早 edition 未完成 | 显示 oldest-incomplete catch-up，不显示 pack complete。 | 30 天历史和未完成项仍可发现。 | 复习、Pocket、Archive 可继续使用。[架构 §5](../planning/01-portable-architecture.md#5-time-and-review-contract)。 |

所有具体规则以产品章程中的 pack timezone、dueAt、deferUntil、effectiveNow、completion 和 timezone change 定义为准；可复放的调度输入/输出、review-v1 和规则版本以[架构 §5](../planning/01-portable-architecture.md#5-time-and-review-contract)为准。原型内的日期仅作为确定性 design fixture，不是现在时间、真实账号记录或上市承诺。现有 Figma 只画出默认 MYT 的 Day 09 due 队列、17:00 defer/20:00 return 等状态；非 MYT profile-local due 和 Day 30 已完成但更早 edition 未完成，当前仍是文档向量，没有对应的视觉变体或运行证据。

## 过程和职责交接

每个界面工作包都要有：输入 fixture IDs、Figma frame 名称/ID/视口、仓库中的 copy/行为出处、导出截图、reviewer、finding ID、修复和同 reviewer recheck。产出文件要让实现 agent 可以离开 Figma 继续工作；Figma 文件不可作为唯一的行为规格、时间算法或内容数据库。当前 Figma 状态稿和画板索引见[handoff 清单](./FIGMA_HANDOFF.md)；当前截图检视不等于带日期的导出、原型点击路径或云端同步确认。

协作顺序：设计 agent 提交 frame → 静态关系 reviewer 检查 ID/数据链 → 时间 reviewer 检查日期边界与回流 → 旅程 reviewer 走完首次、错答、复习和恢复流程 → 可移植性/无障碍 reviewer 检查 tokens/尺寸/交接 → 作者修正 → 同一 reviewer 复核作者的修复；不得作者自批。

**原型验收目标（当前未完成）：**Figma Prototype 应提供五个可点选 flow starting point，并标注各自 fixture：① pack 发布前首次进入（只看路线，无 Puzzle CTA）；② Day 08 发布后的 released first run；③ Day 09 returning/catch-up（5 条 due 和最早未完成内容）；④独立单条 due-item 测试 fixture（只验证答完唯一一条后显示 empty，不替代 Day 09 五条队列）；⑤ offline/pending-save recovery。至少测试以下路径且没有死路：released first run → Puzzle → incorrect feedback → retry → correct feedback → Spark unsaved → saved → edition complete；hint open → submit → hinted feedback；offline save failure → pending recovery → retry success → saved；单条 due review → answered → empty queue；五条 Day 09 队列答完首条后仍显示 4 条 due、位置 2/5；returning Today → Route/Archive → oldest incomplete edition → Puzzle。另需加入非 MYT profile-local due 与 Day 30-complete-with-backlog 状态变体，或把视觉验收范围明确限制到默认 MYT 状态并把这两项留作规格向量。所有完整状态和分支以本文件屏幕契约为准，不再称“七屏”。Pre-release 起点只允许查看路线，不得连到未来 Puzzle。交互连接验证的是原型跳转，不证明本地存储、设备时钟或真实学习行为。

## 可移植性约定

- 所有机器可读 token 数值唯一以[ui-design-tokens.json](./ui-design-tokens.json)为准；根目录 DESIGN.md 解释语义、用法和无障碍约束。文档示例与 manifest 不一致时，manifest 胜出并需修作文档。MVP CSS/PWA 用 CSS px 与语义变量，保留原 token 名和值。未来 iOS/Android adapter 仅是后续平台映射方向，MVP 不承诺 native portability；pt/dp、动态字体缩放和 safe-area 映射须在 native 决策前另定，不能按 1:1 换算。
- 页面 copy、稳定内容 ID、答题/反馈/保存/时间行为引用仓库文档与 JSON schema；不得只写进 Figma text layer。
- 按 320/390/768/1440 CSS px 记录内容顺序、伸缩规则、滚动和浏览器 safe-area；MVP 验证 200% browser zoom 与文字重排；UI 不绑定 Figma page coordinate。
- Figma 只承载可编辑视觉层和原型关系；重复选项、按钮、路线点作为组件实例，不能用整页位图伪装编辑稿。
- 图像/字体依赖记录来源、许可证和 fallback；无外部插画也能读懂场景和完成任务。
- 运行时层不依赖 Figma、Tailwind、远端 CDN 或在线 AI 才可显示已发布题目。

## 验收证据

1. Figma 中方向对比画板和推荐方向的全部屏幕/状态契约（含发布前、首访、回流、错答/重试、提示、保存失败、复习与恢复分支）可编辑并引用共享 fixture。
2. 320、390、768、1440 px 的关键布局无截断、溢出、遮挡；至少完整检查 320/390 的 Puzzle 和 390/1440 的 Today/Review。
3. 记录根目录 DESIGN.md 六组语义颜色的指定组合的未四舍五入对比计算，并对实际可见 text/control/state pair 做独立核查；所有状态不只靠颜色。
4. Figma 可点 prototype 按钮覆盖 first run、错答、hint、save error/retry、return/catch-up、due/empty 等路径；每个核心任务都能指出入口、下一步、可退出位置、恢复方式和完成触发条件。timezone change、Day 30 完成-with-backlog 作为状态规格向量验证，不把静态画板冒称为可运行日历/本地存储。
5. 记录无法由 Figma 原型证明的内容，包括真实键盘焦点顺序、屏幕阅读器播报、200% zoom、实际 IndexedDB durability、设备时钟变更和真实学习者理解；这些进入后续实现/backlog，而不是冒称通过。
6. 完成五视角独立 agent review 和修复后 recheck。外部学习者或合格编辑未参与时，明示外部验证待完成。

## 当前设计验证状态（2026-12-06）

- **已完成（规格层）：**三方向共享 fixture 比较；静态关系图、Edition/Spark/Highlight/ReviewPrompt 关系；首访、错答/重试、提示、保存/失败、due/empty、catch-up/offline 的内容和时间合同；320/390/768/1440 CSS px 画板计划。静态关系、时间向量、学习者旅程、handoff 与可移植性由独立 agents 复审，结论和未决 finding 见[评审日志 §11](../planning/05-review-protocol-and-log.md#11-jalan-kata-current-design-review-2026-12-06)。
- **已在 Figma 页面可见：**三方向对照板和 42 个编号状态/注释画板；高保真主流程和不同视口/时间分支画板索引见[FIGMA_HANDOFF.md](./FIGMA_HANDOFF.md)。已检视部分 320/390/768/1440 布局，但没有把完整截图导出并提交到仓库。
- **未通过/未验证：**Figma 状态栏显示待重连同步，不能确认云端持久化；5 个 flow start 与点击连线没有通过 Figma Prototype 运行；默认 MYT 以外时区和 Day 30-with-backlog 没有独立视觉变体；已记录的日期、提示态 CTA、完成页 CTA 和桌面导航重叠仍需修正；没有真实浏览器实现、键盘/读屏/200% zoom 运行证据、合格编辑签字或真实学习者测试。
- **结论：**当前交付是完整的可移植设计提案与状态图，不是已验收的可点原型、云端已同步稿或 MVP 实现。对外/实现交接前必须关闭 §11 与 `FIGMA_HANDOFF.md` 的 S2 项。
