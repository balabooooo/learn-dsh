import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Cpu, Database, Sparkles, Wrench } from "lucide-react";
import { FlowNode, VizFrame, type Tone } from "./shared";
import { useVizStrings } from "./useViz";

const zh = {
  title: "模块地图：packages/ 下有什么",
  desc: "所有包都放在 packages/<分组>/<包名>/ 下。切换视图，点击任意分组，查看它的职责、代表包和对应的 ctx 服务。",
  tabs: { core: "核心主干", llm: "模型层", caps: "能力族", support: "支撑层 + 应用层" },
  heads: { support: "支撑层", app: "应用层" },
  hint: "点击分组查看详情",
  service: "ctx 服务",
  noService: "库，无服务",
  pkgs: "代表包",
  notes: {
    agent: "扩展插件只依赖 dsh-agent，因此整个 agent 循环都可以被替换。",
    llm: "所有适配器都注册在 ctx.llm 上，模型调用统一经过 ctx.llm：换模型不需要改动 agent 循环或任何工具。",
  },
  items: {
    "core-session": "会话事件的类型定义，以及 Session 与 SessionStore 接口",
    "core-store": "会话存储：创建、分叉、刷新活动会话，其日志是所有历史记录的来源",
    "core-prompt": "由有序的片段、工具 schema 和变量组装系统提示词",
    "core-tools": "工具注册表与带防护的执行流水线",
    "core-agent": "插件编程所依据的 Agent 句柄、活动 agent 注册表与事件",
    "core-loop": "默认的 agent 驱动：创建 agent 并运行轮次与步骤",
    "core-scope": "作用域注册与事件路由，让每个 agent 有自己的工具和提示词",
    "llm-core": "消息与流式输出的词汇定义，以及适配器的接口",
    "llm-deepseek": "DeepSeek 模型的适配器；dsh-base 的默认模型是 deepseek-official 提供商下的 deepseek-flash",
    "llm-pi-ai": "通过 pi-ai 接入其他模型提供商（Anthropic、OpenAI、Kimi、GLM 等）",
    "llm-retry": "请求失败时的重试策略",
    "llm-meter": "token 用量计量",
    "caps-fs": "文件读写与编辑、文件搜索",
    "caps-shell": "执行 Shell 命令",
    "caps-sandbox": "进程隔离，限制文件写入范围",
    "caps-subprocess": "启动子进程",
    "caps-web": "网页搜索与抓取",
    "caps-subagent": "把任务委派给子 agent",
    "caps-team": "多个 agent 共享任务看板",
    "caps-mcp": "把外部 MCP 服务器提供的工具接入",
    "caps-skill": "按需加载的技能说明",
    "caps-compaction": "上下文过长时进行压缩",
    "caps-jobs": "后台任务",
    "caps-terminal": "持久终端",
    "caps-lsp": "代码导航（跳转定义、查找引用）",
    "caps-plan": "计划模式：先规划再执行",
    "caps-todo": "模型可维护的任务清单",
    "caps-goal": "同一会话内的长期目标",
    "caps-schedule": "定时任务",
    "caps-interaction": "与人协作：审批、提问、斜杠命令",
    "sup-session": "会话持久化、会话投影、会话标题、遥测上传",
    "sup-query": "会话检索：全文搜索、血缘追踪",
    "sup-settings": "用户设置",
    "sup-cred": "凭证的保存与解析；配置中只存引用、不存明文",
    "sup-storage": "非会话数据的存储",
    "sup-tif": "遥测、匿名身份、用户反馈",
    "sup-attachment": "图片等附件的存储与校验",
    "app-boot": "启动胶水：解析 profile、装配插件",
    "app-host": "Web GUI 的服务端部分",
    "app-client": "Web GUI 的浏览器部分，同样是若干 ui-* 插件",
    "app-api": "前后端之间的远程调用机制",
    "app-sdk": "TypeScript SDK 的 JSON-RPC 协议",
    "app-acp": "ACP 协议服务",
    "app-cli": "dsh 命令本身",
    "app-web": "Web 前端与桌面应用",
  },
};
type Strings = typeof zh;
type View = keyof Strings["tabs"];
type ItemId = keyof Strings["items"];
type NoteId = keyof Strings["notes"];
type HeadId = keyof Strings["heads"];

interface Pkg {
  name: string;
  tools?: string;
}
interface Group {
  id: ItemId;
  label: string;
  tone: Tone;
  service?: string;
  /** 纯库：没有 ctx 服务 */
  lib?: boolean;
  pkgs?: Pkg[];
  note?: NoteId;
  path?: string;
}
interface Section {
  title?: HeadId;
  groups: Group[];
}

