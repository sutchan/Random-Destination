# 随机目的地大转盘 — 项目规范

> 文档角色：**权威项目规范（single source of truth）**。所有术语、目录结构、状态契约与关键实现参数以本文为准。
> 适用范围：全体贡献者与 AI 协作代理；约束等级见 §1。
> 关联文档：`docs/QUICK_REFERENCE.md`（速查）、`docs/WIREFRAME_SPEC.md`（UI/UX 原型）、`docs/tasks.md`（任务与进度）、`docs/tasks-done.md`（已归档）。
> 版本基线：应用 **v3.7.0**（权威源 `package.json#version`）、数据 **v1.4.0**（`app/lib/china-data.ts`）。最后更新：2026-12-12。

---

## 1. 规范等级与适用范围

| 等级 | 含义 | 适用范围 | 违反后果 |
| --- | --- | --- | --- |
| **P0 强制** | 必须遵守，否则破坏正确性/安全/版本一致性 | 全部代码与文档 | 阻断合并 |
| **P1 应当** | 默认遵守，例外需在 PR 说明理由 | 组件、API、持久化 | 需 reviewer 确认 |
| **P2 建议** | 提升可维护性/体验，按优先级排期 | 通用 | 记为技术债 |
| **P3 可选** | 未来方向或Nice-to-have | 规划 | 不阻塞 |

> 术语统一：全文使用“**目的地**”（非“地点/景点”）、“**列表**”（非“清单”）、“**下钻**”（非“层级导航/钻取”）、“**抽签**”（非“抽奖/抽取”）、“**扇区**”（非“分片/切片”）、“**结果卡片**”（非“获奖卡片”）、“**设置面板**”（非“设置抽屉”）。

---

## 2. 产品能力矩阵

| 模块 | 功能 | 行为约束 | 等级 |
| --- | --- | --- | --- |
| 转盘 | SVG 扇区旋转、指针、音效、彩纸 | 落点必须命中随机选中扇区（`computeTargetRotation` 归一化） | P0 |
| 下钻 | 省 → 市 → 县三级 | **当前数据仅含两级（省→市/区）**，第三级会触发空态；见 §9 已知差距 G-01 | P0 |
| 列表管理 | 4 个预设 + 用户自定义列表 CRUD | 预设不可编辑；删除后必须切换到剩余列表 | P1 |
| 收藏/历史 | 收藏目的地、保留最近 50 条历史（最新在前） | 写入 localStorage 需 try/catch（当前缺失，G-05） | P1 |
| AI 见解 | 生成 ≤100 字介绍 + 维基百科链接 | 服务端代理 `/api/destination`；禁止前端直连 Gemini | P0 |
| i18n | 中/英运行时切换；`<html lang>` 同步 | 所有用户可见文案必须走 locale；当前有硬编码残留（G-03） | P1 |
| 主题 | next-themes，system/light/dark | — | P2 |
| PWA | next-pwa + `app/manifest.ts` | manifest 路径矛盾（G-02）；生成物不入库 | P1 |

> 说明：README/QUICK_REFERENCE 中任何“预算预估/图片预览”描述均已删除，代码未实现该功能，禁止再次写入。

---

## 3. 目录与模块组织

```
e:/Github/Random-Destination/
├── app/
│   ├── api/destination/route.ts   # 服务端 AI 代理 + 限流（唯一持有 GEMINI_API_KEY）
│   ├── components/                # app-header / settings-sheet / wheel / insight/ / mode-toggle / theme-provider / ui/
│   ├── hooks/use-destination.ts   # 列表/收藏/历史/语言状态与持久化
│   ├── lib/
│   │   ├── version.ts             # 构建期注入的版本标签 VERSION_LABEL
│   │   ├── wheel-math.ts          # 纯函数：扇区生成 + 落点计算（可单测）
│   │   ├── china-data.ts          # 行政区划静态数据（v1.4.0，当前仅两级）
│   │   ├── sounds.ts / utils.ts
│   │   └── __tests__/wheel-math.test.ts
│   ├── locales/{en,zh-CN}.ts      # en.ts 导出共享 Translation 类型
│   ├── layout.tsx / page.tsx / globals.css / manifest.ts / robots.ts / sitemap.ts / not-found.tsx
├── docs/                          # specification / QUICK_REFERENCE / WIREFRAME_SPEC / tasks / tasks-done / prototype.html
├── public/                        # 图标、截图；sw.js 与 workbox 为生成物（gitignore）
├── next.config.ts                 # 安全头、PWA wrapper、standalone、版本注入、lint 关卡
└── package.json                   # 应用版本唯一权威源
```

**命名约定（P1）**：组件文件 kebab-case；导出组件 PascalCase；Hook 以 `use` 开头；纯逻辑放 `lib/` 并由 `__tests__` 覆盖；语义 ID 见附录 A。

---

## 4. 状态与数据契约

