# 项目身份与技术栈

> 核验时间：2026-11-22｜可信度：A（当前 `package.json` / 源码直接核验）
> 关联规范：`docs/specification.md` §2–§6

## 身份

| 项 | 值 | 来源 |
| --- | --- | --- |
| 名称 | `random-destination` | `package.json#name` |
| 应用版本 | `3.5.0`（权威源：`package.json#version`） | `package.json` |
| 数据版本 | `v1.4.0` | `app/lib/china-data.ts`、README |
| 形态 | Next.js 15 App Router 单页应用，PWA，standalone 输出 | `next.config.ts` |
| 功能 | 转盘抽签、省→市→县下钻（当前数据仅两级）、AI 介绍、收藏与历史、中英双语、主题切换 | `app/page.tsx` |

## 技术栈（当前依赖）

- 框架：Next.js `^15.4.9`、React `^19.2.1`、TypeScript `5.9.3`
- 样式：Tailwind CSS `4.1.11`、`@tailwindcss/postcss`、`tw-animate-css`、`shadcn` v4
- 动画/交互：`motion`、`canvas-confetti`
- 组件：Radix UI（dialog / select / slot）、lucide-react
- AI：`@google/genai`（服务端代理，模型默认 `gemini-3-flash-preview`，可经 `GEMINI_MODEL` 覆盖）
- PWA：`next-pwa` v5 + `app/manifest.ts`
- 主题：`next-themes`
- 测试：`vitest`（脚本 `npm run test`）

## 版本注入机制

`package.json#version` → `next.config.ts` 读取 → 注入 `NEXT_PUBLIC_APP_VERSION` / `NEXT_PUBLIC_BUILD_ID` → `app/lib/version.ts#VERSION_LABEL` → 页脚渲染。**禁止在页脚或源码头手写版本号。**

## 关键路径

- 转盘落点：`app/lib/wheel-math.ts#computeTargetRotation`
- AI 代理与限流：`app/api/destination/route.ts`
- 状态持久化：`app/hooks/use-destination.ts`
- 行政区划数据：`app/lib/china-data.ts`（实际仅省→市/区两级）
