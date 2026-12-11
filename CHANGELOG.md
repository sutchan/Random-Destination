# CHANGELOG

## [Unreleased]
### Changed
- **文档事实校正**: `docs/specification.md` §5 补「扇区文字排版」参数行并把字体来源由 `next/font/google` 改为 `next/font/local` 自托管；§7 质量验证表由「需在依赖完整环境执行」更新为实跑通过（tsc / lint / vitest 25 例 / next build）。
- **过期风险描述清理**: `docs/02-deployment.md`、`docs/06-faq-troubleshooting.md`、`docs/07-optimization.md` 中「O-09 自托管字体为待办风险」改为已完成事实（构建不再依赖外网），O-10 测试覆盖背景由「仅 1 个测试文件」更新为 2 文件 25 例。
- **任务台账口径对齐**: `docs/tasks.md` 与 `docs/tasks-done.md` 消除两处并存——已完成的 `D-01`（文档体系）与 `V-01`（依赖环境门禁）移入归档文件并从主清单移除；审查基线条目原以 `D-01`~`D-05` 编号与「文档完善」系列冲突，改为 `B-01`~`B-05`；新建归档项改用未占用的 `T-18`（历史 `T-17` 已重编号为 `V-01`）；归档统计与主清单实时指标按实际条目数校正为 33 / 4 / 5 / 15。

## [3.7.0]
### Added
- **转盘文字排版自适应**: `app/lib/wheel-math.ts` 新增 `computeTextLayout(itemCount)`，按扇区数分档返回 `{ fontSize, maxChars, textRadius }`；`WheelSegment` 增加 `fontSize` 字段，`generateWheelSegments` 依此计算文字半径并截断超长名称，`app/components/wheel.tsx` 改用 `segment.fontSize` 取代原先硬编码的 `items.length > 8 ? "3" : "3.8"`。
- **排版单测**: `app/lib/__tests__/wheel-math.test.ts` 新增 4 例，覆盖分档单调性、34 扇区字号下限、自适应字号与截断、半径外移。

### Changed
- **版本统一**: `package.json#version` 升至 **3.7.0**，同步 `package-lock.json`（root）、`app/lib/version.ts` 兜底值与文件头、`next.config.ts` 文件头、README 版本标题、`docs/` 各文档版本基线、`docs/openapi.yaml` 的 `info.version`、`.github/SUPPORT.md` 版本标签示例，以及本轮改动文件的文件头版本注释。
- **lint 门禁清零（O-18）**: 修复 `eslint-config-next` v16 新启用的 `react-hooks/set-state-in-effect` 三处报错——`app/components/mode-toggle.tsx` 改用 `useSyncExternalStore` 取代 effect 内 setState；`app/hooks/use-destination.ts` 改用模块级缓存 + `useState` 惰性初始化取代恢复 effect；`app/page.tsx` 改用 `effectiveDrillPath` 渲染期派生取代重置 effect。

### Fixed
- **转盘文字重叠**: 34 个省级名称在 384px 转盘内原以固定字号 3 渲染且文字半径固定，标签相互压盖不可读；现按扇区数自适应字号（>30 档降至 1.9）、截断长度（2 字符）与文字半径（36），实测相邻标签包围盒仅余 1–3px 边缘接触，无实质重叠。
- **暗色主题主视觉**: `app/globals.css` 暗色 `--ink` 由 `222 44% 96%` 修正为 `222 40% 14%`，此前主视觉面板在暗色下呈大块惨白。

