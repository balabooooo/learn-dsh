import type { ChapterContent } from "@/types/content";

const content: ChapterContent = {
  blocks: [
    {
      t: "p",
      text: "This chapter covers only the software concepts you need in order to follow the rest of the course, and explains them by analogy with the Python ecosystem. If you are already familiar with Node.js and TypeScript, you can skip straight to chapter 1.",
    },

    { t: "h2", id: "node", text: "0.1 Programs, processes and Node.js" },
    {
      t: "p",
      text: "When you run `python train.py`, the operating system starts a **process**. That process loads the Python interpreter, which then runs your script line by line. Node.js is the same kind of thing, except that the language it runs is JavaScript rather than Python:",
    },
    {
      t: "table",
      headers: ["Python ecosystem", "JavaScript ecosystem (where dsh lives)", "Notes"],
      rows: [
        ["Python interpreter", "Node.js runtime", "Both are responsible for running code; Node.js also comes with file I/O, networking and other capabilities built in, which is why it can be used to write server programs"],
        ["`python3.12`", "`node v24.x`", "The version must meet the project's requirements; dsh requires `^24.22.3` or `>=26.13.1`"],
        ["pip", "pnpm", "Package manager"],
        ["`requirements.txt`", "`package.json`", "Declares which packages the project depends on"],
        ["venv virtual environment", "`node_modules/` directory", "Where dependencies are actually installed"],
        ["PyPI", "npm registry", "The public package repository"],
        ["`.py` source files", "`.ts` source files", "dsh is written in TypeScript"],
        ["A single entry-point script", "A package can export multiple entry points", "Later chapters refer to a package directly by a name such as `@deepseek-ai/dsh-tools`"],
      ],
    },

    { t: "h2", id: "typescript", text: "0.2 TypeScript at a glance: you only need to recognize a few patterns" },
    {
      t: "p",
      text: "TypeScript = JavaScript + type annotations. Types only take effect during the compile-time check and are completely erased at runtime, so they are very much like Python's type hints, only checked more strictly. Below are the patterns you are bound to run into when reading dsh code, each paired with its Python equivalent.",
    },
    { t: "h3", id: "ts-vars", text: "Variables and functions" },
    { t: "compare", ts: "py-ts-vars", py: "py-vars" },
    { t: "h3", id: "ts-async", text: "Async and await" },
    {
      t: "p",
      text: "Many operations in JavaScript (network requests, reading and writing files, calling a model API) are asynchronous, which works almost exactly like Python's `asyncio`:",
    },
    { t: "compare", ts: "py-ts-async", py: "py-async" },
    { t: "p", text: "`async function*` and `yield` correspond to Python's async generator `async def ... yield`; dsh uses them to represent a model's streaming output." },
    { t: "h3", id: "ts-import", text: "Modules, imports and exports" },
    { t: "compare", ts: "py-ts-import", py: "py-import" },
    {
      t: "callout",
      kind: "tip",
      text: "`import type` is worth remembering on its own: it brings in compile-time type information only, and **at runtime the package is not loaded**. The plugin files in chapter 5 only write `import type { Context }`, so they create no runtime dependency.",
    },
    { t: "h3", id: "ts-interface", text: "Interfaces and declaration merging" },
    { t: "p", text: "An `interface` describes which fields an object should have." },
    { t: "compare", ts: "py-ts-interface", py: "py-interface" },
    {
      t: "p",
      text: "dsh makes heavy use of a TypeScript feature called **declaration merging**: a package can “append” fields to an interface that already exists. For example, the Cordis framework defines the `Context` interface, and the tools package uses the following pattern to declare that Context has a `tools` property:",
    },
    { t: "code", s: "py-ts-merge" },
    {
      t: "p",
      text: "This code generates no runtime logic; its only job is to let `ctx.tools` pass the type check. What actually attaches the service to `ctx` at runtime is the service's provider (see section 3.3).",
    },
    { t: "h3", id: "ts-class", text: "Classes and inheritance" },
    { t: "compare", ts: "py-ts-class", py: "py-ts-class-py" },

    { t: "h2", id: "packages", text: "0.3 Packages and package managers: npm and pnpm" },
    {
      t: "list",
      items: [
        "**Package**: a reusable piece of code with a globally unique name. All dsh packages start with `@deepseek-ai/dsh-`, for example `@deepseek-ai/dsh-tools`. The `@deepseek-ai/` prefix is called a scope, similar to a GitHub organization name.",
        "**package.json**: each package's “ID card”, recording its name, version and entry file, as well as which other packages it depends on. `dependencies` lists the dependencies required at runtime, `devDependencies` lists the ones needed only for development and testing, and `peerDependencies` says “I need this package, but use the copy the host has already installed instead of installing another one”.",
        "**monorepo**: many related packages managed together in a single Git repository. dsh is itself a monorepo: `packages/` contains dozens of directories, and each directory is an independent package.",
        "**pnpm**: the package manager, responsible for downloading the dependencies declared in `package.json` into `node_modules/`. Running `pnpm install` is the equivalent of `pip install -r requirements.txt`.",
      ],
    },
    { t: "p", text: "Two more common terms: a **CLI** (command-line interface) is a command you type in the terminal, and an **SDK** (software development kit) is a set of interfaces for programmers to call. dsh ships with two SDKs, one for TypeScript and one for Python." },

    { t: "h2", id: "yaml", text: "0.4 YAML and JSON config files" },
    {
      t: "p",
      text: "dsh uses YAML files to describe “which plugins to load at startup”. YAML and JSON are equally expressive, but YAML uses indentation to express nesting, which makes it easier to read:",
    },
    { t: "code", s: "yaml-basic" },
    { t: "p", text: "Two things to note: in YAML, a line starting with `#` is a comment, and indentation must use spaces. YAML also supports a special notation, `!!js`, meaning “compute this value with a JavaScript expression when the file is loaded”. For example, `!!js process.env.MY_KEY` reads an environment variable." },
    { t: "code", s: "yaml-js" },

    { t: "h2", id: "di", text: "0.5 Plugin architecture and dependency injection" },
    { t: "p", text: "This is the single most important concept for understanding dsh." },
    {
      t: "p",
      text: "In a traditional program, modules usually call each other directly: module A `import`s module B, then calls it. This binds A and B tightly together, so replacing B means modifying A. The **plugin architecture** takes a different approach: there is a “container”, and instead of referencing each other directly, plugins **register** with the container the capabilities they provide, or declare which capabilities they **need**, and the container connects them at the right time. This is **dependency injection**: the dependencies a component needs are not created by the component itself but “injected” from outside.",
    },
    { t: "visual", id: "plugin-vs-traditional" },
    { t: "p", text: "The interactive demo below illustrates the key behavior that “load order is determined by dependencies”. Try removing the service provider yourself and see what happens." },
    { t: "visual", id: "di-concept" },
    {
      t: "p",
      text: "If you have used PyTorch's module registration mechanism or Flask extensions, the idea will feel familiar: the framework reserves “mounting points”, and features attach to them as plugins. dsh takes this idea to its extreme: **even the agent loop itself, model calls, the tool registry and session storage are all plugins**. This is what dsh means by “everything is a plugin”.",
    },

    {
      t: "quiz",
      questions: [
        {
          q: "In the ecosystem dsh belongs to, which of the following plays a role closest to Python's `requirements.txt`?",
          options: ["`package.json`", "`node_modules/`", "`.ts` files", "pnpm"],
          answer: 0,
          explain: "`package.json` declares dependencies, like `requirements.txt`; `node_modules/` is where dependencies are actually installed (like a venv); pnpm is the package manager (like pip).",
        },
        {
          q: "What does the line `import type { Context } from '@deepseek-ai/cordis'` do at runtime?",
          options: [
            "It loads the `@deepseek-ai/cordis` package and reads Context",
            "Nothing; it only provides type information at compile time",
            "It registers a plugin with Context",
            "It throws an error, because a type cannot be imported with import",
          ],
          answer: 1,
          explain: "`import type` only takes effect at compile time and is completely erased at runtime, so the package is never loaded and no runtime dependency is created.",
        },
        {
          q: "In a plugin architecture, what does “dependency injection” mean?",
          options: [
            "A plugin `import`s the modules it needs by itself",
            "The dependencies a component needs are provided by an external container at the right time, rather than created by the component itself",
            "The source code of a dependency is copied into the project",
            "Comments are written in a YAML file",
          ],
          answer: 1,
          explain: "A plugin only declares what it needs, and the container connects the dependencies once they are ready, so plugins never reference each other directly.",
        },
        {
          q: "Which of the following is a comment in YAML?",
          options: ["A line starting with `//`", "A line starting with `#`", "A line starting with `--`", "Text wrapped in `<!-- -->`"],
          answer: 1,
          explain: "In YAML, comments start with `#`, and indentation must use spaces.",
        },
      ],
    },
  ],
};

export default content;
