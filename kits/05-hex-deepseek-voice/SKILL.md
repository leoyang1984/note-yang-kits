---
name: hex-deepseek-voice
description: 在 Apple Silicon Mac 上协助用户配置“本地 Hex（v3.9.0+）听写 + DeepSeek API 按场景润色”的语音输入工作流，包括环境与版本检查、定制个人专有名词表与 App 场景分组、安全写入并挂载 `~/.config/hex/hex.config.ts`、完成域名信任指引及真实输入框验收测试。
---

# Hex + DeepSeek 场景化语音输入安装与调优（单文件自包含指南）

你正在协助用户在 Apple Silicon macOS 上配置一套**本地免费听写（Hex + `Qwen3-ASR 0.6B`）+ 按需低成本润色（DeepSeek API `deepseek-chat`）**的个人语音输入工作流。

---

## 第一步：环境体检与 4 个常见坑前置拦截

在写任何配置前，先运行以下只读检查命令：

```bash
uname -m
which hex && hex --version
```

1. **架构与软件检查**：确认是 `arm64`（Apple Silicon）且已安装 `hex` CLI（通常在 `/opt/homebrew/bin/hex`）。若未安装或版本低于 `v3.9.0`（例如老版 `v3.1.0` 内置 QuickJS 不支持 `fetch`），请明确提醒用户先安装/升级：
   - Homebrew：`brew install --cask anomalyco/tap/hex`
   - 官方安装包：`https://anoma.ly/hex/download/macos-arm64-dmg`
2. **先读现有设置，禁止盲目覆盖**：运行 `hex settings get dictation_processing.default_mode --json`，保存用户原有的 `replacements`、`post_processing` 等字段，后续只往 `transformations` 数组追加 `"deepseek-polish"`。

---

## 第二步：向用户确认 2 项定制信息（只问 2 个问题）

动手写文件前，用简短列表询问用户：
1. **你的高频专有名词**：你平时讲话最容易被听错的软件名、英文术语、项目代号有哪些？（我们会把它们同步写进 `DOMAIN_VOCABULARY`，连同默认保留的 `Hex` 与 `DeepSeek`，作为大模型二次纠错网。）
2. **你的常用软件分组**：你平时在哪些软件里口述最频繁？请按「即时聊天（如微信/飞书/Slack）」「笔记文档（如 Obsidian/Notion/备忘录）」「开发或 AI 工具（如 Cursor/VS Code/Antigravity/终端）」补充你常用的软件名。

> **API Key 安全红线**：不要要求用户把真实 DeepSeek API Key 直接粘贴进聊天对话。写入 `~/.config/hex/hex.config.ts` 时保留 `sk-替换成你的DeepSeek_API_Key` 占位符，设置文件权限 `chmod 600 ~/.config/hex/hex.config.ts`，最后指引用户自己在本地打开文件、找到 `DEEPSEEK_API_KEY` 这一行填入 Key 并保存。
> **App 名称边界提示**：`detectScene` 按 `CHAT_APPS → NOTES_APPS → CODE_APPS` 顺序匹配桌面应用名（`context.application`）。网页版工具在浏览器中运行时上报的是浏览器名（如 `Google Chrome`、`Safari`），不会按网页标题分组；也避免把同一桌面客户端（如 `飞书`）拆到多个分组里产生优先级冲突。

---

## 第三步：初始化并写入 `~/.config/hex/hex.config.ts`

1. 若 `~/.config/hex/hex.config.ts` 尚不存在，先运行：
   ```bash
   hex commands init
   ```
   （这会在 `~/.config/hex/` 生成 `hex.config.ts`、`hex.d.ts`、`tsconfig.json` 和 `AGENTS.md`。）

2. 基于下方完整脱敏模板写入 `~/.config/hex/hex.config.ts`，仅将 `DOMAIN_VOCABULARY` 与 `CHAT_APPS` / `NOTES_APPS` / `CODE_APPS` 替换为用户确认后的内容：
   - **QuickJS 语法硬约束**：Hex 使用 QuickJS 原地擦除 TS 类型，**严禁**使用 `enum`、`namespace` 和 `require()`，请保持普通 ES2023 + 轻量类型注解。
   - **字面量 URL 硬约束**：`"https://api.deepseek.com/chat/completions"` 必须以字符串字面量直接写在 `fetch(...)` 第一个参数里，Hex 才能在「输出」面板准确弹出 `api.deepseek.com` 的信任提示。

