import { AnimatePresence, motion } from "framer-motion";
import { Link2Off, Lock, PackageCheck } from "lucide-react";
import { tokenize } from "@/lib/highlight";
import { FlowArrow, FlowNode, StepControls, VizFrame } from "./shared";
import type { NodeState } from "./shared";
import { useStepped, useVizStrings } from "./useViz";

const zh = {
  title: "传统直接引用 vs 插件容器",
  desc: "左边：模块之间直接 import，紧紧绑在一起。右边：dsh 的插件只和 Context 容器打交道，由容器按依赖关系装配。",
  left: "传统写法：直接引用",
  right: "插件写法：通过容器连接",
  modA: "模块 A",
  modB: "模块 B",
  modB2: "模块 B′（新实现）",
  direct: "直接 import 并调用",
  tight: "紧耦合",
  editA: "想替换 B？必须打开 A，修改它的 import。",
  plugB: "插件 B：我提供 tools",
  plugB2: "插件 B₂：也提供 tools",
  box: "Context 容器：按依赖关系装配",
  plugA: "插件 A：我需要 tools",
  noImport: "A 和 B 的代码互不引用，只认识容器。",
  provide: "注册 provide",
  inject: "注入 inject",
  ready: "容器把就绪的 tools 服务注入给 A——这就是依赖注入。",
  unchanged: "换了一个提供者，A 一行都不用改。",
  analogy: "类比：PyTorch 的模块注册机制 / Flask 扩展。dsh 更进一步——下面这些全都是插件：",
  chips: ["agent 循环", "模型调用", "工具注册表", "会话存储"],
  steps: [
    {
      title: "传统写法：A 直接 import B",
      text: "模块 A 写死 import { tool } from './b'，然后直接调用 B。写起来简单，但 A 从此「认识」了 B。",
    },
    {
      title: "换掉 B，必须修改 A",
      text: "A 和 B 紧紧绑在一起（紧耦合）。想换一个实现？只能打开 A 的源码，修改它的 import。",
    },
    {
      title: "插件写法：互不引用",
      text: "插件 A 和插件 B 的代码里都没有对方的 import。它们只和 Context 容器打交道，所以彼此可以完全不知道对方的存在。",
    },
    {
      title: "B 向容器注册 tools 服务",
      text: "插件 B 向 Context 容器声明：我提供 tools 服务。服务是挂在 ctx 上的具名能力，例如 ctx.tools。",
    },
    {
      title: "A 声明 inject，容器负责注入",
      text: "插件 A 写 inject = ['tools']。容器等 tools 服务就绪后，把它注入给 A——这就是依赖注入。",
    },
    {
      title: "换一个提供者，A 不用改",
      text: "把 B 换成另一个也提供 tools 的插件，A 一行都不用改。就像 PyTorch 的模块注册或 Flask 扩展——但 dsh 更进一步：agent 循环、模型调用、工具注册表、会话存储全都是插件。",
    },
  ],
};

const en = {
  title: "Traditional direct import vs plugin container",
  desc: "Left: modules import each other directly and end up tightly bound. Right: dsh plugins talk only to the Context container, which assembles them by dependency.",
  left: "Traditional: direct import",
  right: "Plugin way: connected via the container",
  modA: "Module A",
  modB: "Module B",
  modB2: "Module B′ (new impl.)",
  direct: "direct import + call",
  tight: "Tight coupling",
  editA: "Replace B? You must open A and edit its import.",
  plugB: "Plugin B: I provide tools",
  plugB2: "Plugin B₂: provides tools too",
  box: "Context container: assembles by dependency",
  plugA: "Plugin A: I need tools",
  noImport: "A and B never import each other; each knows only the container.",
  provide: "provide",
  inject: "inject",
  ready: "The container injects the ready tools service into A — this is dependency injection.",
  unchanged: "Another provider, and A needs no change.",
  analogy: "Like PyTorch module registries / Flask extensions — but dsh goes further. ALL of these are plugins:",
  chips: ["agent loop", "model calls", "tool registry", "session store"],
  steps: [
    {
      title: "Traditional: A imports B directly",
      text: "Module A hardcodes import { tool } from './b' and calls B directly. Simple to write — but A now \"knows\" B.",
    },
    {
      title: "Replacing B means editing A",
      text: "A and B are tightly bound (tight coupling). Want a different implementation? You must open A's source and change its import.",
    },
    {
      title: "Plugin way: neither references the other",
      text: "Neither plugin A nor plugin B imports the other. Both talk only to the Context container, so they can be completely unaware of each other.",
    },
    {
      title: "B registers the tools service",
      text: "Plugin B declares on the Context container: I provide the tools service. A service is a named capability on ctx, e.g. ctx.tools.",
    },
    {
      title: "A declares inject; the container injects",
      text: "Plugin A declares inject = ['tools']. The container waits until the tools service is ready, then injects it into A — this is dependency injection.",
    },
    {
      title: "Swap in another provider — A needs no change",
      text: "Replace B with another plugin that also provides tools: A needs no change. Like PyTorch module registries or Flask extensions — but dsh goes further: the agent loop, model calls, tool registry and session store are ALL plugins.",
    },
  ],
};

