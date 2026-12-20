import type { ChapterContent } from "@/types/content";

const content: ChapterContent = {
  blocks: [
    { t: "h2", id: "s61-python-sdk", text: "Python SDK" },
    {
      t: "p",
      text: "If you prefer to work in Python, dsh provides a Python SDK. It does not re-implement the agent in Python; instead it starts a `dsh --profile sdk` subprocess and communicates with it over JSON-RPC.",
    },
    { t: "p", text: "Requirements: Python 3.10 or newer. You do not need to install Node.js yourself; the SDK bundles its own runtime." },
    { t: "code", s: "c6-pip-install" },
    { t: "p", text: "Using it in a program:" },
    { t: "code", s: "c6-sdk-usage" },
    {
      t: "p",
      text: "`DeepSeekHarness` starts the dsh process lazily when the `with` block is entered and reuses it for the whole block; `dsh_home` specifies a separate Harness home directory, which isolates configuration, plugins and sessions.",
    },
    {
      t: "p",
      text: "`sdk-minimal` is a slimmed-down composition that includes only the model adapters, shell execution and persistence; it does not include subagents, team mode, web tools and the like. When you need those capabilities, use the standard `sdk` profile instead and pass in patch files through the `patches` parameter.",
    },

    { t: "h2", id: "s62-session-format", text: "Session format and versions" },
    {
      t: "p",
      text: "The format of the session log changes as features evolve. The version number of the format currently written is determined solely by the `SESSION_FORMAT_VERSION` constant in `packages/core/session/src/types.ts`. When reading an old session, dsh converts it step by step to the current format through a chain of adjacent-version migrations; the original file is never overwritten or deleted.",
    },
    {
      t: "p",
      text: "The public interfaces of dsh are currently all **pre-stable**, and the official notice says plainly that incompatible changes will happen. Therefore, when upgrading dsh, you should read the corresponding upgrade guide (under `docs/upgrade-guide/`).",
    },

    { t: "h2", id: "s63-testing", text: "Testing" },
    { t: "p", text: "Testing in dsh is split into several levels (from the official docs):" },
    {
      t: "table",
      headers: ["Level", "Command", "Description"],
      rows: [
        ["Unit tests", "`pnpm run test`", "The coverage gate is `pnpm run test:coverage`, which requires 100% per file in `packages/*/*/src`"],
        ["End to end with a real API", "`pnpm run test:e2e`", "Requires a real API key; skipped automatically when there is no key"],
        ["Session snapshots", "`pnpm run test:snapshot`", "Replays recorded model responses, needs no key, and checks whether the persisted results have changed"],
      ],
    },
    { t: "p", text: "The repository's rule: any non-trivial change to model-visible content must update a session snapshot in the same PR." },

    { t: "h2", id: "s64-contributing", text: "Conventions to know when contributing code" },
    { t: "p", text: "If you want to contribute code to the repository, these are the conventions you will run into most often:" },
    {
      t: "list",
      items: [
        "**Write new features as plugins, not as changes to the agent loop**. If the loop really has to change, update the architecture document at the same time.",
        "**Every registration must go through the effect mechanism** (`ctx.effect()`, `ctx.on()` and so on), so that it can be fully undone on unload.",
        "**Model-visible content must be recorded in the session log**.",
        "**Do not hard-code configurable values**; they should become validated `Config` fields.",
        "**Configuration errors should fail loudly**, never be skipped silently.",
        "Update documentation and code together: every document has a Chinese and an English version, and both need to be updated.",
      ],
    },

    {
      t: "quiz",
      questions: [
        {
          q: "How does the Python SDK run an agent?",
          options: [
            "It re-implements the agent loop in Python",
            "It starts a `dsh --profile sdk` subprocess and communicates with it over JSON-RPC",
            "It calls DeepSeek's official HTTP API directly, without depending on a local dsh",
            "It transpiles the Python code into a TypeScript plugin and loads that",
          ],
          answer: 1,
          explain: "The Python SDK does not re-implement the agent in Python; it starts a `dsh --profile sdk` subprocess and communicates with it over JSON-RPC. You do not need to install Node.js yourself either; the SDK bundles its own runtime.",
        },
        {
          q: "When dsh reads a session log written in an old version's format, what does it do?",
          options: [
            "It errors and refuses to load the old session",
            "It overwrites the original file with the current format",
            "It ignores the version number and parses the log as the current format regardless",
            "It converts the log step by step to the current format through a chain of adjacent-version migrations, and the original file is neither overwritten nor deleted",
          ],
          answer: 3,
          explain: "The version number of the format currently written is determined solely by `SESSION_FORMAT_VERSION`; when reading an old session, dsh converts it step by step through adjacent-version migrations, and the original file stays unchanged.",
        },
        {
          q: "What characterizes `pnpm run test:snapshot`?",
          options: [
            "It needs a real API key to run",
            "It replays recorded model responses, needs no key, and checks whether the persisted results have changed",
            "It only performs type checking and runs no tests",
            "It automatically rewrites the session snapshots when it runs",
          ],
          answer: 1,
          explain: "The session snapshot tests replay recorded model responses, need no key, and check whether the persisted results have changed; the one that needs a real API key is `pnpm run test:e2e`.",
        },
        {
          q: "According to the conventions of the dsh repository, which of the following is the right thing to do?",
          options: [
            "Modifying the agent loop directly in order to add a new feature",
            "Hard-coding values such as timeouts",
            "Silently skipping a plugin whose configuration is invalid",
            "Making every registration go through the effect mechanism (`ctx.effect()`, `ctx.on()` and so on), so that it can be fully undone on unload",
          ],
          answer: 3,
          explain: "New features should be written as plugins rather than changes to the agent loop; configurable values should become validated `Config` fields; and configuration errors should fail loudly, not be skipped silently.",
        },
      ],
    },
  ],
};

export default content;
