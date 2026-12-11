# 获取支持（Support）

本文件说明遇到问题、去哪里求助，以及提问前需要准备什么。

## 先查文档

绝大多数问题在仓库文档中已有答案：

| 你的问题 | 去哪里看 |
| --- | --- |
| 如何安装与部署 | [`docs/02-deployment.md`](../docs/02-deployment.md) |
| 各功能模块怎么工作 | [`docs/03-modules.md`](../docs/03-modules.md) |
| 接口调用与错误码 | [`docs/04-api.md`](../docs/04-api.md)（OpenAPI：[`docs/openapi.yaml`](../docs/openapi.yaml)） |
| 怎么用（用户视角） | [`docs/05-user-guide.md`](../docs/05-user-guide.md) |
| 报错排查 | [`docs/06-faq-troubleshooting.md`](../docs/06-faq-troubleshooting.md) |
| 开发速查 | [`docs/QUICK_REFERENCE.md`](../docs/QUICK_REFERENCE.md) |
| 全部文档索引 | [`docs/INDEX.md`](../docs/INDEX.md) |

## 提问渠道

| 场景 | 渠道 |
| --- | --- |
| 功能异常、可复现的 Bug | 提交 Issue（使用 [Bug 报告模板](ISSUE_TEMPLATE/bug_report.yml)） |
| 功能建议 | 提交 Issue（使用 [功能建议模板](ISSUE_TEMPLATE/feature_request.yml)） |
| 使用疑问、如何配置 | 提交 Issue，标题前缀 `Q:` |
| 参与开发 | 先读 [`CONTRIBUTING.md`](CONTRIBUTING.md) |
| 疑似安全漏洞 | **不要**公开提 Issue，按 [`SECURITY.md`](SECURITY.md) 私密报告 |
| 行为准则问题 | 见 [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md) |

> 本项目维护资源有限，Issue 暂不设「提问」专用模板，请用 `Q:` 前缀标题并在正文说明你的问题。

## 提问前请准备

1. **应用版本**：应用页脚显示的完整版本标签，形如 `V3.7.0· build 2612112330`。请原样填写，不要只写大版本号。
2. **运行环境**：Node.js 版本（建议 26.13.1）、浏览器及版本、部署方式（`npm run dev` / `next build` + `next start` / 容器 / 平台托管）。
3. **复现步骤**：按「操作步骤 → 期望结果 → 实际结果」三段式描述。
4. **相关配置**：如涉及 AI 洞察，请说明 `GEMINI_API_KEY` 与 `GEMINI_MODEL` 是否已配置（**请勿贴出密钥本身**）。
5. **控制台与网络面板报错**：截图或文本，AI 洞察问题请附 `/api/destination` 的响应状态码与错误体。

## 常见问题速览

| 现象 | 优先排查 |
| --- | --- |
| AI 洞察不生成或返回错误 | 是否配置 `GEMINI_API_KEY`；请求是否命中限流（10 次 / 60 秒）；模型名 `GEMINI_MODEL` 是否可用 |
| 部署后接口 404 | `/api/destination` 需要 Node 服务端运行时，不支持纯静态托管 |
| 省级下钻后第三级为空 | 行政区划数据当前仅含两级（省 → 市/区），第三级为空属已知差距，见 [`docs/tasks.md`](../docs/tasks.md) O-01 |
| PWA 无法安装 | manifest 链接需为 `/manifest.webmanifest`，见 [`docs/tasks.md`](../docs/tasks.md) O-05 |
| 语言切换后部分文案未翻译 | 属于已知待修复项（i18n 硬编码残留），已在 [`docs/tasks.md`](../docs/tasks.md) 登记 |

## 提问礼仪

- 一 Issue 一问题，便于定位与跟踪；
- 描述事实而非结论，附上复现步骤与证据；
- 提问前先搜索是否已有相同 Issue，避免重复。

再次感谢你的使用与反馈。
