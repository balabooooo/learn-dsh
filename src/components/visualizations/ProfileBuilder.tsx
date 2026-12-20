import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Layers, ShieldAlert } from "lucide-react";
import { interpolate } from "@/data/chapters";
import { TermLine, VizFrame } from "./shared";
import { useVizStrings } from "./useViz";

const zh = {
  title: "profile 与 bundle 的组合",
  desc: "profile（启动方案）只是一个有名字的清单：它记录自己按顺序叠加哪些 bundle。点选 profile，观察这棵插件树如何自下而上叠起来。",
  purposeLine: "用途：{p}",
  launch: "启动命令",
  baseDetail: "dsh-base 是绝大多数 profile 的基础，它贡献了模型适配器、工具、持久化、沙箱与审批策略、设置、凭证、遥测和插件管理器。",
  rule: "profile 按顺序叠加自己列出的 bundle；后叠加的层优先级更高，可以覆盖前面的层。",
  warn: "sdk-minimal 使用不设限的权限模式，Shell 可以修改运行时能看到的任何路径；只在可丢弃的工作区或容器中使用。",
  roles: {
    base: "基础组合",
    web: "Web 应用界面",
    headless: "命令行运行",
    sdk: "SDK 应用",
    preset: "Web 版 agent 预设",
    acp: "ACP 协议应用",
    minimal: "完整独立的一棵树（不含 dsh-base）",
    cua: "Computer Use 的 MCP 服务",
  },
  purposes: {
    web: "浏览器图形界面",
    headless: "命令行一次性任务",
    sdk: "SDK 程序调用",
    "sdk-preset": "带有 Web 版 agent 预设的 SDK 组合",
    acp: "自动化协议",
    "sdk-minimal": "精简版 SDK 组合，不含 dsh-base",
    "cua-mcp": "计算机操作（Computer Use）的 MCP 服务",
  },
  cmds: {
    web: "dsh web",
    headless: 'dsh --profile headless "任务"',
    sdk: "dsh --profile sdk",
    "sdk-preset": "dsh --profile sdk-preset",
    acp: "dsh --profile acp",
    "sdk-minimal": "dsh --profile sdk-minimal",
    "cua-mcp": "dsh --profile cua-mcp",
  },
};
type Strings = typeof zh;
type ProfileId = keyof Strings["purposes"];
type BundleId = keyof Strings["roles"];
type BlockTone = "brand" | "violet" | "aqua" | "warn";

interface Bundle {
  name: string;
  tone: BlockTone;
}
const BUNDLES: Record<BundleId, Bundle> = {
  base: { name: "dsh-base", tone: "brand" },
  web: { name: "dsh-web-app", tone: "violet" },
  headless: { name: "dsh-headless", tone: "violet" },
  sdk: { name: "dsh-sdk-app", tone: "violet" },
  preset: { name: "dsh-sdk-preset", tone: "aqua" },
  acp: { name: "dsh-acp-app", tone: "violet" },
  minimal: { name: "dsh-sdk-minimal", tone: "warn" },
  cua: { name: "dsh-cua-mcp", tone: "warn" },
};
const PROFILES: Record<ProfileId, BundleId[]> = {
  web: ["base", "web"],
  headless: ["base", "headless"],
  sdk: ["base", "sdk"],
  "sdk-preset": ["base", "sdk", "preset"],
  acp: ["base", "acp"],
  "sdk-minimal": ["minimal"],
  "cua-mcp": ["cua"],
};
const TONE: Record<BlockTone, string> = {
  brand: "border-brand-300 bg-brand-50 text-brand-800 dark:border-brand-700 dark:bg-brand-950/50 dark:text-brand-200",
  violet: "border-violet-500/40 bg-violet-500/10 text-violet-600 dark:text-violet-400",
  aqua: "border-aqua-500/40 bg-aqua-500/10 text-aqua-700 dark:text-aqua-300",
  warn: "border-warn-500/40 bg-warn-500/10 text-warn-600 dark:text-warn-400",
};
const spring = { type: "spring", stiffness: 300, damping: 26 } as const;