const CORE: Group[] = [
  { id: "core-session", label: "dsh-session", tone: "brand", lib: true },
  { id: "core-store", label: "dsh-session-store", tone: "brand", service: "ctx.sessions" },
  { id: "core-prompt", label: "dsh-system-prompt", tone: "brand", service: "ctx.systemPrompt" },
  { id: "core-tools", label: "dsh-tools", tone: "brand", service: "ctx.tools" },
  { id: "core-agent", label: "dsh-agent", tone: "brand", service: "ctx.agents", note: "agent" },
  { id: "core-loop", label: "dsh-agent-loop", tone: "brand", service: "ctx.agentLoop", note: "agent" },
  { id: "core-scope", label: "dsh-scope", tone: "brand", lib: true },
];
const LLM: Group[] = [
  { id: "llm-core", label: "dsh-llm", tone: "violet", service: "ctx.llm", note: "llm", path: "packages/llm" },
  { id: "llm-deepseek", label: "dsh-llm-deepseek", tone: "violet", service: "ctx.llm", note: "llm", path: "packages/llm" },
  { id: "llm-pi-ai", label: "dsh-llm-pi-ai", tone: "violet", service: "ctx.llm", note: "llm", path: "packages/llm" },
  { id: "llm-retry", label: "dsh-llm-retry", tone: "violet", path: "packages/llm" },
  { id: "llm-meter", label: "dsh-token-meter", tone: "violet", path: "packages/llm" },
];
const CAPS: Group[] = [
  { id: "caps-fs", label: "fs", tone: "aqua", pkgs: [{ name: "dsh-tool-fs", tools: "read / write / edit / apply_patch" }, { name: "dsh-tool-fs-search", tools: "glob / grep" }] },
  { id: "caps-shell", label: "shell", tone: "aqua", pkgs: [{ name: "dsh-shell" }, { name: "dsh-bash-local" }, { name: "dsh-tool-bash" }] },
  { id: "caps-sandbox", label: "sandbox", tone: "aqua", pkgs: [{ name: "dsh-sandbox-local" }] },
  { id: "caps-subprocess", label: "subprocess", tone: "aqua", pkgs: [{ name: "dsh-subprocess-local" }] },
  { id: "caps-web", label: "web", tone: "aqua", pkgs: [{ name: "dsh-tool-web", tools: "web_search / web_fetch" }] },
  { id: "caps-subagent", label: "subagent", tone: "aqua", pkgs: [{ name: "dsh-tool-subagent", tools: "subagent" }, { name: "dsh-tool-subagent-control" }] },
  { id: "caps-team", label: "team", tone: "aqua", pkgs: [{ name: "dsh-tool-agent-team" }] },
  { id: "caps-mcp", label: "mcp", tone: "aqua", pkgs: [{ name: "dsh-mcp-client" }, { name: "dsh-mcp-resources" }] },
  { id: "caps-skill", label: "skill", tone: "aqua", pkgs: [{ name: "dsh-tool-skill" }] },
  { id: "caps-compaction", label: "compaction", tone: "aqua", pkgs: [{ name: "dsh-compaction-basic" }] },
  { id: "caps-jobs", label: "jobs", tone: "aqua", pkgs: [{ name: "dsh-tool-jobs", tools: "job_list / job_output / job_kill" }] },
  { id: "caps-terminal", label: "terminal", tone: "aqua", pkgs: [{ name: "dsh-tool-terminal" }] },
  { id: "caps-lsp", label: "lsp", tone: "aqua", pkgs: [{ name: "dsh-tool-lsp" }] },
  { id: "caps-plan", label: "plan", tone: "aqua", pkgs: [{ name: "dsh-plan-mode" }] },
  { id: "caps-todo", label: "todo", tone: "aqua", pkgs: [{ name: "dsh-tool-todo", tools: "todo_write" }] },
  { id: "caps-goal", label: "goal", tone: "aqua", pkgs: [{ name: "dsh-tool-goal" }] },
  { id: "caps-schedule", label: "schedule", tone: "aqua", pkgs: [{ name: "dsh-tool-schedule" }] },
  { id: "caps-interaction", label: "interaction", tone: "aqua", pkgs: [{ name: "dsh-user-approval" }, { name: "dsh-tool-ask-user" }, { name: "dsh-commands" }] },
];
const SUPPORT: Group[] = [
  { id: "sup-session", label: "session", tone: "ok" },
  { id: "sup-query", label: "session-query", tone: "ok" },
  { id: "sup-settings", label: "settings", tone: "ok" },
  { id: "sup-cred", label: "credentials", tone: "ok" },
  { id: "sup-storage", label: "storage", tone: "ok" },
  { id: "sup-tif", label: "telemetry / identity / feedback", tone: "ok" },
  { id: "sup-attachment", label: "attachment", tone: "ok" },
];
const APP: Group[] = [
  { id: "app-boot", label: "boot", tone: "violet", path: "packages/boot" },
  { id: "app-host", label: "host", tone: "violet", path: "packages/host" },
  { id: "app-client", label: "client", tone: "violet", path: "packages/client" },
  { id: "app-api", label: "api / typert", tone: "violet", path: "packages/api, packages/typert" },
  { id: "app-sdk", label: "sdk", tone: "violet", path: "packages/sdk" },
  { id: "app-acp", label: "acp", tone: "violet", path: "packages/acp" },
  { id: "app-cli", label: "cli", tone: "violet", path: "apps/cli" },
  { id: "app-web", label: "web / desktop", tone: "violet", path: "apps/web, apps/desktop" },
];

