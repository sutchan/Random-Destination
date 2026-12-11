# 关键事件时间线

> 核验时间：2026-11-22｜排序：倒序（最近在前）
> 可信度：A = 当前代码/文档核验；B = 历史工作日志（与当前状态交叉验证后保留）；C = 背景信息（未在代码中直接证实）

## 2026-11-22 [A]

- **文档整理**：重写 `docs/specification.md`、`docs/QUICK_REFERENCE.md`、`docs/WIREFRAME_SPEC.md`；统一术语/等级/数值；移除 v4.0.0、紫色主题、6.5s/20 色等失效内容；新增已知差距 G-01~G-10。
- **记忆重构**：建立 `.codebuddy/memory/` 主题索引；`.workbuddy/memory/` 降级为归档指针。

## 2026-11-15 [B→A 已更正]

- 全项目审查（只读）记录了多个问题；其中部分结论**已失效**，以当前代码为准：
  - 包名当时记为 `ai-studio-applet` → 现已为 `random-destination`；[A]
  - lock 失同步 → 现 `package-lock.json` root `3.5.0` 且与 `package.json` 一致；[A]
  - 限流取 XFF 首个 IP “写反” → 现 `getRateLimitKey` 正确取首段；[A]
  - “无 clean 脚本”仍属实（G-08）；[A]
- 仍然有效的结论：行政区划两级导致县级为空、三级下钻空态、i18n 硬编码、setState updater 副作用、localStorage 写入无 try/catch、manifest 路径错误等 → 已纳入规范 G-01~G-10。[A]

## 2026-11-08 [B]

- 依据审查报告完成 P0–P3 共 11 项修复：版本统一（3.5.0 单一源）、转盘落点归一化、依赖清理（移除 `@base-ui/react` / `@hookform/resolvers`、`eslint-config-next` 对齐 Next 15）、vitest 脚手架与 lint 关卡恢复、CSP 收紧与 HSTS、限流器 TTL、模型名可配置、README 去夸大与 PWA 产物清理、死代码清理、sitemap 锚点、共享 `Translation` 类型。
- 提交 `86fa183`（`fix: 代码审查修复与任务文档同步 (v3.5.0)`）为当前 HEAD。[A]

## 2026-06-29 [B]

- 合并两个 trae 分支：React 性能优化（motion SVG、dynamic import、memo、segment cache）与项目重构（PWA → `app/manifest.ts`、安全头、新图标、文档）。
- 清理旧位置组件与 git diff 冗余文件；包名从 `ai-studio-applet` 改为 `random-destination`。
- 历史日志中“移除 withPWA wrapper”的描述**与当前代码不符**：`next.config.ts` 仍使用 `withPWA(...)`；以代码为准。[A]

## 更早（背景）[C]

- 项目曾存在 v4.0.0 Purple Theme 设计分支与 `openspec/` 目录；当前工作树不含该重构，规范文档与 `docs/specification.md` 已迁至 `docs/`，视觉稿数值仅保留在 `docs/WIREFRAME_SPEC.md` 作历史参考。