## [3.6.0]
### Added
- **洞察面板**: 新增 `app/components/insight/` 洞察组件族（`insight-panel` / `insight-hero` / `insight-ribbon` / `insight-brief` / `insight-placeholder`），替换原「结果卡片」`winner-card.tsx`。
- **洞察纯逻辑模块**: 新增 `app/lib/insight.ts`，提供层级解析（省/市/县/自定义）、落点色带构建（超 40 项自动区间聚合）、候选池位次计算，与 React 解耦便于单测。
- **洞察单元测试**: 新增 `app/lib/__tests__/insight.test.ts`。
- **Community Health Files**: 新增 `.github/` 目录，补齐仓库社区标准文件：
  - `CONTRIBUTING.md` — 贡献指南（开发环境、质量门禁、代码规范、版本号规则、提交与 PR 流程、文档与任务管理）。
  - `CODE_OF_CONDUCT.md` — 贡献者公约 2.1（简体中文版），含监督渠道与四级处理方针。
  - `SECURITY.md` — 安全策略（支持版本、私密报告渠道、响应时限、认可/不认可行为、安全设计说明）。
  - `SUPPORT.md` — 获取支持（文档导流、提问渠道、提问前准备、常见问题速览）。
  - `GOVERNANCE.md` — 维护者与治理（决策方式、权威来源、维护者席位、行为准则执行）。
  - `ISSUE_TEMPLATE/bug_report.yml` / `feature_request.yml` / `config.yml` — Issue 表单模板与导流链接。
  - `PULL_REQUEST_TEMPLATE.md` — PR 模板（变更类型、测试说明、影响面与版本号同步清单）。
  - `workflows/README.md` — 说明当前尚无 CI，CI 建设任务见 `docs/tasks.md` O-06。

### Changed
- **版本统一**: `package.json#version` 升至 **3.6.0**，并同步 `package-lock.json`（root）、`app/lib/version.ts` 兜底值、`next.config.ts` 与 `app/lib/version.ts` 文件头、README 版本标题、`docs/` 各文档版本基线与 `docs/openapi.yaml` 的 `info.version`。此前洞察面板提交已在源文件头标注 v3.6.0 但权威源仍为 3.5.0，本次一并校正。
- **i18n**: `app/locales/{en,zh-CN}.ts` 补齐洞察面板相关词条（`insightReset` / `insightEmptyWheel` / `insightIdleTitle` / `insightIdleDesc` / `insightIdleCandidates` / `insightHitCellLabel` / `insightCandidates` / `insightRank` / `insightRankUnknown` / `insightMetricCandidates` / `insightMetricRank` / `insightMetricLevel` / `insightBriefLabel` / `back`），两语言键一一对应。
- **自托管字体（O-09）**: `app/layout.tsx` 由 `next/font/google` 改为 `next/font/local`，字体文件落 `app/fonts/Geist-latin.woff2`。构建期不再请求 `fonts.googleapis.com` / `fonts.gstatic.com`，受限网络下不再超时阻塞构建。
- **lint 门禁修复（O-19）**: `eslint-config-next` 由 `^15.4.9` 升级至 `^16.5.1`。v15 依赖 `@rushstack/eslint-patch`，该补丁在 ESLint 9.39 下无法定位内部锚点文件，导致 `npm run lint` 与 `next build` 整体崩溃；v16 为原生 flat config，无该依赖。`eslint.config.mjs` 同步改为 `...next` 展开并补充 `ignores`（含 `.tmp/**`）。
- **i18n 硬编码清理（G-03）**: `wheel.tsx` 空态「请先添加目的地」改为 `t.insightEmptyWheel`；`settings-sheet.tsx` 的 `Back` 改为 `t.back`；`page.tsx` 的「重置」与下钻按钮文案改走 locale。

### Fixed
- **类型约束（G-09）**: `app/locales/zh-CN.ts` 增加 `satisfies Translation`，两语言词条键缺失在编译期即报错。
- **localFont 类型**: 移除 `next/font/local` 不支持的 `subsets` 选项（该选项仅 Google 字体可用），修复构建期类型错误。

