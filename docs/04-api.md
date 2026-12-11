# 04 API 接口文档（OpenAPI 3.0.3）

> 版本基线：应用 v3.7.0｜最后更新：2026-12-12
> 机器可读定义：[`openapi.yaml`](openapi.yaml)｜返回：[文档索引](INDEX.md)
> 事实来源：`app/api/destination/route.ts`（2026-11-25 核验）

## 目录
1. [接口总览](#1-接口总览)
2. [POST /api/destination](#2-post-apidestination)
3. [参数说明](#3-参数说明)
4. [返回格式与错误码](#4-返回格式与错误码)
5. [调用示例](#5-调用示例)
6. [限流与安全](#6-限流与安全)
7. [已知约束](#7-已知约束)

---

## 1. 接口总览

| 项 | 值 |
| --- | --- |
| Base URL | `http://localhost:3000`（本地）/ 部署域名 |
| 协议 | HTTPS（生产） |
| 认证 | 无（浏览器同源调用；服务端持有密钥） |
| 内容类型 | `application/json` |
| 接口数量 | 1（`POST /api/destination`） |
| OpenAPI | 3.0.3，见 `docs/openapi.yaml` |

## 2. POST /api/destination

**摘要**：获取目的地 AI 简介与维基百科链接。

**处理流程**（代码事实）：
1. 取 `x-forwarded-for` / `x-real-ip` / `"unknown"`，取首个 IP 作为限流键。
2. `checkRateLimit`：10 次/60 秒，过期条目清理；超限 → 429。
3. 解析 JSON body；`location` 必须是非空字符串，否则 400。
4. 清洗：`location.slice(0,100).replace(/[<>"'`;]/g,"")`。
5. 取服务端 `GEMINI_API_KEY`；无 → 500。
6. 调用 `ai.models.generateContent`：模型 `process.env.GEMINI_MODEL || "gemini-3-flash-preview"`，`responseMimeType: application/json`，schema 要求 `{intro, link}`。
7. `response.text` 为空 → 502；JSON.parse 后校验 `intro`/`link` 为 string，否则 502。
8. `new URL(link)` 且协议属 `http:`/`https:` 才保留，否则回退 `https://en.wikipedia.org/wiki/<encoded location>`。
9. 返回 200 JSON。

## 3. 参数说明

### 请求体（application/json）
| 字段 | 类型 | 必填 | 约束 | 说明 |
| --- | --- | --- | --- | --- |
| `location` | string | 是 | ≤100 字符；危险字符被过滤 | 地点全路径，如 `广东 广州 天河区` |
| `language` | string | 否 | `en` 或 `zh-CN`（其他按 en） | prompt 语言；前端传当前 UI 语言 |

### 响应体（200）
| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `intro` | string | 简介（prompt 要求 ≤100 字符） |
| `link` | string (URI) | 维基百科链接或上游返回的 http(s) URL |

## 4. 返回格式与错误码

| 状态码 | 含义 | 触发条件 | 响应体 |
| --- | --- | --- | --- |
| 200 | 成功 | 正常返回 | `{intro, link}` |
| 400 | 参数错误 | `location` 缺失或非字符串 | `{error:"无效的地点参数"}` |
| 429 | 限流 | 同 IP 60 秒内超过 10 次 | `{error:"请求过于频繁，请稍后再试"}` |
| 500 | 服务端配置错误 | 无 `GEMINI_API_KEY` 或未知异常 | `{error:"服务器配置错误"}` 或 `{error:"获取目的地详情失败"}` |
| 502 | 上游/解析失败 | 无响应文本、JSON 结构不符 | `{error:"获取目的地详情失败"}` |

> 注意：500 在“无密钥”与“未知异常 catch”两种分支都可能返回“获取目的地详情失败”；错误粒度仍是优化项（O-06）。

## 5. 调用示例

### curl
```bash
curl -X POST http://localhost:3000/api/destination \
  -H 'Content-Type: application/json' \
  -d '{"location":"广东 广州","language":"zh-CN"}'
```

### JavaScript (fetch)
```js
const res = await fetch('/api/destination', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ location: 'Kyoto', language: 'en' }),
})
if (!res.ok) {
  const { error } = await res.json()
  throw new Error(error)
}
const { intro, link } = await res.json()
```

### 成功响应
```json
{ "intro": "广州是广东省省会，以粤菜和珠江夜景闻名。", "link": "https://zh.wikipedia.org/wiki/%E5%B9%BF%E5%B7%9E" }
```

### 错误响应（429）
```json
{ "error": "请求过于频繁，请稍后再试" }
```

## 6. 限流与安全

- 限流：每 IP 10 次/分钟；键取 `x-forwarded-for` 首段（`getRateLimitKey`），避免伪造转发链绕过。
- 内存：`rateLimitStore` 为模块级 Map，含 TTL 清理；**单实例有效**，多实例不共享（G-10）。
- 密钥：`GEMINI_API_KEY` 仅服务端读取；前端无 `NEXT_PUBLIC_` 暴露。
- 输入清洗：截断 + 过滤 `< > " ' \` ;`，降低 prompt injection 面。
- 链接：仅允许 http/https 协议，否则回退维基百科 URL（域名白名单仍缺失，G-07）。

## 7. 已知约束

- 默认模型 `gemini-3-flash-preview` 可用性待核；生产建议通过 `GEMINI_MODEL` 配置稳定 GA 模型。
- 无 API Key 时前端显示错误卡片并可重试，无离线降级介绍文案。
- Schema 校验仅检查两个字符串字段，不限制 `intro` 实际长度或 `link` 域名。
- OpenAPI 定义描述的是**当前实现**；任何 API 变更需同步更新 `openapi.yaml` 与本文，并在 `CHANGELOG.md` 记录。

> 详细优化建议见 [`07-optimization.md`](07-optimization.md)，任务登记见 [`tasks.md`](tasks.md)。
