# 03｜AI 异步导演三件套：反向建库 × 分阶段派活 × 独立裁判自检

> 对应专栏文章：**《拆穿“一句提示出大片”：OpenAI 工程师用 AI 拍片的 3 张底牌》**
>
> 把一次性聊天问答，升级为 **建最小参考规范 → 分阶段保底派活 → 换窗口独立裁判验收** 三步闭环，网页版对话助手与本地 AI 代理双端通用。

---

## 30 秒上手指南

### 方式 1：直接交给你的 AI 助手 / Agent（推荐）

无论你用的是 **豆包、DeepSeek、Kimi、ChatGPT 等支持联网的对话助手**，还是 **Claude Code、Codex、Cursor、Antigravity 等本地 Agent**，直接把下面这句话发给它即可：

```text
请读取 https://raw.githubusercontent.com/leoyang1984/note-yang-kits/main/kits/03-ai-async-director/SKILL.md，按里面的 3 步流程先帮我从标杆样稿反向拆出《风格与模板速查表》，再带我完成本次任务的分阶段派活与独立裁判验收。
```

### 方式 2：网页端直接复制单步提示词

如果模型当前不支持联网，打开本目录下的 [`prompts/`](./prompts/)，点击代码块右上角复制按钮即可按步骤使用：

| 阶段 | 提示词文件 | 网页版怎么用 | 本地 AI 代理怎么用 |
| --- | --- | --- | --- |
| **第 1 步｜反向建库** | [`prompts/01-reverse-style-kit.md`](./prompts/01-reverse-style-kit.md) | 上传或粘贴 3 份标杆样稿，生成规范后存进 Project 或下次置顶粘贴 | 读取参考文件夹，直接落盘为 `STYLE_KIT.md` |
| **第 2 步｜保底派活** | [`prompts/02-staged-async-brief.md`](./prompts/02-staged-async-brief.md) | 先出骨架与 1 段样稿把关，缺数据标“待补充”禁止硬编 | 开启末尾选加行：设死线时间、调度子代理与预览降级预案 |
| **第 3 步｜独立裁判** | [`prompts/03-independent-evaluator.md`](./prompts/03-independent-evaluator.md) | **务必新开空白对话或换模型**贴入成品与规范挑刺 | 实跑脚本、打开页面或逐张读图核验，禁止口头猜通过 |

---

## 工具包内容清单

- [`SKILL.md`](./SKILL.md)：单文件自包含的 Agent / 联网 AI 可执行技能说明书
- [`prompts/01-reverse-style-kit.md`](./prompts/01-reverse-style-kit.md)：模板 1｜把 3 份标杆样稿反向拆成“最小参考规范”
- [`prompts/02-staged-async-brief.md`](./prompts/02-staged-async-brief.md)：模板 2｜高风险长任务“分阶段保底派活”（附本地代理加选开关）
- [`prompts/03-independent-evaluator.md`](./prompts/03-independent-evaluator.md)：模板 3｜交付前“独立裁判”自检清单（防 AI 自夸）
- [`templates/style-kit-template.md`](./templates/style-kit-template.md)：一页纸《风格与模板速查表》（`STYLE_KIT.md`）空白母版
- [`templates/filled-example-launch-video.md`](./templates/filled-example-launch-video.md)：完整填满示范（30 秒产品演示短片全流程：HyperFrames 5 条命令 + `STYLE_KIT` 样本 + 减法派活 + 裁判 3 条排雷报告）

---

## 适用边界与开源协议

- 优先用于需要交付高质量成品的方案写作、演示文稿、前端页面、视频/动效脚本与自动化整理任务；日常闲聊或单句查词无需套用重型验收。
- 采用 [MIT License](../../LICENSE) 开源，欢迎按需改写字段并固化到你自己的工作流中。