## [3.5.0]
### Changed
- **版本统一**: 确立 `package.json#version` 为唯一版本源，全局对齐至 v3.5.0；页脚改为构建期注入 `V<semver>· build <10位>`（见 `next.config.ts` 与 `app/lib/version.ts`）。
- **wheel.tsx**: 修复转盘落点逻辑——以当前旋转为基准归一化，保证第二次及以后的同挂载抽奖落点命中随机选中扇区。
- **next.config.ts (安全)**: CSP `script-src` 移除 `'unsafe-eval'`，`connect-src` 仅保留 `'self'`；补充 `Strict-Transport-Security` (HSTS)。
- **app/api/destination/route.ts**: 限流器增加 TTL 清理（避免内存泄漏），并取 `x-forwarded-for` 首个 IP 作为限流键。
- **依赖**: 移除未使用的 `@base-ui/react`、`@hookform/resolvers`；`eslint-config-next` 对齐 Next 15.x。
- **README.md**: 移除不实功能描述（预算预估/图片预览代码不存在）；清理被提交的 PWA 构建产物（`public/sw.js` 加入 `.gitignore`）。
- **依赖**: 移除未使用的 `firebase-tools` 与 `autoprefixer`（Tailwind v4 不再需要）；`shadcn` 移入 devDependencies。
- **i18n/无障碍**: `<html lang>` 随界面语言动态同步；WinnerCard 新增关闭按钮与 `aria-live` 播报。
- **API**: 上游/生成失败由 500 改为 502，细化错误粒度便于监控。
- **健壮性**: `use-destination` 避免对同一 localStorage 字符串重复 `JSON.parse`。
- **文档**: 修正 `docs/specification.md` 目录树（移除已移动的 openspec/ 与已删除的 PWA 产物引用）；`.env.example` 补充 `GEMINI_MODEL` 说明。

## [3.4.0]
### Added
- **全量行政区划数据补全**: 完成全量中国行政区划数据补全 (34个省级行政区，包含所有地级市及下属县区)。
- **规范化命名**: 优化了部分自治州和地区的命名规范。
- **数据版本升级**: 核心数据版本升级至 v1.4.0。

### Fixed
- **wheel.tsx**: 修复无效 Tailwind 类 `border-12` → `border-[6px]`；移除未使用的 `useAnimation` 及 `id` prop。
- **mode-toggle.tsx**: 修复月亮图标缺少相对定位导致位置异常的问题；添加 `btn-theme-toggle` 语义 ID。
- **use-destination.ts**: 预设列表不再被 `updateActiveListItems` 意外修改；持久化时仅保存预设引用，避免本地数据与代码预设不同步。
- **settings-sheet.tsx**: 浏览模式下当前为预设列表时禁用"添加"按钮并显示友好提示；补充浏览区域语义 ID。
- **locales/{en,zh-CN}.ts**: 补充 `browseRegions` / `all` / `switchToList` 等缺失翻译键。
- **openspec/specification.md**: 全面更新至 v3.4.0，补充项目结构、语义 ID、状态契约、AI 集成、构建与版本化章节。
- **app/page.tsx**: 移除未使用的 `ChinaRegion` import。
- 所有文件头版本号统一到 v3.4.0。

## [3.3.0]
### Added
- **行政区划数据深度扩展**: 进一步完善了华东（安徽、福建、江西、山东）等省份的地级市及下属区县数据，数据量提升 40%。

## [3.2.0]
### Added
- **行政区划数据全覆盖**: 完善了中国全部 34 个省级行政区的数据，并补充了各省主要地级市及其下属区县，抽签范围大幅扩展。

## [3.1.0]
### Added
- **转盘视觉重塑**: 添加了中轴盖、拟物化光影遮罩，并实现了指针在转盘转动时的“逐格抖动”动画，视听同步感更强。
- **氛围感背景**: 引入了动态径向渐变背景与极简微点网格纹理，提升了整体设计的工业感与深度。
- **精致结果卡片**: 强化了结果弹窗的毛玻璃（Glassmorphism）效果，并添加了指南针装饰元素，视觉层次更丰富。

## [3.0.5]
### Changed
- 转盘动画优化: 将转盘转动时长从 4 秒增加至 8 秒，并增加初始转动圈数，使抽签过程更具悬念和仪式感。

## [3.0.4]
### Changed
- 音效交互优化: 将循环播放的背景音效改为“逐格触发”模式。现在转盘每转过一个目的地格子，都会触发一次清脆的叮当声，听感更加真实且具有节奏感。

