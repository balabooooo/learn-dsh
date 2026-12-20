import type { ChapterContent } from "@/types/content";

const content: ChapterContent = {
  blocks: [
    { t: "h2", id: "s51-setup", text: "准备工作" },
    {
      t: "p",
      text: "本章的示例都在仓库的 `tmp/cordis-tutorial/` 目录下运行（`tmp/` 已被 Git 忽略）。这种方式**不需要 API Key**，也不需要构建整个项目，是最适合学习的方式。",
    },
    { t: "p", text: "完成 `pnpm install` 之后，在仓库根目录执行：" },
    { t: "code", s: "c5-mkdir" },
    { t: "p", text: "之后每个示例都使用同一条命令启动：" },
    { t: "code", s: "c5-run" },
    {
      t: "p",
      text: "这条命令做三件事：创建根 Context；挂载 Loader 插件；让 Loader 读取当前目录的 `cordis.yml` 并装配其中列出的插件。`--import tsx` 让 Node.js 能直接运行 TypeScript 文件。",
    },
    {
      t: "p",
      text: "每个示例我都放在独立的子目录里（如 `tmp/cordis-tutorial/ch3/`），在子目录中启动时命令改为 `node --import tsx ../../../vendor/cordis/bin.js`。",
    },

    { t: "h2", id: "s52-hello", text: "第一个插件" },
    { t: "callout", kind: "tested", text: "本节的命令和输出均为在真实环境中运行得到的实际结果。" },
    { t: "p", text: "一个插件就是一个导出了 `apply` 函数的 TypeScript 模块。新建 `hello.ts`：" },
    { t: "code", s: "c5-hello-ts" },
    { t: "p", text: "新建 `cordis.yml`：" },
    { t: "code", s: "c5-hello-yml" },
    { t: "p", text: "运行后输出：" },
    { t: "code", s: "c5-hello-out" },
    {
      t: "p",
      text: "`name` 是可选的显示名称，用于在诊断信息里标识插件。Cordis 还接受另外两种插件写法：带 `apply` 方法的**对象形式**，以及继承 `Service` 的**类形式**（5.4 节会用到）。",
    },

    { t: "h2", id: "s53-lifecycle", text: "生命周期与效果" },
    { t: "callout", kind: "tested", text: "本节的命令和输出均为在真实环境中运行得到的实际结果。" },
    {
      t: "p",
      text: "下面的示例创建一个子插件，让它每 200 毫秒打印一次 `tick`，700 毫秒后把它卸载。新建 `lifecycle.ts`：",
    },
    { t: "code", s: "c5-lifecycle-ts" },
    { t: "p", text: "实际输出：" },
    { t: "code", s: "c5-lifecycle-out" },
    {
      t: "p",
      text: "`ctx.plugin(heartbeat)` 用代码挂载一个子插件，返回的 `fiber` 是这个插件实例的句柄；`fiber.dispose()` 会等所有清理工作（包括异步清理）完成后才结束。",
    },
    { t: "visual", id: "lifecycle-timeline" },

    { t: "h2", id: "s54-di", text: "服务与依赖注入" },
    { t: "callout", kind: "tested", text: "本节的命令和输出均为在真实环境中运行得到的实际结果。" },
    { t: "p", text: "**提供服务**：继承 `Service` 类并在构造函数中指定服务名。新建 `greeter.ts`：" },
    { t: "code", s: "c5-greeter-ts" },
    { t: "p", text: "**使用服务**：在 `inject` 中声明依赖。新建 `consumer.ts`：" },
    { t: "code", s: "c5-consumer-ts" },
    { t: "p", text: "`cordis.yml`（故意把使用方写在提供方前面）：" },
    { t: "code", s: "c5-di-yml" },
    { t: "p", text: "实际输出：" },
    { t: "code", s: "c5-di-out" },
    {
      t: "p",
      text: "加载顺序与书写顺序无关。如果把 `./greeter.ts` 这一行删掉，`consumer` 会一直停在 PENDING 状态，不报错也不输出。",
    },
    {
      t: "p",
      text: "对于「有则用、无则罢」的可选依赖，不要写进 `inject`，而是在使用处调用 `ctx.get('名字')`，服务不存在时返回 `undefined`。",
    },

    { t: "h2", id: "s55-events", text: "事件与 waterfall" },
    { t: "callout", kind: "tested", text: "本节的命令和输出均为在真实环境中运行得到的实际结果。" },
    { t: "p", text: "新建 `stats.ts`，这是一个计数服务，每次计数变化都会广播事件：" },
    { t: "code", s: "c5-stats-ts" },
    {
      t: "p",
      text: "`interface Events` 的声明合并与前面 `interface Context` 的做法一样，目的是让事件名和参数都有类型检查。事件名使用 `命名空间/动作` 的写法。",
    },
    { t: "p", text: "新建监听方 `reporter.ts`：" },
    { t: "code", s: "c5-reporter-ts" },
    {
      t: "p",
      text: "`import type {} from './stats.ts'` 在运行时不加载任何东西，只是让编译器看到 `stats.ts` 里的类型声明。",
    },
    { t: "p", text: "实际输出：" },
    { t: "code", s: "c5-stats-out" },
    { t: "p", text: "**waterfall 示例**。新建 `waterfall-demo.ts`：" },
    { t: "code", s: "c5-waterfall-ts" },
    { t: "p", text: "实际输出：" },
    { t: "code", s: "c5-waterfall-out" },
    {
      t: "p",
      text: "第二行的执行过程是：监听器 1 先运行并调用 `next()`；轮到监听器 2，它发现输入包含 `blocked`，不再调用 `next()` 而是直接返回替换消息；替换消息回到监听器 1，被转成大写。",
    },
    { t: "visual", id: "waterfall" },

    { t: "h2", id: "s56-config", text: "配置与校验" },
    { t: "callout", kind: "tested", text: "本节的命令和输出均为在真实环境中运行得到的实际结果。" },
    {
      t: "p",
      text: "插件可以声明一个配置模式（schema），加载时由框架校验 `cordis.yml` 中传入的 `config`。dsh 使用 Schemastery 库来编写模式。新建 `config-demo.ts`：",
    },
    { t: "code", s: "c5-config-ts" },
    {
      t: "p",
      text: "这里同名导出了一个 TypeScript 接口和一个运行时的校验模式：接口供编译器使用，模式供框架校验并填充默认值。",
    },
    { t: "p", text: "`cordis.yml`：" },
    { t: "code", s: "c5-config-yml" },
    { t: "p", text: "实际输出：" },
    { t: "code", s: "c5-config-out" },
    { t: "p", text: "`greeting` 没有配置，由模式中的默认值补齐。" },
    { t: "visual", id: "config-schema" },
    {
      t: "p",
      text: "**配置不合法时会怎样**。把配置改成 `targets: 'not-an-array'` 再运行：插件进入 FAILED 状态，不会以错误的配置启动。校验错误信息如下：",
    },
    { t: "code", s: "c5-config-error" },
    { t: "callout", kind: "tested", text: "以上校验错误信息为实测结果，通过 5.13 节的诊断方法读取。" },
    {
      t: "p",
      text: "dsh 的一条重要原则是「**配置错误要大声失败**」：能通过模式表达的约束写进模式，让错误在加载阶段就暴露，而不是运行到一半才出问题。",
    },

    { t: "h2", id: "s57-tool", text: "写一个模型可调用的工具" },
    { t: "callout", kind: "tested", text: "本节的命令和输出均为在真实环境中运行得到的实际结果。" },
    { t: "p", text: "这是插件开发中最常见的需求。新建 `greet-tool.ts`：" },
    { t: "code", s: "c5-greet-tool-ts" },
    { t: "p", text: "各字段的作用：" },
    {
      t: "list",
      items: [
        "`name`、`description`、`parameters`：模型看到的内容。`description` 要清楚地告诉模型什么时候该用这个工具；`parameters` 是参数的 JSON Schema。",
        "`execute`：真正执行的函数。框架已根据 `parameters` 校验过参数，所以 `args.name` 是可靠的。",
        "`output.schema`：`execute` 返回值的类型。返回值称为「规范值」，是一个 JSON 值。",
        "`output.render`：把规范值转换成模型看到的文本。",
      ],
    },
    {
      t: "p",
      text: "为了让示例不依赖模型也能验证，再写一个「观察者」插件 `tool-logger.ts`，它监听每一次工具调用结果：",
    },
    { t: "code", s: "c5-tool-logger-ts" },
    { t: "p", text: "以及一个代替模型去调用工具的插件 `drive.ts`：" },
    { t: "code", s: "c5-drive-ts" },
    {
      t: "p",
      text: "`brandString` 给字符串打上一个类型标记，用来区分「这只是字符串」和「这是一个工具调用 id」。",
    },
    {
      t: "p",
      text: "最后是 `cordis.yml`。**注意这里与官方教程不同**：官方的 Cordis 教程只列了 `dsh-system-prompt` 和 `dsh-tools` 两行，但在当前代码中，`dsh-system-prompt` 依赖 `sessionProjections` 服务，后者又依赖 `sessionData`；此外执行工具还需要一个工具注册表。因此需要先列出以下六个 harness 包，再加上三个本地插件：",
    },
    { t: "code", s: "c5-tool-yml" },
    { t: "callout", kind: "tested", text: "以上依赖清单已在真实环境中实测。" },
    { t: "p", text: "实际输出：" },
    { t: "code", s: "c5-tool-out" },
    {
      t: "p",
      text: "`tool-logger` 先输出，因为 `tools/result` 事件在 `execute` 的返回值交给调用方之前就已发出。两个插件互不知晓对方的存在，是工具注册表和事件把它们连接起来的。",
    },
    { t: "p", text: "一次工具调用在内部经过的流水线如下：" },
    { t: "visual", id: "tool-pipeline" },
    { t: "p", text: "各环节的选择原则（引自官方文档）：" },
    {
      t: "list",
      items: [
        "需要允许、拒绝或询问用户的策略时用 `tools/pre-execute`；",
        "需要不可被后续撤销的最终拒绝时用 `ctx.tools.guard()`；",
        "需要加超时、重试或统计时用 `tools/execute`；",
        "需要改变结果内容时用 `tools/post-execute`；",
        "只是观察结果时用 `tools/result`。",
      ],
    },
    {
      t: "p",
      text: "在真实的 dsh 中，工具注册后其 schema 会自动加入系统提示词的组装，不需要额外操作。要让这个工具出现在 Web UI 里，只需在启动时加上覆盖层：",
    },
    { t: "code", s: "c5-tool-patch-yml" },

    { t: "h2", id: "s58-hook", text: "Hook：拦截工具调用" },
    { t: "callout", kind: "tested", text: "本节的命令和输出均为在真实环境中运行得到的实际结果。" },
    {
      t: "p",
      text: "Hook（钩子）插件通过监听扩展点来改变系统行为，不需要修改 agent 循环。下面的插件在 `tools/pre-execute` 这个 waterfall 事件上拒绝特定的调用：",
    },
    { t: "code", s: "c5-deny-gate-ts" },
    { t: "p", text: "把 `drive.ts` 改成依次用 `Cordis` 和 `Blocked` 各调用一次，实际输出：" },
    { t: "code", s: "c5-deny-out" },
    {
      t: "p",
      text: "被拒绝的调用不会执行 `execute`，模型看到的是一条带有拒绝原因的错误结果，它可以据此调整行为。注意在钩子里，`exec.arguments` 已经是解析好的对象，不需要再 `JSON.parse`。",
    },
    { t: "p", text: "dsh 中一个「原生钩子」就是这样一个普通的 Cordis 插件。常见的扩展点还有：" },
    {
      t: "table",
      headers: ["想做的事", "监听的事件"],
      rows: [
        ["在模型请求前接受、改写或拒绝输入", "`agent/pre-step`"],
        ["在一次模型请求前调整控制参数", "`agent/request`"],
        ["包裹模型请求过程", "`llm/stream`"],
        ["观察工具的最终结果", "`tools/result`"],
        ["在轮次即将结束时决定是否继续", "`agent/turn-stopping`（按顺序执行，没有 `next()`）"],
      ],
    },
    { t: "visual", id: "hook-flow" },

    { t: "h2", id: "s59-commands", text: "添加斜杠命令" },
    { t: "callout", kind: "info", text: "本节内容引自官方文档，未实际运行。" },
    {
      t: "p",
      text: "斜杠命令让用户直接驱动 agent 的行为，而不会变成发给模型的消息。通过 `ctx.commands` 注册：",
    },
    { t: "code", s: "c5-command-ts" },
    {
      t: "p",
      text: "命令名必须是小写字母、数字、`_` 或 `-`；名字后面的全部内容作为 `rawInput` 交给处理函数。每次执行都会记录到会话日志中。",
    },

    { t: "h2", id: "s510-prompt", text: "往系统提示词里加内容" },
    { t: "callout", kind: "info", text: "本节内容引自官方文档，未实际运行。" },
    { t: "p", text: "系统提示词由若干带顺序的片段组成，插件可以贡献自己的片段：" },
    { t: "code", s: "c5-prompt-section-ts" },
    {
      t: "p",
      text: "片段文本可以使用 `{{变量名}}` 引用变量，变量通过 `ctx.systemPrompt.variable('名字', () => 值)` 注册，在每次组装时重新求值。",
    },

    { t: "h2", id: "s511-adapter", text: "接入自定义模型：LLM 适配器" },
    {
      t: "p",
      text: "这一节与算法工程师的工作最相关。要让 dsh 使用你自己的模型或推理服务，需要实现一个 **LLM 适配器**：继承 `LlmAdapter` 并实现 `stream()` 方法，把 dsh 的统一请求转换成你的服务能接受的格式，再把响应转换回 dsh 的流式分片。",
    },
    { t: "code", s: "c5-adapter-ts" },
    { t: "p", text: "`stream()` 必须按以下顺序产出分片：" },
    { t: "code", s: "c5-adapter-chunks-ts" },
    { t: "visual", id: "adapter-stream" },
    {
      t: "p",
      text: "`registerAdapter` 的第一个参数是这个适配器负责的提供商路由列表。应用在创建 agent 时通过 `provider: 'my-provider', model: 'my-model-v1'` 选中它。仓库中 `packages/llm/llm-deepseek` 与 `packages/llm/llm-pi-ai` 是两个完整的参考实现。",
    },
    {
      t: "p",
      text: "如果你的模型服务兼容 OpenAI 等常见协议，通常**不需要写适配器**：在 **Settings → Models → Custom model API** 中填写提供商 ID、Base URL 和协议即可。",
    },

    { t: "h2", id: "s512-bundle", text: "打包与安装插件" },
    {
      t: "p",
      text: "临时实验可以用 `--patch` 覆盖层；要让插件长期可用，可以把它打包成一个 **bundle**。一个最小的 bundle 包含三个文件：",
    },
    { t: "code", s: "c5-bundle-tree" },
    { t: "p", text: "`package.json`：" },
    { t: "code", s: "c5-bundle-package-json" },
    { t: "p", text: "`cordis.patch.yml` 中的 `name` 写包名，而不是本地文件路径：" },
    { t: "code", s: "c5-bundle-patch-yml" },
    { t: "p", text: "安装到某个 profile 中（这条命令会把包管理操作转发给 pnpm）：" },
    { t: "code", s: "c5-bundle-install" },
    { t: "visual", id: "bundle-install" },

    { t: "h2", id: "s513-debug", text: "调试：插件没反应怎么办" },
    {
      t: "p",
      text: "**现象一：什么都不输出，进程正常退出。** 最常见的原因是插件处于 PENDING 状态，即 `inject` 中声明的服务没有提供方。可以写一个诊断插件，在运行片刻后打印所有插件的状态：",
    },
    { t: "code", s: "c5-diagnose-ts" },
    {
      t: "p",
      text: "我在实测中就是靠它发现：`dsh-system-prompt` 在等待 `sessionProjections`，从而找到了 5.7 节所需的完整依赖清单。",
    },
    {
      t: "p",
      text: "**现象二：加载失败但看不到错误信息。** 官方教程中提到，`apply` 抛出错误时进程会带着错误退出；但在当前代码中（已实测），Cordis 的日志服务默认只把消息保存在内存缓冲区里，并不打印到控制台，因此进程会以状态码 0 静默退出。上面的诊断插件通过读取 `ctx.logger.buffer` 把这些错误打印了出来。另外也要注意检查配置项里的路径或包名是否拼写正确，无法解析的模块同样只会记录在日志缓冲区中。",
    },
    {
      t: "p",
      text: "**现象三：修改了插件代码但没有生效。** 检查覆盖层里 `name` 的绝对路径是否指向你正在编辑的文件；确认已经重启了 dsh。如果启用了热重载（HMR，热模块替换）插件，保存文件后插件会自动卸载并重新加载。",
    },

    { t: "h2", id: "s514-todo", text: "读一个真实的工具包：dsh-tool-todo" },
    {
      t: "p",
      text: "教程里的 `greet` 工具足够简单，但与生产代码之间还有距离。以仓库自带的 `packages/todo/tool-todo` 为例，看看一个真实的工具包多了哪些东西。",
    },
    { t: "p", text: "**目录结构**。一个包通常包含：" },
    {
      t: "table",
      headers: ["文件", "作用"],
      rows: [
        ["`package.json`", "包的名称、入口和依赖"],
        ["`src/index.ts`", "插件入口：导出 `name`、`inject`、`Config`、`apply`"],
        ["`src/types.ts`", "只放类型，不放运行时代码"],
        ["`tests/`", "测试文件，位于包目录下而不是 `src/` 里"],
        ["`README.md`", "包的用途、配置、扩展点与已知限制"],
      ],
    },
    {
      t: "p",
      text: "`package.json` 中有两个字段值得关注。`peerDependencies` 列出必须与宿主**共用同一份实例**的 dsh 包（例如 `@deepseek-ai/dsh-tools`、`@deepseek-ai/cordis`），`devDependencies` 中再列一份供类型检查和独立测试使用。这是 dsh 仓库的固定写法。",
    },
    { t: "p", text: "**必须由部署方决定的配置**。`dsh-tool-todo` 的 `Config` 中有一个没有默认值的必填字段：" },
    { t: "code", s: "c5-todo-config-ts" },
    {
      t: "p",
      text: "`allowParallelInProgress` 决定是否允许同时有多个任务处于进行中。它没有默认值，是因为这个选择取决于部署环境的偏好，不应该由代码替用户决定。这体现了 dsh 的一条规则：**凡是不同部署可能想设置得不一样的值，都要做成配置字段**。",
    },
    { t: "p", text: "**参数校验与错误返回**。真实工具的参数往往有嵌套结构：" },
    { t: "code", s: "c5-todo-params-ts" },
    {
      t: "p",
      text: "模式能表达的约束（类型、必填、枚举值）由框架自动校验；模式表达不了的约束（内容不能为空、不能重复）需要在 `execute` 中自己检查，不满足时抛出 `ToolArgsError`：",
    },
    { t: "code", s: "c5-todo-args-ts" },
    {
      t: "p",
      text: "**用会话事件保存状态**。`todo_write` 需要让任务清单在重启后依然存在，它的做法是把整个清单作为一个事件追加到会话日志：",
    },
    { t: "code", s: "c5-todo-execute-ts" },
    {
      t: "p",
      text: "这再次体现了「模型可见就意味着已记录」：工具需要持久保存的状态，都应当写成会话事件，界面则根据事件渲染。`exec.agent` 表示发起这次调用的 agent；没有所属 agent 时无处保存状态，因此直接报错。",
    },
    {
      t: "p",
      text: "**界面展示**。通过可选的 `presentCall` 和 `presentResult` 方法，工具可以声明自己在界面上如何显示（例如命令行卡片、文件差异卡片）。这些方法必须是**纯函数**：不做读写文件、不读会话状态、不使用当前时间，因为它们既在实时运行时被调用，也在回放历史时被调用。",
    },
    {
      t: "p",
      text: "从简单工具到完整能力的演进路径是：先写一个单独的工具插件；当这项能力需要多种实现时，再拆成 Service Definition、Service Provider、Consumer 三个包。",
    },

    {
      t: "quiz",
      questions: [
        {
          q: "插件在 `inject` 中声明了依赖，但提供该服务的插件没有加载，会发生什么？",
          options: [
            "进程立即报错退出",
            "插件一直停在 PENDING 状态，不报错也不输出",
            "框架自动创建一个空的服务顶替",
            "插件进入 FAILED 状态并把错误打印到控制台",
          ],
          answer: 1,
          explain: "`inject` 中声明的服务没有提供方时，插件会一直停在 PENDING 状态。可以用 5.13 节的诊断插件打印所有插件的状态来定位。",
        },
        {
          q: "`cordis.yml` 里传入的配置不符合插件声明的 schema 时，会怎样？",
          options: [
            "忽略不合法的字段，改用默认值",
            "框架打印一条警告后照常启动插件",
            "插件进入 FAILED 状态，不会以错误的配置启动",
            "框架弹出界面让用户修正配置",
          ],
          answer: 2,
          explain: "dsh 的原则是「配置错误要大声失败」：能通过模式表达的约束写进模式，让错误在加载阶段就暴露，而不是运行到一半才出问题。",
        },
        {
          q: "想对每次工具调用做出允许、拒绝或询问用户的策略，应该使用哪个扩展点？",
          options: ["`tools/result`", "`tools/post-execute`", "`agent/turn-stopping`", "`tools/pre-execute`"],
          answer: 3,
          explain: "需要允许、拒绝或询问用户的策略时用 `tools/pre-execute`；需要改变结果内容时用 `tools/post-execute`；只是观察结果时用 `tools/result`。",
        },
        {
          q: "实现 LLM 适配器时，`stream()` 产出一个文本内容块的分片顺序是？",
          options: [
            "text-delta → block-start → block-end",
            "block-start → text-delta → block-end",
            "block-end → text-delta → block-start",
            "只需要一个 text-delta",
          ],
          answer: 1,
          explain: "每个内容块以 block-start 开始，用 text-delta 流式输出文本，最后以 block-end 结束并附上完整的块；工具调用块同样以 block-start 开始、block-end 结束。",
        },
      ],
    },
  ],
};

export default content;
