# 03 功能模块说明

> 版本基线：应用 v3.7.0 / 数据 v1.4.0｜最后更新：2026-12-12
> 返回：[文档索引](INDEX.md)｜权威规范：[`specification.md`](specification.md)

## 目录
1. [模块总览](#1-模块总览)
2. [转盘抽签模块](#2-转盘抽签模块)
3. [层级下钻模块](#3-层级下钻模块)
4. [目的地与列表管理模块](#4-目的地与列表管理模块)
5. [AI 见解模块](#5-ai-见解模块)
6. [结果卡片模块](#6-结果卡片模块)
7. [国际化、主题与 PWA](#7-国际化主题与-pwa)
8. [已知模块差距](#8-已知模块差距)

---

## 1. 模块总览

| 模块 | 主要文件 | 职责 | 关键约束 |
| --- | --- | --- | --- |
| 转盘抽签 | `app/components/wheel.tsx`、`app/lib/wheel-math.ts` | 扇区渲染、动画、落点、音效 | 落点必须命中随机索引 |
| 层级下钻 | `app/page.tsx`、`app/lib/china-data.ts` | 省→市→县导航 | 数据仅两级（G-01） |
| 列表管理 | `app/hooks/use-destination.ts`、`app/components/settings-sheet.tsx` | 预设/自定义列表、收藏、历史、持久化 | 预设不可编辑；写入缺 try/catch（G-05） |
| AI 见解 | `app/api/destination/route.ts` | 服务端代理、限流、校验 | 密钥仅服务端；错误码 400/429/500/502 |
| 洞察面板 | `app/components/insight/insight-panel.tsx` | 结果主视觉、层级路径、候选池色带、AI 速读、收藏、重试、关闭 | `aria-live="polite"` |
| i18n/主题/PWA | `app/locales/*`、`theme-provider.tsx`、`next.config.ts`、`app/manifest.ts` | 双语、主题、安装 | 硬编码残留（G-03）；manifest 路径矛盾（G-02） |

## 2. 转盘抽签模块

### 核心功能
- SVG 扇区（8 色循环）、指针、中心抽签按钮、tick/win 音效、confetti 庆祝。
- 动画参数：`duration: 4`、`ease: [0.22,1,0.36,1]`；额外整圈 5（`app/lib/wheel-math.ts`）。
- 文本超长截断为 6 字符 + 省略号（`generateWheelSegments`）。

### 业务流程图
```mermaid
flowchart LR
    A[点击 btn-spin] --> B{isSpinning 或空列表?}
    B -->|是| Z[忽略]
    B -->|否| C[随机索引 randomIndex]
    C --> D[computeTargetRotation\n基于当前旋转归一化]
    D --> E[启动 150ms tick 音效]
    E --> F[animate 4s]
    F --> G[onComplete: 停 tick + playWin]
    G --> H[onSpinEnd(items[randomIndex])]
```

### 关键逻辑（落点公式）
`app/lib/wheel-math.ts#computeTargetRotation`：
- 归一化当前旋转 `norm = ((current % 360)+360)%360`
- 目标模角 `desired = 360 - (index*segmentAngle + segmentAngle/2)`
- `delta = 5*360 + ((desired - norm + 360) % 360)`
- 返回 `current + delta`，保证每次落点在指针下命中 `randomIndex`（回归测试覆盖）。

## 3. 层级下钻模块

### 核心功能
- 预设列表 `preset-provinces` 启用下钻；选中省后按钮“进入市级抽签”，再选中市后“进入县级抽签”。
- 面包屑 `drill-down-nav` 展示路径，支持重置。

### 业务流程图
```mermaid
flowchart TD
    A[当前列表省列表] --> B[抽中省份]
    B --> C{canDrillDown? path<2 且 items 非空}
    C -->|是| D[显示进入下一级按钮]
    D --> E[drillDownPath.push(结果)\nWheel key 重置]
    E --> F{path.length}
    F -->|1| G[取 province.children → 市/区]
    F -->|2| H[取 city.children → 当前为 undefined → 空转盘]
    H --> I[空态: 请先添加目的地]
```

### 关键逻辑（当前事实）
- `app/page.tsx:53-70` 用 `provinceMap` / `cityMap` 取子级；`drillDownPath.length === 2` 时取 `city.children`，但 `app/lib/china-data.ts` 市级节点无 `children`。
- 因此第三级必为空（G-01）。修复前，文档与 UI 不得宣称三级数据完备。

## 4. 目的地与列表管理模块

### 状态契约（`app/hooks/use-destination.ts`）
- `lists: DestinationList[]`（`{id,name,items,isPreset}`）、`activeListId`、`favorites`、`history`（上限 50）、`lang`。
- localStorage 键：`destination-lists`、`active-list-id`、`destination-favorites`、`destination-history`、`app-lang`。
- 预设 4 组：省/市/县特色/一线城市；预设项在持久化时以空 items 保存，加载时以代码预设为准。

### 关键逻辑
- `toggleFavorite` / `addHistory` 用函数式 setState；`isFavorited` 派生自 favorites。
- 写入经 300ms 防抖（`persistTimer`）；读取使用类型守卫。
- 已知问题：写入无 try/catch（G-05）、`active-list-id` 恢复未校验（G-06）。

### 设置面板（`app/components/settings-sheet.tsx`，547 行）
- 两个标签：列表管理 / 地区浏览；支持添加/删除自定义项、创建/删除/重命名列表、收藏与历史查看、按地区浏览添加。
- 已知反模式：在 `setState` updater 内调用父级副作用（`handleAdd`/`handleCreateList`/`handleRenameList`，`:101-130`），StrictMode 下可能重复创建（G-04）；`:495` 硬编码 `Back`（G-03）。

## 5. AI 见解模块

```mermaid
sequenceDiagram
    participant P as page.tsx
    participant A as API route
    participant G as Gemini
    P->>A: POST {location, language}
    A->>A: 限流 10/min（XFF 首 IP）
    A->>A: 校验 location（string, ≤100, 清洗）
    A->>G: generateContent + responseSchema
    G-->>A: JSON 文本
    A->>A: JSON.parse + intro/link 类型校验 + URL 协议校验
    A-->>P: 200 {intro, link} / 400 / 429 / 500 / 502
```

完整 OpenAPI 定义见 [`04-api.md`](04-api.md) 与 [`openapi.yaml`](openapi.yaml)。

## 6. 结果卡片模块

- 三态分支：错误（重试按钮）→ 加载（骨架/脉冲）→ 成功（介绍 + 详情链接 + AI 署名）。
- 收藏心形切换；关闭按钮 `btn-close-winner`；下钻按钮由 `canDrillDown` 控制。
- `aria-live="polite"` 播报结果；`t: Translation` 共享类型约束文案。

## 7. 国际化、主题与 PWA

- i18n：`en.ts` / `zh-CN.ts`；`Translation = typeof en`；`<html lang>` 随 UI 语言动态同步（T-13）。
- 主题：`next-themes`，`attribute="class"`、system 默认、禁用过渡切换。
- PWA：`next-pwa` 生成 SW，`app/manifest.ts` 产出 `/manifest.webmanifest`；`layout.tsx:53` 仍指向 `/manifest.json`（G-02）。

## 8. 已知模块差距

| ID | 模块 | 差距 |
| --- | --- | --- |
| G-01 | 下钻 | 三级数据缺失，县级为空 |
| G-02 | PWA | manifest URL 矛盾 |
| G-03 | i18n | 硬编码 `Back`、中文空态 |
| G-04 | 列表管理 | updater 内副作用 |
| G-05/G-06 | 持久化 | 写入无 try/catch、id 未校验 |
| G-07 | AI | 默认模型待核、链接无白名单 |
| G-10 | 限流 | 单实例内存态 |

完整说明与优先级见 `specification.md` §9、`07-optimization.md` 与 `tasks.md`。
