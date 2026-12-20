import type { ChapterContent } from "@/types/content";

const content: ChapterContent = {
  blocks: [
    { t: "h2", id: "install", text: "2.1 Install and start" },
    { t: "p", text: "**Option 1: run the published release directly (simplest)**. Install Node.js 24.22.3 or a later 24.x version, then:" },
    { t: "code", s: "install-npx" },
    { t: "p", text: "`npx` automatically downloads and runs the `@deepseek-ai/dsh` package, starts the Web UI and opens it in your browser." },
    { t: "p", text: "**Option 2: run from source (for people who want to change the code or develop plugins)**:" },
    { t: "code", s: "install-source" },
    {
      t: "p",
      text: "`pnpm dsh <any arguments>` runs the dsh command inside the source repository. Note that `pnpm run build` is quite memory-hungry; the official documentation records a peak of more than 8 GB.",
    },

    { t: "h2", id: "first-chat", text: "2.2 Your first conversation" },
    { t: "p", text: "Once it has started, take these three steps:" },
    {
      t: "list",
      ordered: true,
      items: [
        "**Configure a model**: Open **Settings → Models**, enter your DeepSeek API key and save it. The key takes effect as soon as it is saved, with no restart needed. On the same page you can also add third-party model providers, or use **Custom model API** to connect any custom endpoint that speaks the OpenAI, Anthropic or Gemini protocol.",
        "**Choose a workspace**: Click **Choose workspace**, then add and select the project directory where you want the agent to work. You cannot send messages until a workspace is selected.",
        "**Send a task**: Create a new session and send a message such as “Summarize this repository and point out its main packages”. The agent can read and write files in the workspace, run commands, delegate tasks and maintain plans; when an operation requires approval, the interface asks you first.",
      ],
    },
    { t: "p", text: "Here is roughly what happens at startup:" },
    { t: "visual", id: "boot-sequence" },

    { t: "h2", id: "first-plugin", text: "2.3 Loading your first local plugin" },
    {
      t: "callout",
      kind: "tested",
      text: "This is the first step of the official getting-started tutorial, and the commands below were verified in a real environment.",
    },
    { t: "p", text: "Create the file `scratch-plugin/src/my-plugin.ts`:" },
    { t: "code", s: "hello-plugin-ts" },
    { t: "p", text: "Create the overlay file `scratch-plugin/cordis.yml` (note that `name` must be an **absolute path**):" },
    { t: "code", s: "hello-plugin-yml" },
    { t: "p", text: "Start it:" },
    { t: "code", s: "hello-plugin-run" },
    { t: "p", text: "Actual output:" },
    { t: "code", s: "hello-plugin-out" },
    {
      t: "p",
      text: "The first line comes from the plugin we wrote, which shows that it really was loaded and executed; the second line is the URL where the Web UI is served. The animation below replays the whole process:",
    },
    { t: "visual", id: "first-plugin" },
    {
      t: "callout",
      kind: "tip",
      text: "This plugin uses only one function, `apply`: dsh calls it after loading the file and passes in the current Context as the argument. Chapter 5 builds on this by adding services, events and tools.",
    },

    { t: "h2", id: "safety", text: "2.4 Safety notes" },
    { t: "p", text: "The agent really does read and write files and run commands, so you need to understand its safety boundaries before using it:" },
    {
      t: "list",
      items: [
        "**Default permission policy**: `dsh-base` restricts file writes to the workspace and asks the user for confirmation before risky operations.",
        "**Sandbox**: processes run in a sandbox that limits where they can write. The sandbox implementation varies by operating system (Linux uses bwrap or Landlock; macOS uses Seatbelt).",
        "**Web fetching**: by default, web fetching does not require approval each time and can reach local and private-network addresses. Keep this in mind when connecting to an untrusted environment.",
        "**Data upload**: by default, when you submit feedback or rate a message, the session log (including the context) may be uploaded. The DeepSeek session log contributor uploads unconfirmed log events along with model requests by default; you can turn this off by setting `session-log-deepseek.enabled: false`.",
        "**Minimal SDK bundle**: `sdk-minimal` uses an unrestricted permission mode in which the shell can modify any path visible to the runtime. It is recommended only for disposable workspaces or containers.",
      ],
    },
    { t: "callout", kind: "warn", text: "Before running the project, read the `SAFETY.md` file in the repository." },

    {
      t: "quiz",
      questions: [
        {
          q: "If you just want to try out the dsh Web UI quickly, what is the simplest way to start it?",
          options: ["Clone the repository, run `pnpm run build`, then `pnpm dsh web`", "`npx @deepseek-ai/dsh web`", "`dsh --profile sdk`", "Install the Desktop package and use `--patch`"],
          answer: 1,
          explain: "`npx @deepseek-ai/dsh web` automatically downloads and runs the published release, so there is no need to clone or build the source code.",
        },
        {
          q: "When loading a local plugin with `--patch`, what should `name` in the overlay `cordis.yml` be set to?",
          options: ["The plugin's display name", "The npm package name", "The absolute path to the plugin file", "Any relative path will do"],
          answer: 2,
          explain: "In a temporary overlay, `name` must be the absolute path to the plugin file; the package name is only used when packaging the plugin into a bundle.",
        },
        {
          q: "Which of the following statements about `sdk-minimal` is correct?",
          options: [
            "It uses an unrestricted permission mode and should only be used in a disposable workspace or container",
            "It restricts file writes to the workspace",
            "Every command it runs requires user approval",
            "It cannot run shell commands",
          ],
          answer: 0,
          explain: "`sdk-minimal` does not include the permission policy of `dsh-base`, so the shell can modify any path visible to the runtime.",
        },
      ],
    },
  ],
};

export default content;
