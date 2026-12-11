# 协作约定与用户偏好

> 核验时间：2026-11-22｜可信度：A（用户明示/当前代码核验）、B（历史习惯，未见反例）
> 关联规范：`docs/specification.md` §1、§3、§6

## 用户偏好 [A]

- 使用**简体中文**对话与文档正文；代码标识符使用英文。
- 输出精简、直接给结论；结构化任务用清单/表格，必要时给证据路径。
- 任务文档采用 `docs/tasks.md`（进行中/全部任务）+ `docs/tasks-done.md`（归档）双文件模式，含优先级、状态、时间戳。
- 禁止全仓库批量刷写文件头版本注释；版本权威源仅 `package.json`。

## 代码与提交约定 [A/B]

- 目录遵循 Next.js App Router：`app/components/`、`app/hooks/`、`app/lib/`、`app/locales/`、`app/api/`。
- 组件/工具函数命名：组件 PascalCase，文件 kebab-case，Hook 以 `use` 开头。
- 代码注释以中文为主（历史约定 [B]，与现有源码一致）。
- 提交格式：Conventional Commits（如 `fix: ...`、`chore: ...`）。[B]
- 语义 ID 用于测试与调试；清单见规范附录 A，新增 ID 需同步更新规范。

## 文档约定 [A]

- 权威规范单一来源：`docs/specification.md`；速查 `docs/QUICK_REFERENCE.md`；历史设计稿 `docs/WIREFRAME_SPEC.md`。
- 记忆入口单一来源：`.codebuddy/memory/MEMORY.md`；`.workbuddy/memory/` 仅作归档指针。
- 交叉引用使用仓库相对路径 + 锚点，例如 `app/lib/wheel-math.ts#computeTargetRotation`。
- 每次实质性变更后，更新 CHANGELOG 对应版本条目与任务文档时间戳。

## 环境与质量 [A]

- 质量门禁：`eslint.ignoreDuringBuilds: false`、`typescript.ignoreBuildErrors: false`。
- 当前工作树 `node_modules/.bin` 为空，npm 脚本不可运行；验证需在完整依赖环境执行。
- `.nvmdrc` 为历史拼写（非标准 `.nvmrc`），属于待办 G-08，不作为约定推广。
