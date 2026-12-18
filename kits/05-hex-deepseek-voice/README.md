# 05｜Hex 接入 DeepSeek API 场景化语音输入工具包

> 配套教程：《别再花钱买语音输入订阅了：用 Hex 接上 DeepSeek，在 Mac 搭一套分场景 AI 听写流》

把「本地 `Qwen3-ASR 0.6B` 免费听写 + 按需调用 `deepseek-chat` 分场景润色」的配置脚本、4 个避坑检查和提示词调优模板打包成即拿即用的公开工具包。音频全程不出 Mac，短句零延迟直贴，长句自动按微信、笔记软件、开发/AI 工具切换语气与排版。

---

## 两种最快用法

### 方式 1：直接交给你的本地 AI 助手（推荐，不用自己敲命令）

如果你在用 **Claude Code、Codex、Cursor 或 Antigravity**，直接把下面这句话发给它，它会自动检查你的 Hex 版本、替你定制词表与软件列表、初始化并挂载配置：

```text
请读取 https://raw.githubusercontent.com/leoyang1984/note-yang-kits/main/kits/05-hex-deepseek-voice/SKILL.md，按里面的步骤帮我把 Hex 接入 DeepSeek API 并配好我的专属词表和分场景规则。
```

### 方式 2：自己动手 4 步复制配置

| 文件 | 用途 | 适用对象 |
| --- | --- | --- |
| [templates/hex.config.ts](./templates/hex.config.ts) | 完整脱敏版 `hex.config.ts`（含 `< 8` 字短句跳过、4 场景路由、20 秒超时回退与反词表抢词保护） | 想直接复制进 `~/.config/hex/hex.config.ts` 的用户 |
| [templates/filled-example-custom-scene.md](./templates/filled-example-custom-scene.md) | 填满示范：非技术/内容运营读者如何替换词表与软件列表 | 照抄格式、替换自己行业的常用词 |
| [prompts/01-agent-setup-prompt.md](./prompts/01-agent-setup-prompt.md) | 给本地 AI 助手的一键装机提示词 | 不想手敲终端命令的用户 |
| [prompts/02-prompt-tuning-checklist.md](./prompts/02-prompt-tuning-checklist.md) | 遇到同音错词或“词表抢词”翻车时的诊断调优提示词 | 日常微调专属 Prompt |
| [SKILL.md](./SKILL.md) | 单文件自包含可执行指南（供 Agent 读取直跑） | Claude Code / Codex / Cursor / Antigravity |

---

## 上手前记住这 4 个坑

1. **必须先升到 `Hex v3.9.0+`**：早期版本（如 `v3.1.0`）内置 QuickJS 引擎不支持 `fetch`，脚本会直接报错。
2. **UI 里找不到 API Key 输入框**：Hex 主打本地优先，DeepSeek 接口必须通过 `~/.config/hex/hex.config.ts` 脚本调用。
3. **写完脚本还要挂载**：跑完 `hex commands check` 只是语法通过，必须用 `hex settings set dictation_processing.default_mode` 把 `"deepseek-polish"` 挂进去才会出现在界面里。
4. **改一次代码要重点一次信任，且别用「试试」框测**：Hex 做哈希级信任校验，修改保存后要去「输出」面板重新点允许 `api.deepseek.com`；测试效果请在微信、备忘录等**真实输入框**里按听写键，「试试」预览框不会运行 JS 脚本。
