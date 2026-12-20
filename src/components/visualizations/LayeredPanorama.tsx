import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { FlowNode, StepControls, VizFrame, type NodeState, type Tone } from "./shared";
import { useStepped } from "@/hooks";
import { useVizStrings } from "./useViz";

type Item = { zh: string; en: string; mono?: boolean };
const LAYERS: { tone: Tone; items: Item[] }[] = [
  {
    tone: "brand",
    items: [
      { zh: "Web UI", en: "Web UI" },
      { zh: "Desktop", en: "Desktop" },
      { zh: "headless", en: "headless", mono: true },
      { zh: "SDK", en: "SDK" },
      { zh: "ACP", en: "ACP" },
    ],
  },
  { tone: "violet", items: [{ zh: "profile", en: "profile", mono: true }, { zh: "bundle", en: "bundle", mono: true }, { zh: "cordis.patch.yml", en: "cordis.patch.yml", mono: true }] },
  {
    tone: "aqua",
    items: [
      { zh: "文件读写", en: "File I/O" },
      { zh: "Shell 命令", en: "Shell" },
      { zh: "网络访问", en: "Network" },
      { zh: "subagent", en: "subagent" },
      { zh: "MCP", en: "MCP" },
      { zh: "skill", en: "skill" },
      { zh: "上下文压缩", en: "Compaction" },
    ],
  },
  {
    tone: "warn",
    items: ["agent-loop", "tools", "system-prompt", "session", "agent", "scope"].map((n) => ({ zh: n, en: n, mono: true })),
  },
  { tone: "ok", items: [{ zh: "ctx.llm", en: "ctx.llm", mono: true }, { zh: "模型适配器", en: "Model adapters" }] },
];

const zh = {
  title: "分层全景",
  desc: "dsh 从上到下分为五层，最底下是 Cordis 框架。点击播放，自上而下认识每一层的职责。",
  layers: [
    { name: "应用层 Application", meaning: "决定“以什么形态使用”" },
    { name: "组合层 Composition", meaning: "决定“装哪些插件”" },
    { name: "能力层 Capabilities", meaning: "agent 能做什么" },
    { name: "核心主干 Core", meaning: "agent 如何运转" },
    { name: "模型层 Model", meaning: "如何调用模型" },
  ],
  base: { name: "Cordis 框架 Cordis", note: "每一层都是挂载在 Cordis 上的插件 / every layer is a plugin mounted on Cordis" },
  steps: [
    { title: "① 应用层 Application", text: "决定“以什么形态使用”：Web UI、Desktop、headless、SDK 或 ACP。" },
    { title: "② 组合层 Composition", text: "决定“装哪些插件”：profile 按顺序列出 bundle，再由 cordis.patch.yml 逐层叠加。" },
    { title: "③ 能力层 Capabilities", text: "决定 agent 能做什么：文件读写、Shell 命令、网络访问、subagent、MCP、skill、上下文压缩。" },
    { title: "④ 核心主干 Core", text: "决定 agent 如何运转：agent-loop 运行轮次与步骤，tools、system-prompt、session、agent、scope 协同工作。" },
    { title: "⑤ 模型层 Model", text: "决定如何调用模型：其他插件通过 ctx.llm 发起请求，由模型适配器对接具体的模型。" },
    { title: "⑥ 一切都是插件", text: "这些层是帮助理解的概念划分，不是严格的代码依赖：每一层都是挂载在 Cordis 框架上的插件。" },
  ],
};
const en = {
  title: "Layered panorama",
  desc: "dsh is split into five layers, with the Cordis framework underneath. Press play and meet each layer from top to bottom.",
  layers: [
    { name: "Application 应用层", meaning: "Decides in what form you use it" },
    { name: "Composition 组合层", meaning: "Decides which plugins get loaded" },
    { name: "Capabilities 能力层", meaning: "What the agent can do" },
    { name: "Core 核心主干", meaning: "How the agent runs" },
    { name: "Model 模型层", meaning: "How models are called" },
  ],
  base: { name: "Cordis framework Cordis 框架", note: "每一层都是挂载在 Cordis 上的插件 / every layer is a plugin mounted on Cordis" },
  steps: [
    { title: "① Application 应用层", text: "Decides in what form you use it: Web UI, Desktop, headless, SDK or ACP." },
    { title: "② Composition 组合层", text: "Decides which plugins get loaded: the profile lists bundles in order, and cordis.patch.yml layers are stacked on top." },
    { title: "③ Capabilities 能力层", text: "What the agent can do: file I/O, shell commands, network access, subagents, MCP, skills, context compaction." },
    { title: "④ Core 核心主干", text: "How the agent runs: agent-loop runs turns and steps, working with tools, system-prompt, session, agent and scope." },
    { title: "⑤ Model 模型层", text: "How models are called: other plugins send requests through ctx.llm, and model adapters talk to concrete models." },
    { title: "⑥ Everything is a plugin", text: "These layers are a conceptual division, not strict code dependencies: every layer is a plugin mounted on the Cordis framework." },
  ],
};

export default function LayeredPanorama() {
  const S = useVizStrings(zh, en);
  const viz = useStepped({ totalSteps: 6, interval: 1800 });
  const step = viz.currentStep;
  const baseActive = step === 5;

  return (
    <VizFrame title={S.title} desc={S.desc}>
      <div className="space-y-1">
        {LAYERS.map((layer, i) => {
          const state: NodeState = baseActive ? "done" : i === step ? "active" : i < step ? "done" : "idle";
          const lit = state !== "idle";
          return (
            <div key={i}>
              <motion.div
                layout
                animate={{ opacity: step > 0 && step < 5 && !lit ? 0.45 : 1 }}
                className={`grid gap-2 rounded-xl border p-2.5 sm:grid-cols-[11rem_1fr] ${
                  state === "active" ? "border-brand-300 bg-brand-50 dark:border-brand-700 dark:bg-brand-950/40" : "border-line bg-surface-2"
                }`}
              >
                <div className="flex items-center gap-2 px-1">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-surface-3 font-mono text-[11px] text-fg-2">{i + 1}</span>
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-fg">{S.layers[i].name}</div>
                    <div className="truncate text-[11px] text-fg-2">{S.layers[i].meaning}</div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {layer.items.map((it, k) => (
                    <FlowNode key={k} label={it.zh === it.en ? it.zh : `${it.zh} ${it.en}`} tone={layer.tone} state={state} mono={it.mono} className="px-2 py-1" />
                  ))}
                </div>
              </motion.div>
              <motion.div animate={{ opacity: step > i ? 1 : 0.25 }} className="flex justify-center py-0.5 text-brand-500">
                <ChevronDown size={14} />
              </motion.div>
            </div>
          );
        })}
        <motion.div
          layout
          className={`rounded-xl border p-3 ${baseActive ? "border-ink-400 bg-surface-3 ring-2 ring-brand-500/25" : "border-line bg-surface-3"}`}
        >
          <div className="text-center text-xs font-semibold text-fg">{S.base.name}</div>
          <AnimatePresence>
            {baseActive && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                <p className="pt-2 text-center text-xs leading-5 text-fg-2">{S.base.note}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
      <div className="mt-4">
        <StepControls viz={viz} steps={S.steps} />
      </div>
    </VizFrame>
  );
}