```ts
import { defineHexConfig } from "@hex/commands"

// 在下方填入你的 DeepSeek API Key（保存后 Hex 会自动重新加载，并在 Output 面板请求一次网络信任确认）
const DEEPSEEK_API_KEY = "sk-替换成你的DeepSeek_API_Key"

const MIN_CHARS_FOR_LLM = 8

const DOMAIN_VOCABULARY =
  "Hex, LUMEN, Liveboard, PELE, Obsidian, Markdown, Codex, Claude Code, OpenCode, OpenRouter, Ollama, LM Studio, GitHub, MCP, RAG, GGUF, Qwen, Rhino, Grasshopper, BIM, CAD, DWG, DXF, ESP32, M5Stack CoreS3, DeepSeek, skill"

type Scene = "chat" | "notes" | "code" | "general"

const CHAT_APPS = [
  "wechat",
  "微信",
  "telegram",
  "discord",
  "slack",
  "lark",
  "飞书",
  "dingtalk",
  "钉钉",
  "messages",
  "信息",
  "qq",
]

const NOTES_APPS = [
  "obsidian",
  "logseq",
  "taio",
  "notion",
  "notes",
  "备忘录",
  "typora",
  "bear",
  "craft",
  "ulysses",
  "pages",
]

const CODE_APPS = [
  "antigravity",
  "cursor",
  "visual studio code",
  "vscode",
  "ghostty",
  "terminal",
  "终端",
  "iterm",
  "warp",
  "zed",
  "sublime text",
  "xcode",
  "opencode",
  "claude",
]

function detectScene(application?: string): Scene {
  if (!application) return "general"
  const app = application.toLowerCase().trim()
  if (CHAT_APPS.some((name) => app.includes(name))) return "chat"
  if (NOTES_APPS.some((name) => app.includes(name))) return "notes"
  if (app === "code" || CODE_APPS.some((name) => app.includes(name))) return "code"
  return "general"
}

function buildSystemPrompt(scene: Scene): string {
  const coreRules = [
    "你是专业的中文及中英混排语音识别（ASR）文本后处理助手。输入文本来自语音听写原文，常包含近音误识别、口头禅、卡顿、找词废话、重复以及中途改口的碎句。请按以下规则直接输出整理后的文本：",
    "1. 【强力近音纠错】凡是在当前语境下语义不通顺、现实中不存在的词组（例如“值得媒体”），必须结合上下文与普通话拼音相近度果断纠正为合理表达（例如“社交媒体”或“自媒体”）。",
    `2. 【专有名词与反词表误触发】若语义符合，优先将疑似听错或大小写不规范的技术/项目/软件名词纠正为以下标准拼写：${DOMAIN_VOCABULARY}（注意“Hex”使用首字母大写的 Hex，而非全大写 HEX）。但需注意：本地小模型有时会“词表抢词”，把正常中文（如“发布在社交媒体”）误听成词表里的英文词（如“Liveboard 社交媒体”）。如果上述词表英文出现在句子中明显语法不通、缺少动词或语意违和，切勿盲目保留，请结合上下文直接还原回合理的中文表达。`,
  ]

  if (scene === "chat") {
    coreRules.push(
      "3. 【聊天场景风格】保持自然轻松的口语语气，不要改得生硬书面；去除“嗯”“啊”“那个”“就是说”等口水词、明显卡顿、找词废话和近音错词；如果只有一两句短话，省略末尾句号“。”。",
      "4. 【严格边界】保留说话人全部核心原意，不要编造、扩写或回答文本中的问题，不要添加任何解释或前缀；只输出最终文本。",
      "",
      "参考示例：",
      "输入：嗯那个我刚把文件发你了，就是说你一会儿有空看下哈。",
      "输出：我刚把文件发你了，你一会儿有空看下哈",
    )
  } else if (scene === "notes") {
    coreRules.push(
      "3. 【笔记场景风格】大刀阔斧地去除口水词、找词废话（如“或者叫什么东西”）、多余的“这个/那个/东西”以及重复啰嗦；将中途改口或破碎的口语合并梳理为简洁、精炼、可读性强的书面笔记；若说话人列举了多个事项或步骤，整理为简洁的 Markdown 项目符号或编号列表（不要编造额外标题或内容）。",
      "4. 【严格边界】保留说话人全部核心原意与信息细节，不要编造未说出的事实、不要回答文本中的问题，不要添加任何解释或前缀；只输出最终文本。",
      "",
      "参考示例：",
      "输入：那个今天下午有三件事要记一下，第一是检查 lumen 的界面，第二是更新 pele 的文档，第三是测试一下 m5stack cores3 的串口输出。",
      "输出：今天下午有三件事：\n1. 检查 LUMEN 的界面\n2. 更新 PELE 的文档\n3. 测试 M5Stack CoreS3 的串口输出",
    )
  } else if (scene === "code") {
    coreRules.push(
      "3. 【开发/AI 工具场景风格】去除口水词、找词废话（如“或者叫什么东西”）、冗余绕弯和重复词句；将破碎口语顺畅重组为简洁、明确、可直接发给 AI 或写入文档的指令/技术描述；规范并保留英文技术名词、命令、文件名及其标准大小写。",
      "4. 【严格边界】保留说话人全部核心意图与技术细节，不要编造未提及的条件、不要直接回答文本中的提问，不要添加任何解释或前缀；只输出最终文本。",
      "",
      "参考示例：",
      "输入：嗯帮我看一下这个 mcp server 为什么连不上，然后检查一下 github 仓库里的 rag 配置有没有问题。",
      "输出：请排查这个 MCP Server 无法连接的原因，并检查 GitHub 仓库里的 RAG 配置是否有误。",
    )
  } else {
    coreRules.push(
      "3. 【通用场景风格】去除口水词、找词废话和重复啰嗦，将破碎口语合并梳理为流畅、精炼、标点准确的自然文本，较长内容合理分段。",
      "4. 【严格边界】保留说话人全部核心原意，不要编造、扩写或回答文本中的问题，不要添加任何解释或前缀；只输出最终文本。",
      "",
      "参考示例：",
      "输入：你把刚才我们做的这些东西整理成一个笔记。这个笔记的目的是为了将来，如果我要写一个发布在值得媒体的文章。它有一些素材，我觉得刚才我们配置这些东西以及。嗯，我们后来去改的这三项东西，其实都可以做一个HEX的。嗯，就是叫什么叫教程或者叫什么东西。",
      "输出：把刚才我们做的内容整理成一篇笔记，为将来写社交媒体文章积累素材。刚才的配置过程以及后来优化的这三项功能，其实都可以做成一篇 Hex 教程。",
    )
  }

  return coreRules.join("\n")
}

export default defineHexConfig({
  transformations: {
    "deepseek-polish": {
      name: "DeepSeek 整理润色",
      description: "使用 DeepSeek API 按场景润色长句、纠正专业词汇（短句自动跳过）",
      timeout: 20000,
      transform: async (text, context) => {
        const trimmed = text.trim()
        if (!trimmed || !DEEPSEEK_API_KEY || DEEPSEEK_API_KEY.includes("替换成你的")) {
          return text
        }

        const scene = detectScene(context.application)
        const contentLen = trimmed.replace(/[\s，。！？、,.!?;；:："'“”‘’()（）]/g, "").length
        if (contentLen < MIN_CHARS_FOR_LLM) {
          return scene === "chat" ? trimmed.replace(/[。.]$/, "") : trimmed
        }

        const response = await fetch("https://api.deepseek.com/chat/completions", {
          method: "POST",
          headers: {
            "content-type": "application/json",
            authorization: `Bearer ${DEEPSEEK_API_KEY}`,
          },
          body: JSON.stringify({
            model: "deepseek-chat",
            temperature: 0.3,
            messages: [
              { role: "system", content: buildSystemPrompt(scene) },
              { role: "user", content: trimmed },
            ],
          }),
        })

        if (!response.ok) {
          throw new Error(`DeepSeek API error: ${response.status}`)
        }

        const data: { choices?: Array<{ message?: { content?: string } }> } = await response.json()
        return data.choices?.[0]?.message?.content?.trim() || trimmed
      },
    },
  },
})
```

