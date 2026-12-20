import type { ChapterContent } from "@/types/content";

const content: ChapterContent = {
  blocks: [
    { t: "h2", id: "a-glossary", text: "A. 术语表" },
    { t: "p", text: "以下译法与仓库官方术语表保持一致。括号内为首次出现时的中文注释。" },
    {
      t: "glossary",
      terms: [
        { term: "agent harness", def: "agent harness（智能体框架）：承载模型、提供工具与记忆的软件" },
        { term: "agent loop", def: "agent loop（智能体循环）：「模型 → 工具 → 模型」的循环" },
        { term: "turn", def: "轮次：从接收用户输入到无事可做的一次完整处理" },
        { term: "step", def: "步骤：一次模型请求及其引发的工具执行" },
        { term: "session", def: "会话：一次完整的对话及其持久化记录" },
        { term: "session event", def: "会话事件：写入会话日志的一条记录" },
        { term: "plugin", def: "插件：一个可加载的功能单元" },
        { term: "service", def: "服务：挂在 `ctx` 上的具名能力" },
        { term: "Service Definition / Service Provider", def: "保留英文：能力的接口定义 / 实现" },
        { term: "Consumer", def: "消费方：使用某项能力的插件" },
        { term: "seam", def: "保留英文：可整体替换的一项能力" },
        { term: "extension point", def: "扩展点：预留给插件介入的位置" },
        { term: "hook", def: "钩子：监听扩展点以改变行为的插件" },
        { term: "waterfall", def: "waterfall（瀑布式事件）：可被拦截或改写的事件分发方式" },
        { term: "fiber", def: "保留英文：一个已加载插件实例的运行时句柄" },
        { term: "HMR", def: "HMR（热模块替换）：修改文件后自动重新加载插件" },
        { term: "provider", def: "提供方：某项服务的实现来源" },
        { term: "model provider", def: "模型提供商：提供模型 API 的厂商" },
        { term: "adapter", def: "适配器：对接不同模型 API 的组件" },
        { term: "registry", def: "注册表：管理一类注册项（如工具）的组件" },
        { term: "tool call / tool result", def: "工具调用 / 工具结果：模型发起的调用及其返回" },
        { term: "system prompt", def: "系统提示词：发送给模型的首要指令" },
        { term: "context compaction", def: "上下文压缩（compaction）：上下文过长时进行摘要" },
        { term: "subagent", def: "保留英文：由主 agent 委派任务的子 agent" },
        { term: "sandbox", def: "沙箱：限制进程权限的隔离环境" },
        { term: "persistence", def: "持久化：把数据保存到磁盘" },
        { term: "profile / bundle", def: "保留英文：启动方案 / 可安装的组合包" },
        { term: "snapshot", def: "快照：测试中用于比对的录制结果" },
      ],
    },

    { t: "h2", id: "b-dirs", text: "B. 目录速查" },
    {
      t: "table",
      headers: ["路径", "内容"],
      rows: [
        ["`packages/core/`", "agent 循环、工具、提示词、会话等核心包"],
        ["`packages/llm/`", "模型适配器"],
        ["`packages/bundle/`", "各 profile 的 bundle"],
        ["`packages/bundle/base/cordis.patch.yml`", "默认组合的完整插件列表，值得通读"],
        ["`apps/cli/`", "`dsh` 命令"],
        ["`vendor/cordis/`", "Cordis 框架源码"],
        ["`docs/architecture.md`", "架构总览"],
        ["`docs/cordis-tutorial/`", "Cordis 实操教程（7 章）"],
        ["`docs/user/develop/`", "插件开发教程"],
        ["`docs/cookbook/`", "各类扩展的操作手册"],
        ["`docs/tool-catalog.md`", "自动生成的工具目录"],
        ["`docs/subsystems/`", "每个子系统的详细参考"],
      ],
    },

    { t: "h2", id: "c-commands", text: "C. 常用命令" },
    {
      t: "table",
      headers: ["命令", "作用"],
      rows: [
        ["`npx @deepseek-ai/dsh web`", "启动 Web UI"],
        ["`dsh --profile <名字>`", "启动指定 profile"],
        ["`dsh --profile web --dump-config`", "查看实际装配的插件列表"],
        ["`dsh plugin --profile <名字> add <包>`", "向 profile 安装插件"],
        ["`dsh --profile headless \"任务\"`", "无头模式执行一次性任务"],
        ["`pnpm install`", "安装依赖"],
        ["`pnpm run build`", "构建"],
        ["`pnpm dsh <参数>`", "在源码仓库中运行 dsh"],
        ["`pnpm run test`", "运行单元测试"],
        ["`pnpm run typecheck`", "类型检查"],
      ],
    },

    { t: "h2", id: "d-reading", text: "D. 延伸阅读" },
    {
      t: "list",
      items: [
        "项目首页与文档站：`README.md`、`docs/user/guide/index.md`",
        "架构与扩展点一览：`docs/architecture.md`",
        "Cordis 概念精要：`docs/cordis-primer.md`",
        "工具编写完整参考：`docs/cookbook/adding-a-tool.md`",
        "各类扩展模式：`docs/cookbook/extension-cookbook.md`",
        "LLM 适配器指南：`docs/user/develop/practice/llm-adapter.md`",
        "三角色能力设计：`docs/user/develop/practice/index.md`",
      ],
    },

    { t: "h2", id: "e-tested", text: "E. 本教程的实测记录" },
    {
      t: "p",
      text: "测试环境：Linux x64。源码教程使用 Node.js v24.1.0 与 pnpm 11.28.5（低于仓库要求的 24.22.3，但无密钥的 Cordis 示例可以正常运行）；发布版 dsh 验证使用 Node.js v24.24.0 与 `@deepseek-ai/dsh@0.3.0-rc.4`。",
    },
    {
      t: "table",
      headers: ["内容", "结果"],
      rows: [
        ["依赖安装 `pnpm install`", "通过"],
        ["第一个插件、生命周期、服务、事件、waterfall、配置校验（5.2～5.6）", "通过，输出与文中一致"],
        ["工具插件与完整依赖清单（5.7）", "通过"],
        ["`tools/pre-execute` 钩子（5.8）", "通过"],
        ["发布版 `dsh web --patch` 加载本地插件（2.3）", "通过，Web 服务正常响应"],
        ["斜杠命令、系统提示词片段、LLM 适配器、bundle 安装（5.9～5.12）", "未运行，内容引自官方文档"],
        ["从源码构建完整项目（`pnpm run build`）", "未运行：测试环境内存不足"],
      ],
    },
    { t: "p", text: "与官方文档不一致之处（以实际代码为准）：" },
    {
      t: "list",
      ordered: true,
      items: [
        "**工具示例的依赖清单**：官方 Cordis 教程第 7 章只列了两行 harness 包，当前代码还需要会话存储、会话数据、会话投影和工具注册表，完整清单见 5.7 节。",
        "**失败时的表现**：官方教程称插件抛出错误时进程会带错误退出；实测中错误只记录在 Cordis 的日志缓冲区里，进程以状态码 0 静默退出，需要用 5.13 节的方法读取。",
        "**钩子中的参数**：`tools/pre-execute` 回调里的 `exec.arguments` 是已解析的对象，不需要再调用 `JSON.parse`。",
      ],
    },
  ],
};

export default content;