const SECTIONS: Record<View, Section[]> = {
  core: [{ groups: CORE }],
  llm: [{ groups: LLM }],
  caps: [{ groups: CAPS }],
  support: [{ title: "support", groups: SUPPORT }, { title: "app", groups: APP }],
};
const ICON: Record<View, typeof Cpu> = { core: Cpu, llm: Sparkles, caps: Wrench, support: Database };

const en: Strings = {
  title: "Module map: what lives under packages/",
  desc: "Every package lives at packages/<group>/<name>/. Switch views and click any group to see its purpose, representative packages and the ctx service it exposes.",
  tabs: { core: "Core", llm: "LLM layer", caps: "Capability families", support: "Support + apps" },
  heads: { support: "Support layer", app: "Application layer" },
  hint: "Click a group to inspect it",
  service: "ctx service",
  noService: "Library, no service",
  pkgs: "Representative packages",
  notes: {
    agent: "Extension plugins depend only on dsh-agent, so the whole agent loop can be replaced.",
    llm: "All adapters register on ctx.llm and every model call goes through ctx.llm: swapping models touches neither the agent loop nor any tool.",
  },
  items: {
    "core-session": "Session event types, plus the Session and SessionStore interfaces",
    "core-store": "Session storage: creates, forks and refreshes the active session; its log is the source of all history",
    "core-prompt": "Assembles the system prompt from ordered fragments, tool schemas and variables",
    "core-tools": "The tool registry and the guarded execution pipeline",
    "core-agent": "The Agent handle, active-agent registry and events that plugins code against",
    "core-loop": "The default agent driver: creates agents and runs turns and steps",
    "core-scope": "Scope registry and event routing, so each agent has its own tools and prompt",
    "llm-core": "Vocabulary for messages and streaming output, plus the adapter interface",
    "llm-deepseek": "Adapter for DeepSeek models; dsh-base defaults to deepseek-flash under the deepseek-official provider",
    "llm-pi-ai": "Reaches other providers (Anthropic, OpenAI, Kimi, GLM, …) through pi-ai",
    "llm-retry": "Retry policy for failed requests",
    "llm-meter": "Token usage metering",
    "caps-fs": "File read/write, editing and file search",
    "caps-shell": "Runs shell commands",
    "caps-sandbox": "Process isolation that limits where files can be written",
    "caps-subprocess": "Starts child processes",
    "caps-web": "Web search and fetching",
    "caps-subagent": "Delegates tasks to sub-agents",
    "caps-team": "A shared task board for multiple agents",
    "caps-mcp": "Brings in tools provided by external MCP servers",
    "caps-skill": "Skill instructions loaded on demand",
    "caps-compaction": "Compacts the context when it gets too long",
    "caps-jobs": "Background jobs",
    "caps-terminal": "A persistent terminal",
    "caps-lsp": "Code navigation (go to definition, find references)",
    "caps-plan": "Plan mode: plan first, then execute",
    "caps-todo": "A task list the model can maintain",
    "caps-goal": "A long-running goal within one session",
    "caps-schedule": "Scheduled tasks",
    "caps-interaction": "Human collaboration: approvals, questions, slash commands",
    "sup-session": "Session persistence, projections, titles and telemetry upload",
    "sup-query": "Session search: full-text search and lineage tracing",
    "sup-settings": "User settings",
    "sup-cred": "Stores and resolves credentials; config keeps references only, never plaintext",
    "sup-storage": "Storage for non-session data",
    "sup-tif": "Telemetry, anonymous identity, user feedback",
    "sup-attachment": "Storage and validation for attachments such as images",
    "app-boot": "Boot glue: parses the profile and assembles plugins",
    "app-host": "Server side of the web GUI",
    "app-client": "Browser side of the web GUI, itself a set of ui-* plugins",
    "app-api": "Remote-call mechanism between front end and back end",
    "app-sdk": "JSON-RPC protocol for the TypeScript SDK",
    "app-acp": "ACP protocol server",
    "app-cli": "The dsh command itself",
    "app-web": "Web front end and desktop application",
  },
};

