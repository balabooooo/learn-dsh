import type { ChapterContent } from "@/types/content";

const content: ChapterContent = {
  blocks: [
    { t: "h2", id: "to-harness", text: "从「调用模型 API」到「agent harness」" },
    {
      t: "p",
      text: "你大概写过这样的代码：向模型 API 发一段 prompt，拿回一段文本。模型的本质工作只有这一件：**接收一段上下文，生成一段输出**。",
    },
    {
      t: "p",
      text: "但要让模型完成「帮我修好这个仓库里失败的测试」这样的任务，光有模型远远不够。还需要有人负责：",
    },
    {
      t: "list",
      ordered: true,
      items: [
        "把任务和仓库说明整理成 prompt 发给模型；",
        "读懂模型返回的「我想调用 `read` 工具读取某文件」，真的去读文件；",
        "把文件内容作为工具结果再发给模型；",
        "重复以上过程，直到模型认为任务完成；",
        "把整个过程记录下来，以便中断后恢复；",
        "在模型想执行危险命令时向用户请求确认。",
      ],
    },
    { t: "p", text: "承担这些工作的软件就叫 **agent harness（智能体框架）**。模型是「大脑」，harness 是「身体、工作台和记忆」。" },
    { t: "visual", id: "brain-body" },
    {
      t: "p",
      text: "DeepSeek Harness（简称 dsh）是 DeepSeek AI 开源的 agent harness，使用 TypeScript 编写，既能作为带界面的产品使用，也能作为库进行二次开发。",
    },

    { t: "h2", id: "everything-plugin", text: "核心理念：一切皆插件" },
    {
      t: "p",
      text: "dsh 构建在一个叫 **Cordis** 的插件框架之上。Cordis 提供三样东西（第 3 章会详细讲）：",
    },
    {
      t: "list",
      items: [
        "**Context（上下文）**：所有插件共享的一个对象，写作 `ctx`，相当于一个「服务目录」。",
        "**服务（service）**：挂在 `ctx` 上的具名能力，例如 `ctx.tools`（工具注册表）、`ctx.llm`（模型调用）、`ctx.sessions`（会话存储）。",
        "**事件（event）**：插件之间发布与订阅的消息。",
      ],
    },
    {
      t: "p",
      text: "dsh 没有一个「不可改动的内核」。agent 循环、工具、模型适配器、会话日志都是插件，因此任何一部分都可以在配置文件里被替换掉。",
    },
    {
      t: "callout",
      kind: "tip",
      text: "如果你用过 PyTorch 的模块注册机制或 Flask 的扩展，会发现思路相似：框架留出「挂载点」，功能以插件形式挂上去。区别在于 dsh 把这个思路推到了极致。",
    },

    { t: "h2", id: "profiles", text: "运行形态" },
    { t: "p", text: "同一个 dsh，可以通过不同的 **profile**（可以理解为「启动方案」）以多种形态运行：" },
    {
      t: "table",
      headers: ["形态", "命令", "用途"],
      rows: [
        ["Web UI", "`dsh web`", "在浏览器里使用的图形界面，默认地址 `http://127.0.0.1:3080`"],
        ["桌面应用", "Desktop 安装包", "Electron 桌面版，内嵌同一个 dsh 运行时"],
        ["无头模式", "`dsh --profile headless \"任务\"`", "命令行一次性执行任务，适合脚本"],
        ["TypeScript / Python SDK", "`dsh --profile sdk`", "在你自己的程序里调用 agent"],
        ["ACP", "`dsh --profile acp`", "面向自动化工具的 Agent Client Protocol 协议服务"],
      ],
    },
    { t: "p", text: "这些形态的区别只在于「叠加了哪些插件」，核心是同一套。第 3 章会解释 profile、bundle 与 patch 如何组合出这棵插件树。" },

    {
      t: "quiz",
      questions: [
        {
          q: "在一个 agent 系统里，「读懂模型返回的工具调用并真的去执行它」属于谁的职责？",
          options: ["模型", "agent harness", "用户", "API 网关"],
          answer: 1,
          explain: "模型只负责生成输出（包括「我想调用某个工具」），真正执行工具、把结果送回模型的是 harness。",
        },
        {
          q: "下面哪一项**不是** Cordis 提供的基础概念？",
          options: ["Context", "服务（service）", "事件（event）", "梯度（gradient）"],
          answer: 3,
          explain: "Context、服务、事件是 Cordis 的三个基础概念。梯度是训练模型时的概念，与插件框架无关。",
        },
        {
          q: "dsh 的 Web UI、headless、SDK 等不同形态，本质区别是什么？",
          options: [
            "它们是三套完全独立的代码库",
            "它们叠加的插件（profile）不同，核心是同一套",
            "它们使用不同的模型",
            "只有 Web UI 使用 Cordis",
          ],
          answer: 1,
          explain: "所有形态共享同一个运行时，区别只在于启动时装配了哪些插件。",
        },
      ],
    },
  ],
};

export default content;
