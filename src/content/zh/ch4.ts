import type { ChapterContent } from "@/types/content";

const content: ChapterContent = {
  blocks: [
    { t: "h2", id: "s41-packages", text: "怎么读 packages/ 目录" },
    {
      t: "p",
      text: "所有包都放在 `packages/<分组>/<包名>/` 下，包名为 `@deepseek-ai/dsh-<包名>`。每个分组有一个 README 说明这一组包的职责；每个包也有自己的 README，说明用途、配置和扩展点。仓库顶层的其他目录：",
    },
    {
      t: "table",
      headers: ["目录", "内容"],
      rows: [
        ["`packages/`", "所有 dsh 包"],
        ["`apps/`", "可启动的应用：命令行 `dsh`、Web 前端、Electron 桌面端"],
        ["`vendor/`", "内置的 Cordis 框架源码"],
        ["`python/`", "Python SDK"],
        ["`docs/`", "文档，每篇都有英文与 `.zh.md` 中文两个版本"],
        ["`benchmarks/`", "性能基准测试"],
        ["`scripts/`", "各类检查脚本与生成器"],
        ["`snapshots/`", "录制的会话快照，用于无密钥测试"],
      ],
    },
    { t: "visual", id: "module-map" },

    { t: "h2", id: "s42-core", text: "核心主干（packages/core）" },
    { t: "p", text: "这是 agent 运转所必需的最小一组包：" },
    {
      t: "table",
      headers: ["包", "作用", "对应的 `ctx` 服务"],
      rows: [
        ["`dsh-session`", "会话事件的类型定义，`Session` 与 `SessionStore` 接口", "库，无服务"],
        ["`dsh-session-store`", "会话存储：创建、分叉、刷新活动会话，其日志是所有历史记录的来源", "`ctx.sessions`"],
        ["`dsh-system-prompt`", "由有序的片段、工具 schema 和变量组装系统提示词", "`ctx.systemPrompt`"],
        ["`dsh-tools`", "工具注册表与带防护的执行流水线", "`ctx.tools`"],
        ["`dsh-agent`", "插件编程所依据的 `Agent` 句柄、活动 agent 注册表与事件", "`ctx.agents`"],
        ["`dsh-agent-loop`", "默认的 agent 驱动：创建 agent 并运行轮次与步骤", "`ctx.agentLoop`"],
        ["`dsh-scope`", "作用域注册与事件路由，让每个 agent 有自己的工具和提示词", "库，无服务"],
      ],
    },
    {
      t: "p",
      text: "其中 `dsh-agent` 定义接口，`dsh-agent-loop` 是它的默认实现。扩展插件**只依赖** `dsh-agent`，因此整个循环都可以被替换。",
    },

    { t: "h2", id: "s43-llm", text: "模型层（packages/llm）" },
    {
      t: "table",
      headers: ["包", "作用"],
      rows: [
        ["`dsh-llm`", "消息与流式输出的词汇定义，以及适配器的接口"],
        ["`dsh-llm-deepseek`", "DeepSeek 模型的适配器"],
        ["`dsh-llm-pi-ai`", "通过 pi-ai 接入其他模型提供商（Anthropic、OpenAI、Kimi、GLM 等）"],
        ["`dsh-llm-retry`", "请求失败时的重试策略"],
        ["`dsh-token-meter`", "token 用量计量"],
      ],
    },
    {
      t: "p",
      text: "所有适配器都注册在 `ctx.llm` 上，模型调用统一经过 `ctx.llm`，因此换模型不需要改动 agent 循环或任何工具。`dsh-base` 的默认模型是提供商 `deepseek-official` 下的 `deepseek-flash`。",
    },

    { t: "h2", id: "s44-capabilities", text: "能力族：agent 能做什么" },
    {
      t: "table",
      headers: ["分组", "提供的能力", "代表包"],
      rows: [
        ["`fs`", "文件读写与编辑、文件搜索", "`dsh-tool-fs`（`read`/`write`/`edit`/`apply_patch`）、`dsh-tool-fs-search`（`glob`/`grep`）"],
        ["`shell`", "执行 Shell 命令", "`dsh-shell`、`dsh-bash-local`、`dsh-tool-bash`"],
        ["`sandbox`", "进程隔离，限制文件写入范围", "`dsh-sandbox-local`"],
        ["`subprocess`", "启动子进程", "`dsh-subprocess-local`"],
        ["`web`", "网页搜索与抓取", "`dsh-tool-web`（`web_search`/`web_fetch`）"],
        ["`subagent`", "把任务委派给子 agent", "`dsh-tool-subagent`（`subagent`）、`dsh-tool-subagent-control`"],
        ["`team`", "多个 agent 共享任务看板", "`dsh-tool-agent-team`"],
        ["`mcp`", "把外部 MCP 服务器提供的工具接入", "`dsh-mcp-client`、`dsh-mcp-resources`"],
        ["`skill`", "按需加载的技能说明", "`dsh-tool-skill`"],
        ["`compaction`", "上下文过长时进行压缩", "`dsh-compaction-basic`"],
        ["`jobs`", "后台任务", "`dsh-tool-jobs`（`job_list`/`job_output`/`job_kill`）"],
        ["`terminal`", "持久终端", "`dsh-tool-terminal`"],
        ["`lsp`", "代码导航（跳转定义、查找引用）", "`dsh-tool-lsp`"],
        ["`plan`", "计划模式：先规划再执行", "`dsh-plan-mode`"],
        ["`todo`", "模型可维护的任务清单", "`dsh-tool-todo`（`todo_write`）"],
        ["`goal`", "同一会话内的长期目标", "`dsh-tool-goal`"],
        ["`schedule`", "定时任务", "`dsh-tool-schedule`"],
        ["`interaction`", "与人协作：审批、提问、斜杠命令", "`dsh-user-approval`、`dsh-tool-ask-user`、`dsh-commands`"],
      ],
    },

    { t: "h2", id: "s45-support", text: "支撑层" },
    {
      t: "table",
      headers: ["分组", "作用"],
      rows: [
        ["`session`", "会话持久化、会话投影、会话标题、遥测上传"],
        ["`session-query`", "会话检索：全文搜索、血缘追踪"],
        ["`settings`", "用户设置"],
        ["`credentials`", "凭证的保存与解析，配置中只存引用、不存明文"],
        ["`storage`", "非会话数据的存储"],
        ["`telemetry`、`identity`、`feedback`", "遥测、匿名身份、用户反馈"],
        ["`attachment`", "图片等附件的存储与校验"],
      ],
    },

    { t: "h2", id: "s46-app", text: "应用层" },
    {
      t: "table",
      headers: ["分组或目录", "作用"],
      rows: [
        ["`packages/boot`", "启动胶水：解析 profile、装配插件"],
        ["`packages/host`", "Web GUI 的服务端部分"],
        ["`packages/client`", "Web GUI 的浏览器部分，同样是若干 `ui-*` 插件"],
        ["`packages/api`、`packages/typert`", "前后端之间的远程调用机制"],
        ["`packages/sdk`", "TypeScript SDK 的 JSON-RPC 协议"],
        ["`packages/acp`", "ACP 协议服务"],
        ["`apps/cli`", "`dsh` 命令本身"],
        ["`apps/web`、`apps/desktop`", "Web 前端与桌面应用"],
      ],
    },

    { t: "h2", id: "s47-profile", text: "组合层：profile 与 bundle" },
    { t: "p", text: "随发行版提供的 profile 及其用途：" },
    {
      t: "table",
      headers: ["profile", "用途", "叠加的 bundle"],
      rows: [
        ["`web`", "浏览器图形界面", "`dsh-base` + `dsh-web-app`"],
        ["`headless`", "命令行一次性任务", "`dsh-base` + `dsh-headless`"],
        ["`sdk`", "SDK 程序调用", "`dsh-base` + `dsh-sdk-app`"],
        ["`sdk-preset`", "带有 Web 版 agent 预设的 SDK 组合", "`dsh-base` + `dsh-sdk-app` + `dsh-sdk-preset`"],
        ["`acp`", "自动化协议", "`dsh-base` + `dsh-acp-app`"],
        ["`sdk-minimal`", "精简版 SDK 组合，不含 `dsh-base`", "`dsh-sdk-minimal`（完整独立的一棵树）"],
        ["`cua-mcp`", "计算机操作（Computer Use）的 MCP 服务", "`dsh-cua-mcp`"],
      ],
    },
    { t: "visual", id: "profile-builder" },

    { t: "h2", id: "s48-tools", text: "内置工具一览" },
    { t: "p", text: "agent 默认可以使用的主要模型可见工具（引自官方工具目录）：" },
    {
      t: "table",
      headers: ["类别", "工具"],
      rows: [
        ["文件", "`read`、`write`、`edit`、`apply_patch`、`read_image`、`glob`、`grep`"],
        ["命令", "`bash`（Windows 上为 `pwsh`）"],
        ["网络", "`web_search`、`web_fetch`"],
        ["委派", "`subagent`、`send_message`、`list_agents`、`wait_agent`、`interrupt_agent`"],
        ["规划", "`todo_write`、`exit_plan_mode`"],
        ["后台任务", "`job_list`、`job_output`、`job_kill`"],
        ["其他", "`skill`、`lsp`、`present`、`ask_user_question`、`run_code`、MCP 资源工具、会话查询工具"],
      ],
    },

    { t: "h2", id: "s49-overview", text: "模块关系总览" },
    { t: "p", text: "把前面的模块放在一张图里看，关系是这样的：" },
    {
      t: "list",
      items: [
        "能力 seam 有三种角色：Service Definition（例如 `dsh-shell`）、Service Provider（例如 `dsh-bash-local`）和 Consumer（例如 `dsh-tool-bash`）。Service Provider 与 Consumer 都依赖 Service Definition。",
        "`dsh-agent-loop` 依赖五个服务：`ctx.agents`、`ctx.tools`、`ctx.systemPrompt`、`ctx.sessions` 和 `ctx.llm`。",
        "Consumer 把工具注册到 `ctx.tools`；模型适配器把自己注册到 `ctx.llm`；会话持久化则实现 `ctx.sessions`。",
      ],
    },

    {
      t: "quiz",
      questions: [
        {
          q: "扩展插件在编程时应当依赖哪个包？",
          options: ["`dsh-agent`", "`dsh-agent-loop`", "`dsh-scope`", "`dsh-session-store`"],
          answer: 0,
          explain: "`dsh-agent` 定义接口，`dsh-agent-loop` 是它的默认实现。扩展插件只依赖 `dsh-agent`，因此整个循环都可以被替换。",
        },
        {
          q: "所有模型适配器都注册在哪里？这带来了什么好处？",
          options: [
            "`ctx.tools`，因此工具可以独立测试",
            "`ctx.llm`，因此换模型不需要改动 agent 循环或任何工具",
            "`ctx.systemPrompt`，因此提示词可以自动更新",
            "`ctx.sessions`，因此会话可以在不同模型之间共享",
          ],
          answer: 1,
          explain: "所有适配器都注册在 `ctx.llm` 上，模型调用统一经过 `ctx.llm`，换模型不需要改动 agent 循环或任何工具。",
        },
        {
          q: "关于 profile `sdk-minimal`，下面哪一项是正确的？",
          options: [
            "它由 `dsh-base` + `dsh-sdk-app` 叠加而成",
            "它是面向自动化工具的 ACP 协议服务",
            "它不含 `dsh-base`，由 `dsh-sdk-minimal` 这棵完整的树独立构成",
            "它带有 Web 版的 agent 预设",
          ],
          answer: 2,
          explain: "`sdk-minimal` 是精简版 SDK 组合，不叠加 `dsh-base`，而是由完整独立的一棵树 `dsh-sdk-minimal` 构成。",
        },
        {
          q: "要在 `dsh-base` 之上得到浏览器图形界面，需要叠加哪个 bundle？",
          options: ["`dsh-web-app`", "`dsh-headless`", "`dsh-sdk-app`", "`dsh-acp-app`"],
          answer: 0,
          explain: "`web` profile 由 `dsh-base` + `dsh-web-app` 叠加而成；`dsh-headless` 对应命令行一次性任务，`dsh-sdk-app` 对应 SDK，`dsh-acp-app` 对应自动化协议。",
        },
      ],
    },
  ],
};

export default content;
