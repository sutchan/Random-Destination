# 随机目的地大转盘 — 快速参考

> 用途：常用命令、目录定位与关键契约速查。**权威规范见 [`specification.md`](specification.md)**；本文任何数值与规范冲突时，以规范为准。
> 版本基线：应用 v3.6.0（`package.json`）、数据 v1.4.0。最后更新：2026-12-11。

---

## 1. 常用命令

```bash
npm install          # 安装依赖（npm ci 亦可，lock 已同步）
npm run dev          # 本地开发：http://localhost:3000
npm run lint         # ESLint 检查
npm run test         # Vitest 单元测试（vitest run）
npm run build        # 生产构建（standalone 输出）
npm start            # 启动生产服务器
```

> 环境提示：本地 `node_modules/.bin` 为空时脚本不可用；Node 版本文件当前为 `.nvmdrc`（非标准拼写，见规范 G-08）。
> 原型文件 `docs/prototype.html` 为静态 HTML，直接用浏览器打开；**不是** `/docs/prototype.html` 路由（会 404）。

---

## 2. 代码定位

| 想找什么 | 去哪里 |
| --- | --- |
| 页面主体 / 下钻 / 结果卡片装配 | `app/page.tsx` |
| 转盘渲染与动画参数 | `app/components/wheel.tsx` |
| 扇区生成与落点数学 | `app/lib/wheel-math.ts`（`computeTargetRotation`） |
| 状态与 localStorage 持久化 | `app/hooks/use-destination.ts` |
| AI 代理、限流、错误码 | `app/api/destination/route.ts` |
| 行政区划数据（v1.4.0） | `app/lib/china-data.ts` |
| 文案与共享类型 | `app/locales/{en,zh-CN}.ts`（`Translation` 定义在 `en.ts`） |
| 安全头、版本注入、PWA | `next.config.ts` |
| 版本标签渲染 | `app/lib/version.ts`（`VERSION_LABEL`） |
| PWA manifest | `app/manifest.ts`（路由 `/manifest.webmanifest`） |

---

## 3. 关键契约速查

- **请求**：`POST /api/destination`，body `{ location, language }`；仅服务端持有 `GEMINI_API_KEY`。
- **错误码**：400 参数错误 / 429 限流（10 次/分钟，取 XFF 首个 IP）/ 500 未配置密钥 / 502 上游或解析失败。
- **落点**：`computeTargetRotation` 基于当前旋转归一化，确保重复抽签也命中选中扇区。
- **存储键**：`destination-lists`、`active-list-id`、`destination-favorites`、`destination-history`、`app-lang`。
- **版本**：`package.json#version` 是唯一事实源；页脚由构建期注入，不手写版本号。
- **动画**：duration 4s、ease `[0.22,1,0.36,1]`、5 圈、8 种扇区色 —— 详见规范 §5。

---

## 4. 语义 ID（常用）

`app-container` · `main-content` · `btn-lang-toggle` · `btn-settings` · `wheel-wrapper` · `btn-spin` · `drill-down-nav` · `insight-stage` · `winner-card` · `insight-result-name` · `insight-breadcrumb` · `insight-drill-down` · `insight-ribbon` · `insight-brief` · `insight-placeholder` · `btn-favorite-winner` · `btn-view-details` · `btn-close-winner` · `btn-retry-insight` · `app-footer`

完整清单见规范附录 A。

---

## 5. 相关文档

- 权威规范：`docs/specification.md`
- UI/UX 原型（历史设计稿，仅供视觉参考）：`docs/WIREFRAME_SPEC.md`
- 任务与进度：`docs/tasks.md`；已归档：`docs/tasks-done.md`
- 变更日志：`CHANGELOG.md`
- 长期记忆：`.codebuddy/memory/MEMORY.md`
