import type { ChapterContent } from "@/types/content";

const content: ChapterContent = {
  blocks: [
    { t: "h2", id: "a-glossary", text: "A. Glossary" },
    { t: "p", text: "The terms below follow the repository's official glossary. The parentheses give the Chinese rendering used where each term first appears." },
    {
      t: "glossary",
      terms: [
        { term: "agent harness", def: "The software that hosts the model and provides it with tools and memory (Chinese: 智能体框架)" },
        { term: "agent loop", def: "The cycle of “model → tools → model” (Chinese: 智能体循环)" },
        { term: "turn", def: "One complete run of processing, from receiving the user's input until there is nothing left to do (Chinese: 轮次)" },
        { term: "step", def: "One model request together with the tool executions it triggers (Chinese: 步骤)" },
        { term: "session", def: "One complete conversation and its persisted record (Chinese: 会话)" },
        { term: "session event", def: "One record written to the session log (Chinese: 会话事件)" },
        { term: "plugin", def: "A loadable unit of functionality (Chinese: 插件)" },
        { term: "service", def: "A named capability attached to `ctx` (Chinese: 服务)" },
        { term: "Service Definition / Service Provider", def: "The interface definition of a capability / its implementation (kept in English in the Chinese text)" },
        { term: "Consumer", def: "A plugin that uses a capability (Chinese: 消费方)" },
        { term: "seam", def: "A capability that can be replaced as a whole (kept in English in the Chinese text)" },
        { term: "extension point", def: "A reserved place where a plugin can step in (Chinese: 扩展点)" },
        { term: "hook", def: "A plugin that listens on an extension point in order to change behavior (Chinese: 钩子)" },
        { term: "waterfall", def: "An event dispatch style in which processing can be intercepted or rewritten (Chinese: 瀑布式事件)" },
        { term: "fiber", def: "The runtime handle of one loaded plugin instance (kept in English in the Chinese text)" },
        { term: "HMR", def: "Hot module replacement: automatically reloading a plugin after its file changes (Chinese: 热模块替换)" },
        { term: "provider", def: "Where the implementation of a service comes from (Chinese: 提供方)" },
        { term: "model provider", def: "A company that offers a model API (Chinese: 模型提供商)" },
        { term: "adapter", def: "A component that connects to a different model API (Chinese: 适配器)" },
        { term: "registry", def: "A component that manages one kind of registered item (such as tools) (Chinese: 注册表)" },
        { term: "tool call / tool result", def: "A call initiated by the model, and what it returns (Chinese: 工具调用 / 工具结果)" },
        { term: "system prompt", def: "The primary instructions sent to the model (Chinese: 系统提示词)" },
        { term: "context compaction", def: "Summarizing the context when it gets too long (Chinese: 上下文压缩)" },
        { term: "subagent", def: "A subagent to which a main agent delegates tasks (kept in English in the Chinese text)" },
        { term: "sandbox", def: "An isolated environment that limits what a process is allowed to do (Chinese: 沙箱)" },
        { term: "persistence", def: "Saving data to disk (Chinese: 持久化)" },
        { term: "profile / bundle", def: "A startup plan / an installable package of plugins (kept in English in the Chinese text)" },
        { term: "snapshot", def: "A recorded result used as the reference for comparison in tests (Chinese: 快照)" },
      ],
    },

    { t: "h2", id: "b-dirs", text: "B. Directory quick reference" },
    {
      t: "table",
      headers: ["Path", "Contents"],
      rows: [
        ["`packages/core/`", "Core packages: the agent loop, tools, prompts, sessions and more"],
        ["`packages/llm/`", "Model adapters"],
        ["`packages/bundle/`", "The bundles of each profile"],
        ["`packages/bundle/base/cordis.patch.yml`", "The complete plugin list of the default composition; well worth reading from start to finish"],
        ["`apps/cli/`", "The `dsh` command"],
        ["`vendor/cordis/`", "Source code of the Cordis framework"],
        ["`docs/architecture.md`", "Architecture overview"],
        ["`docs/cordis-tutorial/`", "Hands-on Cordis tutorial (7 chapters)"],
        ["`docs/user/develop/`", "Plugin development tutorials"],
        ["`docs/cookbook/`", "How-to guides for every kind of extension"],
        ["`docs/tool-catalog.md`", "The auto-generated tool catalog"],
        ["`docs/subsystems/`", "Detailed reference for each subsystem"],
      ],
    },

    { t: "h2", id: "c-commands", text: "C. Common commands" },
    {
      t: "table",
      headers: ["Command", "What it does"],
      rows: [
        ["`npx @deepseek-ai/dsh web`", "Start the Web UI"],
        ["`dsh --profile <name>`", "Start a given profile"],
        ["`dsh --profile web --dump-config`", "See the list of plugins that are actually assembled"],
        ["`dsh plugin --profile <name> add <package>`", "Install a plugin into a profile"],
        ["`dsh --profile headless \"task\"`", "Run a one-off task in headless mode"],
        ["`pnpm install`", "Install dependencies"],
        ["`pnpm run build`", "Build"],
        ["`pnpm dsh <args>`", "Run dsh inside the source repository"],
        ["`pnpm run test`", "Run unit tests"],
        ["`pnpm run typecheck`", "Type-check"],
      ],
    },

    { t: "h2", id: "d-reading", text: "D. Further reading" },
    {
      t: "list",
      items: [
        "Project home and documentation: `README.md`, `docs/user/guide/index.md`",
        "Architecture and the list of extension points: `docs/architecture.md`",
        "The essentials of Cordis concepts: `docs/cordis-primer.md`",
        "The complete reference for writing tools: `docs/cookbook/adding-a-tool.md`",
        "Patterns for every kind of extension: `docs/cookbook/extension-cookbook.md`",
        "Guide to LLM adapters: `docs/user/develop/practice/llm-adapter.md`",
        "Designing a capability with three roles: `docs/user/develop/practice/index.md`",
      ],
    },

    { t: "h2", id: "e-tested", text: "E. Record of this tutorial's hands-on testing" },
    {
      t: "p",
      text: "Test environment: Linux x64. The source-code tutorial used Node.js v24.1.0 and pnpm 11.28.5 (older than the 24.22.3 the repository requires, but the key-free Cordis examples run fine); verification of the published dsh release used Node.js v24.24.0 and `@deepseek-ai/dsh@0.3.0-rc.4`.",
    },
    {
      t: "table",
      headers: ["Content", "Result"],
      rows: [
        ["Dependency installation with `pnpm install`", "Passed"],
        ["First plugin, lifecycle, services, events, waterfall, configuration validation (5.2 to 5.6)", "Passed; the output matched what is shown in the text"],
        ["Tool plugin and the complete dependency list (5.7)", "Passed"],
        ["The `tools/pre-execute` hook (5.8)", "Passed"],
        ["Loading a local plugin with the published release's `dsh web --patch` (2.3)", "Passed; the Web service responded normally"],
        ["Slash commands, system prompt sections, LLM adapter, bundle installation (5.9 to 5.12)", "Not run; the content is from the official docs"],
        ["Building the complete project from source (`pnpm run build`)", "Not run: the test environment did not have enough memory"],
      ],
    },
    { t: "p", text: "Points where this tutorial differs from the official documentation (the actual code is authoritative):" },
    {
      t: "list",
      ordered: true,
      items: [
        "**The dependency list of the tool example**: Chapter 7 of the official Cordis tutorial lists only two harness packages, but the current code also needs session storage, session data, session projections and a tool registry; the complete list is in Section 5.7.",
        "**How failure shows up**: the official tutorial says that when a plugin throws an error, the process exits with that error; in our tests the error was only recorded in Cordis's log buffer and the process exited silently with status code 0, and it has to be read out with the method from Section 5.13.",
        "**Arguments in a hook**: `exec.arguments` in the `tools/pre-execute` callback is already a parsed object, so there is no need to call `JSON.parse`.",
      ],
    },
  ],
};

export default content;
