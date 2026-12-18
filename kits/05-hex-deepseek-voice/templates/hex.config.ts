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
      "输入：你把刚才我们做的这些东西整理成一个笔记。这个笔记的目的是为了将来，如果我要写一个发布在值得媒体的文章。它有一些素材，我觉得刚才我们配置这些东西以及。嗯，我们后来去改的这三项东西，其实都可以做一个HEX的。嗯，就是叫什么叫教程或者叫什么东西。",
      "输出：把刚才我们做的内容整理成一篇笔记，为将来写社交媒体文章积累素材。刚才的配置过程以及后来优化的这三项功能，其实都可以做成一篇 Hex 教程。",
    )
  } else if (scene === "code") {
    coreRules.push(
      "3. 【开发/AI 工具场景风格】去除口水词、找词废话（如“或者叫什么东西”）、冗余绕弯和重复词句；将破碎口语顺畅重组为简洁、明确、可直接发给 AI 或写入文档的指令/技术描述；规范并保留英文技术名词、命令、文件名及其标准大小写。",
      "4. 【严格边界】保留说话人全部核心意图与技术细节，不要编造未提及的条件、不要直接回答文本中的提问，不要添加任何解释或前缀；只输出最终文本。",
      "",
      "参考示例：",
      "输入：你把刚才我们做的这些东西整理成一个笔记。这个笔记的目的是为了将来，如果我要写一个发布在值得媒体的文章。它有一些素材，我觉得刚才我们配置这些东西以及。嗯，我们后来去改的这三项东西，其实都可以做一个HEX的。嗯，就是叫什么叫教程或者叫什么东西。",
      "输出：把刚才我们做的内容整理成一篇笔记，为将来写社交媒体文章积累素材。刚才的配置过程以及后来优化的这三项功能，其实都可以做成一篇 Hex 教程。",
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