### 4.1 内存状态（P1）
| 状态 | 类型 | 说明 |
| --- | --- | --- |
| lists | `DestinationList[]` | `{ id, name, items: string[], isPreset }` |
| activeListId | `string` | 当前列表指针 |
| favorites / history | `string[]` | history 上限 50，最新在前 |
| lang | `"en" \| "zh-CN"` | UI 语言 |
| drillDownPath | `string[]` | 下钻堆栈，当前最多 2 级 |

### 4.2 持久化（localStorage，P1）
键名固定：`destination-lists`、`active-list-id`、`destination-favorites`、`destination-history`、`app-lang`。读取需类型守卫；写入需 try/catch（当前写入缺失，G-05）；`active-list-id` 恢复需校验存在性（G-06）。

### 4.3 API 契约（P0）
- 端点：`POST /api/destination`，请求 `{ location: string, language: "en" | "zh-CN" }`。
- 校验：`location` 必填、字符串、截断 100 字符并过滤危险字符。
- 限流：每 IP 10 次/分钟；键取 `x-forwarded-for` **首个 IP**（`getRateLimitKey`）；超限返回 **429**。
- 错误码语义：参数错误 **400**、服务端未配置密钥 **500**、上游/解析失败 **502**（2026-11-22 起，见 CHANGELOG 3.5.0）。
- 响应：`{ intro: string, link: string }`；`link` 仅允许 `http:`/`https:`，否则回退到维基百科 URL。
- 模型：`process.env.GEMINI_MODEL || "gemini-3-flash-preview"`；默认值为待核项（G-07），生产建议配置稳定 GA 模型。

---

## 5. 关键技术参数（以代码为准，P1）

| 项 | 当前值 | 代码位置 |
| --- | --- | --- |
| 转盘动画 | `duration: 4`、`ease: [0.22,1,0.36,1]` | `app/components/wheel.tsx` |
| 额外整圈 | 5 圈（落点计算） | `app/lib/wheel-math.ts#computeTargetRotation` |
| 扇区配色 | 8 色循环 | `app/lib/wheel-math.ts#SEGMENT_COLORS` |
| 转盘尺寸 | `w-72 h-72` / `md:w-96 md:h-96`（288 / 384 px） | `app/components/wheel.tsx` |
| 扇区文字排版 | 按扇区数分档：≤6 → 字号 3.8 / 6 字 / 半径 32；≤12 → 3.2 / 4 / 33；≤20 → 2.6 / 3 / 34；≤30 → 2.2 / 2 / 35；>30 → 1.9 / 2 / 36 | `app/lib/wheel-math.ts#computeTextLayout` |
| 中心按钮 | `w-20 h-20` / `md:w-24 md:h-24`（80 / 96 px） | 同上 |
| 主色 | `hsl(222.2 47.4% 11.2%)`（近黑蓝灰，非紫色） | `app/globals.css` |
| 字体 | Geist（`next/font/local` 自托管 `app/fonts/Geist-latin.woff2`，构建不依赖外网） | `app/layout.tsx` |
| Framework | Next.js 15 (`^15.4.9`)、React 19、Tailwind 4.1.11 | `package.json` |

> 任何原型稿中的数值（如 6.5s / 8 圈 / 20 色 / 紫色主题 / v4.0.0）均为**历史设计稿**，不得当作实现规范；见 `docs/WIREFRAME_SPEC.md` 的说明栏。

---

## 6. 安全与构建规范

- **P0** `GEMINI_API_KEY` 仅服务端读取，禁止 `NEXT_PUBLIC_` 前缀；前端只调用同源 API。
- **P0** 安全头由 `next.config.ts` 统一注入：CSP（`script-src 'self' 'unsafe-inline'`、`connect-src 'self'`、`frame-src 'none'`）、HSTS、X-Frame-Options=DENY、nosniff、Referrer-Policy、Permissions-Policy。
  - 注：CSP 中 `'unsafe-inline'` 仍存在（Next 内联脚本所需）；此前注释“禁止内联脚本”与实现不符，已在本规范中修正表述。
- **P1** 版本号：`package.json#version` 为唯一事实源；构建期经 `next.config.ts` 注入 `NEXT_PUBLIC_APP_VERSION` / `NEXT_PUBLIC_BUILD_ID`，页脚通过 `app/lib/version.ts#VERSION_LABEL` 渲染。
- **P1** 质量门禁：`eslint.ignoreDuringBuilds: false`、`typescript.ignoreBuildErrors: false`；测试脚本 `npm run test`（vitest）。
- **P1** PWA：`next-pwa` 生成的 `public/sw.js`、`workbox-*.js` 等为构建产物，必须 gitignore；PWA manifest 由 `app/manifest.ts` 提供（路由 `/manifest.webmanifest`）。

---

## 7. 质量与验证

| 项 | 命令 | 当前状态（2026-12-12） |
| --- | --- | --- |
| 类型检查 | `npx tsc --noEmit` | 已实跑通过，退出码 0 |
| Lint | `npm run lint` | 已实跑通过，0 error / 0 warning |
| 单测 | `npm run test` | 已实跑通过，2 文件 25 用例（`wheel-math` 16 + `insight` 9） |
| 构建 | `npm run build` | 已实跑通过，退出码 0，8 个静态页，First Load JS 174 kB |
| 依赖 | `npm ci` | package.json 与 lock 已同步（root 3.7.0，含 vitest）；干净安装实跑待补（任务 V-06） |

