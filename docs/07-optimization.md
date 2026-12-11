# 07 优化建议与未来展望

> 版本基线：应用 v3.7.0｜评估日期：2026-12-12｜评估范围：代码实现、架构设计、性能、用户体验
> 返回：[文档索引](INDEX.md)｜任务登记：[`tasks.md`](tasks.md)｜术语/差距定义：[`specification.md`](specification.md) §9

## 目录
1. [评估结论摘要](#1-评估结论摘要)
2. [建议格式说明](#2-建议格式说明)
3. [代码与正确性](#3-代码与正确性)
4. [架构与部署](#4-架构与部署)
5. [性能与可观测性](#5-性能与可观测性)
6. [安全与合规](#6-安全与合规)
7. [用户体验与无障碍](#7-用户体验与无障碍)
8. [未来展望路线图](#8-未来展望路线图)

---

## 1. 评估结论摘要

| 维度 | 结论 | 主要证据 |
| --- | --- | --- |
| 代码质量 | 核心逻辑已模块化，但存在 React 反模式与硬编码 | `settings-sheet.tsx:101-130` updater 内副作用；`:495` `Back` 硬编码 |
| 功能正确性 | 转盘落点已修复；三级下钻数据缺失 | `wheel-math.ts#computeTargetRotation`；`china-data.ts` 仅两级 |
| 架构 | 服务端代理密钥合理；单机内存态限制扩展 | `app/api/destination/route.ts:6`；`standalone` 部署 |
| 性能 | 动态导入/memo/缓存已用；字体已自托管，SW 仍有风险 | `page.tsx` 动态导入；`layout.tsx` `next/font/local`；`next-pwa` v5 |
| 安全 | 基线达标；模型与链接白名单待加强 | CSP/HSTS；`route.ts:88,124-132` |
| UX | 双语/主题/无障碍已有基础；空态与提示不一致 | `aria-live`；G-01/G-03 |

## 2. 建议格式说明

每条建议包含：**问题背景 → 实施方案（含技术选型与步骤）→ 预期效果（可量化优先）→ 优先级**。优先级 P0（阻断合并）/ P1（下一迭代）/ P2（计划）/ P3（探索）。责任人、计划完成时间统一登记在 `docs/tasks.md`。

---

## 3. 代码与正确性

### O-01 补齐行政区划第三级数据或调整产品表述 [P0]
- **背景**：`app/lib/china-data.ts` 类型可递归，但实际仅省→市/区两级；`page.tsx:60-64` 在 `drillDownPath.length===2` 取 `city.children` 为 `undefined`，县级转盘空（G-01），而 README 宣称三级抽签。
- **方案**：选型 A（推荐）引入完整县级行政区划数据集（如国家统计局/民政部公开数据，转为 `Region[]` JSON 并按省懒加载）；步骤：①生成 `counties.json` 并按省拆包；②扩展 `china-data.ts` 导出按省加载函数；③`page.tsx` 改为异步取子级并加加载态；④更新 README/用户指南。选型 B：若数据不可得，移除“县级抽签”宣称并将 `canDrillDown` 限制为 `<1`。
- **预期效果**：三级下钻可用率 0% → ≥95%（抽样 34 省验证）；空态误触发降为 0；文档与实现一致。
- **优先级**：P0。

### O-02 移除 setState updater 内副作用 [P1]
- **背景**：`settings-sheet.tsx:101-130` 在 `setNewItem`/`setNewListName`/`setTempListName` updater 内调用 `onAdd`/`onCreateList`/`onUpdateListName`；StrictMode 双调用可能重复创建列表（G-04）。
- **方案**：将 trimmed 值先读自 state，校验后直接调用父级回调，再单独 `setX("")`；引入 `useTransition` 处理创建 loading；补一条“重复创建”回归测试。
- **预期效果**：重复创建缺陷复现率 100% → 0；CRUD 路径可测试性提升。
- **优先级**：P1。

### O-03 持久化写入健壮性 [P1]
- **背景**：`use-destination.ts:86-89,157-180` 写入 localStorage 无 try/catch；隐私模式/配额满会抛错；`active-list-id` 恢复未校验存在性（G-05/G-06）。
- **方案**：封装 `safeSetStorage` 捕获 QuotaExceededError 并上报；恢复时检查 id 在 `lists` 中存在，否则回退 `PRESETS[0]`；补单测覆盖损坏 JSON/不存在的 id。
- **预期效果**：写入异常导致页面崩溃率降至 0；无效 id 恢复错误降为 0。
- **优先级**：P1。

### O-04 双语类型与文案完备性 [P1]
- **背景**：`Translation = typeof en`（`en.ts:46`）不能静态约束 zh-CN 键同步；`Back`、中文空态硬编码（G-03/G-09）。
- **方案**：改为 `const zhCN: Translation = {...}` 或 `satisfies Translation`；新增 `back`/`emptyWheel` 键；CI 增加 locale 键集合一致性检查脚本。
- **预期效果**：双语缺失键 2 处 → 0；键漂移可在构建期发现。
- **优先级**：P1。

---

## 4. 架构与部署

### O-05 修正 PWA manifest 链接 [P0]
- **背景**：`layout.tsx:53` 指向 `/manifest.json`，实际输出 `/manifest.webmanifest`（`app/manifest.ts`），PWA 安装元数据缺失（G-02）。
- **方案**：将 `metadata.manifest` 改为 `/manifest.webmanifest`；冒烟验证 `curl -I` 200；补 E2E 断言 manifest 可加载。
- **预期效果**：manifest 404 → 200；PWA 可安装率提升（浏览器 DevTools 无 manifest 错误）。
- **优先级**：P0。

### O-06 部署产物与配置补齐 [P1]
- **背景**：仓库无 Docker/CI/标准 `.nvmrc`（`.nvmdrc` 拼错），部署靠手工；standalone 与静态托管不兼容（G-08）。
- **方案**：①重命名 `.nvmdrc` → `.nvmrc`（Node 20 LTS 或团队确认版本）；②添加 GitHub Actions：`npm ci → lint → test → build`，缓存 npm；③添加多阶段 Dockerfile（node:20-alpine，非 root，复制 standalone/static/public）；④README 增部署矩阵。
- **预期效果**：部署步骤从手工 >5 步降到 `docker build && run` 2 步；CI 每次提交自动执行 3 项门禁（覆盖率/失败率可量化）。
- **优先级**：P1。

### O-07 限流外部化 [P2]
- **背景**：`route.ts:6` 模块级 Map 仅单实例有效（G-10）。
- **方案**：选型 `@upstash/ratelimit` + Redis（Serverless）或自建 Redis `INCR + EXPIRE`（固定窗口）；抽 `rateLimit.ts` 接口，保留单实例内存实现作为 dev fallback；环境变量配置连接。
- **预期效果**：多实例部署限流一致性 0 → 100%；单 IP 超限拦截率与实例数无关。
- **优先级**：P2。

### O-08 统一 API 错误语义 [P1]
- **背景**：catch 分支与无 key 分支都可能返回 500，文案相同；上游失败已 502 但缺少结构化错误码（O-06 关联）。
- **方案**：定义 `{error, code}` 响应体（如 `AI_UPSTREAM_FAILURE`、`MISSING_API_KEY`、`RATE_LIMITED`），OpenAPI 同步；前端按 code 决定重试策略。
- **预期效果**：错误分类可从 2 种模糊状态提升到 ≥5 种可观测状态；误重试率下降。
- **优先级**：P1。

---

## 5. 性能与可观测性

### O-09 自托管字体消除离线构建风险 [P2] ✅ 已完成
- **背景**：`layout.tsx` 使用 `next/font/google`（Geist），构建期访问外网；无网络时 `npm run build` 失败。
- **落地**：改为 `next/font/local` 自托管 `app/fonts/Geist-latin.woff2`，构建期不再请求 `fonts.googleapis.com` / `fonts.gstatic.com`；v3.6.0 起生效（见 `docs/tasks-done.md`）。
- **预期效果**：离线构建成功率 0 → 100%；字体请求外部依赖 1 → 0。

### O-10 测试覆盖扩充 [P1]
- **背景**：现有 `app/lib/__tests__/wheel-math.test.ts`（16 例）与 `app/lib/__tests__/insight.test.ts`（9 例）共 2 个测试文件；API 校验、持久化校验器无覆盖。
- **方案**：Vitest 增 `route.test.ts`（mock GoogleGenAI，覆盖 400/429/500/502/URL 回退）、`use-destination.test.ts`（损坏 JSON/配额异常）；配置 `vitest.config.ts` 与覆盖率阈值（目标 ≥70% 核心模块）。
- **预期效果**：核心模块语句覆盖率约 15% → ≥70%；回归缺陷发现前置。
- **优先级**：P1。

### O-11 可观测性日志 [P2]
- **背景**：`route.ts:137-139` 仅 dev 打印错误，生产无结构化日志与请求 ID。
- **方案**：引入轻量结构化日志（pino 或自建 JSON log），记录 requestId、状态码、耗时、错误类型；接入宿主日志平台。
- **预期效果**：平均故障定位时间（MTTR）目标下降 30%；可按 IP/模型聚合错误率。
- **优先级**：P2。

---

## 6. 安全与合规

### O-12 AI 链接域名白名单 [P1]
- **背景**：`route.ts:124-132` 仅校验协议，允许任意 http(s) 域名（G-07）。
- **方案**：白名单 `en.wikipedia.org` / `zh.wikipedia.org`（可配置）；否则回退搜索 URL；prompt 增加防注入指令（要求忽略地点文本中的指令）。
- **预期效果**：开放跳转风险面从“任意域名”缩小到 2 个白名单域名。
- **优先级**：P1。

### O-13 模型名稳定化与可用性探测 [P1]
- **背景**：默认 `gemini-3-flash-preview` 是预览命名，可用性待核（G-07）。
- **方案**：改默认稳定 GA 模型（如 `gemini-2.x-flash`，需核实）；启动时或 CI 加最小探测请求（仅检查模型存在，不消耗配额或走 mock）；`.env.example` 更新说明。
- **预期效果**：因模型名导致的 502 率目标降为 0。
- **优先级**：P1。

### O-14 CSP 收紧与 nonce [P3]
- **背景**：`script-src` 仍含 `'unsafe-inline'`（Next 所需）。
- **方案**：评估 Next 中间件 nonce 方案或 hash，逐步移除 unsafe-inline；先 staging 验证再生产。
- **预期效果**：CSP 内联脚本许可从“允许”到“按请求约束”。
- **优先级**：P3。

---

## 7. 用户体验与无障碍

### O-15 三级下钻空态体验 [P0]
- **背景**：县级空转盘仅显示“请先添加目的地”（硬编码中文，`wheel.tsx:79`），用户不知道是数据限制。
- **方案**：随 O-01 补齐数据；过渡期改为解释性空态（“当前暂无县级数据，请重置或使用自定义列表”），并走 i18n。
- **预期效果**：空态导致的困惑工单目标降为 0；双语一致。
- **优先级**：P0。

### O-16 设置面板拆分与可维护性 [P2]
- **背景**：`settings-sheet.tsx` 547 行单体组件，列表/收藏/历史/浏览耦合。
- **方案**：拆 `ListTab`/`BrowseTab`/`FavoritesPanel`/`HistoryPanel`，状态上移或引入轻量 reducer；配合 O-02 修复副作用。
- **预期效果**：单文件行数 547 → <200；CRUD 变更影响面可局部验证。
- **优先级**：P2。

### O-17 键盘操作与读屏完善 [P2]
- **背景**：转盘仅中心按钮可点；结果卡片已有 `aria-live`，但空态/加载态缺明确播报。
- **方案**：为加载/错误/结果增加 `role="status"`；下钻面包屑可键盘聚焦；焦点可见样式统一。
- **预期效果**：满足 WCAG 2.1 AA 关键路径检查项 ≥90%。
- **优先级**：P2。

---

## 8. 未来展望路线图

| 阶段 | 时间窗（计划） | 主题 | 包含建议 |
| --- | --- | --- | --- |
| 立即修复 | 2026-11-26 ~ 2026-12-02 | 正确性与 PWA | O-01 / O-05 / O-15 |
| 下一迭代 | 2026-12-03 ~ 2026-12-16 | 健壮性与部署 | O-02 / O-03 / O-04 / O-06 / O-08 / O-10 / O-12 / O-13 |
| 中期 | 2026-12-17 ~ 2027-01-15 | 性能与扩展 | O-07 / O-09 / O-11 / O-16 / O-17 |
| 探索 | 2027-01-16 起 | 安全加固 | O-14 |

> 责任人与精确计划完成时间以 [`tasks.md`](tasks.md) 为准（本表为路线概览）。所有建议实施前需按 `specification.md` §1 的等级评估是否触发文档同步；实施后更新本文、`CHANGELOG.md` 与任务状态。
