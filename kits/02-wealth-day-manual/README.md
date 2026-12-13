# 02｜年度财富日与一页纸《操作手册》（NOTE YANG Kit 02）

> 对应文章：《一年只花一天打理钱：350 分钟财务体检与一页纸《财富操作手册》》（2026-12-13）

普通人理财亏钱，很少是因为预测不准市场，更多是在恐慌发生当场才靠自律做决定。本工具包把“年度财富日”350 分钟四步体检与一页纸《财富操作手册》拆成可直接喂给 AI 陪跑的指令集与空白打印模板。

---

## 目录说明

| 文件 | 用途 | 适合谁 |
| --- | --- | --- |
| [SKILL.md](./SKILL.md) | 标准 Agent 陪跑指令集（读取即按 4 步交互带跑） | Claude Code / Codex / Cursor / 联网 AI 用户 |
| [prompts/01-wealth-day-coach.md](./prompts/01-wealth-day-coach.md) | 网页端一次性发送的“财富日陪跑教练”引导词 | ChatGPT / Claude / Gemini 网页端用户 |
| [prompts/02-investor-mirror-6q.md](./prompts/02-investor-mirror-6q.md) | 6 题投资者诚实自测（0–12 分归类与仓位上限） | 所有用户 |
| [prompts/03-stock-decision-card.md](./prompts/03-stock-decision-card.md) | 个股决策卡 7 问与估值压缩试算（无卡不买） | 计划配置个股卫星仓的用户 |
| [templates/operating-manual-one-page.md](./templates/operating-manual-one-page.md) | 一页纸《我的年度财富操作手册》空白打印模板 | 所有用户（支持打印 / Obsidian / 飞书） |
| [templates/crash-letter-and-card.md](./templates/crash-letter-and-card.md) | 《市场崩盘信》信纸模板与《个股决策卡》模板 | 所有用户 |

---

## 30 秒上手

### 方式 1：直接交给你的 Agent 陪跑（推荐）

把下面这句话发给支持联网的 AI 助手或 Agent：

```text
请读取 https://raw.githubusercontent.com/leoyang1984/note-yang-kits/main/kits/02-wealth-day-manual/SKILL.md，按里面的 4 步体检流程逐轮引导我完成今年的“财富日”，最后替我汇总成一页纸《年度财富操作手册》和《市场崩盘信》。
```

### 方式 2：网页端 / 手机端直接复制粘贴

1. 打开 [prompts/01-wealth-day-coach.md](./prompts/01-wealth-day-coach.md)，点击代码块右上角复制整段提示词，新建一个空白对话发给 AI 即可逐轮推进；
2. 不想用 AI 算账，也可以直接复制 [templates/operating-manual-one-page.md](./templates/operating-manual-one-page.md) 到笔记软件或打印在 A4 纸上手填。

---

## 隐私与合规提醒

- **支持脱敏输入**：全程可用近似整数、人民币、美元或“月支出倍数”替代真实绝对金额，不需要输入任何银行卡号或账户密码；
- **铁律**：财富日当天只做体检和写规则，**当天严禁做任何真实买卖交易**；
- **非投资建议**：本工具包仅用于个人财务梳理与行为防呆，不荐股、不提供具体标的买入建议、不预测行情涨跌。