> 环境注意：本地 `node_modules/.bin` 为空时所有脚本失败属环境问题，非代码错误；`.nvmdrc`（应为 `.nvmrc`）与构建验证问题见 G-08。

---

## 8. 文档体系与引用规则

| 文档 | 角色 | 权威范围 |
| --- | --- | --- |
| `docs/specification.md` | 权威规范 | 术语、目录、状态、安全、参数、差距清单 |
| `docs/QUICK_REFERENCE.md` | 速查 | 命令、结构、常用定位；数值引用本文 §5 |
| `docs/WIREFRAME_SPEC.md` | 设计原型 | 交互意图；与实现冲突时以本文为准 |
| `docs/tasks*.md` | 任务进度 | 状态与时间戳；结论引用本文 |
| `.codebuddy/memory/` | 长期记忆 | 决策背景与时间线；结论引用本文 |

交叉引用统一使用仓库相对路径（如 `app/lib/wheel-math.ts#computeTargetRotation`），禁止裸写文件名。

---

## 9. 已知差距清单（待办索引）

> 以下为 2026-11-15/22 核查确认的**当前事实**，详情见 `docs/tasks.md` 与 `.codebuddy/memory/`。

| ID | 等级 | 差距 | 位置 |
| --- | --- | --- | --- |
| G-01 | P0 | 行政区划数据只有两级，第三级（县）下钻必为空；README 仍宣称三级 | `app/lib/china-data.ts`、`app/page.tsx`、`README.md` |
| G-02 | P1 | `metadata.manifest: '/manifest.json'` 指向不存在文件（实际 `/manifest.webmanifest`） | `app/layout.tsx:53` |
| G-03 | P1 | i18n 硬编码残留：`Back`、空态“请先添加目的地” | `settings-sheet.tsx:495`、`wheel.tsx:79` |
| G-04 | P1 | setState updater 内调用父级副作用，StrictMode 下重复创建列表 | `settings-sheet.tsx:102-129` |
| G-05 | P1 | localStorage 写入无 try/catch | `use-destination.ts:86-89,157-180` |
| G-06 | P1 | `active-list-id` 恢复未校验存在性 | `use-destination.ts:123-126` |
| G-07 | P1 | 默认 `gemini-3-flash-preview` 可用性待核；AI 链接无域名白名单 | `route.ts:88,124-132` |
| G-08 | P2 | `.nvmdrc` 拼写非标准；无 `clean` 脚本；`docs/prototype.html` 不能通过 `/docs/prototype.html` 访问 | 仓库根、`QUICK_REFERENCE.md` |
| G-09 | P2 | `Translation = typeof en` 无法静态约束 zh-CN 键同步 | `app/locales/en.ts` |
| G-10 | P2 | 限流为单实例内存 Map，多实例部署不共享 | `route.ts:6` |

---

## 附录 A — 语义 ID 清单（以代码为准）

`app-container`、`main-content`、`app-header`、`logo-container`、`btn-lang-toggle`、`btn-settings`、`settings-sheet`、`favorites-section`、`favorites-list`、`history-section`、`history-list`、`btn-clear-history`、`list-settings-section`、`select-list-trigger`、`create-list-dialog`、`items-management-section`、`wheel-wrapper`、`wheel-container`、`wheel-pointer`、`wheel-outer`、`wheel-spinning-part`、`wheel-segment-N`（动态）、`btn-spin`、`btn-theme-toggle`、`drill-down-nav`、`drill-down-button`、`winner-card`、`btn-favorite-winner`、`btn-view-details`、`btn-close-winner`、`app-footer`、`root-body`。

**洞察界面新增 ID（v3.6.0）**：`insight-stage`、`insight-result-name`、`insight-breadcrumb`、`insight-drill-down`、`insight-ribbon`、`insight-brief`、`insight-brief-loading`、`insight-brief-error`、`insight-brief-content`、`btn-retry-insight`、`insight-placeholder`。

> v3.6.0 变更：`winner-card.tsx` 删除，拆分为 `app/components/insight/` 组件族（`insight-panel` / `insight-hero` / `insight-ribbon` / `insight-brief` / `insight-placeholder`）；`winner-card` 这个 DOM id 保留在洞察面板根节点以保持兼容。`drill-down-button` 已由洞察面板内的 `insight-drill-down` 取代（原 `drill-down-button` 元素移除）。

> 已移除旧文档中的 `wheel-segment-single`（代码不存在）；新增 `main-content`、`btn-theme-toggle`、`btn-close-winner`。

## 附录 B — 规范变更记录

- 2026-11-22：按当前代码重述全部参数；统一术语与优先级；移除 v4.0.0/紫色主题/6.5s/20 色等失效内容；新增已知差距 G-01~G-10 与语义 ID 校正。
