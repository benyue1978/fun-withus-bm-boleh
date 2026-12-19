# #393 运行时与发布边界独立复核

复核者 `adjudicator`，复核基线 `04a514498791d32183980c8d4b56a73a41fb4b08`，
冻结版本 `1e892197c000b97afbeffc70037dab32b27f680c`。范围为候选激活、
运行时内容绑定、时间和旅程、发布边界、文档与历史生成器删除。本人参与了
进度存储实现，故不将本记录作为该部分的独立批准。

## 结论与范围

- **静态与过程 / 接受**：`scripts/production-pack.mjs` 将本地候选限制为固定清单
  SHA-256、固定文件集合和内容校验和，逐文件验哈希并检查投影与评估器绑定；
  缺失或变更会失败。默认配置指向 LANG-FIX-02 1.3.2。
  `vite.config.ts` 使用同一候选的形态和对话描述。候选重建检查和公开构建门测试通过。
- **时间与旅程 / 接受**：`daily-journey.ts` 使用高水位时间，个人进度只计算
  精确版本和校验和绑定的会话及正确题目，版本冲突不计分。故事开放也要求同版本。
  `journey-overview.ts` 使用个人推进，复习队列来自持久化时钟与历史。
  时间向量及旅程专项测试通过。
- **运行时与可移植性 / 接受**：`runtime-evaluation.ts` 仅导出 v1.3 绑定，
  移除跨版本重绑定路径。当前进度导入拒绝非 1.6，保存要求校验和。
  浏览器专项覆盖离线、冲突、恢复和导入。本人参与了存储代码，需由其他
  reviewer 对该部分独立复核。
- **历史资料 / 接受**：旧 ARC02 生成器及 npm 入口已移除，活跃代码和 CI
  无引用；静态契约 fixtures 和审计绑定的历史文档保留。
  当前候选与历史 REL-05 决定明确区分。
- **公开边界 / 接受**：本地候选拒绝 Vercel 环境。公开构建另经
  `scripts/public-release.mjs` 的授权、编辑、权利及其他门槛；测试中的
  合成授权不构成真实批准。文档将学习指标列为待验证，未授权上线。

## 核查与限制

`node scripts/build-lang-fix-02.mjs --check`、
`node scripts/rev01-vectors.mjs --check`、
`node --test tests/production-pack.test.mjs tests/public-release-build.test.mjs`
及 `pnpm exec vitest run tests/daily-journey.test.ts tests/runtime-public.test.ts tests/internal-content-journey.test.ts`
均通过。静态 schema 验证通过。公开门测试使用合成数据，不能证明真实编辑、
权利、学习者或托管验证已完成。

**RM393-R01 / S4 / 待决定**：冻结版本仍有 v1.2 的
`src/domain/puzzle-attempt.ts`、`response-evaluator.ts` 及其旧组件和测试工具。
当前生产路由未引用它们，主要服务历史组件测试。未发现它们实现进度迁移。
若要求移除一切历史执行 API，可另行清理；保留静态历史契约和证据仍有价值。

冻结后针对浏览器全量运行发现的旧 fixture/开发路由问题，已修复
context-persistence、puzzle-progress、offline-recovery 的测试输入和路由。
默认 Playwright 配置专项运行 17 项通过。其他路由由运行时作者处理；
上述专项修订属于冻结版本之后，须重新运行完整 CI。