const A_CODE = ['import { tool } from "./b"', "tool()"];

function VArrow({ active, label, color }: { active: boolean; label: string; color: "brand" | "ok" | "bad" | "ink" }) {
  return (
    <div className="relative flex h-12 items-center justify-center">
      <FlowArrow dir="down" active={active} color={color} />
      <span className="absolute left-[calc(50%+16px)] whitespace-nowrap text-[10px] text-fg-3">{label}</span>
    </div>
  );
}

export default function PluginVsTraditional() {
  const S = useVizStrings(zh, en);
  const viz = useStepped({ totalSteps: 6, interval: 1800 });
  const s = viz.currentStep;

  const aSt: NodeState = s <= 1 ? "active" : "done";
  const bSt: NodeState = s === 1 ? "dim" : s === 0 ? "active" : "done";
  const pB: NodeState = s < 2 ? "idle" : s >= 4 ? "done" : "active";
  const box: NodeState = s < 3 ? "idle" : s === 5 ? "done" : "active";
  const pA: NodeState = s < 2 || s === 3 ? "idle" : s === 5 ? "done" : "active";
  const status = s === 2 ? "noImport" : s === 4 ? "ready" : s === 5 ? "unchanged" : "";

  return (
    <VizFrame title={S.title} desc={S.desc}>
      <div className="grid gap-3 md:grid-cols-2">
        {/* 左：传统写法 */}
        <motion.div animate={{ opacity: s >= 2 ? 0.45 : 1 }} className="rounded-xl border border-line bg-surface-3 p-3">
          <div className="mb-3 text-xs font-semibold text-fg-2">{S.left}</div>
          <div className="flex items-center justify-center gap-1">
            <FlowNode label={S.modA} tone="ink" state={aSt} />
            <div className="flex flex-col items-center px-1">
              <span className="mb-3 whitespace-nowrap text-[10px] text-fg-3">{S.direct}</span>
              <FlowArrow active={s <= 1} color={s === 1 ? "bad" : "brand"} />
            </div>
            <FlowNode label={s === 1 ? S.modB2 : S.modB} tone={s === 1 ? "bad" : "ink"} state={bSt} />
          </div>
          <pre className="mt-3 overflow-x-auto rounded-lg bg-[#0f1320] p-3 font-mono text-xs leading-5 text-zinc-200">
            {A_CODE.map((line) => (
              <div key={line}>
                {tokenize(line, "ts").map((t, i) => (
                  <span key={i} className={`tok-${t.type}`}>{t.text}</span>
                ))}
              </div>
            ))}
          </pre>
          <AnimatePresence>
            {s === 1 && (
              <motion.div
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-bad-600 dark:text-bad-400"
              >
                <span className="flex items-center gap-1 rounded bg-bad-500/10 px-1.5 py-0.5 font-semibold">
                  <Lock size={11} />
                  {S.tight}
                </span>
                <span>{S.editA}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* 右：插件写法 */}
        <div className="rounded-xl border border-line bg-surface-3 p-3">
          <div className="mb-3 text-xs font-semibold text-fg-2">{S.right}</div>
          <div className="flex flex-col items-center">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={s === 5 ? "b2" : "b"} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}>
                <FlowNode
                  label={s === 5 ? S.plugB2 : S.plugB}
                  sub="ctx.tools"
                  tone={s === 5 ? "aqua" : "ok"}
                  state={pB}
                  className={s === 5 ? "max-w-[220px]" : ""}
                />
              </motion.div>
            </AnimatePresence>
            <VArrow active={s >= 3} label={S.provide} color="ok" />
            <FlowNode label={S.box} tone="brand" state={box} className="max-w-[240px]" />
            <VArrow active={s >= 4} label={S.inject} color="brand" />
            <FlowNode label={S.plugA} sub="inject = ['tools']" tone="violet" state={pA} />
          </div>
          <div className="mt-1 flex min-h-5 items-center justify-center text-center text-[11px] leading-4 text-fg-2">
            <AnimatePresence mode="wait" initial={false}>
              {status && (
                <motion.div key={status} initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-1">
                  {status === "noImport" ? <Link2Off size={12} /> : <PackageCheck size={12} className="text-ok-500" />}
                  <span className={status === "noImport" ? "" : "font-semibold text-ok-600 dark:text-ok-400"}>{S[status]}</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* 类比收尾 */}
        <AnimatePresence>
          {s === 5 && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="rounded-xl border border-ok-500/40 bg-ok-500/10 p-3 md:col-span-2"
            >
              <div className="text-xs font-semibold text-ok-600 dark:text-ok-400">{S.analogy}</div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {S.chips.map((c, i) => (
                  <motion.span
                    key={c}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.15 * i }}
                    className="rounded-md border border-ok-500/40 bg-surface-2 px-2 py-0.5 text-[11px] text-fg"
                  >
                    {c}
                  </motion.span>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="mt-4">
        <StepControls viz={viz} steps={S.steps} />
      </div>
    </VizFrame>
  );
}
