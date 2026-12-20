import { motion } from "framer-motion";
import { FlowArrow, FlowNode, StepControls, VizFrame, type NodeState, type Tone } from "./shared";
import { useStepped } from "@/hooks";
import { useVizStrings } from "./useViz";

type St = "PENDING" | "LOADING" | "ACTIVE" | "UNLOADED" | "REMOVED";

const zh = {
  title: "服务依赖决定加载与卸载",
  desc: "配置文件按 X、Y、Z 的顺序列出三个插件，但真正决定加载顺序的是依赖关系。",
  config: "配置文件（简化示意）",
  provides: "提供 provides",
  inject: "注入 inject",
  service: "服务 ctx.llm",
  noProvider: "没有提供方",
  removed: "已从配置中删除",
  line: "配置第 {n} 行",
  states: { PENDING: "PENDING 等待中", LOADING: "LOADING 加载中", ACTIVE: "ACTIVE 已激活", UNLOADED: "UNLOADED 已卸载", REMOVED: "REMOVED 已移除" },
  steps: [
    { title: "全部 PENDING", text: "X 和 Z 都注入了 llm 服务（inject ['llm']），但此刻还没有任何插件提供它，所以 X、Y、Z 全部处于 PENDING。" },
    { title: "Y 最先加载", text: "Y 提供 llm 服务。虽然它在配置文件里排在第二行，却最先被加载：加载顺序由依赖关系决定，与在配置文件中的位置无关。" },
    { title: "ctx.llm 就绪，X 和 Z 变为 ACTIVE", text: "一旦 ctx.llm 可用，依赖它的 X 和 Z 就会被加载。容器会等所有被注入的服务就绪后，才调用插件的 apply。" },
    { title: "Y 被移除，X 和 Z 自动卸载", text: "配置修改后 Y 被删除，它提供的 llm 服务随之消失。依赖该服务的 X 和 Z 会被自动卸载。" },
    { title: "Y 回来，X 和 Z 自动重载", text: "Y 重新提供 llm 服务后，等待中的 X 和 Z 无需人工干预，自动重新加载并回到 ACTIVE。" },
  ],
};
const en = {
  title: "Service dependencies decide loading and unloading",
  desc: "The config file lists three plugins in the order X, Y, Z, but what really decides the load order is the dependency graph.",
  config: "config file (simplified)",
  provides: "provides",
  inject: "inject",
  service: "service ctx.llm",
  noProvider: "no provider",
  removed: "removed from config",
  line: "line {n} of config",
  states: { PENDING: "PENDING", LOADING: "LOADING", ACTIVE: "ACTIVE", UNLOADED: "UNLOADED", REMOVED: "REMOVED" },
  steps: [
    { title: "Everything is PENDING", text: "X and Z inject the llm service, but nothing provides it yet, so X, Y and Z all sit in PENDING." },
    { title: "Y loads first", text: "Y provides llm. Although it is listed second in the config file, it loads first: load order is determined by dependencies, not by position in the file." },
    { title: "ctx.llm is ready: X and Z become ACTIVE", text: "As soon as ctx.llm is available, X and Z load. The container calls a plugin's apply only after all of its injected services are ready." },
    { title: "Y is removed: X and Z unload automatically", text: "After a config change Y is deleted and the llm service disappears. X and Z, which depend on it, are unloaded automatically." },
    { title: "Y returns: X and Z reload automatically", text: "Once Y provides llm again, the waiting X and Z are reloaded automatically and return to ACTIVE, with no manual intervention." },
  ],
};

const PLUGINS = [
  { id: "x", name: "plugin-x", dep: "inject ['llm']" },
  { id: "y", name: "plugin-y", dep: "provides llm" },
  { id: "z", name: "plugin-z", dep: "inject ['llm']" },
] as const;

