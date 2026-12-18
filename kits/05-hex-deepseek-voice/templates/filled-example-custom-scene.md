# 填满示范｜普通办公/内容创作者如何改写自己的词表与场景列表

如果你不是开发者，不需要保留原模板里的硬件或工程术语（如 `ESP32`、`BIM`、`Grasshopper`），可以把 `DOMAIN_VOCABULARY` 和三个应用分组直接换成自己每天高频打交道的词与软件。

下面是一份**非技术内容运营/产品读者**填满后的最小改写切片（可直接作为让 AI 帮你改写 `hex.config.ts` 时的输入对照）：

## 1. 替换专有名词表（`DOMAIN_VOCABULARY`）

```ts
const DOMAIN_VOCABULARY =
  "Hex, DeepSeek, Obsidian, Notion, Figma, Linear, OKR, ROI, SaaS, B2B, GMV, SKU, KOC, Markdown"
```

## 2. 按自己的桌面软件习惯精简分组

> **重要提示**：`detectScene` 按 `CHAT_APPS → NOTES_APPS → CODE_APPS` 的顺序匹配，且 `context.application` 读取的是**桌面应用程序名**（比如你在浏览器里打开网页版工具，系统上报的是 `Google Chrome` 或 `Safari`，不会命中网页名称；另外不要把同属一个客户端的词拆进两个组，例如 `CHAT_APPS` 已经包含 `"飞书"` 时，就不要把 `"飞书文档"` 放进 `NOTES_APPS`，否则永远先命中 `chat`）。

```ts
const CHAT_APPS = ["wechat", "微信", "lark", "飞书", "dingtalk", "钉钉"]
const NOTES_APPS = ["obsidian", "notion", "notes", "备忘录", "typora"]
const CODE_APPS = ["antigravity", "cursor", "claude", "terminal", "终端"]
```

## 3. 改完后的真实 Before / After 验收对照

| 测试场景 | 前台桌面 App | 口述原文（本地 `Qwen3-ASR 0.6B` 转写） | 期望润色输出（DeepSeek 返回） |
| --- | --- | --- | --- |
| **短句直贴** | 微信 | `好的，收到。` | `好的，收到`（`< 8` 有效字跳过 API，秒贴且去末尾句号） |
| **专词 + 列要点** | Obsidian | `嗯今天下午主要推进三件事，第一是和设计对齐 figma 稿子，第二是算一下这周活动的 roi，第三是把 okr 周报写完。` | `今天下午主要推进三件事：\n1. 和设计对齐 Figma 稿件\n2. 核算本周活动 ROI\n3. 完成 OKR 周报` |
| **反“词表抢词”检验** | 备忘录 | `把这份总结作为未来发布在社交媒体上的案例吧`（若本地错听为 `...发布在 Figma 社交媒体上的案例吧`） | `把这份总结作为未来发布在社交媒体上的案例吧`（识别出 `Figma` 嵌入此处语意违和，不盲目保留） |
