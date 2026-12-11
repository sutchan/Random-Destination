# 未闭环问题索引

> 核验时间：2026-11-22｜可信度：A（当前代码核验）
> 权威描述见 `docs/specification.md` §9（G-01~G-10）。本文件只记录决策背景与影响，不复制规范全文。
> 任务状态以 `docs/tasks.md` 为准；本表为**核对补充**，其中多数条目尚未登记为正式任务。

## 高优先级（P0/P1）

| ID | 问题 | 影响 | 决策背景 |
| --- | --- | --- | --- |
| G-01 | 行政区划数据仅省→市/区两级，县级下钻必为空 | 三级抽签核心功能不可用；README 宣称与实现不符 | 数据文件类型定义可递归，但实际数据无第三级 children；应补数据或调整产品表述 |
| G-02 | `layout.tsx` manifest 指向 `/manifest.json` | PWA manifest 404，安装体验受损 | `app/manifest.ts` 输出 `/manifest.webmanifest`；需统一路径 |
| G-03 | i18n 硬编码（`Back`、中文空态） | 英文界面出现中文/英文残留 | 用户可见文案必须走 locale；补键并更新 `Translation` |
| G-04 | setState updater 内调用父级副作用 | StrictMode 下重复创建列表 | React 反模式；副作用移出 updater |
| G-05 | localStorage 写入无 try/catch | 隐私模式/配额满时可能抛错中断 | 与读取路径的守卫不一致 |
| G-06 | `active-list-id` 恢复未校验存在性 | 指向已删除列表时回退异常 | 恢复时需校验 id 在列表中 |
| G-07 | 默认模型 `gemini-3-flash-preview` 待核；AI 链接无域名白名单 | 可能全员 500 或开放跳转风险 | 生产建议配置稳定 GA 模型 + 域名白名单 |

## 中优先级（P2）

| ID | 问题 | 影响 |
| --- | --- | --- |
| G-08 | `.nvmdrc` 拼写、无 `clean` 脚本、原型页面不可经路由访问 | 开发环境与文档指引不一致 |
| G-09 | `Translation = typeof en` 无法静态约束 zh-CN 键同步 | 双语键漂移风险 |
| G-10 | 限流为单实例内存 Map | 多实例部署时限流不共享 |

## 已闭环（不再跟进）

- 转盘落点重复抽奖偏移、版本事实源混乱、依赖误配、构建期 lint 关卡、CSP unsafe-eval、HSTS、限流 TTL、README 夸大、PWA 产物入库、死代码、sitemap 锚点等：见 `docs/tasks-done.md` 与 CHANGELOG 3.5.0。
- 依赖与锁文件同步问题（2026-11-15 记录）：当前 `package.json` 与 `package-lock.json` root 均为 `3.5.0`，vitest 已入锁。
