# 贡献指南（Contributing Guide）

感谢你愿意为「随机目的地大转盘」贡献代码、文档或反馈。本指南说明本仓库的开发流程与硬性约束，帮助你的贡献一次通过评审。

> 参与本项目即表示你同意遵守 [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md)。

## 1. 项目概览

| 项 | 值 |
| --- | --- |
| 形态 | Next.js 15（App Router）单页应用，PWA，standalone 输出 |
| 技术栈 | React 19 · TypeScript（strict）· Tailwind CSS 4 · Motion · shadcn/ui · Vitest |
| AI 能力 | Google Gemini（**仅服务端代理** `/api/destination` 持有密钥） |
| 许可 | MIT（见根目录 [`LICENSE`](../LICENSE)） |
| 权威规范 | [`docs/specification.md`](../docs/specification.md)（术语、契约、约束等级 P0–P3） |
| 文档索引 | [`docs/INDEX.md`](../docs/INDEX.md) |

术语统一以 [`docs/specification.md`](../docs/specification.md) 的术语表为准（目的地 / 列表 / 下钻 / 抽签 / 扇区 / 洞察面板 / 设置面板等），请勿在文案中使用同义词混写。

## 2. 开发环境

| 依赖 | 要求 | 说明 |
| --- | --- | --- |
| Node.js | **26.13.1** | 仓库根 `.nvmdrc` 记录该版本；标准名 `.nvmrc` 的统一已在 [`docs/tasks.md`](../docs/tasks.md) D-04 登记 |
| npm | 与 Node 配套 | 使用 `package-lock.json`（lockfile v3），CI/验证一律 `npm ci` |
| Gemini API Key | 运行 AI 洞察时必需 | 见下一节；**禁止**提交任何真实密钥 |

```bash
# 1. 安装依赖（严格按 lock）
npm ci

# 2. 准备环境变量：复制模板并填入自己的 Key
cp .env.example .env.local
#    GEMINI_API_KEY=<你的 key>   # 仅服务端变量，禁止加 NEXT_PUBLIC_ 前缀
#    GEMINI_MODEL=gemini-3-flash-preview  # 可选，覆盖默认模型

# 3. 启动开发服务器
npm run dev
```

环境变量说明见 [`.env.example`](../.env.example) 与 [`docs/02-deployment.md`](../docs/02-deployment.md)。

## 3. 质量门禁（提交前必须全部通过）

```bash
npm run lint    # ESLint 9（flat config），0 error
npm run test    # Vitest 单测
npm run build   # 生产构建；内含 ESLint 与 TypeScript 校验
```

- `next.config.ts` 中 `eslint.ignoreDuringBuilds` 与 `typescript.ignoreBuildErrors` 均为 `false`，**构建即门禁**，构建失败不得绕过。
- TypeScript 开启 `strict`，不得使用 `any` 逃逸类型检查。
- 覆盖率目标 ≥ 80%；新增逻辑必须配套测试。

### 测试约定

- 测试文件放 `app/lib/__tests__/`，命名为 `*.test.ts`。
- 优先把纯计算逻辑（扇区生成、落点计算、层级解析等）下沉到 `app/lib/` 的独立模块，使其脱离 React/DOM 即可单测。
- 提交 PR 前附上 `npm run test` 的真实输出，不接受「本地应该能过」。

## 4. 代码规范

| 约定 | 要求 |
| --- | --- |
| 目录组织 | `app/components/`、`app/hooks/`、`app/lib/`、`app/locales/`、`app/api/` |
| 命名 | 文件 kebab-case；组件 PascalCase；Hook 以 `use` 开头；常量 `SCREAMING_SNAKE_CASE` |
| 文件长度 | 单个源文件 **超过 200 行必须按职责拆分**（组件 / hooks / 常量 / 类型分文件），拆分不得改变对外导出契约 |
| 文件头注释 | 每个源文件首行标注 `// <相对路径> v<版本>` |
| 注释语言 | 关键逻辑使用中文注释，说明「为什么」而非复述代码 |
| 语义化 ID | 主要容器与关键 DOM 元素使用 kebab-case 语义 ID（如 `insight-stage`），便于测试定位与无障碍关联；新增 ID 需同步规范附录 |
| i18n | 所有用户可见文案必须进 `app/locales/zh-CN.ts` 与 `app/locales/en.ts`，两语言键一一对应；`en.ts` 导出共享 `Translation` 类型 |
| 安全 | `GEMINI_API_KEY` 等服务端变量禁止进入客户端代码、日志与响应体 |

