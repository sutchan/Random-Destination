# 06 常见问题解答（FAQ）与故障排除

> 版本基线：应用 v3.7.0｜最后更新：2026-12-12
> 返回：[文档索引](INDEX.md)｜面向：用户与运维人员

## 目录
1. [用户 FAQ](#1-用户-faq)
2. [开发者 FAQ](#2-开发者-faq)
3. [故障排除指南](#3-故障排除指南)
4. [错误码速查](#4-错误码速查)

---

## 1. 用户 FAQ

**Q1：为什么“进入县级抽签”后转盘是空的？**
A：当前行政区划数据 `app/lib/china-data.ts` 只含“省 → 市/区”两级，没有第三级子节点，这是已知差距 G-01，不是操作错误。请返回上一级或改用自定义列表。

**Q2：抽签结果和指针不一致？**
A：已修复落点计算（T-02）。若仍出现，请刷新页面重试并在 `docs/tasks.md` 登记复现步骤；同时确认未自定义修改 `app/lib/wheel-math.ts`。

**Q3：AI 介绍一直转圈或显示“获取目的地详情失败”？**
A：可能原因：服务端未配置 `GEMINI_API_KEY`（500）、模型名不可用或上游失败（502）、被限流（429）、网络不通。普通用户可稍后重试；运维人员按 §3 排查。

**Q4：我的列表/收藏/历史会同步到其他设备吗？**
A：不会。数据仅存于当前浏览器 localStorage，不提供账号与云同步；清除站点数据会丢失。

**Q5：为什么设置里预设列表不能编辑/删除？**
A：预设列表由代码内置（`PRESETS`），仅自定义列表可编辑。可创建新列表并添加所需地点。

**Q6：PWA 安装后图标/名字异常？**
A：`layout.tsx` 仍声明 `/manifest.json`，而实际 manifest 为 `/manifest.webmanifest`（G-02），部分浏览器读取不到安装元数据。修复前可直接使用浏览器书签。

**Q7：英文界面为何偶尔出现“Back”或中文空态？**
A：存在 i18n 硬编码残留（G-03），已登记优化。

## 2. 开发者 FAQ

**Q8：为什么 `npm install` 后脚本仍无法运行？**
A：检查 `node_modules/.bin` 是否为空；依赖不完整会导致 `lint/test/build` 失败，属环境问题而非代码错误。当前工作树门禁已实跑通过（归档 V-01）；`npm ci` 干净安装的完整实跑仍待补（任务 V-06）。

**Q9：`npm ci` 会不会因版本不一致失败？**
A：当前 `package.json` 与 `package-lock.json` root 均为 3.7.0，devDeps 含 vitest，文件级比对一致。

**Q10：为什么 `next build` 在无网络环境失败？**
A：v3.6.0 起字体已自托管（`app/layout.tsx` 用 `next/font/local` 读取 `app/fonts/Geist-latin.woff2`），构建期不再请求字体源，O-09 已关闭。若仍失败，请排查 `npm ci` 是否完整安装（任务 V-06）与其他网络依赖。

**Q11：为何 `/manifest.json` 404？**
A：`app/manifest.ts` 输出路由为 `/manifest.webmanifest`；`public/manifest.json` 已删除。修复 `layout.tsx:53` 即可（G-02）。

**Q12：`docs/prototype.html` 为什么访问 404？**
A：它是仓库内静态文件，不在 `public/`，不能通过 `/docs/prototype.html` 访问；请用浏览器直接打开文件。

## 3. 故障排除指南

| 症状 | 可能原因 | 排查步骤 | 修复/缓解 |
| --- | --- | --- | --- |
| 页面空白/构建失败 | 依赖不完整、TS/lint 错误 | `npm ci` → `npm run lint` → `npm run build`，查看错误行 | 完整依赖环境重试；按错误修代码 |
| API 500 | 无 `GEMINI_API_KEY` | 检查服务端环境变量（不是 `.env.local` 前端变量） | 设置密钥并重启服务 |
| API 502 | Gemini 无响应/结构不符/模型名无效 | dev 日志（`NODE_ENV=development` 打印）、换 `GEMINI_MODEL` | 配置稳定 GA 模型；检查上游状态 |
| API 429 | 同 IP 1 分钟内 >10 次 | 检查代理链 `x-forwarded-for` | 降低频率；多实例需外部限流（G-10） |
| 结果卡片加载慢 | Gemini 网络延迟 | 浏览器 Network 面板查看 `/api/destination` 耗时 | 优化超时/缓存策略（O-05） |
| 设置重复创建列表 | updater 内副作用 + StrictMode | 观察 `handleAdd`/`handleCreateList`（`settings-sheet.tsx:101-130`） | 将副作用移出 updater（G-04） |
| 收藏/历史丢失 | 清除站点数据、隐私模式写入失败 | 检查 localStorage 键是否存在 | 备份数据；修复写入 try/catch（G-05） |
| PWA 安装失败 | manifest 路径错误、SW 未注册 | DevTools → Application → Manifest/Service Workers | 修正 manifest URL（G-02） |
| 安全头缺失 | 反向代理覆盖 | `curl -I` 检查响应头 | 在代理层保留/补充 `next.config.ts` 头 |

### 诊断命令
```bash
npm run lint
npm run test
npm run build
curl -i http://localhost:3000/api/destination -H 'Content-Type: application/json' -d '{"location":"北京","language":"zh-CN"}'
curl -I http://localhost:3000/manifest.webmanifest
```

## 4. 错误码速查

| 码 | 接口语义 | 用户可操作 | 运维动作 |
| --- | --- | --- | --- |
| 400 | 参数无效 | 检查地点输入 | 校验客户端 body |
| 429 | 限流 | 稍后重试 | 检查 XFF 与限流配置 |
| 500 | 服务器配置/未知异常 | 稍后重试 | 检查 `GEMINI_API_KEY` 与日志 |
| 502 | 上游/解析失败 | 点“重试” | 检查模型名与 Gemini 可用性 |

> 未解决或新发现的问题请登记到 [`tasks.md`](tasks.md)，包含复现步骤、预期/实际结果与环境信息。
