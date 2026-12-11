# 01 项目概述

> 版本基线：应用 v3.5.0 / 数据 v1.4.0｜最后更新：2026-11-25
> 返回：[文档索引](INDEX.md)｜权威规范：[`specification.md`](specification.md)

## 目录
1. [背景与问题](#1-背景与问题)
2. [目标与非目标](#2-目标与非目标)
3. [技术栈选型](#3-技术栈选型)
4. [架构设计](#4-架构设计)
5. [部署形态与边界](#5-部署形态与边界)

---

## 1. 背景与问题

“随机目的地大转盘”面向“不知道去哪”的决策场景：用户通过转盘随机抽取旅行目的地，并可借助 AI 获取简要介绍，降低选择成本。

当前代码事实（2026-11-25 核验）：
- 应用以 Next.js App Router 实现，前端单页 + 服务端 AI 代理；版本权威源为 `package.json#version = 3.5.0`。
- 行政区划数据 `app/lib/china-data.ts` 标注 v1.4.0，**实际仅含“省 → 市/区”两级**，无第三级县级子节点；README 宣称的“省→市→县三级抽签”中，第三级下钻会得到空转盘（已知差距 G-01）。
- 未发现 CI/CD、Docker、vercel.json、firebase.json 等部署配置（见 `02-deployment.md`）。

## 2. 目标与非目标

### 目标
- **核心可用**：转盘抽签落点准确，重复抽签仍命中选中扇区（`app/lib/wheel-math.ts#computeTargetRotation`）。
- **决策辅助**：通过服务端代理调用 Gemini，返回 ≤100 字介绍与维基百科链接。
- **个性化**：预设列表 + 自定义列表 CRUD、收藏、最近 50 条历史、localStorage 持久化。
- **普适体验**：中英双语、系统感知主题、响应式布局、PWA 安装能力。
- **安全基线**：密钥仅服务端、CSP/HSTS、同源 API、限流与输入校验。

### 非目标（当前不承诺）
- 用户账号、登录鉴权、云端同步、多端数据互通（当前无认证体系，所有用户权限相同）。
- 真实三级（县级）抽签数据完备性（G-01）。
- 预算预估、图片预览（旧 README 夸大描述已删除）。
- 多实例共享限流（当前为单实例内存 Map，G-10）。

## 3. 技术栈选型

| 领域 | 选型 | 版本/证据 | 选型理由与约束 |
| --- | --- | --- | --- |
| 框架 | Next.js App Router | `^15.4.9`（`package.json:22`） | 的服务端路由承载 AI 密钥；`output: 'standalone'` 便于 Node 部署 |
| UI 运行时 | React | `^19.2.1` | 与 Next 15 配套；`reactStrictMode: true` 已启用 |
| 语言 | TypeScript | `5.9.3`，`strict: true`（`tsconfig.json:7`） | 类型安全；路径别名 `@/* → ./*` |
| 样式 | Tailwind CSS 4 + shadcn/ui | `tailwindcss 4.1.11`、`shadcn ^4.0.8`（devDep） | 原子化样式 + 可复用原语；`@import "shadcn/tailwind.css"` 合法 |
| 动画 | motion、canvas-confetti | `^12.23.24`、`^1.9.4` | 转盘动画与庆祝效果；confetti 动态导入减小首屏包 |
| 图标 | lucide-react | `^0.553.0` | 轻量图标 |
| AI | `@google/genai` | `^1.17.0` | 服务端调用 Gemini；模型默认 `gemini-3-flash-preview`，可经 `GEMINI_MODEL` 覆盖（G-07） |
| PWA | next-pwa v5 + `app/manifest.ts` | `^5.6.0` | 生成 SW；注意 v5 维护状态与 manifest 路径矛盾（G-02） |
| 主题 | next-themes | `^0.4.6` | system/light/dark |
| 测试 | vitest | `^2.1.8` | 目前仅 1 个测试文件，覆盖转盘数学 |

## 4. 架构设计

### 4.1 分层结构（代码事实）

```mermaid
flowchart TB
    U[浏览器/用户] --> P[app/page.tsx 页面编排]
    P --> W[components/wheel.tsx 转盘]
    P --> C[components/winner-card.tsx 结果卡片]
    P --> S[components/settings-sheet.tsx 设置面板]
    P --> H[hooks/use-destination.ts 状态与持久化]
    H --> LS[(localStorage 5 个键)]
    W --> M[lib/wheel-math.ts 纯函数]
    H --> D[lib/china-data.ts 行政区划数据 v1.4.0]
    P -->|POST /api/destination| A[app/api/destination/route.ts]
    A --> G[Gemini API 服务端密钥]
    L[app/layout.tsx + next.config.ts] --> P
```

### 4.2 关键架构决策

1. **AI 调用服务端化**：浏览器只调用同源 `/api/destination`，`GEMINI_API_KEY` 不进入客户端；API 内进行输入清洗、限流、响应结构校验与 URL 协议校验（`app/api/destination/route.ts`）。
2. **落点计算纯函数化**：`computeTargetRotation(currentRotation, randomIndex, segmentAngle)` 基于当前旋转归一化，修复重复抽签偏移；纯函数便于单测。
3. **状态本地化**：列表/收藏/历史/语言存于 localStorage，读取有类型守卫，写入目前无 try/catch（G-05）。
4. **构建期版本注入**：`package.json#version` → `next.config.ts` → `NEXT_PUBLIC_APP_VERSION/BUILD_ID` → `app/lib/version.ts#VERSION_LABEL` → 页脚；禁止手写版本。
5. **安全头集中管理**：`next.config.ts` 统一注入 CSP、HSTS、X-Frame-Options=DENY、nosniff 等；`script-src` 仍含 `'unsafe-inline'`（Next 所需），不再声明“禁止内联脚本”。

### 4.3 数据流（抽签主流程）

```mermaid
sequenceDiagram
    participant U as 用户
    participant P as page.tsx
    participant W as Wheel
    participant M as wheel-math
    participant API as /api/destination
    participant AI as Gemini
    U->>W: 点击抽签按钮
    W->>M: computeTargetRotation(当前旋转, 随机索引, 扇区角)
    M-->>W: 目标绝对角度
    W->>W: animate 4s / ease[0.22,1,0.36,1] / 5 圈
    W->>P: onSpinEnd(结果)
    P->>P: 写历史 + 动态导入 confetti
    P->>API: POST {location, language}
    API->>API: 限流(10/min) + 输入校验 + 清洗
    API->>AI: generateContent(schema)
    AI-->>API: JSON {intro, link}
    API->>API: 结构校验 + URL 协议校验
    API-->>P: 200 {intro, link} 或错误码
    P->>U: 结果卡片（含重试）
```

## 5. 部署形态与边界

- 构建输出：`standalone`；生产启动 `npm run build` → `npm start`。
- 运行环境需支持 Node.js 服务进程与服务端环境变量（`GEMINI_API_KEY`）；**不支持纯静态托管**（`/api/destination` 需要服务端运行时）。
- PWA：service worker 与 workbox 为构建产物，已 gitignore；manifest 由 `app/manifest.ts` 产出（`/manifest.webmanifest`），但 `layout.tsx:53` 仍声明 `/manifest.json`（G-02，待修复）。
- 多环境部署方案、验证命令见 [`02-deployment.md`](02-deployment.md)。

> 未验证事项统一登记于 [`tasks.md`](tasks.md)：依赖完整环境下的 lint/test/build、模型可用性、多实例限流等。
