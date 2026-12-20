import type { ChapterContent } from "@/types/content";

const content: ChapterContent = {
  blocks: [
    {
      t: "p",
      text: "本章只讲读懂后文所需的软件概念，并用 Python 生态做类比。如果你已经熟悉 Node.js 与 TypeScript，可以直接跳到第 1 章。",
    },

    { t: "h2", id: "node", text: "0.1 程序、进程与 Node.js" },
    {
      t: "p",
      text: "你平时运行 `python train.py` 时，操作系统启动一个**进程**，这个进程加载 Python 解释器，再逐行执行你的脚本。Node.js 是同一类东西，只是它运行的编程语言是 JavaScript 而不是 Python：",
    },
    {
      t: "table",
      headers: ["Python 生态", "dsh 所处的 JavaScript 生态", "说明"],
      rows: [
        ["Python 解释器", "Node.js 运行时", "都负责执行代码；Node.js 额外自带了文件读写、网络等能力，所以能用来写服务器程序"],
        ["`python3.12`", "`node v24.x`", "版本号要满足项目要求，dsh 要求 `^24.22.3` 或 `>=26.13.1`"],
        ["pip", "pnpm", "包管理器"],
        ["`requirements.txt`", "`package.json`", "声明项目依赖哪些包"],
        ["venv 虚拟环境", "`node_modules/` 目录", "依赖实际安装的位置"],
        ["PyPI", "npm registry", "公共的包仓库"],
        ["`.py` 源文件", "`.ts` 源文件", "dsh 使用 TypeScript"],
        ["单入口脚本", "一个包可以导出多个「入口」", "后文会用 `@deepseek-ai/dsh-tools` 这类名字直接引用某个包"],
      ],
    },

    { t: "h2", id: "typescript", text: "0.2 TypeScript 速览：只需认得这几种写法" },
    {
      t: "p",
      text: "TypeScript = JavaScript + 类型标注。类型只在「编译检查」阶段起作用，运行时会被完全擦除，所以它很像 Python 的类型提示（type hints），但检查更严格。下面是读 dsh 代码时必然遇到的几种写法，每条都给出 Python 对照。",
    },
    { t: "h3", id: "ts-vars", text: "变量与函数" },
    { t: "compare", ts: "py-ts-vars", py: "py-vars" },
    { t: "h3", id: "ts-async", text: "异步与 await" },
    {
      t: "p",
      text: "JavaScript 的很多操作（网络请求、读写文件、调用模型 API）都是异步的，这一点和 Python 的 `asyncio` 几乎一样：",
    },
    { t: "compare", ts: "py-ts-async", py: "py-async" },
    { t: "p", text: "`async function*` 与 `yield` 对应 Python 的异步生成器 `async def ... yield`，dsh 用它来表示模型的流式输出。" },
    { t: "h3", id: "ts-import", text: "模块与导入导出" },
    { t: "compare", ts: "py-ts-import", py: "py-import" },
    {
      t: "callout",
      kind: "tip",
      text: "`import type` 值得单独记住：它只带来编译期的类型信息，**运行时不会去加载那个包**。第 5 章的插件文件只写 `import type { Context }`，因此不产生任何运行时依赖。",
    },
    { t: "h3", id: "ts-interface", text: "接口（interface）与「声明合并」" },
    { t: "p", text: "`interface` 描述一个对象应该有哪些字段。" },
    { t: "compare", ts: "py-ts-interface", py: "py-interface" },
    {
      t: "p",
      text: "dsh 大量使用一种叫**声明合并**的 TypeScript 特性：一个包可以向一个已存在的接口「追加」字段。例如 Cordis 框架定义了 `Context` 接口，工具包通过下面的写法声明「Context 上有一个 `tools` 属性」：",
    },
    { t: "code", s: "py-ts-merge" },
    {
      t: "p",
      text: "这段代码不生成任何运行时逻辑，只负责让 `ctx.tools` 能通过类型检查。运行时真正把服务挂到 `ctx` 上的，是服务的提供方（见 3.3 节）。",
    },
    { t: "h3", id: "ts-class", text: "类（class）与继承" },
    { t: "compare", ts: "py-ts-class", py: "py-ts-class-py" },

    { t: "h2", id: "packages", text: "0.3 包与包管理器：npm 与 pnpm" },
    {
      t: "list",
      items: [
        "**包（package）**：一段可复用的代码，有一个全局唯一的名字。dsh 的所有包都以 `@deepseek-ai/dsh-` 开头，例如 `@deepseek-ai/dsh-tools`。`@deepseek-ai/` 叫做作用域（scope），类似 GitHub 的组织名。",
        "**`package.json`**：每个包的「身份证」，记录名字、版本、入口文件，以及它依赖哪些其他包。其中 `dependencies` 是运行时必需的依赖，`devDependencies` 是只在开发和测试时需要的依赖，`peerDependencies`（对等依赖）表示「我需要这个包，但请使用宿主已经装好的那一份，不要另装一份」。",
        "**monorepo（单仓库多包）**：把很多相关包放在同一个 Git 仓库里管理。dsh 就是一个 monorepo，`packages/` 下有几十个目录，每个目录是一个独立的包。",
        "**pnpm**：包管理器，负责按 `package.json` 下载依赖到 `node_modules/`。运行 `pnpm install` 相当于 `pip install -r requirements.txt`。",
      ],
    },
    { t: "p", text: "另外两个常见名词：**CLI**（命令行界面）指在终端里输入的命令；**SDK**（软件开发工具包）指给程序员调用的一组接口，dsh 提供了 TypeScript 和 Python 两种 SDK。" },

    { t: "h2", id: "yaml", text: "0.4 YAML 与 JSON 配置文件" },
    {
      t: "p",
      text: "dsh 使用 YAML 文件来描述「启动时要加载哪些插件」。YAML 与 JSON 表达能力相同，但靠缩进表示层级，更易读：",
    },
    { t: "code", s: "yaml-basic" },
    { t: "p", text: "注意两点：YAML 中 `#` 开头是注释；缩进必须用空格。YAML 还支持一个特殊写法 `!!js`，表示「这个值在加载时用一段 JavaScript 表达式计算」，例如 `!!js process.env.MY_KEY` 表示读取环境变量。" },
    { t: "code", s: "yaml-js" },

    { t: "h2", id: "di", text: "0.5 插件架构与依赖注入" },
    { t: "p", text: "这是理解 dsh 最关键的一个概念。" },
    {
      t: "p",
      text: "一个传统程序的各个模块通常直接互相调用：A 模块 `import` B 模块，然后调用它。这导致 A 与 B 紧紧绑定，想替换 B 就必须修改 A。**插件架构**换了一种做法：存在一个「容器」，各个插件不直接互相引用，而是向容器**注册**自己提供的能力，或者声明自己**需要**哪些能力，由容器负责在合适的时机把它们连接起来。这就是**依赖注入**：一个组件需要的依赖不是自己创建的，而是由外部「注入」进来的。",
    },
    { t: "visual", id: "plugin-vs-traditional" },
    { t: "p", text: "下面这个交互演示说明了「加载顺序由依赖关系决定」这一关键行为，可以自己试一试删掉服务提供方会发生什么。" },
    { t: "visual", id: "di-concept" },
    {
      t: "p",
      text: "如果你用过 PyTorch 的模块注册机制或 Flask 的扩展，会发现思路相似：框架留出「挂载点」，功能以插件形式挂上去。dsh 把这个思路推到了极致：**连 agent 循环本身、模型调用、工具注册表、会话存储，全都是插件**。这就是它自我描述的「一切皆插件（everything is a plugin）」。",
    },

    {
      t: "quiz",
      questions: [
        {
          q: "在 dsh 所处的生态中，与 Python 的 `requirements.txt` 角色最接近的是？",
          options: ["`package.json`", "`node_modules/`", "`.ts` 文件", "pnpm"],
          answer: 0,
          explain: "`package.json` 声明依赖，相当于 `requirements.txt`；`node_modules/` 是依赖的实际安装位置（类似 venv）；pnpm 是包管理器（类似 pip）。",
        },
        {
          q: "`import type { Context } from '@deepseek-ai/cordis'` 这行代码在运行时会做什么？",
          options: [
            "加载 `@deepseek-ai/cordis` 包并读取 Context",
            "什么都不做，只在编译期提供类型信息",
            "向 Context 注册一个插件",
            "抛出错误，因为不能用 import 导入类型",
          ],
          answer: 1,
          explain: "`import type` 只在编译期起作用，运行时被完全擦除，不会加载该包，因此不产生运行时依赖。",
        },
        {
          q: "在插件架构里，「依赖注入」指的是？",
          options: [
            "插件自己去 `import` 它需要的模块",
            "组件需要的依赖由外部容器在合适的时机提供，而不是自己创建",
            "把依赖的源码复制进项目",
            "在 YAML 文件里写注释",
          ],
          answer: 1,
          explain: "插件只声明「我需要什么」，容器负责在依赖就绪时把它们连接起来，因此插件之间不直接引用。",
        },
        {
          q: "下面哪种写法是 YAML 中的注释？",
          options: ["以 `//` 开头", "以 `#` 开头", "以 `--` 开头", "用 `<!-- -->` 包裹"],
          answer: 1,
          explain: "YAML 用 `#` 开头写注释，并且缩进必须使用空格。",
        },
      ],
    },
  ],
};

export default content;
