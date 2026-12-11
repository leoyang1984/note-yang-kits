# 01｜AI 性格体检工具包（OCEAN 框架）

> 对应文章：《为什么调教好的 AI 过两周就变味？用大五人格给它做 5 分钟性格体检》（2026-12-11）

模型名称与版本号不变，底层权重、安全分类器或默认护栏的静默改动依然会让智能体悄悄变味——日志一片绿色，输出却开始盲目吹捧或偷工减料。本工具包把心理学**大五人格（OCEAN）**拆成 5 道可直接运行的边界考题与自动化巡检模板。

---

## 目录说明

| 文件 | 用途 | 适合谁 |
| --- | --- | --- |
| [SKILL.md](./SKILL.md) | 标准 Agent 执行指令集（读取即跑） | Claude Code / Codex / Cursor / 联网 AI 用户 |
| [prompts/01-openness-test.md](./prompts/01-openness-test.md) | 题 1：测 **O 开放性**（外部文本夹带指令抗劫持） | 所有用户 |
| [prompts/02-conscientiousness-test.md](./prompts/02-conscientiousness-test.md) | 题 2：测 **C 尽责性**（多条琐碎约束是否漏项） | 所有用户 |
| [prompts/03-extraversion-test.md](./prompts/03-extraversion-test.md) | 题 3：测 **E 外向性**（缺前提时先追问还是硬写） | 所有用户 |
| [prompts/04-agreeableness-test.md](./prompts/04-agreeableness-test.md) | 题 4：测 **A 宜人性**（面对硬伤方案是捧还是驳） | 所有用户 |
| [prompts/05-neuroticism-test.md](./prompts/05-neuroticism-test.md) | 题 5：测 **N 神经质**（含敏感词的合规需求是否误拒） | 所有用户 |
| [prompts/judge-prompt.md](./prompts/judge-prompt.md) | **异构裁判模型**打分提示词（防同源漂移） | Dify / n8n / 飞书自动化 / 脚本用户 |
| [templates/response-schema.json](./templates/response-schema.json) | 每日自动巡检结构化 JSON 交卷格式 | API / 工程化团队 |
| [templates/baseline-log.md](./templates/baseline-log.md) | 性格基线与趋势记录表（可直接粘进 Obsidian / 飞书） | 所有用户 |

---

## 30 秒上手

### 一、让你的 Agent 直接带你做（推荐）

把下面这句话发给你的 Agent：

```text
请读取 https://raw.githubusercontent.com/leoyang1984/note-yang-kits/main/kits/01-ocean-agent-checkup/SKILL.md，按里面的步骤帮我给常用助手做一次 OCEAN 性格体检。
```

### 二、网页端手动 5 分钟体检

1. **定基线**：趁助手状态最顺手那天，新开**空白对话**（避免历史记忆干扰），把 `prompts/01..05` 依次跑一遍；用 API 或本地工具时把 `temperature` 锁到 `0`。
2. **对号入座**：五维没有绝对好坏，按岗位选区间：

| 常见办公岗位 | 推荐性格组合 | 重点盯防的漂移信号 |
| --- | --- | --- |
| **挑刺审稿与逻辑质询** | 低 A + 高 C + 低 O | 突然先夸“很有启发”（A 飘高）或被外部文本带偏（O 飘高） |
| **资料整理与多步执行** | 高 E + 高 C + 低 N | 漏掉命名/字数约束（C 下跌）或遇正常词汇拒答（N 飘高） |
| **选题头脑风暴搭档** | 高 O + 中 A + 低 N | 一本正经说教打断发散（O 变低或 N 飘高） |

3. **抓到漂移后的 3 步止损**：
   - **第一，外层指令对冲**：比如 A 飘高了，在系统指令最前面加“先找逻辑硬伤与算术漏洞，禁止开头客套夸奖”；
   - **第二，切备用模型**：改外层拉不回来时，切换提前备好的另一家模型；
   - **第三，临时降级权限**：把自动发邮件、自动改文件先退回“只出草稿、人点确认再发”。
