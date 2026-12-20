import type { ChapterContent } from "@/types/content";

const content: ChapterContent = {
  blocks: [
    { t: "h2", id: "s51-setup", text: "Setup" },
    {
      t: "p",
      text: "The examples in this chapter all run in the repository's `tmp/cordis-tutorial/` directory (`tmp/` is already ignored by Git). This approach **needs no API key** and does not require building the whole project, which makes it the best way to learn.",
    },
    { t: "p", text: "After running `pnpm install`, run the following in the repository root:" },
    { t: "code", s: "c5-mkdir" },
    { t: "p", text: "From then on, every example is started with the same command:" },
    { t: "code", s: "c5-run" },
    {
      t: "p",
      text: "This command does three things: it creates the root Context, mounts the Loader plugin, and has the Loader read `cordis.yml` in the current directory and assemble the plugins listed there. `--import tsx` lets Node.js run TypeScript files directly.",
    },
    {
      t: "p",
      text: "I put each example in its own subdirectory (such as `tmp/cordis-tutorial/ch3/`); when starting from inside a subdirectory, the command becomes `node --import tsx ../../../vendor/cordis/bin.js`.",
    },

    { t: "h2", id: "s52-hello", text: "Your first plugin" },
    { t: "callout", kind: "tested", text: "The commands and output in this section are the actual results of running them in a real environment." },
    { t: "p", text: "A plugin is simply a TypeScript module that exports an `apply` function. Create `hello.ts`:" },
    { t: "code", s: "c5-hello-ts" },
    { t: "p", text: "Create `cordis.yml`:" },
    { t: "code", s: "c5-hello-yml" },
    { t: "p", text: "When you run it, the output is:" },
    { t: "code", s: "c5-hello-out" },
    {
      t: "p",
      text: "`name` is an optional display name used to identify the plugin in diagnostics. Cordis also accepts two other ways of writing a plugin: the **object form**, an object with an `apply` method, and the **class form**, a class that extends `Service` (used in Section 5.4).",
    },

    { t: "h2", id: "s53-lifecycle", text: "Lifecycle and effects" },
    { t: "callout", kind: "tested", text: "The commands and output in this section are the actual results of running them in a real environment." },
    {
      t: "p",
      text: "The example below creates a child plugin that prints `tick` every 200 milliseconds, then disposes of it after 700 milliseconds. Create `lifecycle.ts`:",
    },
    { t: "code", s: "c5-lifecycle-ts" },
    { t: "p", text: "Actual output:" },
    { t: "code", s: "c5-lifecycle-out" },
    {
      t: "p",
      text: "`ctx.plugin(heartbeat)` mounts a child plugin from code, and the returned `fiber` is the handle to that plugin instance; `fiber.dispose()` does not finish until all the cleanup work (including asynchronous cleanup) has completed.",
    },
    { t: "visual", id: "lifecycle-timeline" },

    { t: "h2", id: "s54-di", text: "Services and dependency injection" },
    { t: "callout", kind: "tested", text: "The commands and output in this section are the actual results of running them in a real environment." },
    { t: "p", text: "**Providing a service**: extend the `Service` class and specify the service name in the constructor. Create `greeter.ts`:" },
    { t: "code", s: "c5-greeter-ts" },
    { t: "p", text: "**Using a service**: declare the dependency in `inject`. Create `consumer.ts`:" },
    { t: "code", s: "c5-consumer-ts" },
    { t: "p", text: "`cordis.yml` (the consumer is deliberately listed before the provider):" },
    { t: "code", s: "c5-di-yml" },
    { t: "p", text: "Actual output:" },
    { t: "code", s: "c5-di-out" },
    {
      t: "p",
      text: "The load order does not depend on the order in which plugins are written. If you delete the `./greeter.ts` line, `consumer` stays in the PENDING state forever, with no error and no output.",
    },
    {
      t: "p",
      text: "For an optional dependency (use it when it is there, do without it otherwise), do not put it in `inject`; instead call `ctx.get('name')` at the place where you use it, which returns `undefined` when the service does not exist.",
    },

    { t: "h2", id: "s55-events", text: "Events and waterfall" },
    { t: "callout", kind: "tested", text: "The commands and output in this section are the actual results of running them in a real environment." },
    { t: "p", text: "Create `stats.ts`. It is a counting service that broadcasts an event every time a count changes:" },
    { t: "code", s: "c5-stats-ts" },
    {
      t: "p",
      text: "The declaration merging of `interface Events` works the same way as `interface Context` did earlier; the point is to give both the event names and their arguments type checking. Event names follow the `namespace/action` pattern.",
    },
    { t: "p", text: "Create the listener, `reporter.ts`:" },
    { t: "code", s: "c5-reporter-ts" },
    {
      t: "p",
      text: "`import type {} from './stats.ts'` loads nothing at runtime; it only lets the compiler see the type declarations in `stats.ts`.",
    },
    { t: "p", text: "Actual output:" },
    { t: "code", s: "c5-stats-out" },
    { t: "p", text: "**A waterfall example**. Create `waterfall-demo.ts`:" },
    { t: "code", s: "c5-waterfall-ts" },
    { t: "p", text: "Actual output:" },
    { t: "code", s: "c5-waterfall-out" },
    {
      t: "p",
      text: "Here is how the second line is produced: listener 1 runs first and calls `next()`; then it is listener 2's turn, and seeing that the input contains `blocked`, it does not call `next()` but returns the replacement message directly; the replacement message comes back to listener 1, which uppercases it.",
    },
    { t: "visual", id: "waterfall" },

    { t: "h2", id: "s56-config", text: "Configuration and validation" },
    { t: "callout", kind: "tested", text: "The commands and output in this section are the actual results of running them in a real environment." },
    {
      t: "p",
      text: "A plugin can declare a configuration schema, and at load time the framework validates the `config` passed in from `cordis.yml` against it. dsh uses the Schemastery library to write schemas. Create `config-demo.ts`:",
    },
    { t: "code", s: "c5-config-ts" },
    {
      t: "p",
      text: "Here the same name exports both a TypeScript interface and a runtime validation schema: the interface is for the compiler, and the schema is for the framework to validate against and to fill in default values.",
    },
    { t: "p", text: "`cordis.yml`:" },
    { t: "code", s: "c5-config-yml" },
    { t: "p", text: "Actual output:" },
    { t: "code", s: "c5-config-out" },
    { t: "p", text: "`greeting` is not configured, so the default value from the schema fills it in." },
    { t: "visual", id: "config-schema" },
    {
      t: "p",
      text: "**What happens when the configuration is invalid**. Change the configuration to `targets: 'not-an-array'` and run again: the plugin enters the FAILED state and does not start with the wrong configuration. The validation error is:",
    },
    { t: "code", s: "c5-config-error" },
    { t: "callout", kind: "tested", text: "The validation error above is an actual result, read out with the diagnostic method from Section 5.13." },
    {
      t: "p",
      text: "One important principle in dsh is that **configuration errors should fail loudly**: constraints that can be expressed in the schema go into the schema, so that errors surface at load time instead of causing trouble halfway through a run.",
    },

    { t: "h2", id: "s57-tool", text: "Writing a tool the model can call" },
    { t: "callout", kind: "tested", text: "The commands and output in this section are the actual results of running them in a real environment." },
    { t: "p", text: "This is the most common need in plugin development. Create `greet-tool.ts`:" },
    { t: "code", s: "c5-greet-tool-ts" },
    { t: "p", text: "What each field does:" },
    {
      t: "list",
      items: [
        "`name`, `description`, `parameters`: what the model sees. `description` should clearly tell the model when to use this tool; `parameters` is the JSON Schema of the arguments.",
        "`execute`: the function that actually runs. The framework has already validated the arguments against `parameters`, so `args.name` can be trusted.",
        "`output.schema`: the type of the value `execute` returns. The return value is called the canonical value and is a JSON value.",
        "`output.render`: converts the canonical value into the text the model sees.",
      ],
    },
    {
      t: "p",
      text: "So that the example can be verified without a model, let's also write an observer plugin, `tool-logger.ts`, which listens for the result of every tool call:",
    },
    { t: "code", s: "c5-tool-logger-ts" },
    { t: "p", text: "And a plugin, `drive.ts`, that calls the tool in place of the model:" },
    { t: "code", s: "c5-drive-ts" },
    {
      t: "p",
      text: "`brandString` tags a string with a type marker, to tell apart “just a string” and “this is a tool call id”.",
    },
    {
      t: "p",
      text: "Finally, `cordis.yml`. **Note that this differs from the official tutorial**: the official Cordis tutorial lists only two lines, `dsh-system-prompt` and `dsh-tools`, but in the current code `dsh-system-prompt` depends on the `sessionProjections` service, which in turn depends on `sessionData`; executing a tool also needs a tool registry. So you need to list the following six harness packages first, followed by the three local plugins:",
    },
    { t: "code", s: "c5-tool-yml" },
    { t: "callout", kind: "tested", text: "The dependency list above was verified in a real environment." },
    { t: "p", text: "Actual output:" },
    { t: "code", s: "c5-tool-out" },
    {
      t: "p",
      text: "`tool-logger` prints first, because the `tools/result` event is emitted before the return value of `execute` is handed back to the caller. The two plugins know nothing about each other; it is the tool registry and events that connect them.",
    },
    { t: "p", text: "Internally, a tool call goes through the following pipeline:" },
    { t: "visual", id: "tool-pipeline" },
    { t: "p", text: "How to choose between these stages (from the official docs):" },
    {
      t: "list",
      items: [
        "Use `tools/pre-execute` when you need a policy that allows, denies or asks the user;",
        "Use `ctx.tools.guard()` when you need a final denial that later stages cannot overturn;",
        "Use `tools/execute` when you need to add timeouts, retries or metrics;",
        "Use `tools/post-execute` when you need to change the content of the result;",
        "Use `tools/result` when you only want to observe the result.",
      ],
    },
    {
      t: "p",
      text: "In a real dsh, once a tool is registered its schema is added to the system prompt assembly automatically, with nothing extra to do. To make this tool appear in the Web UI, you only need to add an overlay at startup:",
    },
    { t: "code", s: "c5-tool-patch-yml" },

    { t: "h2", id: "s58-hook", text: "Hooks: intercepting tool calls" },
    { t: "callout", kind: "tested", text: "The commands and output in this section are the actual results of running them in a real environment." },
    {
      t: "p",
      text: "A hook plugin changes the system's behavior by listening on extension points, without modifying the agent loop. The plugin below denies a particular call on the waterfall event `tools/pre-execute`:",
    },
    { t: "code", s: "c5-deny-gate-ts" },
    { t: "p", text: "Change `drive.ts` so that it calls the tool twice, once with `Cordis` and once with `Blocked`. Actual output:" },
    { t: "code", s: "c5-deny-out" },
    {
      t: "p",
      text: "The denied call does not run `execute`; what the model sees is an error result carrying the reason for the denial, and it can adjust its behavior accordingly. Note that inside a hook, `exec.arguments` is already a parsed object, so there is no need to call `JSON.parse` again.",
    },
    { t: "p", text: "In dsh, a native hook is simply an ordinary Cordis plugin like this one. Other common extension points:" },
    {
      t: "table",
      headers: ["What you want to do", "Event to listen for"],
      rows: [
        ["Accept, rewrite or reject the input before a model request", "`agent/pre-step`"],
        ["Adjust the control parameters before a single model request", "`agent/request`"],
        ["Wrap the model request", "`llm/stream`"],
        ["Observe the final result of a tool", "`tools/result`"],
        ["Decide whether to continue when a turn is about to end", "`agent/turn-stopping` (listeners run in order; there is no `next()`)"],
      ],
    },
    { t: "visual", id: "hook-flow" },

    { t: "h2", id: "s59-commands", text: "Adding a slash command" },
    { t: "callout", kind: "info", text: "The content of this section is from the official docs, not run here." },
    {
      t: "p",
      text: "Slash commands let the user drive the agent's behavior directly, without anything turning into a message sent to the model. They are registered through `ctx.commands`:",
    },
    { t: "code", s: "c5-command-ts" },
    {
      t: "p",
      text: "A command name may contain only lowercase letters, digits, `_` or `-`; everything after the name is passed to the handler as `rawInput`. Every execution is recorded in the session log.",
    },

    { t: "h2", id: "s510-prompt", text: "Adding content to the system prompt" },
    { t: "callout", kind: "info", text: "The content of this section is from the official docs, not run here." },
    { t: "p", text: "The system prompt is made up of a number of ordered sections, and a plugin can contribute its own:" },
    { t: "code", s: "c5-prompt-section-ts" },
    {
      t: "p",
      text: "Section text can reference variables with `{{variableName}}`; variables are registered with `ctx.systemPrompt.variable('name', () => value)` and are evaluated again each time the prompt is assembled.",
    },

    { t: "h2", id: "s511-adapter", text: "Connecting your own model: the LLM adapter" },
    {
      t: "p",
      text: "This section is the most relevant to the work of AI engineers. To make dsh use your own model or inference service, you need to implement an **LLM adapter**: extend `LlmAdapter`, implement the `stream()` method, convert dsh's uniform request into the format your service accepts, and convert the response back into dsh's stream chunks.",
    },
    { t: "code", s: "c5-adapter-ts" },
    { t: "p", text: "`stream()` must yield chunks in the following order:" },
    { t: "code", s: "c5-adapter-chunks-ts" },
    { t: "visual", id: "adapter-stream" },
    {
      t: "p",
      text: "The first argument to `registerAdapter` is the list of provider routes this adapter is responsible for. An application selects it when creating an agent with `provider: 'my-provider', model: 'my-model-v1'`. In the repository, `packages/llm/llm-deepseek` and `packages/llm/llm-pi-ai` are two complete reference implementations.",
    },
    {
      t: "p",
      text: "If your model service speaks a common protocol such as OpenAI's, you usually **do not need to write an adapter**: just fill in the provider ID, Base URL and protocol under **Settings → Models → Custom model API**.",
    },

    { t: "h2", id: "s512-bundle", text: "Packaging and installing a plugin" },
    {
      t: "p",
      text: "For a quick experiment, an `--patch` overlay will do; to make a plugin available over the long term, you can package it as a **bundle**. A minimal bundle contains three files:",
    },
    { t: "code", s: "c5-bundle-tree" },
    { t: "p", text: "`package.json`:" },
    { t: "code", s: "c5-bundle-package-json" },
    { t: "p", text: "In `cordis.patch.yml`, `name` is the package name rather than a local file path:" },
    { t: "code", s: "c5-bundle-patch-yml" },
    { t: "p", text: "Install it into a profile (this command forwards the package management work to pnpm):" },
    { t: "code", s: "c5-bundle-install" },
    { t: "visual", id: "bundle-install" },

    { t: "h2", id: "s513-debug", text: "Debugging: what to do when a plugin does nothing" },
    {
      t: "p",
      text: "**Symptom 1: nothing is printed, and the process exits normally.** The most common cause is that the plugin is in the PENDING state, meaning that no provider offers the service declared in `inject`. You can write a diagnostic plugin that prints the state of every plugin after a short while:",
    },
    { t: "code", s: "c5-diagnose-ts" },
    {
      t: "p",
      text: "This is how I found during my own testing that `dsh-system-prompt` was waiting for `sessionProjections`, which led to the complete dependency list needed in Section 5.7.",
    },
    {
      t: "p",
      text: "**Symptom 2: loading fails, but no error message is visible.** The official tutorial says that when `apply` throws an error, the process exits with that error; in the current code, however (verified), Cordis's logging service by default only keeps messages in an in-memory buffer and does not print them to the console, so the process exits silently with status code 0. The diagnostic plugin above prints these errors by reading `ctx.logger.buffer`. Also remember to check that the paths or package names in your config entries are spelled correctly; a module that cannot be resolved is likewise only recorded in the log buffer.",
    },
    {
      t: "p",
      text: "**Symptom 3: you changed the plugin code, but the change has no effect.** Check whether the absolute path in the overlay's `name` points to the file you are editing, and make sure dsh has been restarted. If the hot-reload (HMR, hot module replacement) plugin is enabled, the plugin is unloaded and reloaded automatically after you save the file.",
    },

    { t: "h2", id: "s514-todo", text: "Reading a real tool package: dsh-tool-todo" },
    {
      t: "p",
      text: "The `greet` tool in the tutorial is simple enough, but it is still some distance away from production code. Taking `packages/todo/tool-todo`, which ships with the repository, as an example, let's see what a real tool package adds.",
    },
    { t: "p", text: "**Directory layout**. A package usually contains:" },
    {
      t: "table",
      headers: ["File", "Purpose"],
      rows: [
        ["`package.json`", "The package's name, entry point and dependencies"],
        ["`src/index.ts`", "Plugin entry point: exports `name`, `inject`, `Config` and `apply`"],
        ["`src/types.ts`", "Types only, no runtime code"],
        ["`tests/`", "Test files, located in the package directory rather than inside `src/`"],
        ["`README.md`", "The package's purpose, configuration, extension points and known limitations"],
      ],
    },
    {
      t: "p",
      text: "Two fields in `package.json` are worth a look. `peerDependencies` lists the dsh packages that must **share the same instance** with the host (for example `@deepseek-ai/dsh-tools` and `@deepseek-ai/cordis`), and they are listed again in `devDependencies` for type checking and standalone tests. This is the standard pattern throughout the dsh repository.",
    },
    { t: "p", text: "**Configuration that the deployer must decide**. The `Config` of `dsh-tool-todo` has a required field with no default value:" },
    { t: "code", s: "c5-todo-config-ts" },
    {
      t: "p",
      text: "`allowParallelInProgress` decides whether several tasks may be in progress at the same time. It has no default value because the choice depends on the preferences of the deployment environment and should not be made on the user's behalf by the code. This reflects a rule in dsh: **any value that different deployments may want to set differently must be a configuration field**.",
    },
    { t: "p", text: "**Argument validation and error returns**. The arguments of a real tool often have nested structure:" },
    { t: "code", s: "c5-todo-params-ts" },
    {
      t: "p",
      text: "Constraints the schema can express (types, required fields, enum values) are validated automatically by the framework; constraints the schema cannot express (content must not be empty or duplicated) need to be checked yourself in `execute`, throwing a `ToolArgsError` when they are not met:",
    },
    { t: "code", s: "c5-todo-args-ts" },
    {
      t: "p",
      text: "**Saving state with session events**. `todo_write` needs the task list to survive a restart, and it does this by appending the whole list to the session log as a single event:",
    },
    { t: "code", s: "c5-todo-execute-ts" },
    {
      t: "p",
      text: "This is the principle “if the model can see it, it is on record” once more: any state a tool needs to persist should be written as a session event, and the interface renders from those events. `exec.agent` is the agent that initiated the call; when there is no owning agent there is nowhere to save state, so the call simply throws.",
    },
    {
      t: "p",
      text: "**Display in the interface**. Through the optional `presentCall` and `presentResult` methods, a tool can declare how it is displayed in the interface (for example as a command card or a file-diff card). These methods must be **pure functions**: they do not read or write files, do not read session state and do not use the current time, because they are called both during a live run and when history is replayed.",
    },
    {
      t: "p",
      text: "The path from a simple tool to a complete capability is: start by writing a single tool plugin; when the capability needs several implementations, split it into three packages, Service Definition, Service Provider and Consumer.",
    },

    {
      t: "quiz",
      questions: [
        {
          q: "A plugin declares a dependency in `inject`, but the plugin that provides that service is not loaded. What happens?",
          options: [
            "The process errors and exits immediately",
            "The plugin stays in the PENDING state forever, with no error and no output",
            "The framework automatically creates an empty service as a stand-in",
            "The plugin enters the FAILED state and prints the error to the console",
          ],
          answer: 1,
          explain: "When no provider offers a service declared in `inject`, the plugin stays in the PENDING state indefinitely. The diagnostic plugin from Section 5.13 can print the state of every plugin to help you locate the problem.",
        },
        {
          q: "What happens when the configuration passed in through `cordis.yml` does not match the schema the plugin declares?",
          options: [
            "The invalid fields are ignored and replaced by default values",
            "The framework prints a warning and starts the plugin anyway",
            "The plugin enters the FAILED state and does not start with the wrong configuration",
            "The framework pops up a dialog asking the user to fix the configuration",
          ],
          answer: 2,
          explain: "The principle in dsh is that configuration errors should fail loudly: constraints that can be expressed in the schema go into the schema, so that errors surface at load time instead of causing trouble halfway through a run.",
        },
        {
          q: "Which extension point should you use to apply a policy of allowing, denying or asking the user on every tool call?",
          options: ["`tools/result`", "`tools/post-execute`", "`agent/turn-stopping`", "`tools/pre-execute`"],
          answer: 3,
          explain: "Use `tools/pre-execute` when you need a policy that allows, denies or asks the user; use `tools/post-execute` when you need to change the content of the result; use `tools/result` when you only want to observe the result.",
        },
        {
          q: "When implementing an LLM adapter, in what order does `stream()` yield the chunks of one text content block?",
          options: [
            "text-delta → block-start → block-end",
            "block-start → text-delta → block-end",
            "block-end → text-delta → block-start",
            "A single text-delta is enough",
          ],
          answer: 1,
          explain: "Each content block starts with block-start, streams its text with text-delta, and ends with block-end, which carries the complete block; tool call blocks likewise start with block-start and end with block-end.",
        },
      ],
    },
  ],
};

export default content;
