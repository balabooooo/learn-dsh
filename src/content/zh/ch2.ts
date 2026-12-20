import type { ChapterContent } from "@/types/content";

const content: ChapterContent = {
  blocks: [
    { t: "h2", id: "install", text: "2.1 安装与启动" },
    { t: "p", text: "**方式一：直接运行发布版（最简单）**。安装 Node.js 24.22.3 或更新的 24.x 版本，然后：" },
    { t: "code", s: "install-npx" },
    { t: "p", text: "`npx` 会自动下载并运行 `@deepseek-ai/dsh` 这个包，启动 Web UI 并在浏览器中打开。" },
    { t: "p", text: "**方式二：从源码运行（适合要改代码或开发插件的人）**：" },
    { t: "code", s: "install-source" },
    {
      t: "p",
      text: "`pnpm dsh <任意参数>` 表示在源码仓库里运行 dsh 命令。注意 `pnpm run build` 比较消耗内存，官方文档记录其峰值在 8 GB 以上。",
    },

    { t: "h2", id: "first-chat", text: "2.2 第一次对话" },
    { t: "p", text: "启动后，按以下三步操作：" },
    {
      t: "list",
      ordered: true,
      items: [
        "**配置模型**：打开 **Settings → Models**，填入 DeepSeek API Key 并保存。密钥保存后立即生效，无需重启。也可以在同一页面添加第三方模型提供商，或通过 **Custom model API** 接入任何兼容 OpenAI、Anthropic、Gemini 协议的自定义端点。",
        "**选择工作区**：点击 **Choose workspace**，添加并选择你让 agent 工作的项目目录。未选择工作区时无法发送消息。",
        "**发送任务**：新建会话，发送例如「总结这个仓库并指出它的主要包」。agent 可以读写工作区文件、运行命令、委派任务和维护计划；遇到需要审批的操作时界面会先询问你。",
      ],
    },
    { t: "p", text: "启动时大致发生了这些事：" },
    { t: "visual", id: "boot-sequence" },

    { t: "h2", id: "first-plugin", text: "2.3 加载第一个本地插件" },
    {
      t: "callout",
      kind: "tested",
      text: "这是官方入门教程的第一步，下面的命令在真实环境中运行通过。",
    },
    { t: "p", text: "新建文件 `scratch-plugin/src/my-plugin.ts`：" },
    { t: "code", s: "hello-plugin-ts" },
    { t: "p", text: "新建覆盖层文件 `scratch-plugin/cordis.yml`（注意 `name` 必须是**绝对路径**）：" },
    { t: "code", s: "hello-plugin-yml" },
    { t: "p", text: "启动：" },
    { t: "code", s: "hello-plugin-run" },
    { t: "p", text: "实际输出：" },
    { t: "code", s: "hello-plugin-out" },
    {
      t: "p",
      text: "第一行来自我们写的插件，说明它确实被加载并执行了；第二行是 Web UI 的访问地址。下面的动画把整个过程回放了一遍：",
    },
    { t: "visual", id: "first-plugin" },
    {
      t: "callout",
      kind: "tip",
      text: "这个插件只用到了 `apply` 一个函数：dsh 加载文件后会调用它，并把当前的 Context 作为参数传入。第 5 章会在这个基础上加入服务、事件和工具。",
    },

    { t: "h2", id: "safety", text: "2.4 安全须知" },
    { t: "p", text: "agent 会真实地读写文件、运行命令，因此使用前需要了解它的安全边界：" },
    {
      t: "list",
      items: [
        "**默认权限策略**：`dsh-base` 把文件写入限制在工作区内，遇到有风险的操作会先向用户请求确认。",
        "**沙箱**：进程在沙箱中运行，限制其可以写入的位置；沙箱实现因操作系统而异（Linux 使用 bwrap 或 Landlock，macOS 使用 Seatbelt）。",
        "**网络抓取**：网页抓取默认不需要逐次审批，并且可以访问本机与内网地址，接入不受信任的环境时请注意。",
        "**数据上传**：默认情况下，在你提交反馈或对消息评分时，会话日志（包括上下文）可能被上传；DeepSeek 会话日志贡献器默认随模型请求上传未经确认的日志事件，可以通过设置 `session-log-deepseek.enabled: false` 关闭。",
        "**精简版 SDK 组合**：`sdk-minimal` 使用的是不设限的权限模式，Shell 可以修改运行时能看到的任何路径，建议只在可丢弃的工作区或容器中使用。",
      ],
    },
    { t: "callout", kind: "warn", text: "运行项目前请阅读仓库中的 `SAFETY.md`。" },

    {
      t: "quiz",
      questions: [
        {
          q: "只想快速试用 dsh 的 Web UI，最简单的启动方式是？",
          options: ["克隆仓库后 `pnpm run build` 再 `pnpm dsh web`", "`npx @deepseek-ai/dsh web`", "`dsh --profile sdk`", "安装 Desktop 安装包并用 `--patch`"],
          answer: 1,
          explain: "`npx @deepseek-ai/dsh web` 会自动下载并运行发布版，无需克隆和构建源码。",
        },
        {
          q: "通过 `--patch` 加载本地插件时，覆盖层 `cordis.yml` 中的 `name` 应写成什么？",
          options: ["插件的显示名称", "npm 包名", "插件文件的绝对路径", "任意相对路径均可"],
          answer: 2,
          explain: "临时覆盖层里的 `name` 必须是指向插件文件的绝对路径；打包成 bundle 时才写包名。",
        },
        {
          q: "关于 `sdk-minimal`，下面说法正确的是？",
          options: [
            "它使用不设限的权限模式，只应在可丢弃的工作区或容器中使用",
            "它把文件写入限制在工作区内",
            "它的每个命令都需要用户审批",
            "它无法运行 Shell 命令",
          ],
          answer: 0,
          explain: "`sdk-minimal` 不包含 `dsh-base` 的权限策略，Shell 可以修改运行时能看到的任何路径。",
        },
      ],
    },
  ],
};

export default content;
