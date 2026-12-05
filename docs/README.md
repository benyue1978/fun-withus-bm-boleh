# BM Boleh 文档索引

本目录保存产品研究、体验/游戏设计、架构提案和 MVP 执行计划。内容会区分来源事实、假设、建议和审查状态。当前仓库没有应用源码，因此执行计划里的实现任务是未来工作规格，不代表已经实现或验证。

## 建议阅读顺序

1. [Unedo 产品拆解与马来语迁移研究](research/unedo-product-teardown.md)：公开资料、素材来源/许可风险、产品机制与内容规模的研究底稿。
2. [MVP 产品章程](planning/00-mvp-charter.md)：30 天首发范围、明确假设、时序、外部验证门槛和完成定义。
3. [游戏界面备选稿](design/MVP_GAME_UI_CONCEPTS.md)：同一题目在三个视觉方向中的确切文案、关系图、七屏流程和评审标准；[Figma 可编辑稿](https://www.figma.com/design/cwUY3KdHl2cvPVztpe6Vu7/BM-Boleh-MVP-Game-UI-Concepts)是视觉源文件。
4. [可移植架构](planning/01-portable-architecture.md)：稳定 ID、JSON 内容包、时间/复习、存储接口、离线、导入导出与迁移方案。
5. [12 周路线图](planning/02-12-week-roadmap.md)与[逐项验收 Backlog](planning/03-task-backlog.md)：按代理能力角色分工，不假设真人团队人数；每个任务都有产出、依赖和可核验证据。
6. [质量、发布与风险](planning/04-quality-release-and-risks.md)：内容/语言、静态关系、时间行为、用户旅程、可访问性、隐私和发布闸门。
7. [评审流程与记录](planning/05-review-protocol-and-log.md)：静态关系、动态时间、学习者旅程、制作交接、可移植性/无障碍五项视角，独立 reviewer 规则、首轮意见和复审状态。
8. [BM Boleh 设计策略](design/DESIGN_STRATEGY.md)：设计原则与长期设计流程的背景材料。
9. [BM Boleh 产品与引擎架构深化](design/PRODUCT_AND_ENGINE_ARCHITECTURE.md)：更广泛的平台和架构演进选项。
10. [BM Boleh 谜题系统设计](design/PUZZLE_SYSTEM_DESIGN.md)：题型、单题流程、判题/提示和内容审核的详细探索。

## 决策优先级

- **MVP 交付范围与完成门槛：**以 `planning/00-mvp-charter.md` 为准。
- **可移植数据/运行契约与 12 周任务：**分别以 `planning/01-portable-architecture.md`、`planning/02-12-week-roadmap.md` 和 `planning/03-task-backlog.md` 为准。
- **界面原型与方案对比：**以 `design/MVP_GAME_UI_CONCEPTS.md` 及其 Figma 文件为准。三个方向都仍是候选稿，没有通过真实目标用户验证，也没有最终定稿。
- **其他设计/研究文件：**提供设计依据和更远期选项；如果旧提案与 MVP 章程不一致，以章程为首发范围，并在评审日志记下被收敛或推后的事项。
- **公开语言/文化发布：**agent 交叉审查与引用来源不能替代合格马来语编辑的批准；没有该批准时，只能标记内部 MVP/外部验证待完成。

## 维护约定

- 仓库内部用相对 Markdown 链接；外部研究链接靠近其支持的结论。
- 新增或调整设计/计划后同步更新本索引和评审日志。
- 评审分别记录静态内容关系、动态时间、学习者旅程、制作/交接过程、可移植性/可访问性；写明被检查的 artifact revision 和证据。
- Figma 用于可编辑视觉方案；内容、行为规则、token 数值、依赖与验收条件也必须有仓库内文本记录。
