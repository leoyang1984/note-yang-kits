# 提示词 02｜每 1–2 周定期 `--raw` 四维体检指令

## 用法 A｜本地 AI 助手（Claude Code / Codex / Cursor / Antigravity）

在配置仓库目录打开窗口后直接发送：

```text
请使用本仓库的 hex-review 技能，并对照 AGENTS.md 里的「定期听写复盘与迭代 SOP」，读取我本机最近 7 天的 Hex 听写历史（hex history --since 7d --limit 200 --raw --json），从高频听偏词、词表抢词、未匹配软件名和提示词手感四个维度给我分析报告与改动建议；先不要直接提交，等我确认后再帮我改配置、跑完 hex commands check、更新 CHANGELOG.md 并同步到 GitHub。（如只用单机不建仓库，仅同步本地即可）
```

---

## 用法 B｜网页版对话助手（ChatGPT / DeepSeek / Claude / 豆包等）

先在终端运行 `hex history --since 7d --limit 200 --raw --json > ~/Desktop/hex-7d-history.json`，挑出几条 `raw_text` 与 `final_text` 明显不对的脱敏片段，连同下方提示词一起粘贴进网页对话框：

```text
我正在使用本地语音听写工具 Hex（Qwen3-ASR 0.6B）+ DeepSeek 润色脚本。下面是我从最近 7 天听写历史里挑出的几条脱敏对照样本（raw_text 是本地语音原文，final_text 是润色结果，application 是前台软件名）。

请你帮我按 4 个维度做诊断，并给出可直接执行的修改命令：
1. 高频听偏词：只有同一个专词明显听偏 ≥ 2 次才建议加词，请输出可直接复制进终端的 `hex vocabulary add <标准词> --sounds-like "<错听词1>,<错听词2>"` 命令；
2. 词表抢词：检查有没有把普通中文（如“发布在”“时间戳”）硬吸偏成英文专词；
3. 未匹配软件名：看看哪些高频 application 需要补进 CHAT_APPS / NOTES_APPS / CODE_APPS；
4. 提示词边界漏洞：检查有没有改变人称视角（如把“你教我”改成“我教你”）或保留过多口水词。

注意：Hex 底层词汇表大小写不敏感，格式化大小写（如 HEX → Hex）请改写系统提示词里的 DOMAIN_VOCABULARY，不要只加语音词表。我改完后会自己运行 hex commands check 验证。

以下是我的脱敏样本：
[在这里粘贴你挑选的几条 raw_text / final_text / application]
```
