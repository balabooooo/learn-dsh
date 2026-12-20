import type { ChapterContent } from "@/types/content";

const content: ChapterContent = {
  blocks: [
    { t: "h2", id: "panorama", text: "3.1 分层全景" },
    { t: "visual", id: "layered-panorama" },
    { t: "p", text: "这些层是帮助理解的**概念划分**，不是严格的代码依赖关系：在实现上每一层都是挂载在 Cordis 上的插件。" },

    { t: "h2", id: "assembly", text: "3.2 启动时如何组装：profile、bundle 与 patch" },
    { t: "p", text: "dsh 启动的本质是：**生成一棵插件树**。这棵树由多个 YAML 文件按固定顺序「叠加」而成。" },
    {
      t: "list",
      items: [
        "**bundle（组合包）**：一个 npm 包，里面带一个 patch 文件，声明「我要插入或覆盖哪些插件配置项」。例如 `@deepseek-ai/dsh-base` 是绝大多数 profile 的基础，它贡献了模型适配器、工具、持久化、沙箱与审批策略、设置、凭证、遥测和插件管理器。",
        "**profile**：一个具名的启动方案，存放在 Harness home 目录（环境变量 `DSH_HOME`，默认是用户主目录下的 `.dsh`）的 `profiles/<名字>/` 中。它记录自己按顺序叠加哪些 bundle，并保存用户自己的 `cordis.patch.yml`。",
        "**patch（补丁文件）**：一个 YAML 列表，每一项是一个 **Cordis 配置项**，包含 `id`、`name`（插件来自哪个包或文件）、可选的 `config` 与 `disabled`。",
      ],
    },
    { t: "p", text: "各层的叠加顺序如下，**后面的层优先级更高**，可以覆盖前面的层：" },
    { t: "visual", id: "patch-stack" },
    { t: "p", text: "查看你的机器实际启动了哪些插件（任何一行都可以被你自己的 patch 替换）：" },
    { t: "code", s: "dump-config" },

    { t: "h2", id: "concepts", text: "3.3 四个核心概念：Context、服务、事件、效果" },
    { t: "p", text: "**Context（`ctx`）** 是每个插件运行时都会拿到的对象，是插件与外界交互的唯一入口。插件通过 `ctx` 注册工具、监听事件、调用其他服务。" },
    {
      t: "p",
      text: "**服务** 是挂在 `ctx` 上的具名能力。一个插件想要使用某个服务，需要在 `inject` 中声明：",
    },
    { t: "code", s: "c3-inject" },
    {
      t: "p",
      text: "容器会等所有被声明的服务就绪后才调用 `apply`，所以**插件的加载顺序由依赖关系决定，与在配置文件中写的先后位置无关**。如果所依赖的服务在运行中消失，依赖它的插件会被自动卸载，等服务恢复后重新加载。",
    },
    { t: "visual", id: "di-assembly" },
    { t: "p", text: "**事件** 用于插件之间的松耦合通信：发布方不需要知道谁在监听。Cordis 提供五种事件分发方式：" },
    {
      t: "table",
      headers: ["方式", "含义", "典型用途"],
      rows: [
        ["`emit`", "同步广播，不关心返回值", "通知类消息"],
        ["`parallel`", "所有监听器并发执行并一起等待", "多个观察者各自处理"],
        ["`serial`", "按注册顺序逐个执行并等待，遇到有效返回值即停止", "需要确定答案的检查"],
        ["`bail`", "`serial` 的同步版本", "轻量检查"],
        ["`waterfall`", "环绕式中间件：每个监听器可以调用 `next()` 把处理权交给下一个", "**拦截与策略**，例如审批、拒绝"],
      ],
    },
    { t: "visual", id: "event-dispatch" },
    {
      t: "p",
      text: "**waterfall（瀑布式事件）** 需要特别理解。监听器收到参数和一个 `next()` 函数：调用 `next()` 表示「继续交给后面的监听器处理」，不调用则表示「到此为止，由我给出最终结果」。因此有一条铁律：**只做观察或记录的监听器必须调用 `next()`**，否则会无意中截断后续所有处理。第 5.5 节有一个可以亲手操作的 waterfall 示例。",
    },
    {
      t: "p",
      text: "**效果（effect）** 指「注册即登记，卸载时自动撤销」。通过 `ctx.on()` 添加的监听器、`ctx.tools.register()` 注册的工具、`ctx.plugin()` 挂载的子插件，在插件被卸载时都会被自动清理。自己创建的资源（定时器、网络连接等）需要包在 `ctx.effect()` 里并返回一个清理函数：",
    },
    { t: "code", s: "c3-effect" },
    { t: "p", text: "**fiber 与状态机**。每个被加载的插件实例在 Cordis 中叫做一个 fiber，它经历以下状态：" },
    { t: "visual", id: "fiber-state" },
    { t: "p", text: "PENDING 是最常见的「插件没反应」的原因：它声明的依赖没有被任何插件提供。" },

    { t: "h2", id: "journey", text: "3.4 一条消息的完整旅程" },
    {
      t: "p",
      text: "先定义两个术语：一个 **step（步骤）** 是「一次模型请求加上这次响应引发的全部工具执行」；一个 **turn（轮次）** 是「零个或多个 step」，从用户输入被接收开始，到没有任何待办事项时结束。",
    },
    { t: "visual", id: "message-journey" },
    {
      t: "callout",
      kind: "tip",
      text: "对算法工程师而言，这张图最重要的启示是：**模型每一轮看到的上下文，都是由 harness 从会话日志重新推导出来的**，而不是在内存里维护一份对话数组。",
    },

    { t: "h2", id: "session-log", text: "3.5 会话日志：事件溯源" },
    {
      t: "p",
      text: "会话日志是一个**仅追加**的事件列表，每一行记录一件已发生的事实，例如「用户发了消息」「助手回复了」「调用了某工具」「工具返回了结果」。dsh 的设计原则是：",
    },
    {
      t: "callout",
      kind: "info",
      title: "设计原则",
      text: "**模型可见，就意味着已记录。** 每一次发给模型的请求都必须能够从日志重建；任何新的、模型可见的输入，都必须对应一个会话事件。",
    },
    {
      t: "p",
      text: "这样做带来的好处：中断后可以恢复、可以从任意位置分叉出新的会话、界面显示可以直接从日志回放。日志以 JSONL 格式（每行一个 JSON）保存在 Harness home 的 `sessions/` 目录下，文件名形如 `session.v4.jsonl`，其中 `v4` 是会话格式版本。",
    },
    { t: "visual", id: "session-log" },

    { t: "h2", id: "events", text: "3.6 三类事件" },
    {
      t: "table",
      headers: ["类别", "特点", "何时使用"],
      rows: [
        ["**会话事件**", "写入日志并持久保存，通过 `session/event` 广播", "这件事必须在重载后仍然存在"],
        ["**agent 事件**（`agent/*`）", "只在运行时存在，携带一个活动的 agent", "观察或拦截正在进行的工作"],
        ["**能力事件**（`fs/*`、`tools/*`、`telemetry/*`）", "为某个能力附加策略或适配器", "改变某个能力的行为而不修改 agent 循环"],
      ],
    },
    { t: "p", text: "例如 `turn/start`、`tool/call`、`assistant/message` 是会话事件；`agent/pre-step`、`agent/turn-stopping` 是 agent 事件；`tools/pre-execute`、`tools/post-execute` 是能力事件。" },

    { t: "h2", id: "seam", text: "3.7 能力 seam：可替换能力的三种角色" },
    {
      t: "p",
      text: "**seam** 是 dsh 的一个核心架构概念，指「一项可以被整体替换的能力」。一个完整的 seam 由三种角色组成：",
    },
    {
      t: "list",
      items: [
        "**Service Definition**：定义这项能力的接口（一个 Cordis 服务以及它的请求、结果类型）。",
        "**Service Provider**：接口的具体实现。可以有多个实现，通过配置文件选择使用哪一个。",
        "**Consumer（消费方）**：使用这项能力的插件，通常是一个面向模型的工具。",
      ],
    },
    { t: "p", text: "以「执行 Bash 命令」为例：" },
    { t: "visual", id: "seam" },
    {
      t: "p",
      text: "这种拆分的价值在于：**替换实现时，接口和消费方都不用改**。因为文件系统和子进程共用同一个执行环境，如果换成远程沙箱实现，Bash、终端、LSP 工具会一起迁移到远程，而不需要为每个工具各写一个「远程版」。",
    },

    { t: "h2", id: "extension-points", text: "3.8 想加新功能，该挂在哪个扩展点" },
    {
      t: "p",
      text: "dsh 的设计原则是「新行为必须挂在文档化的扩展点上，而不是修改 agent 循环」。架构文档给出了下面这张对照表，开发前先查它可以少走弯路：",
    },
    {
      t: "table",
      headers: ["想实现的目标", "应使用的机制"],
      rows: [
        ["接入新的模型提供商", "在 `ctx.llm` 上注册适配器"],
        ["添加一种面向模型的能力", "在 `ctx.tools` 上注册，其 schema 自动加入提示词组装"],
        ["让某个会话使用不同的能力组合", "组合 agent 预设（preset）"],
        ["接入 Shell 执行", "注册 `ctx.shell` 后端"],
        ["接入持久终端", "注册 `ctx.terminals` 后端，并挂载 `dsh-tool-terminal`"],
        ["添加供人使用的命令", "在 `ctx.commands` 上注册，不经过模型轮次直接分发"],
        ["管理后台任务", "在 `ctx.jobs` 上注册，由 `job_*` 工具读取或停止"],
        ["添加文件系统访问或访问策略", "注册 `ctx.fs` 提供方，或监听 `fs/*` 事件"],
        ["限制子进程的权限", "使用 `ctx.sandbox` 后端"],
        ["拦截一次请求、工具调用或轮次", "监听对应的 `agent/*` 或 `tools/*` 事件"],
        ["向模型添加上下文", "调用 `agent.inject()`，在下次被接纳的请求中生效"],
        ["添加界面或编辑器集成", "通过 `ctx.agents` 驱动，根据 `session/event` 渲染"],
        ["添加需要持久保存的会话状态", "扩展 `SessionEventMap`，从日志渲染和回放"],
        ["生成会话标题", "注册唯一的 `ctx.sessionTitle` 提供方"],
        ["把会话保存到新的存储后端", "实现 `SessionPersistence` 接口"],
        ["把某项注册限制到单个 agent", "使用该 agent 自己的 `agent.ctx`"],
      ],
    },

    {
      t: "quiz",
      questions: [
        {
          q: "两个 patch 层先后覆盖同一个插件配置项时，后一层会怎样生效？",
          options: [
            "与前一层的 `config` 逐字段深合并",
            "替换该项的整个 `config`，想保留的设置必须一并写上",
            "后一层被忽略",
            "启动时报错，提示重复",
          ],
          answer: 1,
          explain: "dsh 的 patch 是「按行覆盖，不是深合并」：覆盖某个配置项时会替换它的整个 `config`。",
        },
        {
          q: "一个插件声明了 `inject = ['foo']`，但没有任何插件提供 `foo` 服务。这个插件会？",
          options: ["启动时报错并退出", "跳过 `inject` 继续执行 `apply`", "一直停在 PENDING 状态，不报错也不输出", "自动创建一个空的 `foo` 服务"],
          answer: 2,
          explain: "容器会等所有被声明的服务就绪后才调用 `apply`；依赖缺失时插件停留在 PENDING，这是「插件没反应」最常见的原因。",
        },
        {
          q: "在 waterfall 事件中，一个只想记录日志、不改变结果的监听器必须怎么做？",
          options: ["直接返回 `undefined`", "调用 `next()` 把处理权交给后面的监听器", "调用 `ctx.emit`", "返回 `false`"],
          answer: 1,
          explain: "不调用 `next()` 表示「到此为止，由我给出最终结果」，会无意中截断后续所有处理。",
        },
        {
          q: "dsh 中「模型每一轮看到的上下文」来自哪里？",
          options: ["内存中维护的一份对话数组", "模型的内部记忆", "由 harness 从会话日志重新推导", "系统提示词中的固定文本"],
          answer: 2,
          explain: "会话日志是仅追加的事件列表，模型可见的上下文都能从日志重建，因此可以恢复和分叉。",
        },
        {
          q: "一个完整的能力 seam 由哪三种角色组成？",
          options: ["插件、配置、补丁", "Service Definition、Service Provider、Consumer", "Context、服务、事件", "profile、bundle、patch"],
          answer: 1,
          explain: "Service Definition 定义接口，Service Provider 提供实现，Consumer 使用这项能力；替换实现时接口和消费方都不用改。",
        },
      ],
    },
  ],
};

export default content;
