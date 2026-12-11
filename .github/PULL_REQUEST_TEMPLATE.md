<!--
本模板用于 Random Destination Wheel 的 Pull Request。
删除本注释不影响功能，但请保留清单项以便评审逐项核对。
-->

## 变更类型

- [ ] 修复（`fix`）
- [ ] 新功能（`feat`）
- [ ] 重构（`refactor`，无功能变更）
- [ ] 文档（`docs`）
- [ ] 构建 / 依赖 / 配置（`chore`）
- [ ] 性能（`perf`）
- [ ] 测试（`test`）

## 关联 Issue

<!-- 填写 `Closes #123` 或说明对应任务 ID（见 docs/tasks.md） -->

Closes #

## 变更总结

<!-- 简明说明改了什么、为什么改 -->

## 动机与背景

<!-- 为什么需要这次改动，关联的问题或任务 -->

## 测试说明

<!-- 必填：实际执行的命令与结果，不要写「应该没问题」 -->

```
npm run lint
npm run test
npm run build
```

- [ ] 已在完整依赖环境执行上述命令并通过

## 影响面确认

- [ ] 未改动公开导出契约（`app/lib` 的对外接口、API 响应结构保持稳定）
- [ ] 用户可见文案已同步 `app/locales/zh-CN.ts` 与 `app/locales/en.ts`，两语言键一一对应
- [ ] 新增关键 DOM 元素已加 kebab-case 语义 ID，且已同步到 `docs/specification.md` 附录
- [ ] 未新增硬编码版本号（版本统一由 `package.json#version` 经 `next.config.ts` 注入）
- [ ] 未在前端暴露 `GEMINI_API_KEY` 等服务端变量，未在日志中输出敏感信息
- [ ] 单个源文件未超过 200 行；如超过，已按职责拆分

## 版本号与文档同步

- [ ] 已将 `package.json#version` 升级一次最小版本号（修复/文档/重构 = patch，新功能 = minor，破坏性变更 = major）
- [ ] 已同步 `package-lock.json`（root）、`app/lib/version.ts` 兜底值、README 版本标题
- [ ] 已在 `CHANGELOG.md` 新增对应版本小节
- [ ] 已更新 `docs/` 中声明的版本基线（仅涉及本次改动范围）
- [ ] 仅更新了本次实际改动文件的文件头版本注释，未做全仓库批量刷写
- [ ] 涉及规范、术语、数据结构变更时，已同步 `docs/specification.md`
- [ ] 新增或完成任务已登记到 `docs/tasks.md`（完成后移入 `docs/tasks-done.md`）

## 界面变更

<!-- 若涉及 UI 变更，附前后截图或录屏；纯后端/文档改动可留空 -->

- 变更前：
- 变更后：

## 破坏性变更

<!-- 无则填「无」 -->

无
