# 任务清单（单一任务来源）

> 优先级：P0 阻断合并 ｜ P1 下一迭代 ｜ P2 计划 ｜ P3 探索
> 状态：todo｜in_progress｜blocked｜done
> 责任人：`Sut`（仓库作者/维护者，未指派代理）；“—”表示已归档或暂不指派
> 最后更新：2026-12-11
> 来源：审查报告（2026-11-08、11-13）、文档体系完善（2026-11-25）、代码/架构/性能/UX 评估（2026-11-25）、社区健康文件建设（2026-12-11）、洞察界面重构与构建链路修复（2026-12-11）
> 已完成项归档：`docs/tasks-done.md`

---

## 1. 历史修复任务（已归档，摘要）

以下 17 项已完成，详见 `docs/tasks-done.md` 与 CHANGELOG 3.5.0 / 3.6.0：
T-01 版本统一；T-02 转盘落点；T-03 依赖清理；T-04 vitest+lint 关卡（代码侧）；T-05 CSP+HSTS；T-06 限流 TTL；T-07 模型可配+解析校验；T-08 README/PWA 清理；T-09 死代码；T-10 sitemap 锚点；T-11 共享 Translation；T-12 依赖卫生；T-13 i18n/无障碍；T-14 API 502；T-15 去重 JSON.parse；T-16 文档路径修正；D-06 社区健康文件（.github/）。

---

## 2. 未完成文档完善任务

| ID | 优先级 | 任务 | 状态 | 责任人 | 计划完成 | 备注 |
| --- | --- | --- | --- | --- | --- | --- |
| D-01 | P1 | 新建系统文档体系（INDEX/01~07/openapi.yaml） | **done** | Sut | 2026-11-25 | 本轮完成；含目录、索引、版本基线 |
| D-02 | P1 | OpenAPI 校验：用 Swagger/Validator 校验 `openapi.yaml`，并生成可交互文档 | todo | Sut | 2026-12-02 | 当前为手工对齐 `route.ts`，未机器校验 |
| D-03 | P1 | 部署文档落地验证：按 `02-deployment.md` 实际执行一次 standalone 部署并回填验证结果 | todo | Sut | 2026-12-05 | 含 reverse proxy 透传 XFF 验证 |
| D-04 | P2 | 确认 Node 版本要求：统一 `.nvmdrc` → `.nvmrc` 并在 `package.json` 增 `engines` | todo | Sut | 2026-12-09 | 当前 `.nvmdrc=26.13.1`，无 engines |
| D-05 | P2 | 文档与代码同步机制：在 CI 增加“README/API/CHANGELOG 与版本一致性”检查 | todo | Sut | 2026-12-16 | 依赖 CI 建立（O-06） |

## 3. 待验证技术细节

| ID | 优先级 | 事项 | 状态 | 责任人 | 计划完成 | 验证方法 |
| --- | --- | --- | --- | --- | --- | --- |
| V-01 | P0 | 完整依赖环境下 `npm ci && npm run lint && npm run test && npm run build`（原 T-17） | **done** | Sut | 2026-12-11 | 已实跑：tsc 通过；vitest 21/21 通过；lint 仅剩 3 处既有 `set-state-in-effect` 报错（见 O-18）；build 见 V-07 |
| V-02 | P1 | `GEMINI_MODEL` 默认 `gemini-3-flash-preview` 是否可用 | todo | Sut | 2026-12-02 | 真实 key 冒烟调用；不可用则改 GA 模型（O-13） |
| V-03 | P1 | `/manifest.webmanifest` 返回 200；`/manifest.json` 404（G-02） | todo | Sut | 2026-11-30 | `curl -I` + DevTools Application |
| V-04 | P1 | PWA 安装流程在 Chrome/Safari 实际验证 | todo | Sut | 2026-12-05 | 依赖 O-05 修复 |
| V-05 | P1 | 三级下钻在修复后覆盖 34 省级抽样（G-01） | todo | Sut | 2026-12-02 | 自动化脚本遍历省级节点 children |
| V-06 | P2 | `npm ci` 在 lock 同步下无警告完成 | todo | Sut | 2026-11-30 | 与 V-01 一起执行 |
| V-07 | P1 | 洞察界面构建产物实跑验证（`next build` 通过 + 本地起服务渲染确认） | todo | Sut | 2026-12-12 | 构建已能跑通类型检查阶段，待完整成功输出与页面渲染截图 |

