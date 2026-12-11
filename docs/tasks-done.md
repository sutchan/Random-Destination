# 已完成任务归档

> 本文件归档已经实现/达标的任务（来自审查报告"亮点"与本轮修复）。
> 最后更新：2026-12-11

## 已达标项（审查基线）
- [x] **D-01** XSS 防护达标（归档 2026-11-08）：AI `intro` 经 React 转义，`link` 经 `URL` 协议校验。
- [x] **D-02** API 密钥隔离达标（归档 2026-11-08）：`GEMINI_API_KEY` 仅服务端读取。
- [x] **D-03** 语义化 id 体系达标（归档 2026-11-08）：`app-container`/`main-content`/`wheel-*`/`btn-*`/`settings-sheet` 等。
- [x] **D-04** 性能优化达标（归档 2026-11-08）：confetti 动态导入、`ssr:false` 组件、`React.memo`、段缓存、`useCallback`/`useMemo`。
- [x] **D-05** API 输入校验与限流达标（归档 2026-11-08）：`location` 类型+长度+清洗、10/min 限流。

## 本轮已完成的实现任务（2026-11-08）
- [x] **T-01** 版本统一：确立 `package.json` 为权威源（3.5.0），页脚注入 `VERSION_LABEL`，README/CHANGELOG 对齐，CHANGELOG 修序。
- [x] **T-02** 转盘落点修复：`app/lib/wheel-math.ts#computeTargetRotation` 归一化落点，附单测。
- [x] **T-03** 依赖清理：移除 `@base-ui/react`、`@hookform/resolvers`；`eslint-config-next` 对齐 Next 15。
- [x] **T-04** 测试脚手架 + lint 关卡：`vitest` + `test` 脚本 + `wheel-math.test.ts`；`ignoreDuringBuilds: false`（验证待 `npm install`）。
- [x] **T-05** CSP 收紧 + HSTS：移除 `unsafe-eval`，`connect-src` 仅 `self`，补 `Strict-Transport-Security`。
- [x] **T-06** 限流器 TTL 清理 + 取首个 IP。
- [x] **T-07** 模型名可配置（`GEMINI_MODEL`）+ 解析后字段校验。
- [x] **T-08** README 去夸大 + 清理提交型 PWA 产物（sw.js 入 gitignore、删 public/manifest.json、移除 picsum remotePatterns）。
- [x] **T-09** 死代码清理：`use-mobile.ts` 删除；WinnerCard `onClose`/`t.close` 与 locale 冗余键移除。
- [x] **T-10** sitemap 锚点修正为真实 id。
- [x] **T-11** 抽取共享 `Translation` 类型，组件 props 复用。
- [x] **T-12** 依赖卫生：移除 `firebase-tools`/`autoprefixer`，`shadcn` 移入 devDependencies。
- [x] **T-13** i18n/无障碍：`<html lang>` 动态同步；WinnerCard 关闭按钮 + `aria-live`。
- [x] **T-14** API 错误粒度：上游失败改 502。
- [x] **T-15** 健壮性：`use-destination` 去重 `JSON.parse`。
- [x] **T-16** 文档修正：`specification.md` 目录树 + `.env.example` 补 `GEMINI_MODEL`。

## 本轮已完成的社区治理任务（2026-12-11）
- [x] **D-06** 社区健康文件：新建 `.github/` 目录，补齐 `CONTRIBUTING.md`（贡献指南）、`CODE_OF_CONDUCT.md`（贡献者公约 2.1 简体中文版）、`SECURITY.md`（安全策略）、`SUPPORT.md`（获取支持）、`GOVERNANCE.md`（维护者与治理）、`ISSUE_TEMPLATE/{bug_report,feature_request,config}.yml`、`PULL_REQUEST_TEMPLATE.md`、`workflows/README.md`。
- [x] **D-07** 版本基线校正：洞察面板提交已在源文件头标注 v3.6.0 但权威源 `package.json#version` 仍为 3.5.0；本轮统一至 3.6.0 并同步 `package-lock.json`（root）、`app/lib/version.ts` 兜底值、`next.config.ts` 与 `app/lib/version.ts` 文件头、README 版本标题、`docs/` 各文档版本基线、`docs/openapi.yaml` 的 `info.version`，CHANGELOG 补 [3.6.0] 小节。

## 本轮已完成的洞察界面重构与构建链路修复（2026-12-11）
- [x] **O-04** `zh-CN` 增加 `satisfies Translation` 静态约束（G-09），并补 `back` 键；两语言词条键一一对应由编译期保证。
- [x] **O-09** 自托管 Geist 字体：字体文件落 `app/fonts/Geist-latin.woff2`，`app/layout.tsx` 由 `next/font/google` 改为 `next/font/local`，构建不再依赖 `fonts.googleapis.com` / `fonts.gstatic.com`。
- [x] **O-15（部分）** 转盘空态文案由硬编码「请先添加目的地」改为 `t.insightEmptyWheel` 走 i18n（G-03）；三级下钻空态的解释性文案仍待补。
- [x] **O-19** `eslint-config-next` 由 v15.5.29 升级至 v16.5.1：v15 依赖 `@rushstack/eslint-patch`，在 ESLint 9.39 下无法定位内部锚点文件导致 lint 门禁整体崩溃；v16 为原生 flat config，崩溃消除。
- [x] **V-01** 完整依赖环境下实跑门禁：`tsc --noEmit` 通过、`vitest` 21/21 通过（新增 9 例洞察逻辑用例）、`next build` 可跑通至类型检查阶段（自托管字体后不再卡死）。
- [x] **G-03（部分）** 清除 `wheel.tsx` 与 `settings-sheet.tsx` 的硬编码中文/英文文案（`请先添加目的地`、`Back`），改走 locale。

## 归档统计
- 已归档：31 项（基线 5 + 实现 11 + 二轮 6 + 社区治理 2 + 本轮 7）
- 最后更新：2026-12-11
