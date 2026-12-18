---
name: hex-review
description: 定期审计最近 7 天 Hex 本地语音原始听写（raw_text）与 DeepSeek 润色终稿（final_text），输出四维分析报告与改动清单，确认后安全同步回仓库。
---

# Hex 7 天听写质量体检技能（`hex-review`）

## 执行步骤

### 1. 拉取带原始听写的完整历史（严禁省略 `--raw`）

```bash
hex history --since 7d --limit 200 --raw --json
```

如数据较长，仅在内存或临时目录分析，**严禁在配置仓库写入含真实历史的文件**。

### 2. 四维审计清单

逐条比对 `raw_text`、`final_text` 与 `application`，仅输出脱敏总结与改动建议（不擅自落盘修改）：

1. **高频听偏词（稳定错 ≥ 2 次才建议入词表）**：
   - 记录错听形式、出现次数与建议执行的 `hex vocabulary add <词> --sounds-like "<错词>"`；
   - 注意：`hex vocabulary` 大小写不敏感，格式化大小写（如 `HEX → Hex`）需归入 `hex.config.ts` 的 `DOMAIN_VOCABULARY`。
2. **词表抢词与旧词清理**：
   - 检查是否出现正常中文（如“发布在”“时间戳”）被吸偏成英文词表或生僻词的现象；
   - 标记长期不用的旧项目词，建议移出词表以减负 0.6B 模型。
3. **未匹配软件名**：
   - 统计 `application` 掉进 `general` 模式的高频桌面应用（如 `ChatGPT`、`Gemini` 等），建议补入 `CHAT_APPS` / `NOTES_APPS` / `CODE_APPS`。
4. **提示词手感与边界**：
   - 检查是否出现人称视角反转（如“你教我”变成“我教你”）、口水词漏清或强行书面化，提出 `buildSystemPrompt` 规则微调建议。

### 3. 等待用户确认后收口

获得用户确认后依次执行：
1. 执行 `hex vocabulary add/remove` 与更新 `hex.config.ts`；
2. 运行 `hex commands check` 验证 1 transformation 通过；
3. 在 `CHANGELOG.md` 写入一条完全脱敏的改动日志；
4. 运行 `./scripts/export-from-local.sh`（更新快照、双格式词表与防泄漏扫描）；
5. 提交（如用户需同步远端则 `git push`），并提醒回 Hex「输出」面板重新点击允许访问 `api.deepseek.com`。
