# BM Boleh 文档索引

本目录保存产品研究、体验/游戏设计、架构提案和 MVP 执行计划。内容会区分来源事实、假设、建议和审查状态。仓库另有一个中性的 PWA 冒烟框架；它不是已完成的游戏 UI 或学习者体验。

仓库根目录的 [ARCHITECTURE.md](../ARCHITECTURE.md) 定义静态 PWA 运行和部署边界；[AGENTS.md](../AGENTS.md) 定义 agent 的 Issue/PR 工作流。GitHub Actions 和 `main` 分支保护已实际配置并通过检查；设置证据见 [`artifacts/REPO-03/`](../artifacts/REPO-03/README.md)。Vercel 静态路由配置已在本地验证，但托管响应行为尚未核验；没有创建托管项目或部署，Production 发布仍需单独授权。

## 当前发布状态

当前 60 课候选已完成 [PACK-04 内容交接](../artifacts/PACK-04/README.md)和 [PACK-06 本地运行验证](../artifacts/PACK-06/README.md)，仅用于本地内部评估。公开 beta 为 **NOT READY / BLOCKED**。REL-03/04 对旧 30 课候选的结论保留为历史记录。GitHub 仓库和候选文件目前为公开可访问，原始内容的公开使用权尚未确立。合格马来语编辑、真实学习者研究/指标、真实辅助技术核验、托管交付核验及明确发布授权均缺失。不得将内部评审或校验和解释为这些批准。四个继承发现 `PACK02-R1` (S3)、`QA03-R1` (S3)、`QA03-R2` (S4)、`HOST01-R1` (S3) 仍为 deferred-open；没有部署、公开发布或内容分发授权。此索引和日志更新对应 [DOC-01 Issue #163](https://github.com/benyue1978/fun-withus-bm-boleh/issues/163)。

- [60 课首发范围与发布门槛](planning/launch-readiness.md) · [REL-05 发布准备台账](../artifacts/REL-05/README.md)
- [REL-01 内部候选及构建验证](../artifacts/REL-01/README.md) · [REL-02 独立发布评审](../artifacts/REL-02/README.md)
- [REL-03 public-beta 资格台账](../artifacts/REL-03/README.md) · [REL-04 内部最终接受](../artifacts/REL-04/README.md)
- [DOC-01 文档链接校验与证据](../artifacts/DOC-01/README.md)
- 精确 PR/merge、工件哈希、复核证据和验证命令见[评审日志第 24 节](planning/05-review-protocol-and-log.md#rel-release-decision-2026-12-16)。

公开仓库的漏洞私密报告、依赖告警、Dependabot 安全更新、secret scanning 与 push protection 的当前设置记录在 [`artifacts/REPO-01/`](../artifacts/REPO-01/README.md)。

当前 GitHub branch protection 已要求 PR 与严格的 `ci` 汇总检查。失败和跳过两种子任务的测试 PR 均验证为 `ci` 失败且 GitHub 阻止合并；临时测试 PR 已关闭，证据包通过独立复核并已合并，Issue #4 已关闭。REPO-01 security settings 已独立复核并通过 PR #17 合并；Issue #1 已关闭。

## 建议阅读顺序

1. [产品简报](../PRODUCT.md)：已知产品真相、目标与当前实施状态，并明确尚未验证的假设。
2. [学习者与产品简报](research/learner-brief.md)：DISC-01 的证据、假设、未知、首个产品任务与边界；明确没有直接学习者/市场证据。
   - [学习者访谈指南](research/learner-interview-guide.md)与[隐私/数据最小化说明](research/learner-research-privacy.md)：DISC-02 研究准备材料，不表示已招募或访谈。
   - [产品决策与成功假设](research/product-decisions.md)：DISC-04 将产品范围、假设、未知和待验证阈值分开记录，不是学习者研究结果。
3. [MVP 产品章程](planning/00-mvp-charter.md)：当前 60 课范围、假设和外部验证门槛，保留被取代的 30 课历史计划。
4. [Unedo 产品拆解与马来语迁移研究](research/unedo-product-teardown.md)：公开资料、素材来源/许可风险、产品机制与内容规模的研究底稿。
5. [可移植架构](planning/01-portable-architecture.md)：稳定 ID、JSON 内容包、时间/复习、存储接口、离线、导入导出与迁移方案。
   - [ARC-00 可移植 JSON 设计样例](../content/packs/arc-00-portable-sample.v0.json) 与 [边界图评审包](../artifacts/ARC-00/README.md)：区分只读 learner pack、内部 release manifest 与独立的本地 progress export。
   - [ARC-01 内容包 Schema v1 与验证证据](../artifacts/ARC-01/README.md)：固定 2020-12 Schema、离线 fixture/validator 与 learner projection allowlist；synthetic 结构有效不等于语言、权利或内容批准。
   - [ARC-02 v1.1.0 版本与交互契约](architecture/content-versioning-and-interactions.md)及[审查包](../artifacts/ARC-02/README.md)：保留 v1.0.0，按显式版本路由；四类交互使用 typed IDs，答案键与学习者内容投影分离，并记录兼容、迁移与快照校验边界。
   - [ARC-05 review-v1 时间与队列契约](architecture/review-v1.md)及 [ARC-05 复核包](../artifacts/ARC-05/README.md)：用注入 UTC 时间、IANA 时区/规则版本和确定性向量定义发行、复习、DST、设备时钟与版本撤回行为；这些仍是待学习者验证的假设。
   - [学习内容实体图与来源图谱](architecture/content-entity-graph.md)：DISC-05 的稳定 ID、关系方向/基数、Day 08 设计夹具边界、来源/权利与待定 schema 决策。
6. [12 周路线图](planning/02-12-week-roadmap.md)、[逐项验收 Backlog](planning/03-task-backlog.md)与[逐项 MVP 实施计划](planning/07-mvp-implementation-plan.md)：按代理能力角色分工，不假设真人团队人数；内容生成 skill、独立 agent 评审和内部候选发布闸门都是开发任务，每个任务都有产出、依赖和可核验证据。
7. [质量、发布与风险](planning/04-quality-release-and-risks.md)：内容/语言、静态关系、时间行为、用户旅程、可访问性、隐私和发布闸门。
8. [评审流程与记录](planning/05-review-protocol-and-log.md)：静态关系、动态时间、学习者旅程、制作交接、可移植性/无障碍五项视角，独立 reviewer 规则、首轮意见和复审状态。
9. [游戏界面备选稿](design/MVP_GAME_UI_CONCEPTS.md)：同一题目在三个视觉方向中的确切文案、关系图、七屏流程和评审标准；[Figma 可编辑稿](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-MVP-Game-UI-Concepts)是历史视觉源文件。当前验收见[设计交接](design/DESIGN_HANDOFF.md)。
10. [BM Boleh 设计策略](design/DESIGN_STRATEGY.md)：设计原则与长期设计流程的背景材料。
11. [BM Boleh 产品与引擎架构深化](design/PRODUCT_AND_ENGINE_ARCHITECTURE.md)：更广泛的平台和架构演进选项。
12. [BM Boleh 谜题系统设计](design/PUZZLE_SYSTEM_DESIGN.md)：题型、单题流程、判题/提示和内容审核的详细探索。
13. [用户提供的 AI 界面工程化研究全文](research/AI_UI_ENGINEERING_PRACTICES_2026.md)：完整原文存档；[应用说明](research/AI_UI_ENGINEERING_PRACTICES_2026_APPLIED.md)区分项目采用的方法和未核实陈述。
14. [Jalan Kata Design System](../DESIGN.md)：本轮提议的根目录设计约束与可移植交接基线；机器值在 [design token manifest](design/ui-design-tokens.json)。
15. [UI 重设计与学习者旅程](design/UX_REDESIGN_AND_LEARNER_JOURNEY.md)：新提案的产品流程、时间状态、关系 ID、原型路径与验收规则；[视觉参考](design/VISUAL_REFERENCES.md)记录迁移方式与禁止照搬项；[Figma handoff/frame 清单](design/FIGMA_HANDOFF.md)记录方案、画板 ID、同步状态与验证边界。
   - [学习者旅程与恢复契约](design/LEARNER_JOURNEY_MAP.md)及 [DES-01 复核包](../artifacts/DES-01/README.md)：明确静态关系、动态日期/复习状态和错误/离线恢复；属于设计契约，不是运行时或学习者验证证据。
16. [UI 重设计与验证计划](planning/06-ui-redesign-and-validation-plan.md)：每项工作都有独立产出、可核验条件和 reviewer。

## 决策优先级

- **MVP 交付范围与完成门槛：**以 `planning/00-mvp-charter.md` 为准。
- **可移植数据/运行契约与 12 周任务：**分别以 `planning/01-portable-architecture.md`、`planning/02-12-week-roadmap.md` 和 `planning/03-task-backlog.md` 为准。
- **运行/部署架构与 agent 工作流：**以仓库根目录 [ARCHITECTURE.md](../ARCHITECTURE.md) 和 [AGENTS.md](../AGENTS.md) 为准；MVP 是可移植的纯前端 PWA，不依赖 Railway 或数据库。GitHub Actions 与 `main` 分支保护已启用；Vercel 部署目标尚未授权上线。
- **界面视觉提案：**以根目录 `DESIGN.md`、`design/UX_REDESIGN_AND_LEARNER_JOURNEY.md` 和历史 [Figma 新页 `02 — Jalan Kata / Product Journey`](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-%E2%80%94-MVP-Game-UI-Concepts?node-id=35-119)为历史参考；当前验收以[设计交接](design/DESIGN_HANDOFF.md)为准。确切 frame ID 和历史验证边界见[handoff 清单](design/FIGMA_HANDOFF.md)。Jalan Kata 是待真实学习者比较的建议视觉，不是已确认品牌。`design/MVP_GAME_UI_CONCEPTS.md` 保留旧 A/B/C 视觉探索和 Day 08 fixture/历史截图；旧画板不再是当前视觉规格。数值 token 以 `design/ui-design-tokens.json` 为唯一机器权威。数据、时间、MVP 范围仍以章程和可移植架构为准。
- **其他设计/研究文件：**提供设计依据和更远期选项；如果旧提案与 MVP 章程不一致，以章程为首发范围，并在评审日志记下被收敛或推后的事项。
- **公开语言/文化发布：**agent 交叉审查与引用来源不能替代合格马来语编辑的批准；没有该批准时，只能标记内部 MVP/外部验证待完成。

## 维护约定

- 仓库内部用相对 Markdown 链接；外部研究链接靠近其支持的结论。
- 新增或调整设计/计划后同步更新本索引和评审日志。
- 评审分别记录静态内容关系、动态时间、学习者旅程、制作/交接过程、可移植性/可访问性；写明被检查的 artifact revision 和证据。
- 设计以仓库内可编辑源码、浏览器截图和交互验证为准。Figma 可选，无须订阅。内容、行为规则、token 数值、依赖与验收条件均须在仓库内记录。
- 新视觉提案与旧探索有冲突时，保留旧稿作为历史证据；以当前 UI journey 与设计 token manifest 作为新提案规格，不把未经学习者测试的 agent 推荐写成用户决策。