const en: Strings = {
  title: "Combining profiles and bundles",
  desc: "A profile (a launch plan) is just a named list: it records which bundles it stacks, in order. Pick a profile and watch the plugin tree build from the bottom up.",
  purposeLine: "Purpose: {p}",
  launch: "Launch command",
  baseDetail: "dsh-base is the foundation of most profiles. It contributes the model adapters, tools, persistence, sandbox and approval policy, settings, credentials, telemetry and the plugin manager.",
  rule: "A profile stacks the bundles it lists in order; layers stacked later have higher priority and can override earlier ones.",
  warn: "sdk-minimal uses an unrestricted permission mode: the shell can modify any path the runtime can see. Use it only in disposable workspaces or containers.",
  roles: {
    base: "Foundation bundle",
    web: "Web app UI",
    headless: "Command-line runtime",
    sdk: "SDK app",
    preset: "Web agent preset",
    acp: "ACP protocol app",
    minimal: "A complete standalone tree (no dsh-base)",
    cua: "MCP server for Computer Use",
  },
  purposes: {
    web: "Browser-based graphical UI",
    headless: "One-shot command-line tasks",
    sdk: "Calling the agent from your own program",
    "sdk-preset": "SDK composition with the web agent preset",
    acp: "Automation protocol",
    "sdk-minimal": "Minimal SDK composition without dsh-base",
    "cua-mcp": "MCP server for Computer Use",
  },
  cmds: {
    web: "dsh web",
    headless: 'dsh --profile headless "task"',
    sdk: "dsh --profile sdk",
    "sdk-preset": "dsh --profile sdk-preset",
    acp: "dsh --profile acp",
    "sdk-minimal": "dsh --profile sdk-minimal",
    "cua-mcp": "dsh --profile cua-mcp",
  },
};

export default function ProfileBuilder() {
  const S = useVizStrings(zh, en);
  const [sel, setSel] = useState<ProfileId>("web");
  const ids = Object.keys(PROFILES) as ProfileId[];
  const stack = PROFILES[sel];

  return (
    <VizFrame title={S.title} desc={S.desc}>
      <div className="@container space-y-4">
        <div className="grid gap-4 @lg:grid-cols-[10rem_1fr]">
          <div className="flex flex-wrap gap-1.5 @lg:flex-col">
            {ids.map((p) => {
              const on = p === sel;
              return (
                <button
                  key={p}
                  onClick={() => setSel(p)}
                  className={`relative rounded-lg border px-3 py-1.5 text-left transition-colors ${
                    on ? "border-brand-400 dark:border-brand-600" : "border-line bg-surface-2 hover:border-brand-300 dark:hover:border-brand-700"
                  }`}
                >
                  {on && <motion.span layoutId="pb-active" className="absolute inset-0 rounded-lg bg-brand-500/10" transition={spring} />}
                  <span className="relative font-mono text-xs font-semibold text-fg">{p}</span>
                  <span className="relative ml-2 hidden text-xs text-fg-3 @lg:inline">{S.purposes[p]}</span>
                </button>
              );
            })}
          </div>

          <div className="rounded-xl border border-line bg-surface-3/60 p-4">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={sel} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}>
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="rounded-md bg-brand-500/10 px-2 py-1 font-mono text-xs font-semibold text-brand-700 dark:text-brand-300">{sel}</span>
                  <span className="text-fg-3">=</span>
                  <span className="text-fg-2">{interpolate(S.purposeLine, { p: S.purposes[sel] })}</span>
                </div>
                {sel === "sdk-minimal" && (
                  <p className="mt-3 flex gap-2 rounded-lg border border-warn-500/30 bg-warn-500/[0.07] px-3 py-2 text-xs leading-5 text-warn-600 dark:text-warn-400">
                    <ShieldAlert size={14} className="mt-0.5 shrink-0" />
                    {S.warn}
                  </p>
                )}
              </motion.div>
            </AnimatePresence>

            <div className="mt-4 flex flex-col-reverse gap-2">
              <AnimatePresence initial={false}>
                {stack.map((id, i) => {
                  const b = BUNDLES[id];
                  return (
                    <motion.div key={id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ layout: spring }}>
                      <motion.div
                        initial={{ y: -18, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={spring}
                        className={`flex items-center gap-3 rounded-xl border px-3 py-2 ${TONE[b.tone]}`}
                      >
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-surface-2 font-mono text-xs font-bold text-fg">{i + 1}</span>
                        <div className="min-w-0">
                          <div className="break-all font-mono text-sm font-semibold">{b.name}</div>
                          <div className="text-xs opacity-80">{S.roles[id]}</div>
                        </div>
                      </motion.div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>

            {stack.includes("base") && (
              <p className="mt-3 flex gap-2 text-xs leading-5 text-fg-2">
                <Layers size={14} className="mt-0.5 shrink-0 text-fg-3" />
                {S.baseDetail}
              </p>
            )}
            <div className="mt-3 overflow-hidden rounded-xl border border-white/10 bg-[#0f1320] font-mono text-xs">
              <div className="border-b border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] text-zinc-500">{S.launch}</div>
              <div className="p-3">
                <TermLine prompt="$" text={S.cmds[sel]} tone="brand" />
              </div>
            </div>
          </div>
        </div>
        <p className="text-xs leading-5 text-fg-3">{S.rule}</p>
      </div>
    </VizFrame>
  );
}

