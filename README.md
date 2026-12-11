# 随机目的地大转盘 v3.6.0 | 数据 v1.4.0

一个可自定义的旋转转盘，用于抽取随机旅游目的地，并提供 AI 驱动的见解、历史记录和收藏功能。支持“省 -> 市 -> 县”三级联动抽签。

## 功能特点

- **层级抽签**: 选定省份后可进入市级抽签，选定城市后可进入县级抽签。
- **可自定义转盘**: 添加你自己的目的地或使用预设列表。
- **AI 见解**: 为抽中的目的地获取简要介绍与维基百科链接。
- **历史与收藏**: 记录你的抽取历史并保存心仪的地点。
- **响应式设计**: 针对手机、平板和桌面端进行了优化。
- **深色模式**: 支持系统主题和手动切换。

## 技术栈

- **框架**: Next.js 15+ (App Router)
- **样式**: Tailwind CSS
- **动画**: Motion (framer-motion)
- **AI**: Google Gemini 3 Flash
- **图标**: Lucide React
- **组件库**: shadcn/ui

## 快速开始

1. 克隆仓库。
2. 安装依赖: `npm install`。
3. 在 `.env` 中设置环境变量。
4. 启动开发服务器: `npm run dev`。

## 文档

完整文档入口见 [`docs/INDEX.md`](docs/INDEX.md)：

- [01 项目概述](docs/01-overview.md)｜[02 安装部署](docs/02-deployment.md)｜[03 功能模块](docs/03-modules.md)
- [04 API 文档](docs/04-api.md)（OpenAPI：[`openapi.yaml`](docs/openapi.yaml)）｜[05 用户指南](docs/05-user-guide.md)｜[06 FAQ/故障排除](docs/06-faq-troubleshooting.md)
- [07 优化建议与未来展望](docs/07-optimization.md)｜[权威规范](docs/specification.md)｜[任务清单](docs/tasks.md)

> 事实提醒：行政区划数据当前仅含省 → 市/区两级，第三级下钻为空（任务 O-01）；`/api/destination` 需 Node 服务端运行时，不支持纯静态托管。

## 参与贡献

- [贡献指南](.github/CONTRIBUTING.md)｜[贡献者公约](.github/CODE_OF_CONDUCT.md)｜[安全策略](.github/SECURITY.md)｜[获取支持](.github/SUPPORT.md)｜[治理与维护者](.github/GOVERNANCE.md)
- 提交 Issue 请使用模板（[Bug 报告](.github/ISSUE_TEMPLATE/bug_report.yml)｜[功能建议](.github/ISSUE_TEMPLATE/feature_request.yml)），提交 PR 前先读[贡献指南](.github/CONTRIBUTING.md)。

## 开源协议

MIT
