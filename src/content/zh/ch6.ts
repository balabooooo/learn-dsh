import type { ChapterContent } from "@/types/content";

const content: ChapterContent = {
  blocks: [
    { t: "h2", id: "s61-python-sdk", text: "Python SDK" },
    {
      t: "p",
      text: "如果你更习惯用 Python，dsh 提供了 Python SDK。它并不在 Python 里重新实现 agent，而是启动一个 `dsh --profile sdk` 子进程，通过 JSON-RPC 与它通信。",
    },
    { t: "p", text: "环境要求：Python 3.10 或更新版本；不需要自己安装 Node.js，SDK 自带运行时。" },
    { t: "code", s: "c6-pip-install" },
    { t: "p", text: "在程序中使用：" },
    { t: "code", s: "c6-sdk-usage" },
    {
      t: "p",
      text: "`DeepSeekHarness` 在进入 `with` 代码块时延迟启动 dsh 进程，并在整个代码块期间复用；`dsh_home` 指定一个独立的 Harness home 目录，用于隔离配置、插件与会话。",
    },
    {
      t: "p",
      text: "`sdk-minimal` 是一个精简的组合，只包含模型适配器、Shell 执行和持久化，不包含子 agent、团队模式、网页工具等。需要这些能力时改用标准的 `sdk` profile，并通过 `patches` 参数传入补丁文件。",
    },

    { t: "h2", id: "s62-session-format", text: "会话格式与版本" },
    {
      t: "p",
      text: "会话日志的格式会随功能演进而变化。当前写入格式的版本号由 `packages/core/session/src/types.ts` 中的 `SESSION_FORMAT_VERSION` 常量唯一决定。读取旧会话时，dsh 通过一连串「相邻版本迁移」把它逐步转换到当前格式，原始文件不会被覆盖或删除。",
    },
    {
      t: "p",
      text: "dsh 的公开接口目前都处于**预稳定**状态，官方明确提示「会有不兼容的变更」。因此升级 dsh 版本时，应当阅读对应的升级指南（位于 `docs/upgrade-guide/`）。",
    },

    { t: "h2", id: "s63-testing", text: "测试" },
    { t: "p", text: "dsh 的测试分成几个层次（引自官方文档）：" },
    {
      t: "table",
      headers: ["层次", "命令", "说明"],
      rows: [
        ["单元测试", "`pnpm run test`", "覆盖率门槛是 `pnpm run test:coverage`，要求 `packages/*/*/src` 按文件达到 100%"],
        ["真实 API 端到端", "`pnpm run test:e2e`", "需要真实的 API Key；没有 Key 时自动跳过"],
        ["会话快照", "`pnpm run test:snapshot`", "回放录制的模型响应，不需要 Key，验证持久化结果是否变化"],
      ],
    },
    { t: "p", text: "仓库规定：任何对模型可见内容的非平凡修改，都要在同一个 PR 中更新一个会话快照。" },

    { t: "h2", id: "s64-contributing", text: "贡献代码时需要知道的规范" },
    { t: "p", text: "如果想向仓库提交代码，以下几条规范最常被用到：" },
    {
      t: "list",
      items: [
        "**新功能写成插件，而不是修改 agent 循环**。如果必须修改循环，需要同步更新架构文档。",
        "**所有注册都必须通过效果机制**（`ctx.effect()`、`ctx.on()` 等），保证卸载时可以完全撤销。",
        "**模型可见的内容必须记录在会话日志中**。",
        "**可配置的数值不要写死在代码里**，应当成为经过校验的 `Config` 字段。",
        "**配置错误要大声失败**，不能静默跳过。",
        "文档与代码同步修改：每篇文档都有中英文两个版本，需要一起更新。",
      ],
    },

    {
      t: "quiz",
      questions: [
        {
          q: "Python SDK 是如何运行 agent 的？",
          options: [
            "在 Python 里重新实现了一套 agent 循环",
            "启动一个 `dsh --profile sdk` 子进程，通过 JSON-RPC 与它通信",
            "直接调用 DeepSeek 官方 HTTP 接口，不依赖本地的 dsh",
            "把 Python 代码转译成 TypeScript 插件后再加载",
          ],
          answer: 1,
          explain: "Python SDK 并不在 Python 里重新实现 agent，而是启动一个 `dsh --profile sdk` 子进程，通过 JSON-RPC 与它通信；也不需要自己安装 Node.js，SDK 自带运行时。",
        },
        {
          q: "读取旧版本的会话日志时，dsh 会如何处理？",
          options: [
            "直接报错，拒绝加载旧会话",
            "把原始文件覆盖为当前格式",
            "忽略版本号，按当前格式强行解析",
            "通过一连串「相邻版本迁移」逐步转换到当前格式，原始文件不会被覆盖或删除",
          ],
          answer: 3,
          explain: "当前写入格式的版本号由 `SESSION_FORMAT_VERSION` 唯一决定；读取旧会话时通过相邻版本迁移逐步转换，原始文件保持不变。",
        },
        {
          q: "`pnpm run test:snapshot` 有什么特点？",
          options: [
            "需要真实的 API Key 才能运行",
            "回放录制的模型响应，不需要 Key，验证持久化结果是否变化",
            "只做类型检查，不运行测试",
            "运行时会自动改写会话快照",
          ],
          answer: 1,
          explain: "会话快照测试回放录制的模型响应，不需要 Key，用来验证持久化结果是否变化；需要真实 API Key 的是 `pnpm run test:e2e`。",
        },
        {
          q: "按照 dsh 仓库的规范，下面哪种做法是正确的？",
          options: [
            "为了实现新功能，直接修改 agent 循环",
            "把超时时间等数值写死在代码里",
            "配置不合法时静默跳过该插件",
            "所有注册都通过效果机制（`ctx.effect()`、`ctx.on()` 等），保证卸载时可以完全撤销",
          ],
          answer: 3,
          explain: "新功能应写成插件而不是修改 agent 循环；可配置的数值应成为经过校验的 `Config` 字段；配置错误要大声失败，不能静默跳过。",
        },
      ],
    },
  ],
};

export default content;