---

## 4. 优化项（来自 `07-optimization.md`，含优先级/责任人/计划完成）

### P0 — 阻断合并
| ID | 任务 | 责任人 | 计划完成 | 关联 |
| --- | --- | --- | --- | --- |
| O-01 | 补齐县级行政区划数据或调整产品表述 | Sut | 2026-12-02 | G-01 / V-05 |
| O-05 | 修正 manifest 链接为 `/manifest.webmanifest` | Sut | 2026-11-30 | G-02 / V-03 |
| O-15 | 三级下钻空态改为解释性文案并走 i18n | Sut | 2026-11-30 | G-01 / G-03 |
| O-18 | 修复 eslint-config-next v16 新启用的 `react-hooks/set-state-in-effect` 报错（3 处：`mode-toggle.tsx:13`、`use-destination.ts:108`、`page.tsx:81`） | Sut | 2026-12-16 | V-01 / O-02 |

### P1 — 下一迭代
| ID | 任务 | 责任人 | 计划完成 | 关联 |
| --- | --- | --- | --- | --- |
| O-02 | 移除 setState updater 内副作用 | Sut | 2026-12-09 | G-04 |
| O-03 | localStorage 写入 try/catch + active-list-id 校验 | Sut | 2026-12-09 | G-05/G-06 |
| O-06 | 部署配置：CI（lint/test/build）+ Docker + `.nvmrc` | Sut | 2026-12-16 | D-04/D-05 |
| O-08 | API 错误结构化（`{error, code}`）并同步 OpenAPI | Sut | 2026-12-12 | 04-api.md |
| O-10 | 扩充 Vitest 覆盖（route + storage，目标 ≥70%） | Sut | 2026-12-12 | T-04 |
| O-12 | AI 链接域名白名单 + prompt 防注入 | Sut | 2026-12-12 | G-07 |
| O-13 | 默认模型改稳定 GA + 可用性探测 | Sut | 2026-12-05 | V-02 |

### P2 — 计划
| ID | 任务 | 责任人 | 计划完成 | 关联 |
| --- | --- | --- | --- | --- |
| O-07 | 限流外部化（Redis / Upstash） | Sut | 2027-01-15 | G-10 |
| O-11 | 结构化日志与 requestId | Sut | 2027-01-08 | — |
| O-16 | 拆分 settings-sheet.tsx（547 行 → <200） | Sut | 2027-01-08 | O-02 |
| O-17 | 键盘操作与读屏完善（WCAG 2.1 AA） | Sut | 2027-01-15 | — |

### P3 — 探索
| ID | 任务 | 责任人 | 计划完成 | 关联 |
| --- | --- | --- | --- | --- |
| O-14 | CSP nonce/hash 移除 `unsafe-inline` 评估 | Sut | 2027-02-01 起 | — |

---

## 5. 实时指标（2026-12-11）
- 历史归档：24；文档任务：5（done 1 / todo 4）；待验证：7；优化项：16（P0×4, P1×7, P2×4, P3×1）
- 本轮完成：洞察界面视觉重构（`app/components/insight/` 组件族 + 桌面双栏/移动单栏 + 候选池色带可视化）；`zh-CN` 加 `satisfies Translation`；`wheel.tsx` / `settings-sheet.tsx` 硬编码文案走 i18n（G-03）；自托管 Geist 字体（O-09）；`eslint-config-next` 升级 v16 修复 lint 崩溃
- 当前阻塞：V-03~V-04（依赖 O-05）、V-05（依赖 O-01）、V-06（待 `npm ci` 实跑）；lint 门禁待 O-18 清零
- 文档体系入口：`docs/INDEX.md`；权威规范：`docs/specification.md`；社区文件：`.github/`
- 下次更新触发：任一任务状态变化、文档实质变更、版本升级
