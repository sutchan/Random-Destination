# 文档索引 — Random Destination Wheel

> 版本基线：应用 v3.7.0 / 数据 v1.4.0｜最后更新：2026-12-12
> 事实基线：当前工作树（HEAD `8438755` + 未提交文档/代码改动）。本文是文档体系入口，权威实现规范见 [`specification.md`](specification.md)。

## 目录结构

### 1. 核心文档（按阅读顺序）
| 序号 | 文档 | 内容 | 状态 |
| --- | --- | --- | --- |
| 01 | [`01-overview.md`](01-overview.md) | 项目概述：背景、目标、技术栈选型、架构设计 | 已完成 |
| 02 | [`02-deployment.md`](02-deployment.md) | 安装部署：环境依赖、配置、多环境方案、验证方法 | 已完成 |
| 03 | [`03-modules.md`](03-modules.md) | 功能模块说明：模块划分、流程图、关键逻辑 | 已完成 |
| 04 | [`04-api.md`](04-api.md) | API 接口文档（OpenAPI 3.0.3） | 已完成 |
| 05 | [`05-user-guide.md`](05-user-guide.md) | 用户操作指南：角色权限、流程图、详细步骤 | 已完成 |
| 06 | [`06-faq-troubleshooting.md`](06-faq-troubleshooting.md) | FAQ 与故障排除 | 已完成 |
| 07 | [`07-optimization.md`](07-optimization.md) | 优化建议与未来展望（代码/架构/性能/UX） | 已完成 |

### 2. 规范与治理
| 文档 | 用途 |
| --- | --- |
| [`specification.md`](specification.md) | 权威项目规范（术语、契约、等级、已知差距 G-01~G-10） |
| [`QUICK_REFERENCE.md`](QUICK_REFERENCE.md) | 开发者速查 |
| [`WIREFRAME_SPEC.md`](WIREFRAME_SPEC.md) | UI/UX 历史设计稿 |
| [`tasks.md`](tasks.md) | 任务、待验证事项、优化项（优先级/责任人/计划时间） |
| [`tasks-done.md`](tasks-done.md) | 已归档任务 |
| [`openapi.yaml`](openapi.yaml) | 机器可读 OpenAPI 3.0.3 定义 |

### 3. 社区文件
| 文件 | 用途 |
| --- | --- |
| [`.github/CONTRIBUTING.md`](../.github/CONTRIBUTING.md) | 贡献指南：开发环境、质量门禁、代码规范、版本号规则、PR 流程 |
| [`.github/CODE_OF_CONDUCT.md`](../.github/CODE_OF_CONDUCT.md) | 贡献者公约 2.1（简体中文版） |
| [`.github/SECURITY.md`](../.github/SECURITY.md) | 安全策略：漏洞私密报告渠道与响应时限 |
| [`.github/SUPPORT.md`](../.github/SUPPORT.md) | 获取支持：提问渠道与提问前准备 |
| [`.github/GOVERNANCE.md`](../.github/GOVERNANCE.md) | 维护者与治理：决策方式与权威来源 |
| [`.github/ISSUE_TEMPLATE/`](../.github/ISSUE_TEMPLATE/) | Issue 表单模板（Bug 报告 / 功能建议 / 导流链接） |
| [`.github/PULL_REQUEST_TEMPLATE.md`](../.github/PULL_REQUEST_TEMPLATE.md) | Pull Request 模板 |

### 4. 记忆文档
| 入口 | 路径 |
| --- | --- |
| 项目记忆索引 | [`.codebuddy/memory/MEMORY.md`](../.codebuddy/memory/MEMORY.md) |

---

## 文档约定

- **优先级**：P0 强制 / P1 应当 / P2 建议 / P3 可选（详见 `specification.md` §1）。
- **可信度标注**：正文中的“当前事实”均对应代码路径与行号；未验证事项在 `docs/tasks.md` 中登记为“待验证”。
- **版本控制**：每份文档头部包含“版本基线 / 最后更新”；实质性变更同步更新本索引与 `CHANGELOG.md`。
- **引用规则**：使用仓库相对路径 + 锚点；如 `app/lib/wheel-math.ts#computeTargetRotation`。
- **术语**：以 `specification.md` 术语统一表为准（目的地/列表/下钻/抽签/扇区/结果卡片/设置面板）。

## 读者路径

- 最终用户 → `05-user-guide.md`、`06-faq-troubleshooting.md`
- 新开发者 → `01-overview.md` → `02-deployment.md` → `03-modules.md` → `04-api.md`
- 维护者/架构师 → `specification.md` → `07-optimization.md` → `tasks.md`