## [3.0.3]
### Fixed
- 修复了在切换非层级抽签列表时可能导致的无限循环渲染问题 (Maximum update depth exceeded)。
- 优化了层级抽签项的计算逻辑，使用 `useMemo` 提升性能。

## [3.0.2]
### Changed
- 音效深度优化: 将转盘音效替换为更高频、更清脆的八音盒铃声 (High-pitched Tinkle)，彻底消除低沉感。

## [3.0.1]
### Changed
- 音效优化: 将转盘转动音效替换为更清脆的八音盒/铃声效果 (Music Box/Tinkle)，提升听觉质感。

## [3.0.0]
### Added
- 层级抽签 (Drill-down Spinning): 支持“省 -> 市 -> 县”三级联动抽签。
- 行政区划数据: 引入了 `lib/china-data.ts`，包含主要省份及其下属市县。
- 导航面包屑: 新增抽签路径导航，支持一键重置回省级。
- AI 深度集成: 抽签详情现在会根据完整的行政路径（如“广东 广州 天河区”）生成更精准的介绍。

## [2.9.1]
### Changed
- 音效优化: 将转盘转动音效替换为更清脆的齿轮/棘轮音 (Ratchet Sound)，提升机械感。

## [2.9.0]
### Added
- PWA 支持: 集成了 `next-pwa`，生成了 `manifest.json` 并配置了离线支持，满足 PWABuilder 要求。
- 音效体验: 为大转盘增加了转动音效和中奖音效，提升交互沉浸感。
- 图标配置: 为 PWA 配置了自适应图标和启动页。

## [2.8.1]
### Added
- 抽签分级: 新增省级、市级、县级预设抽签列表，覆盖全国省份、主要城市及特色县城。
- 列表同步: 优化了预设列表的更新机制，确保用户能及时获取最新的预设数据。

## [2.7.0]
### Changed
- 简化 UI: 去除了地区的照片和预算估算信息，使界面更加简洁。
- AI 优化: 优化了 AI 生成目的地简介的 Prompt。
- 版本更新: 同步更新所有文件版本号。

## [2.6.0]
### Added
- 代码重构: 将 `app/page.tsx` 拆分为多个组件和自定义 Hook (`useDestination`, `AppHeader`, `SettingsSheet`, `WinnerCard`)。
- 性能优化: 减少了主组件的渲染负担。
- 视觉优化: 优化了中奖卡片的布局和动画。

## [2.5.0]
### Added
- 国际化支持 (i18n): 新增 `locales/` 目录。
- 鲁棒性增强: 优化了 AI 请求失败时的错误处理。
- 规范文档: 新增 `openspec/specification.md`。
- 语义化 ID: 进一步完善了组件 ID。

### Changed
- 同步并更新所有文件的版本号至 v2.5.0。
- 更新 README 文档以包含新功能说明。

## [2.5.1]
### Fixed
- **layout.tsx**: 移除多余且未触发规则的 `eslint-disable react/no-danger` 指令。
- **not-found.tsx**: 将 `<a href="/">` 替换为 `next/link` 的 `Link` 组件，走客户端导航。
- **manifest.ts**: 将 PWA `theme_color` 由黑色 `#000000` 改为品牌橙 `#f97316`，匹配 UI 主色。

## [2.4.0]
### Added
- Github-compliant README and README_CN with cross-links.
- SEO and GEO metadata in layout.
- Semantic IDs to all major containers for debugging.
- Standardized file header comments.

### Changed
- Optimized responsive design for desktop, tablet, and mobile.
- Incremented version to v2.4.0.

## [2.3.0]
### Added
- AI-powered destination insights using Gemini 3 Flash.
- Travel budget estimation.
- History and favorites management.

## [2.2.0]
### Added
- Multiple destination lists (Presets and Custom).
- Local storage persistence.
- Theme toggle (Dark/Light mode).

## [2.1.0]
### Added
- Basic spinning wheel functionality.
- Destination management.