## 5. 版本号规则

- **唯一权威源**：`package.json#version`。页脚展示的 `V<语义版本>· build <10位>` 由 `next.config.ts` 构建期注入，禁止在页面或源码中手写版本号。
- **任何改动（代码 / 文档 / 配置）都必须同步升级一次最小版本号**：
  - `patch`（`x.y.Z → x.y.Z+1`）：修复、文档、重构、样式、配置、依赖调整；
  - `minor`（`x.Y → x.Y+1.0`）：新功能、向后兼容变更；
  - `major`（`x → x+1.0.0`）：破坏性变更。
- 升级后需同步：`package.json`、`package-lock.json`（root）、`app/lib/version.ts` 兜底值、README 版本标题、`CHANGELOG.md` 新增对应小节，以及 `docs/` 中声明的版本基线。
- **文件头版本注释只更新本次实际改动的文件**，禁止全仓库批量刷写。

## 6. 提交与分支

### 分支

| 分支 | 用途 |
| --- | --- |
| `main` | 生产代码 |
| `develop` | 集成分支 |
| `feature/*` | 新功能开发 |
| `fix/*`、`bugfix/*` | 缺陷修复（`bugfix` 为非紧急） |
| `hotfix/*` | 紧急生产修复 |
| `release/*` | 发布准备 |

### 提交信息（Conventional Commits）

```
<type>: <简短描述>

[可选正文：说明动机与影响，每行 ≤72 字符]

[可选页脚：Closes #123 / BREAKING CHANGE: ...]
```

`type` 取值：`feat` 新增功能、`fix` 修复、`docs` 文档、`style` 样式、`refactor` 重构、`test` 测试、`chore` 构建/依赖/配置、`perf` 性能、`ci` CI/CD、`revert` 回滚。

描述要求：≤50 字符、动词开头、小写开头、无句号结尾。

### Pull Request

1. `git add` → `git commit` → `git push`，PR 目标为 `main` 或 `develop`。
2. PR 标题遵循上述提交信息格式。
3. PR 描述需包含：**变更总结 + 动机 + 测试说明**（真实执行的命令与结果）。
4. 逐项确认 [`PULL_REQUEST_TEMPLATE.md`](PULL_REQUEST_TEMPLATE.md) 的清单。
5. 涉及规范、术语、数据结构变更时，同步更新 [`docs/specification.md`](../docs/specification.md)。
6. 提交涉及新功能或修复时，同步更新 [`CHANGELOG.md`](../CHANGELOG.md) 与版本号。

## 7. 文档与任务管理

- 文档体系入口：[`docs/INDEX.md`](../docs/INDEX.md)；权威规范：[`docs/specification.md`](../docs/specification.md)。
- **未完成任务的唯一来源是 [`docs/tasks.md`](../docs/tasks.md)**；任务完成后连同完整字段移入 [`docs/tasks-done.md`](../docs/tasks-done.md)，主清单不得保留已完成条目。
- 文档引用使用仓库相对路径 + 锚点，例如 `app/lib/wheel-math.ts#computeTargetRotation`。

## 8. 安全问题

请勿在公开 Issue 中披露漏洞。请按 [`SECURITY.md`](SECURITY.md) 的私密报告渠道联系我们。

## 9. 行为准则

请阅读并遵守 [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md)。举报方式见该文件「监督」一节。

## 10. 许可

提交即表示你同意你的贡献依照 MIT 协议授权。
