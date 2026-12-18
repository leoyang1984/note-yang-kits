# 填满示范｜7 天 48 条 `--raw` 体检报告与 `CHANGELOG.md` 写法

> 以下为脱敏后的实际示范，展示跑完 `hex history --since 7d --limit 200 --raw --json` 后，一份可直接用来拍板的体检报告与迭代日志长什么样。

---

## 一、AI 输出的 4 维体检报告示范

### 1. 高频听偏词（仅建议错 ≥ 2 次的词）
- `Obsidian`：在快语速下被 `Qwen3-ASR 0.6B` 稳定听成 `C点儿` / `C地儿`，随后被 DeepSeek 二次纠偏成 `C盘` / `CAD`。
  - **建议命令**：`hex vocabulary add Obsidian --sounds-like "C点儿,C地儿,西点儿"`
- `AGY`：实测常被听偏成 `HUA`；同时补充本周高频使用的 `Omarchy`、`Antigravity`、`AGENTS.md`、`README.md`、`Hex`。
  - **注意**：`hex vocabulary` 对大小写不敏感，`HEX → Hex` 需放入 `hex.config.ts` 的 `DOMAIN_VOCABULARY` 兜底。

### 2. 词表抢词与近音误纠
- **现象 A**：“发布在社交媒体”被本地小模型听偏成“帆布社交媒体”，DeepSeek 受词表干扰改成了英文词组；
- **现象 B**：“时间戳”被听成“时间搓”，润色输出“时间做”。
- **建议改动**：强化 `hex.config.ts` 规则 2 的反误触发说明——明确禁止把“帆布”“时间搓”等普通中文近音硬套成英文词表，必须结合语义还原为“发布在社交媒体”“时间戳”。

### 3. 未匹配软件名（16 / 48 条掉回通用模式）
- `ChatGPT` 桌面端出现 13 次、`Gemini` 独立窗口出现 3 次，均未写入 `CODE_APPS`。
- **建议改动**：将 `"chatgpt"`、`"gemini"` 加入 `CODE_APPS`。

### 4. 提示词手感与边界漏洞
- **现象**：原始听写 `那你教我一步步配置，首先教你如何安装。` 被润色为 `那我来教你一步步配置，首先教你如何安装。`（主语视角反转）。
- **建议改动**：在全部 4 个场景的「严格边界」中新增：**“严禁改变主语或人称视角（例如不得把‘你教我’改成‘我教你’）”**。

---

## 二、确认后写入 `CHANGELOG.md` 的脱敏示范

```markdown
## 2026-12-18｜首次 7 天 48 条 --raw 审计迭代
- [路由] `CODE_APPS` 补入 `chatgpt`、`gemini`（修复 16 条 AI 对话窗退回通用模式的问题）
- [词表] 新增 `Obsidian`（`--sounds-like "C点儿,C地儿,西点儿"`）、`AGY`（`--sounds-like "HUA"`）、`Omarchy`、`Antigravity`、`Hex`、`AGENTS.md`、`README.md`
- [提示词] 4 个场景严格边界新增“严禁改变主语或人称视角”；规则 2 强化反普通中文近音误纠
- [校验] 已运行 `hex commands check`（1 transformation 通过）与 `./scripts/export-from-local.sh`（防泄漏扫描通过）
```
