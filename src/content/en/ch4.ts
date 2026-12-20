import type { ChapterContent } from "@/types/content";

const content: ChapterContent = {
  blocks: [
    { t: "h2", id: "s41-packages", text: "How to read the packages/ directory" },
    {
      t: "p",
      text: "All packages live under `packages/<group>/<package>/` and are named `@deepseek-ai/dsh-<package>`. Each group has a README that explains what its packages are responsible for, and each package has its own README covering its purpose, configuration and extension points. The other top-level directories of the repository:",
    },
    {
      t: "table",
      headers: ["Directory", "Contents"],
      rows: [
        ["`packages/`", "All dsh packages"],
        ["`apps/`", "Runnable applications: the `dsh` command line, the Web front end and the Electron desktop app"],
        ["`vendor/`", "Source code of the bundled Cordis framework"],
        ["`python/`", "Python SDK"],
        ["`docs/`", "Documentation; every document has two versions, English and Chinese (`.zh.md`)"],
        ["`benchmarks/`", "Performance benchmarks"],
        ["`scripts/`", "Check scripts and generators"],
        ["`snapshots/`", "Recorded session snapshots, used for key-free testing"],
      ],
    },
    { t: "visual", id: "module-map" },

    { t: "h2", id: "s42-core", text: "The core backbone (packages/core)" },
    { t: "p", text: "This is the minimal set of packages an agent needs in order to run:" },
    {
      t: "table",
      headers: ["Package", "Purpose", "Corresponding `ctx` service"],
      rows: [
        ["`dsh-session`", "Type definitions for session events, and the `Session` and `SessionStore` interfaces", "Library, no service"],
        ["`dsh-session-store`", "Session storage: creates, forks and refreshes the active session; its log is the source of all history", "`ctx.sessions`"],
        ["`dsh-system-prompt`", "Assembles the system prompt from ordered sections, tool schemas and variables", "`ctx.systemPrompt`"],
        ["`dsh-tools`", "The tool registry and the guarded execution pipeline", "`ctx.tools`"],
        ["`dsh-agent`", "The `Agent` handle that plugins are written against, plus the registry of active agents and their events", "`ctx.agents`"],
        ["`dsh-agent-loop`", "The default agent driver: creates agents and runs turns and steps", "`ctx.agentLoop`"],
        ["`dsh-scope`", "Scope registration and event routing, which give each agent its own tools and prompt", "Library, no service"],
      ],
    },
    {
      t: "p",
      text: "`dsh-agent` defines the interface and `dsh-agent-loop` is its default implementation. Extension plugins depend **only on** `dsh-agent`, which is why the whole loop can be replaced.",
    },

    { t: "h2", id: "s43-llm", text: "The model layer (packages/llm)" },
    {
      t: "table",
      headers: ["Package", "Purpose"],
      rows: [
        ["`dsh-llm`", "Vocabulary for messages and streaming output, and the adapter interface"],
        ["`dsh-llm-deepseek`", "The adapter for DeepSeek models"],
        ["`dsh-llm-pi-ai`", "Connects other model providers (Anthropic, OpenAI, Kimi, GLM and others) through pi-ai"],
        ["`dsh-llm-retry`", "Retry policy for failed requests"],
        ["`dsh-token-meter`", "Token usage metering"],
      ],
    },
    {
      t: "p",
      text: "All adapters register on `ctx.llm`, and every model call goes through `ctx.llm`, so switching models requires no changes to the agent loop or to any tool. The default model in `dsh-base` is `deepseek-flash` from the provider `deepseek-official`.",
    },

    { t: "h2", id: "s44-capabilities", text: "Capability families: what an agent can do" },
    {
      t: "table",
      headers: ["Group", "Capabilities provided", "Representative packages"],
      rows: [
        ["`fs`", "Reading, writing and editing files; searching for files", "`dsh-tool-fs` (`read`/`write`/`edit`/`apply_patch`), `dsh-tool-fs-search` (`glob`/`grep`)"],
        ["`shell`", "Running shell commands", "`dsh-shell`, `dsh-bash-local`, `dsh-tool-bash`"],
        ["`sandbox`", "Process isolation; limits where files may be written", "`dsh-sandbox-local`"],
        ["`subprocess`", "Starting subprocesses", "`dsh-subprocess-local`"],
        ["`web`", "Web search and fetching", "`dsh-tool-web` (`web_search`/`web_fetch`)"],
        ["`subagent`", "Delegating tasks to subagents", "`dsh-tool-subagent` (`subagent`), `dsh-tool-subagent-control`"],
        ["`team`", "A shared task board for several agents", "`dsh-tool-agent-team`"],
        ["`mcp`", "Connecting tools provided by external MCP servers", "`dsh-mcp-client`, `dsh-mcp-resources`"],
        ["`skill`", "Skill instructions loaded on demand", "`dsh-tool-skill`"],
        ["`compaction`", "Compacting the context when it gets too long", "`dsh-compaction-basic`"],
        ["`jobs`", "Background jobs", "`dsh-tool-jobs` (`job_list`/`job_output`/`job_kill`)"],
        ["`terminal`", "A persistent terminal", "`dsh-tool-terminal`"],
        ["`lsp`", "Code navigation (go to definition, find references)", "`dsh-tool-lsp`"],
        ["`plan`", "Plan mode: plan first, then execute", "`dsh-plan-mode`"],
        ["`todo`", "A task list the model can maintain", "`dsh-tool-todo` (`todo_write`)"],
        ["`goal`", "A long-term goal within a session", "`dsh-tool-goal`"],
        ["`schedule`", "Scheduled tasks", "`dsh-tool-schedule`"],
        ["`interaction`", "Working with humans: approvals, questions and slash commands", "`dsh-user-approval`, `dsh-tool-ask-user`, `dsh-commands`"],
      ],
    },

    { t: "h2", id: "s45-support", text: "The support layer" },
    {
      t: "table",
      headers: ["Group", "Purpose"],
      rows: [
        ["`session`", "Session persistence, session projections, session titles and telemetry upload"],
        ["`session-query`", "Session retrieval: full-text search and lineage tracking"],
        ["`settings`", "User settings"],
        ["`credentials`", "Storing and resolving credentials; the config holds only references, never secrets in plain text"],
        ["`storage`", "Storage for non-session data"],
        ["`telemetry`, `identity`, `feedback`", "Telemetry, anonymous identity and user feedback"],
        ["`attachment`", "Storing and validating attachments such as images"],
      ],
    },

    { t: "h2", id: "s46-app", text: "The application layer" },
    {
      t: "table",
      headers: ["Group or directory", "Purpose"],
      rows: [
        ["`packages/boot`", "Startup glue: parses the profile and assembles the plugins"],
        ["`packages/host`", "The server side of the Web GUI"],
        ["`packages/client`", "The browser side of the Web GUI, which is itself a set of `ui-*` plugins"],
        ["`packages/api`, `packages/typert`", "The remote-call mechanism between front end and back end"],
        ["`packages/sdk`", "The JSON-RPC protocol of the TypeScript SDK"],
        ["`packages/acp`", "The ACP protocol service"],
        ["`apps/cli`", "The `dsh` command itself"],
        ["`apps/web`, `apps/desktop`", "The Web front end and the desktop app"],
      ],
    },

    { t: "h2", id: "s47-profile", text: "The composition layer: profiles and bundles" },
    { t: "p", text: "The profiles that ship with the release, and what each is for:" },
    {
      t: "table",
      headers: ["profile", "Purpose", "Bundles layered"],
      rows: [
        ["`web`", "Graphical interface in the browser", "`dsh-base` + `dsh-web-app`"],
        ["`headless`", "One-off tasks from the command line", "`dsh-base` + `dsh-headless`"],
        ["`sdk`", "Calls from SDK programs", "`dsh-base` + `dsh-sdk-app`"],
        ["`sdk-preset`", "The SDK composition with the agent presets of the Web version", "`dsh-base` + `dsh-sdk-app` + `dsh-sdk-preset`"],
        ["`acp`", "Automation protocol", "`dsh-base` + `dsh-acp-app`"],
        ["`sdk-minimal`", "A slimmed-down SDK composition without `dsh-base`", "`dsh-sdk-minimal` (a complete, self-contained tree)"],
        ["`cua-mcp`", "An MCP service for computer use", "`dsh-cua-mcp`"],
      ],
    },
    { t: "visual", id: "profile-builder" },

    { t: "h2", id: "s48-tools", text: "Built-in tools at a glance" },
    { t: "p", text: "The main model-visible tools an agent can use by default (from the official tool catalog):" },
    {
      t: "table",
      headers: ["Category", "Tools"],
      rows: [
        ["Files", "`read`, `write`, `edit`, `apply_patch`, `read_image`, `glob`, `grep`"],
        ["Commands", "`bash` (`pwsh` on Windows)"],
        ["Network", "`web_search`, `web_fetch`"],
        ["Delegation", "`subagent`, `send_message`, `list_agents`, `wait_agent`, `interrupt_agent`"],
        ["Planning", "`todo_write`, `exit_plan_mode`"],
        ["Background jobs", "`job_list`, `job_output`, `job_kill`"],
        ["Other", "`skill`, `lsp`, `present`, `ask_user_question`, `run_code`, MCP resource tools and session query tools"],
      ],
    },

    { t: "h2", id: "s49-overview", text: "How the modules relate: an overview" },
    { t: "p", text: "If we put the modules above into a single picture, this is how they relate:" },
    {
      t: "list",
      items: [
        "A capability seam has three roles: Service Definition (for example `dsh-shell`), Service Provider (for example `dsh-bash-local`) and Consumer (for example `dsh-tool-bash`). Both the Service Provider and the Consumer depend on the Service Definition.",
        "`dsh-agent-loop` depends on five services: `ctx.agents`, `ctx.tools`, `ctx.systemPrompt`, `ctx.sessions` and `ctx.llm`.",
        "Consumers register their tools on `ctx.tools`; model adapters register themselves on `ctx.llm`; and session persistence implements `ctx.sessions`.",
      ],
    },

    {
      t: "quiz",
      questions: [
        {
          q: "When writing an extension plugin, which package should it depend on?",
          options: ["`dsh-agent`", "`dsh-agent-loop`", "`dsh-scope`", "`dsh-session-store`"],
          answer: 0,
          explain: "`dsh-agent` defines the interface and `dsh-agent-loop` is its default implementation. Extension plugins depend only on `dsh-agent`, which is why the whole loop can be replaced.",
        },
        {
          q: "Where do all model adapters register, and what benefit does that bring?",
          options: [
            "`ctx.tools`, so tools can be tested independently",
            "`ctx.llm`, so switching models requires no changes to the agent loop or to any tool",
            "`ctx.systemPrompt`, so the prompt can be updated automatically",
            "`ctx.sessions`, so sessions can be shared across models",
          ],
          answer: 1,
          explain: "All adapters register on `ctx.llm`, and every model call goes through `ctx.llm`, so switching models requires no changes to the agent loop or to any tool.",
        },
        {
          q: "Which of the following statements about the `sdk-minimal` profile is correct?",
          options: [
            "It is layered from `dsh-base` + `dsh-sdk-app`",
            "It is the ACP protocol service for automation tools",
            "It does not include `dsh-base`; it consists of the complete, self-contained tree `dsh-sdk-minimal` on its own",
            "It ships with the agent presets of the Web version",
          ],
          answer: 2,
          explain: "`sdk-minimal` is a slimmed-down SDK composition. It does not layer `dsh-base`; instead it consists of one complete, self-contained tree, `dsh-sdk-minimal`.",
        },
        {
          q: "To get the graphical browser interface on top of `dsh-base`, which bundle do you need to layer on?",
          options: ["`dsh-web-app`", "`dsh-headless`", "`dsh-sdk-app`", "`dsh-acp-app`"],
          answer: 0,
          explain: "The `web` profile is layered from `dsh-base` + `dsh-web-app`; `dsh-headless` corresponds to one-off command-line tasks, `dsh-sdk-app` to the SDK and `dsh-acp-app` to the automation protocol.",
        },
      ],
    },
  ],
};

export default content;
