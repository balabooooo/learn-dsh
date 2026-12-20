import type { ChapterContent } from "@/types/content";

const content: ChapterContent = {
  blocks: [
    { t: "h2", id: "panorama", text: "3.1 The layered panorama" },
    { t: "visual", id: "layered-panorama" },
    { t: "p", text: "These layers are a **conceptual division** meant to aid understanding, not a strict code dependency hierarchy: in the implementation, every layer is a plugin mounted on Cordis." },

    { t: "h2", id: "assembly", text: "3.2 How startup assembles everything: profiles, bundles and patches" },
    { t: "p", text: "Starting dsh boils down to one thing: **building a plugin tree**. The tree is produced by “layering” several YAML files in a fixed order." },
    {
      t: "list",
      items: [
        "**bundle**: an npm package that carries a patch file declaring “which plugin config entries I want to insert or override”. For example, `@deepseek-ai/dsh-base` is the foundation of the vast majority of profiles; it contributes the model adapters, tools, persistence, sandbox and approval policies, settings, credentials, telemetry and the plugin manager.",
        "**profile**: a named startup plan, stored in `profiles/<name>/` under the Harness home directory (the environment variable `DSH_HOME`, which defaults to `.dsh` in the user's home directory). It records which bundles it layers, in order, and stores the user's own `cordis.patch.yml`.",
        "**patch**: a YAML list in which each item is a **Cordis config entry** containing `id`, `name` (which package or file the plugin comes from), and the optional `config` and `disabled`.",
      ],
    },
    { t: "p", text: "The layers are stacked in the order shown below. **Later layers take precedence** and can override earlier ones:" },
    { t: "visual", id: "patch-stack" },
    { t: "p", text: "To see which plugins are actually started on your machine (any line can be replaced by your own patch):" },
    { t: "code", s: "dump-config" },

    { t: "h2", id: "concepts", text: "3.3 Four core concepts: Context, services, events and effects" },
    { t: "p", text: "**Context** (`ctx`) is the object every plugin receives at runtime, and it is the plugin's only gateway to the outside world. Through `ctx`, a plugin registers tools, listens for events and calls other services." },
    {
      t: "p",
      text: "A **service** is a named capability attached to `ctx`. To use a service, a plugin has to declare it in `inject`:",
    },
    { t: "code", s: "c3-inject" },
    {
      t: "p",
      text: "The container calls `apply` only after all the declared services are ready, so **the order in which plugins load is determined by their dependencies, not by where they sit in the config file**. If a service that plugins depend on disappears at runtime, those plugins are unloaded automatically and reloaded once the service comes back.",
    },
    { t: "visual", id: "di-assembly" },
    { t: "p", text: "**Events** provide loosely coupled communication between plugins: the publisher does not need to know who is listening. Cordis provides five ways to dispatch an event:" },
    {
      t: "table",
      headers: ["Method", "Meaning", "Typical use"],
      rows: [
        ["`emit`", "Synchronous broadcast; return values are ignored", "Notification-style messages"],
        ["`parallel`", "All listeners run concurrently and are awaited together", "Several observers each doing their own processing"],
        ["`serial`", "Listeners run one by one in registration order and are awaited; stops at the first valid return value", "Checks that need a definite answer"],
        ["`bail`", "The synchronous version of `serial`", "Lightweight checks"],
        ["`waterfall`", "Around-style middleware: each listener can call `next()` to pass control to the next one", "**Interception and policy**, such as approval or rejection"],
      ],
    },
    { t: "visual", id: "event-dispatch" },
    {
      t: "p",
      text: "**Waterfall events** deserve special attention. Each listener receives the arguments and a `next()` function: calling `next()` means “hand the processing on to the listeners that follow”, and not calling it means “stop here; I will provide the final result”. This gives us one strict rule: **a listener that only observes or logs must call** `next()`, otherwise it will unintentionally cut off all subsequent processing. Section 5.5 has a hands-on waterfall example.",
    },
    {
      t: "p",
      text: "An **effect** follows the rule “whatever is registered is tracked, and is automatically undone on unload”. Listeners added with `ctx.on()`, tools registered with `ctx.tools.register()` and child plugins mounted with `ctx.plugin()` are all cleaned up automatically when the plugin is unloaded. Resources you create yourself (timers, network connections and so on) need to be wrapped in `ctx.effect()` with a cleanup function returned:",
    },
    { t: "code", s: "c3-effect" },
    { t: "p", text: "**Fibers and the state machine**. Each loaded plugin instance is called a fiber in Cordis, and it moves through the following states:" },
    { t: "visual", id: "fiber-state" },
    { t: "p", text: "PENDING is the most common reason for a plugin that “does nothing”: none of its declared dependencies is provided by any plugin." },

    { t: "h2", id: "journey", text: "3.4 The complete journey of a message" },
    {
      t: "p",
      text: "First, two terms: a **step** is “one model request plus all the tool executions triggered by that response”, and a **turn** is “zero or more steps”, starting when the user's input is received and ending when nothing is left to do.",
    },

    { t: "visual", id: "message-journey" },

    {
      t: "callout",
      kind: "tip",
      text: "For AI engineers, the most important takeaway from this diagram is that **the context the model sees in each turn is re-derived by the harness from the session log**, rather than kept as an array of messages in memory.",
    },

    { t: "h2", id: "session-log", text: "3.5 The session log: event sourcing" },
    {
      t: "p",
      text: "The session log is an **append-only** list of events. Each line records one fact that has happened, such as “the user sent a message”, “the assistant replied”, “a tool was called” or “the tool returned a result”. The design principle of dsh is:",
    },
    {
      t: "callout",
      kind: "info",
      title: "Design principle",
      text: "**If the model can see it, it is on record.** Every request sent to the model must be reconstructible from the log, and every new input visible to the model must correspond to a session event.",
    },
    {
      t: "p",
      text: "This brings several benefits: work can be resumed after an interruption, a new session can be branched off from any point, and what the interface displays can be rendered by replaying the log directly. Logs are stored in JSONL format (one JSON object per line) under the `sessions/` directory in the Harness home, with file names of the form `session.v4.jsonl`, where `v4` is the session format version.",
    },

    { t: "visual", id: "session-log" },

    { t: "h2", id: "events", text: "3.6 Three kinds of events" },
    {
      t: "table",
      headers: ["Kind", "Characteristics", "When to use"],
      rows: [
        ["**Session events**", "Written to the log and persisted; broadcast through `session/event`", "When the fact must still exist after a reload"],
        ["**Agent events** (`agent/*`)", "Exist only at runtime; carry an active agent", "Observing or intercepting work in progress"],
        ["**Capability events** (`fs/*`, `tools/*`, `telemetry/*`)", "Attach a policy or adapter to a capability", "Changing the behavior of a capability without modifying the agent loop"],
      ],
    },
    { t: "p", text: "For example, `turn/start`, `tool/call` and `assistant/message` are session events; `agent/pre-step` and `agent/turn-stopping` are agent events; and `tools/pre-execute` and `tools/post-execute` are capability events." },

    { t: "h2", id: "seam", text: "3.7 Capability seams: three roles for a replaceable capability" },
    {
      t: "p",
      text: "A **seam** is one of dsh's core architectural concepts: “a capability that can be replaced as a whole”. A complete seam consists of three roles:",
    },
    {
      t: "list",
      items: [
        "**Service Definition**: defines the interface of the capability (a Cordis service together with its request and result types).",
        "**Service Provider**: a concrete implementation of the interface. There can be several implementations, and the config file selects which one to use.",
        "**Consumer**: a plugin that uses the capability, usually a model-facing tool.",
      ],
    },
    { t: "p", text: "Take “running a Bash command” as an example:" },
    { t: "visual", id: "seam" },
    {
      t: "p",
      text: "The value of this split is that **replacing the implementation requires no changes to the interface or the consumers**. Because the file system and subprocesses share the same execution environment, switching to a remote sandbox implementation moves the Bash, terminal and LSP tools to the remote side together, with no need to write a separate “remote version” for each tool.",
    },

    { t: "h2", id: "extension-points", text: "3.8 Adding a new feature: which extension point to use" },
    {
      t: "p",
      text: "dsh's design principle is that “new behavior must attach to documented extension points rather than modify the agent loop”. The architecture document provides the lookup table below; consulting it before you start developing can save you a lot of detours:",
    },
    {
      t: "table",
      headers: ["What you want to achieve", "Mechanism to use"],
      rows: [
        ["Connect a new model provider", "Register an adapter on `ctx.llm`"],
        ["Add a model-facing capability", "Register it on `ctx.tools`; its schema is added to prompt assembly automatically"],
        ["Give a session a different set of capabilities", "Compose agent presets"],
        ["Connect shell execution", "Register a `ctx.shell` backend"],
        ["Connect a persistent terminal", "Register a `ctx.terminals` backend and mount `dsh-tool-terminal`"],
        ["Add a command for humans", "Register it on `ctx.commands`; it is dispatched directly without going through a model turn"],
        ["Manage background jobs", "Register on `ctx.jobs`; read or stopped by the `job_*` tools"],
        ["Add file system access or an access policy", "Register a `ctx.fs` provider, or listen for `fs/*` events"],
        ["Restrict the permissions of subprocesses", "Use a `ctx.sandbox` backend"],
        ["Intercept a request, a tool call or a turn", "Listen for the corresponding `agent/*` or `tools/*` events"],
        ["Add context for the model", "Call `agent.inject()`; it takes effect in the next admitted request"],
        ["Add a UI or editor integration", "Drive it through `ctx.agents` and render from `session/event`"],
        ["Add session state that must persist", "Extend `SessionEventMap`; render and replay from the log"],
        ["Generate session titles", "Register the sole `ctx.sessionTitle` provider"],
        ["Save sessions to a new storage backend", "Implement the `SessionPersistence` interface"],
        ["Restrict a registration to a single agent", "Use that agent's own `agent.ctx`"],
      ],
    },

    {
      t: "quiz",
      questions: [
        {
          q: "When two patch layers override the same plugin config entry one after the other, how does the later layer take effect?",
          options: [
            "It is deep-merged field by field with the previous layer's `config`",
            "It replaces the entry's entire `config`, so any settings you want to keep must be written again",
            "The later layer is ignored",
            "Startup fails with an error about the duplicate",
          ],
          answer: 1,
          explain: "A dsh patch “overrides entry by entry rather than deep-merging”: overriding a config entry replaces its entire `config`.",
        },
        {
          q: "A plugin declares `inject = ['foo']`, but no plugin provides the `foo` service. What happens to the plugin?",
          options: ["It errors and exits at startup", "It skips `inject` and runs `apply` anyway", "It stays in the PENDING state indefinitely, with no error and no output", "An empty `foo` service is created automatically"],
          answer: 2,
          explain: "The container calls `apply` only after all the declared services are ready; when a dependency is missing, the plugin stays in PENDING, which is the most common reason for a plugin that “does nothing”.",
        },
        {
          q: "In a waterfall event, what must a listener that only logs and does not change the result do?",
          options: ["Return `undefined` directly", "Call `next()` to pass control to the listeners that follow", "Call `ctx.emit`", "Return `false`"],
          answer: 1,
          explain: "Not calling `next()` means “stop here; I will provide the final result”, which unintentionally cuts off all subsequent processing.",
        },
        {
          q: "In dsh, where does “the context the model sees in each turn” come from?",
          options: ["An array of messages maintained in memory", "The model's internal memory", "It is re-derived by the harness from the session log", "Fixed text in the system prompt"],
          answer: 2,
          explain: "The session log is an append-only list of events, and all model-visible context can be reconstructed from the log, which is what makes resuming and branching possible.",
        },
        {
          q: "Which three roles make up a complete capability seam?",
          options: ["Plugins, config and patches", "Service Definition, Service Provider and Consumer", "Context, services and events", "profile, bundle and patch"],
          answer: 1,
          explain: "The Service Definition defines the interface, the Service Provider supplies the implementation, and the Consumer uses the capability; replacing the implementation requires no changes to the interface or the consumers.",
        },
      ],
    },
  ],
};

export default content;
