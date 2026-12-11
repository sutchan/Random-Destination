# 02 安装部署指南

> 版本基线：应用 v3.7.0 / 数据 v1.4.0｜最后更新：2026-12-12
> 返回：[文档索引](INDEX.md)｜事实基线：当前工作树；未验证项见 [`tasks.md`](tasks.md)

## 目录
1. [环境依赖清单](#1-环境依赖清单)
2. [本地开发环境](#2-本地开发环境)
3. [配置步骤](#3-配置步骤)
4. [多环境部署方案](#4-多环境部署方案)
5. [验证方法](#5-验证方法)
6. [已知部署约束](#6-已知部署约束)

---

## 1. 环境依赖清单

| 依赖 | 要求 | 证据/说明 |
| --- | --- | --- |
| Node.js | 仓库记录 `26.13.1`（`.nvmdrc:1`，文件名非标准）；`package.json` **无 engines 字段** | Next 15 + React 19 需现代 Node；建议使用受支持的 LTS（如 20 LTS），但仓库未声明，列为待验证项 D-04 |
| npm | 与 Node 配套；`package-lock.json` v3 | `npm ci` 可用（lock root 3.7.0 与 package.json 同步） |
| Gemini API Key | 必需（AI 功能） | `.env.example:12`；无 key 时 `/api/destination` 返回 500 |
| 网络 | 构建期 `next/font/google` 需访问字体源 | `app/layout.tsx:5`；离线构建风险（O-09） |
| 运行环境 | Node 服务进程 | `output: 'standalone'`（`next.config.ts:74`）；不支持纯静态托管 |

## 2. 本地开发环境

```bash
git clone <repository-url>
cd Random-Destination
npm ci                       # 或 npm install
cp .env.example .env.local
# 编辑 .env.local：填入 GEMINI_API_KEY
npm run dev                  # http://localhost:3000
```

可用脚本（`package.json:5-11`）：`dev` / `build` / `start` / `lint` / `test` / `vitest run`。**无 `clean` 脚本**（G-08）。

## 3. 配置步骤

### 3.1 环境变量（`.env.local`）
| 变量 | 必填 | 默认值 | 用途 |
| --- | --- | --- | --- |
| `GEMINI_API_KEY` | 是 | 无 | 服务端 Gemini 密钥；禁止 `NEXT_PUBLIC_` 前缀 |
| `GEMINI_MODEL` | 否 | `gemini-3-flash-preview` | 覆盖模型名；生产建议稳定 GA 模型（G-07） |
| `APP_URL` | 否 | `http://localhost:3000` | 站点自引用地址（模板说明） |
| `NODE_ENV` | 否 | `development` | 控制错误日志输出（dev 才打印） |
| `NEXT_PUBLIC_SITE_URL` | 否 | `https://sutchan.github.io` | canonical/sitemap/robots 的站点 URL（`layout.tsx:11`、`sitemap.ts:4`、`robots.ts:4`） |

### 3.2 Next 配置要点（`next.config.ts`）
- 安全头：`default-src 'self'`、`script-src 'self' 'unsafe-inline'`、`connect-src 'self'`、HSTS、X-Frame-Options=DENY 等。
- 构建期注入：`NEXT_PUBLIC_APP_VERSION`、`NEXT_PUBLIC_BUILD_ID`（yymmddhhmm）。
- `withPWA({ dest:'public', register:true, skipWaiting:true, disable: dev })`；生成物 gitignore。
- `reactStrictMode: true`、`output: 'standalone'`、`transpilePackages: ['motion']`。
- 质量门禁：`eslint.ignoreDuringBuilds: false`、`typescript.ignoreBuildErrors: false`。

## 4. 多环境部署方案

> 仓库当前**未提供** Docker/CI/vercel/firebase 配置；以下为可落地的方案建议，其中“现状”列标明是否已经具备。

| 环境 | 现状 | 推荐流程 | 关键注意 |
| --- | --- | --- | --- |
| 本地开发 | 已支持 | `npm ci` → `.env.local` → `npm run dev` | HMR 可被 `DISABLE_HMR=true` 关闭（`next.config.ts:85-94`） |
| 生产 Node（standalone） | 构建配置已支持 | `npm ci` → `npm run build` → 部署 `.next/standalone` + `.next/static` + `public/` → `node server.js` | 必须设置 `GEMINI_API_KEY`；反向代理需透传 `x-forwarded-for`（限流取首段） |
| 容器化 | **未提供** | 待实施：基于 `node:20-alpine` 多阶段构建，复制 standalone 产物，非 root 运行；环境变量注入 | 见优化项 O-08 / 任务 D-06 |
| Serverless / 边缘 | **未提供/不推荐** | 若采用，需替换内存限流为外部存储（G-10），并确认 Node runtime 与 4s 动画无关（动画在浏览器） | `/api/destination` 为 Node 路由，需服务端运行时 |
| 纯静态托管（GitHub Pages） | **不支持** | 不可用：API 路由需服务端执行 | 若强行静态化需将 AI 调用迁至外部函数并暴露密钥风险，不推荐 |

## 5. 验证方法

### 5.1 构建与质量门禁
```bash
npm run lint        # ESLint
npm run test        # Vitest（当前仅 wheel-math.test.ts）
npm run build       # 生产构建
npm start           # 启动生产服务器（默认 3000）
```
> 门禁命令已在完整依赖环境验证通过（`tsc --noEmit` / `npm run lint` / `npm run test` / `next build`，见归档 V-01）；`npm ci` 的干净安装实跑仍待补（任务 V-06）。

### 5.2 运行期冒烟检查
1. 打开 `http://localhost:3000`，确认转盘渲染、语言/主题切换可用。
2. 点击抽签，确认旋转停止后结果卡片出现；再次抽签确认落点仍与选中扇区一致（回归 T-02）。
3. 调用 API（需真实 key）：
   ```bash
   curl -X POST http://localhost:3000/api/destination \
     -H 'Content-Type: application/json' \
     -d '{"location":"广东 广州","language":"zh-CN"}'
   ```
   预期 200：`{"intro":"...","link":"https://..."}`。
4. 无 key 时预期 500；连续 11 次/分钟预期第 11 次 429。
5. 检查响应头包含 CSP / HSTS / X-Frame-Options=DENY。
6. 检查 PWA manifest：`curl -I http://localhost:3000/manifest.webmanifest` 应为 200；`/manifest.json` 当前为 404（G-02）。

## 6. 已知部署约束

- `npm run build` 在无外网环境可能因 `next/font/google` 失败（O-09）。
- `.nvmdrc` 拼写非标准，CI 若读取 `.nvmrc` 将失效（G-08）。
- `docs/prototype.html` 是静态文件，浏览器直接打开；不是 `/docs/prototype.html` 路由。
- 多实例部署下，限流 Map 不共享（G-10）。
- manifest 路径矛盾会导致 PWA 安装元数据缺失（G-02）。

> 所有待验证/待实施项已按优先级、责任人与计划时间登记在 [`tasks.md`](tasks.md)。
