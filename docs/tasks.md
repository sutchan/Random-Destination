# 任务清单（未完成 + 实时指标）

> 单一任务来源（single source of truth）。本文件保留任务与状态；已完成项同步归档至 `docs/tasks-done.md`。
> 最后更新：2026-11-08
> 来源：代码审查报告（2026-11-08）P0–P3

## 状态图例
- 优先级：P0｜P1｜P2｜P3
- 状态：todo｜in_progress｜blocked｜done

## 任务列表

### P0 — 严重
- [x] **T-01** 统一版本事实源到 `package.json`（已完成，2026-11-08）
  - 关联审查 #1。动作落地：`package.json` 升到 3.5.0 为权威源；页脚改构建期注入 `app/lib/version.ts`；README/CHANGELOG 对齐；CHANGELOG 修序（2.5.1 归位、新增 3.5.0）。
  - 注：未触碰文件的旧头注释（v3.4.0 等）按"禁止全仓库批量刷写"规则保留为信息性残留，以 package.json 为准。

### P1 — 高
- [x] **T-02** 修复转盘落点逻辑（已完成，2026-11-08）
  - 关联审查 #2。落点数学提取为 `app/lib/wheel-math.ts#computeTargetRotation`，以当前旋转归一化，重复抽奖命中 randomIndex；附单测覆盖。
- [x] **T-03** 清理冗余/误配依赖（已完成，2026-11-08）
  - 关联审查 #3。移除 `@base-ui/react`、`@hookform/resolvers`；`eslint-config-next` 对齐到 `^15.4.9`（与 `next@15` 一致）。
- [x] **T-04** 补测试脚手架 + 恢复构建期 lint 关卡（代码侧完成，2026-11-08；验证 blocked）
  - 关联审查 #4。新增 `vitest` 依赖与 `test` 脚本；`app/lib/__tests__/wheel-math.test.ts` 覆盖落点数学与段生成；`next.config` 设 `eslint.ignoreDuringBuilds: false`。
  - **blocked**：本机 `node_modules` 不完整（依赖安装因网络超时未完成），`npm install` 后需执行 `npm run lint`、`npm run test`、`npm run build` 验证。

### P2 — 中
- [x] **T-05** 收紧 CSP 并补 HSTS（已完成，2026-11-08）
  - 关联审查 #5、#14。`script-src` 移除 `'unsafe-eval'`，`connect-src` 仅 `'self'`；补充 `Strict-Transport-Security`。
- [x] **T-06** 限流器加 TTL + 取首个 IP（已完成，2026-11-08）
  - 关联审查 #7。`getRateLimitKey` 取 `x-forwarded-for` 首个 IP；`pruneRateLimitStore` 清理过期条目防内存泄漏。
- [x] **T-07** 稳定模型名 + 解析校验（已完成，2026-11-08）
  - 关联审查 #8。模型名改 `GEMINI_MODEL` 环境变量可覆盖；解析后校验 `intro`/`link` 字段形状。
- [x] **T-08** README 去夸大 + PWA 产物清理（已完成，2026-11-08）
  - 关联审查 #9、#6。README 移除"图片预览/预算预估"不实描述；`public/sw.js` 入 `.gitignore` 并删除；删除与 `app/manifest.ts` 冲突的 `public/manifest.json`；移除无引用的 picsum `images.remotePatterns`。

### P3 — 低
- [x] **T-09** 清理死代码（已完成，2026-11-08）
  - 关联审查 #11。删除 `use-mobile.ts`；移除 WinnerCard 未用的 `onClose`/`t.close` 及 locale 中 `close`/`readyToExplore`/`readyDesc` 键；清理调用处。
- [x] **T-10** 修正 sitemap 锚点（已完成，2026-11-08）
  - 关联审查 #12。`/#wheel`→`/#wheel-wrapper`，`/#settings`→`/#btn-settings`（指向真实 id）。
- [x] **T-11** 抽取共享 Translation 类型（已完成，2026-11-08）
  - 关联审查 #13。`app/locales/en.ts` 导出 `Translation = typeof en`；WinnerCard/SettingsSheet 的 `t` 属性统一复用，杜绝内联类型漂移。

## 实时指标
- 任务总数：11（P0×1, P1×3, P2×4, P3×3）
- 已完成：11 ｜ 进行中：0 ｜ 受阻（待验证）：1（T-04 需 `npm install` 后验证）
- 待办验证项：依赖安装 → `npm run lint` / `npm run test` / `npm run build`
- 最后更新：2026-11-08
