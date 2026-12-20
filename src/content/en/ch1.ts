import type { ChapterContent } from "@/types/content";

const content: ChapterContent = {
  blocks: [
    { t: "h2", id: "to-harness", text: "From “calling a model API” to an “agent harness”" },
    {
      t: "p",
      text: "You have probably written code like this: send a prompt to a model API and get some text back. That is the essence of what a model does, and it is all it does: **receive a piece of context and generate a piece of output**.",
    },
    {
      t: "p",
      text: "But to get a model to complete a task such as “fix the failing tests in this repository for me”, the model alone is far from enough. Someone still has to:",
    },
    {
      t: "list",
      ordered: true,
      items: [
        "Assemble the task and a description of the repository into a prompt and send it to the model;",
        "Interpret a reply such as “I want to call the `read` tool to read a certain file” and actually read the file;",
        "Send the file's content back to the model as the tool result;",
        "Repeat the process until the model decides the task is complete;",
        "Record the whole process so that work can resume after an interruption;",
        "Ask the user for confirmation when the model wants to run a dangerous command.",
      ],
    },
    { t: "p", text: "The software that takes on this work is called an **agent harness**. The model is the “brain”, and the harness is the “body, workbench and memory”." },
    { t: "visual", id: "brain-body" },
    {
      t: "p",
      text: "DeepSeek Harness (dsh for short) is an open-source agent harness from DeepSeek AI, written in TypeScript. You can use it as a product with a user interface, or build on it as a library.",
    },

    { t: "h2", id: "everything-plugin", text: "Core idea: everything is a plugin" },
    {
      t: "p",
      text: "dsh is built on top of a plugin framework called **Cordis**. Cordis provides three things (covered in detail in chapter 3):",
    },
    {
      t: "list",
      items: [
        "**Context**: an object shared by all plugins, usually written `ctx`, that acts as a “service directory”.",
        "**Service**: a named capability attached to `ctx`, such as `ctx.tools` (the tool registry), `ctx.llm` (model calls) or `ctx.sessions` (session storage).",
        "**Event**: messages that plugins publish and subscribe to.",
      ],
    },
    {
      t: "p",
      text: "dsh has no “untouchable kernel”. The agent loop, tools, model adapters and session log are all plugins, so any part of it can be replaced in a config file.",
    },
    {
      t: "callout",
      kind: "tip",
      text: "If you have used PyTorch's module registration mechanism or Flask extensions, the idea will feel familiar: the framework reserves “mounting points”, and features attach to them as plugins. The difference is that dsh takes this idea to its extreme.",
    },

    { t: "h2", id: "profiles", text: "Ways to run" },
    { t: "p", text: "The same dsh can run in several forms, each selected by a different **profile** (think of it as a “startup plan”):" },
    {
      t: "table",
      headers: ["Form", "Command", "Use case"],
      rows: [
        ["Web UI", "`dsh web`", "A graphical interface used in the browser, at `http://127.0.0.1:3080` by default"],
        ["Desktop app", "Desktop installer", "An Electron desktop version with the same dsh runtime built in"],
        ["Headless mode", "`dsh --profile headless \"task\"`", "Runs a task once from the command line; good for scripts"],
        ["TypeScript / Python SDK", "`dsh --profile sdk`", "Use the agent from your own programs"],
        ["ACP", "`dsh --profile acp`", "An Agent Client Protocol server for automation tools"],
      ],
    },
    { t: "p", text: "These forms differ only in which plugins are layered on top; the core is the same. Chapter 3 explains how profiles, bundles and patches combine to build this plugin tree." },

    {
      t: "quiz",
      questions: [
        {
          q: "In an agent system, whose job is it to “interpret the tool call returned by the model and actually execute it”?",
          options: ["The model", "The agent harness", "The user", "The API gateway"],
          answer: 1,
          explain: "The model only generates output (including “I want to call a certain tool”); the harness is what actually executes the tool and sends the result back to the model.",
        },
        {
          q: "Which of the following is **not** one of the basic concepts Cordis provides?",
          options: ["Context", "Service", "Event", "Gradient"],
          answer: 3,
          explain: "Context, services and events are the three basic concepts of Cordis. Gradient is a concept from model training and has nothing to do with the plugin framework.",
        },
        {
          q: "What is the essential difference between the different forms of dsh, such as Web UI, headless and SDK?",
          options: [
            "They are three completely separate codebases",
            "They layer on different plugins (profiles), but share the same core",
            "They use different models",
            "Only the Web UI uses Cordis",
          ],
          answer: 1,
          explain: "All forms share the same runtime; they differ only in which plugins are assembled at startup.",
        },
      ],
    },
  ],
};

export default content;
