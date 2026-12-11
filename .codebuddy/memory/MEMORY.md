# 项目记忆索引 — Random Destination Wheel

> 唯一权威入口。最后更新：2026-11-22。所有事实性结论均标注核验时间；与 [`docs/specification.md`](../../docs/specification.md) 冲突时以规范为准。
> 可信度标记：**A** = 当前代码核验；**B** = 历史工作日志（已交叉验证）；**C** = 待验证/背景传闻。

## 1. 主题索引

| 主题 | 文件 | 时效 | 可信度 |
| --- | --- | --- | --- |
| 项目身份与技术栈 | [`project-profile.md`](project-profile.md) | 2026-11-22 | A |
| 协作约定与用户偏好 | [`conventions.md`](conventions.md) | 2026-11-22 | A/B |
| 关键事件时间线 | [`timeline.md`](timeline.md) | 2026-11-22 | A/B |
| 未闭环问题索引 | [`open-issues.md`](open-issues.md) | 2026-11-22 | A |

## 2. 核心结论速览（2026-11-22 核验）

- 版本：应用 `3.5.0`、包名 `random-destination`、`package-lock.json` 与之同步；[A]
- 当前最高优先级差距：**行政区划仅两级、县级下钻必为空**（规范 G-01）；[A]
- 转盘落点、版本注入、安全头、依赖清理等 16 项修复已完成（见 `docs/tasks-done.md`）；[A]
- 本环境 `node_modules/.bin` 为空，`npm run lint/test/build` 需完整依赖环境执行；[A]
- 权威规范：`docs/specification.md`；任务状态：`docs/tasks.md`。[A]

## 3. 历史记录

- [`2026-06-29.md`](2026-06-29.md)：早期分支合并与目录重构（含后续修正说明）。
- [`2026-11-15.md`](2026-11-15.md)：全项目审查记录（含失效结论更正）。

> 旧路径 `.workbuddy/memory/` 已降级为归档指针，不再维护内容副本。
