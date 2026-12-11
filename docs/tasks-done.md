# 已完成任务归档

> 本文件归档已经实现/达标的任务（来自审查报告"亮点"与本轮修复）。
> 最后更新：2026-12-12

## 已达标项（审查基线）
> 以下为 2026-11-08 审查报告「亮点」条目，原以 D 编号与「文档完善」系列（D-01~D-05）冲突，现统一改为 B 编号。
- [x] **B-01** XSS 防护达标（归档 2026-11-08）：AI `intro` 经 React 转义，`link` 经 `URL` 协议校验。
- [x] **B-02** API 密钥隔离达标（归档 2026-11-08）：`GEMINI_API_KEY` 仅服务端读取。
- [x] **B-03** 语义化 id 体系达标（归档 2026-11-08）：`app-container`/`main-content`/`wheel-*`/`btn-*`/`settings-sheet` 等。
- [x] **B-04** 性能优化达标（归档 2026-11-08）：confetti 动态导入、`ssr:false` 组件、`React.memo`、段缓存、`useCallback`/`useMemo`。
- [x] **B-05** API 输入校验与限流达标（归档 2026-11-08）：`location` 类型+长度+清洗、10/min 限流。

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
- [x] **D-01** 新建系统文档体系：新增 `docs/INDEX.md` 索引与 `docs/01-overview.md`~`docs/07-optimization.md` 全套文档、`docs/openapi.yaml`、`docs/specification.md`（权威规范）、`docs/QUICK_REFERENCE.md`、`docs/WIREFRAME_SPEC.md`，确立「权威规范 + 速查 + 原型 + 任务」四层结构。

## 本轮已完成的洞察界面重构与构建链路修复（2026-12-11）
- [x] **O-04** `zh-CN` 增加 `satisfies Translation` 静态约束（G-09），并补 `back` 键；两语言词条键一一对应由编译期保证。
- [x] **O-09** 自托管 Geist 字体：字体文件落 `app/fonts/Geist-latin.woff2`，`app/layout.tsx` 由 `next/font/google` 改为 `next/font/local`，构建不再依赖 `fonts.googleapis.com` / `fonts.gstatic.com`。
- [x] **O-15（部分）** 转盘空态文案由硬编码「请先添加目的地」改为 `t.insightEmptyWheel` 走 i18n（G-03）；三级下钻空态的解释性文案仍待补。
- [x] **O-19** `eslint-config-next` 由 v15.5.29 升级至 v16.5.1：v15 依赖 `@rushstack/eslint-patch`，在 ESLint 9.39 下无法定位内部锚点文件导致 lint 门禁整体崩溃；v16 为原生 flat config，崩溃消除。
- [x] **V-01** 完整依赖环境下实跑门禁：`tsc --noEmit` 通过、`vitest` 21/21 通过（新增 9 例洞察逻辑用例）、`next build` 可跑通至类型检查阶段（自托管字体后不再卡死）。
- [x] **G-03（部分）** 清除 `wheel.tsx` 与 `settings-sheet.tsx` 的硬编码中文/英文文案（`请先添加目的地`、`Back`），改走 locale。

## 本轮已完成的门禁清零与转盘排版改进（2026-12-12）
- [x] **O-18** 修复 `eslint-config-next` v16 新启用的 `react-hooks/set-state-in-effect` 三处报错：`app/components/mode-toggle.tsx` 改用 `useSyncExternalStore` 取代 effect 内 setState；`app/hooks/use-destination.ts` 改用模块级缓存 + `useState` 惰性初始化取代恢复 effect；`app/page.tsx` 改用 `effectiveDrillPath` 渲染期派生取代重置 effect。`npm run lint` 实跑 0 error / 0 warning。
- [x] **V-07** 洞察界面构建产物实跑验证：`npx next build` 退出码 0，8 个静态页生成，First Load JS 174 kB；本地 `next start` 起服务后于 1440px 桌面与 576px 移动视口实测渲染，确认桌面双栏布局、移动单栏堆叠、洞察面板空态与色带可视化均正确。
- [x] **T-18** 转盘文字排版随扇区数量自适应：`app/lib/wheel-math.ts` 新增 `computeTextLayout(itemCount)` 分档返回字号/截断长度/文字半径，`WheelSegment` 增加 `fontSize` 字段，`app/components/wheel.tsx` 改用 `segment.fontSize` 取代硬编码字号。修复 34 个省级名称在 384px 转盘内标签相互压盖不可读的缺陷（>30 档字号降至 1.9、截断 2 字符、半径外移至 36），实测相邻标签包围盒无实质重叠；新增 4 例单测。

## 归档统计
- 已归档：33 项（基线 5 + 实现 16 + 文档/社区治理 3 + 洞察重构 6 + 门禁与排版 3）
- 说明：审查基线条目原以 `D-01`~`D-05` 编号，与「文档完善」系列冲突，已改为 `B-01`~`B-05`；历史 `T-17` 已重编号为 `V-01`。
- 最后更新：2026-12-12