export default function ModuleMap() {
  const S = useVizStrings(zh, en);
  const [view, setView] = useState<View>("core");
  const [sel, setSel] = useState<ItemId>("core-session");
  const sections = SECTIONS[view];
  const cur = sections.flatMap((s) => s.groups).find((g) => g.id === sel) ?? sections[0].groups[0];

  const pickView = (v: View) => {
    setView(v);
    setSel(SECTIONS[v][0].groups[0].id);
  };

  return (
    <VizFrame title={S.title} desc={S.desc}>
      <div className="@container space-y-4">
        <div className="flex flex-wrap gap-1 rounded-xl border border-line bg-surface-3/60 p-1">
          {(Object.keys(zh.tabs) as View[]).map((v) => {
            const Icon = ICON[v];
            const on = v === view;
            return (
              <button
                key={v}
                onClick={() => pickView(v)}
                className={`relative flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  on ? "text-brand-700 dark:text-brand-200" : "text-fg-2 hover:text-fg"
                }`}
              >
                {on && (
                  <motion.span
                    layoutId="mm-tab"
                    className="absolute inset-0 rounded-lg bg-brand-500/10"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <Icon size={13} className="relative" />
                <span className="relative">{S.tabs[v]}</span>
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
            className="space-y-3"
          >
            {sections.map((sec) => (
              <div key={sec.title ?? view}>
                {sec.title && <div className="mb-2 text-xs font-semibold text-fg-3">{S.heads[sec.title]}</div>}
                <div className="grid grid-cols-2 gap-2 @sm:grid-cols-3 @2xl:grid-cols-4">
                  {sec.groups.map((g) => (
                    <FlowNode
                      key={g.id}
                      label={<span className="break-all">{g.label}</span>}
                      sub={<span className="line-clamp-2">{S.items[g.id]}</span>}
                      mono
                      tone={g.tone}
                      state={g.id === cur.id ? "active" : "idle"}
                      onClick={() => setSel(g.id)}
                      className="w-full"
                    />
                  ))}
                </div>
              </div>
            ))}
          </motion.div>
        </AnimatePresence>

        <AnimatePresence mode="wait">
          <motion.div
            key={cur.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
            className="rounded-xl border border-line bg-surface-3/60 p-4"
          >
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="font-mono text-sm font-semibold text-fg">{cur.label}</span>
              {cur.path && <span className="font-mono text-xs text-fg-3">{cur.path}</span>}
              <span className="ml-auto text-xs text-fg-3">{S.hint}</span>
            </div>
            <p className="mt-2 text-sm leading-6 text-fg-2">{S.items[cur.id]}</p>
            {(cur.service || cur.lib) && (
              <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                <span className="text-fg-3">{S.service}</span>
                {cur.service ? (
                  <code className="rounded bg-brand-500/10 px-2 py-0.5 font-mono text-brand-700 dark:text-brand-300">{cur.service}</code>
                ) : (
                  <span className="rounded bg-surface-3 px-2 py-0.5 text-fg-2">{S.noService}</span>
                )}
              </div>
            )}
            {cur.pkgs && (
              <div className="mt-3">
                <div className="mb-1.5 text-xs text-fg-3">{S.pkgs}</div>
                <div className="flex flex-wrap gap-1.5">
                  {cur.pkgs.map((p) => (
                    <span key={p.name} className="rounded-md border border-line bg-surface-2 px-2 py-1 font-mono text-xs text-fg">
                      {p.name}
                      {p.tools && <span className="ml-1.5 text-fg-3">{p.tools}</span>}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {cur.note && (
              <p className="mt-3 rounded-lg bg-aqua-500/[0.07] px-3 py-2 text-xs leading-5 text-aqua-700 dark:text-aqua-300">{S.notes[cur.note]}</p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </VizFrame>
  );
}