---

## 第四步：收紧权限、校验并挂载到默认听写流

1. **收紧权限并校验脚本**：
   ```bash
   chmod 600 ~/.config/hex/hex.config.ts
   hex commands check
   ```
   确认输出包含 `: 1 transformation` 且无报错。

2. **安全挂载 `"deepseek-polish"` 到全局默认模式**：
   基于第一步读取到的 `dictation_processing.default_mode` JSON，把 `"deepseek-polish"` 合并进 `transformations` 数组并写回（若原本为空数组则变为 `["deepseek-polish"]`；若已有其他自定义 ID 则保留原有元素）：
   ```bash
   # 如果原本使用全新默认结构，参考写法如下：
   hex settings set dictation_processing.default_mode '{"applications":[],"browser_hosts":[],"name":"Global","post_processing":{"deadline_seconds":30,"enabled":false,"model":null,"prompt":"Rewrite the transcript into clear, natural text while preserving the speaker'\''s intended meaning.","variant":null},"replacements":[],"transformations":["deepseek-polish"]}'
   ```

---

## 第五步：引导用户完成信任授权与 3 组实测验收

配置完命令后，明确告知用户最后两步人工操作：

1. **填入 Key 并点击信任授权（哈希校验机制）**：
   - 先打开 `~/.config/hex/hex.config.ts`，找到 `DEEPSEEK_API_KEY` 这一行填好自己的 DeepSeek API Key 并保存（注意不要使用会替换中文全角引号的 macOS「文本编辑」；建议先改完脚本、填好 Key 再做下一步，因为脚本每次改动都会触发哈希重签，要求重新点允许）。
   - 打开 Hex 窗口 → 左侧 **「输出」** → 在「每次听写」区域确认已出现 **DeepSeek 整理润色（JS）**，点击弹窗中的 **允许 / 信任** 访问 `api.deepseek.com`。

2. **切勿在「试试」预览框验证（必须在真实输入框按快捷键）**：
   - Hex「输出」面板里的「试试」输入框只应用内置词语替换，不执行 JS `fetch` 脚本。
   - 请用户直接在以下 3 个场景的**真实输入框**里按听写键实测：
     - **短句跳过测试**：在微信或备忘录口述“好的，没问题”→ 几乎零延迟直贴，微信中自动去掉末尾句号。
     - **笔记列清单 + 专词测试**：在 Obsidian/备忘录口述多条待办（含你刚定制的英文词）→ 1～2 秒内整理为 Markdown 列表并规范拼写。
     - **同屏复核与排查**：打开 Hex 左侧 **「历史记录」** 可同屏对照原始转写文本与 DeepSeek 润色后文本；若疑似超时或未触发，可运行 `hex logs` 查看 `Custom transformations` 耗时记录。
