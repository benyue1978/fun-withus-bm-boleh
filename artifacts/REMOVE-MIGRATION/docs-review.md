# #393 文档独立复核

复核者 `adjudicator`，文档作者 `blind_b`。检查 AGENTS、ARCHITECTURE、docs/architecture、docs/design 和 docs/planning 的工作树内容及差异。基线 `04a514498791d32183980c8d4b56a73a41fb4b08`，尚未冻结提交。复核时上述范围的 diff SHA-256 为 `ccd6c2e36fb7ae465b65cff558cc44368e95598e7597f00ca4bee50caab5b47a`。其他代理的并行修改不在该指纹内。

## 发现

- **RM393-D01 / S3 / 待修复**：`docs/planning/03-task-backlog.md` ARC-02B 行称 v1.0/v1.1 仍受支持，VS-07 行称读取 v1.0 文件。当前运行时只接受配置的 1.3 内容，进度导入仅接受 1.6；这两处未标为历史范围。将其改为历史验收描述或明确当前限制，复核这两行。
- **RM393-D02 / S3 / 待修复**：`docs/planning/launch-readiness.md` 的“当前范围”指向 PACK-04 和 REL-05 的精确候选及决定，但 `content/local-assembled-candidate.json` 已指向 LANG-FIX-02 候选。明确这些证据适用的历史版本，补充当前配置的清单引用；不得将旧候选的内部决定沿用为新候选批准。公开 beta、上线和部署仍需单独证据与授权。
- **RM393-D03 / S4 / 待复核**：`docs/architecture/content-versioning-and-interactions.md` 和 `docs/architecture/review-v1.md` 的历史说明已明确旧迁移示例不属于当前行为。保留历史证据合理；建议在旧表标题旁再标明历史，避免读者仅截取表格时误认支持迁移。

## 已检查

- AGENTS、ARCHITECTURE、进度导出说明及便携架构均说明当前格式、拒绝不支持的版本、预览冲突、离线恢复及不重新绑定内容。文档中没有指向已删除进度 schema 或兼容性测试的链接。
- 发布计划保留合格马来语编辑、公开权利、真实学习者、托管验证和单独上线授权。指标明确为假设，参与者数据不可用。未发现自动检查被表述为编辑批准或学习效果证明。
- 历史 review log 和历史规范仍有迁移术语，已有历史范围提示。上述判断为文档一致性审查，未验证真实学习效果、权利或托管状态。待作者修订后应按最新 diff 复查 D01–D03。

## 修订复核

基线不变，修订后相同范围的 diff SHA-256 为
`590a6600b0a39401830d7f0c5ad85cf07fb209200580c85a00814152fb981c00`。
计算命令为
`git diff --binary HEAD -- AGENTS.md ARCHITECTURE.md docs/architecture docs/design docs/planning | shasum -a 256`。

- **D01 / 已解决**：ARC-02B 将旧内容版本限定为历史设计证据；VS-07 明确当前格式及拒绝其他格式。
- **D02 / 已解决**：发布说明单列 LANG-FIX-02 1.3.2，链接候选清单。清单版本与当前配置一致，旧 PACK-04 和 REL-05 标为历史且明确不适用于当前候选。公开批准仍未取得。
- **D03 / 接受**：两份规范均在相关表格之前明确历史范围及当前拒绝行为。旧表保留用于追溯，单独摘录时仍需附历史说明。

以上为工作树文档复核，未对语言质量、权利或真实学习效果作批准。

## 最后范围复核

最新文档范围 diff SHA-256 为
`1a6f78238837823e0b115cb97fc68dd9fe4720eb9f8b41503d96006c1cf77be1`。
`docs/architecture/learner-feedback-and-hints-v1.2.md` 与 HEAD 完全一致，
保留内容审计所绑定的历史字节。

- 已检查删除的 ARC02/ARC02B 生成脚本及 npm 命令名。活跃脚本、CI 和
  package.json 未发现引用。仅在历史计划
  `docs/superpowers/plans/2026-12-15-arc-02b-hints-feedback.md` 中保留原任务描述。
- 静态 schema fixtures 仍保留；`pnpm schema:validate` 通过，包括历史
  v1.2 与 v1.0 fixture。此验证覆盖静态契约，未证明旧格式可由当前学习者运行时使用。
- D01–D03 的上述复核结论保持有效。未发现此次删除造成当前候选构建或
  当前进度导入功能的直接脚本依赖；完整构建和 CI 结果另行记录。
