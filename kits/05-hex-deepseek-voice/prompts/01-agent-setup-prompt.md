# 提示词 01｜让本地 AI 助手一步帮我配好 Hex + DeepSeek

如果你已经在 Mac 上安装了 **Claude Code、Codex、Cursor 或 Antigravity** 等本地 AI 工具，不需要自己手动折腾终端命令和 TypeScript 文件。直接复制下面整段发给它即可：

```text
请读取 https://raw.githubusercontent.com/leoyang1984/note-yang-kits/main/kits/05-hex-deepseek-voice/SKILL.md，并严格按里面的步骤帮我在本机配置好 Hex + DeepSeek 场景化语音输入工作流。

开始写配置文件前，请先做两件事：
1. 检查本机芯片架构与当前 `hex --version`（确认不低于 v3.9.0，如果过旧先提醒我升级）。
2. 用简短列表问我两个问题：我日常高频用到的专有名词/项目名有哪些，以及我最常用的聊天、笔记、开发/AI 工具分别是哪些软件。

安全要求：为了保护我的 DeepSeek API Key，请不要让我把真实 Key 发到聊天框里，直接在 `~/.config/hex/hex.config.ts` 中保留占位符并运行 `chmod 600`，最后告诉我如何打开文件找到 `DEEPSEEK_API_KEY` 填入 Key、并在 Hex 界面哪里点击信任确认以及如何测试验收。
```