/** 各步骤下 X / Y / Z 的状态 */
const STATE: Record<St, NodeState> = { PENDING: "idle", LOADING: "active", ACTIVE: "active", UNLOADED: "dim", REMOVED: "dim" };
const TONE: Record<St, Tone> = { PENDING: "ink", LOADING: "brand", ACTIVE: "ok", UNLOADED: "warn", REMOVED: "bad" };
const TABLE: St[][] = [
  ["PENDING", "PENDING", "PENDING"],
  ["PENDING", "ACTIVE", "PENDING"],
  ["ACTIVE", "ACTIVE", "ACTIVE"],
  ["UNLOADED", "REMOVED", "UNLOADED"],
  ["ACTIVE", "ACTIVE", "ACTIVE"],
];

function VArrow({ active, label }: { active: boolean; label: string }) {
  return (
    <div className="flex items-center gap-1.5 py-0.5">
      <div className="flex flex-col items-center">
        <motion.div animate={{ backgroundColor: active ? "#4d6bfe" : "var(--line)" }} className="h-5 w-0.5 rounded" />
        <motion.div animate={{ borderTopColor: active ? "#4d6bfe" : "var(--line)" }} className="h-0 w-0 border-x-[4px] border-t-[5px] border-x-transparent" />
      </div>
      <motion.span animate={{ opacity: active ? 1 : 0.45 }} className="font-mono text-[10px] text-fg-3">
        {label}
      </motion.span>
    </div>
  );
}

export default function DiAssembly() {
  const S = useVizStrings(zh, en);
  const viz = useStepped({ totalSteps: 5, interval: 1800 });
  const step = viz.currentStep;
  const st = TABLE[step];
  const ready = st[1] === "ACTIVE";

  return (
    <VizFrame title={S.title} desc={S.desc}>
      <div className="@container space-y-4">
        <div className="rounded-xl border border-white/10 bg-[#0f1320] p-3 font-mono text-xs text-zinc-200 shadow-sm">
          <div className="mb-1 text-[11px] text-zinc-500">{S.config}</div>
          {PLUGINS.map((p, i) => {
            const gone = st[i] === "REMOVED";
            return (
              <motion.div key={p.id} animate={{ opacity: gone ? 0.35 : 1, x: step === 1 && i === 1 ? 6 : 0 }} className={`flex flex-wrap gap-x-3 leading-6 ${gone ? "line-through" : ""} ${i === 1 && step === 1 ? "text-warn-400" : ""}`}>
                <span className="text-zinc-600">{i + 1}</span>
                <span className="text-zinc-400">- name:</span>
                <span className="text-brand-300">{p.name}</span>
                <span className={p.dep.startsWith("provides") ? "text-ok-400" : "text-violet-400"}>{p.dep}</span>
                {i === 1 && step === 1 && <span className="text-warn-400">← {S.line.replace("{n}", "2")}</span>}
                {gone && <span className="text-bad-400">✗ {S.removed}</span>}
              </motion.div>
            );
          })}
        </div>

        <div className="flex flex-col items-center">
          <div className="flex w-full flex-wrap items-center justify-center gap-2">
            <FlowNode label={PLUGINS[1].name} sub={S.states[st[1]]} tone={TONE[st[1]]} state={STATE[st[1]]} mono />
            <FlowArrow active={ready} label={S.provides} />
            <FlowNode label={S.service} sub={ready ? "ready ✓" : S.noProvider} tone="violet" state={ready ? "active" : "dim"} mono />
          </div>
          <div className="flex w-full flex-wrap items-start justify-center gap-6 @[420px]:gap-16">
            {[0, 2].map((i) => (
              <div key={PLUGINS[i].id} className="flex flex-col items-center">
                <VArrow active={st[i] === "ACTIVE"} label={S.inject} />
                <FlowNode label={PLUGINS[i].name} sub={S.states[st[i]]} tone={TONE[st[i]]} state={STATE[st[i]]} mono />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-4">
        <StepControls viz={viz} steps={S.steps} />
      </div>
    </VizFrame>
  );
}
