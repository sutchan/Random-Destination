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

## 归档统计
- 已归档：24 项（基线 5 + 实现 11 + 二轮 6 + 社区治理 2）
- 最后更新：2026-12-11
