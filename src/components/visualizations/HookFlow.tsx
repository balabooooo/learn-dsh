import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Puzzle } from "lucide-react";
import { interpolate } from "@/data/chapters";
import { tokenize } from "@/lib/highlight";
import { VizFrame } from "./shared";
import { useVizStrings } from "./useViz";

const zh = {
  title: "常用 Hook 扩展点",
  desc: "一次 agent 轮次依次经过下面几个阶段。点击时间轴上的 Hook，查看它在哪个阶段触发、能做什么。",
  phases: ["用户输入", "模型请求", "流式响应", "工具调用", "轮次结束"],
  hooks: {
    "pre-step": { name: "agent/pre-step", does: "在模型请求前接受、改写或拒绝输入" },
    request: { name: "agent/request", does: "在一次模型请求前调整控制参数" },
    stream: { name: "llm/stream", does: "包裹模型请求过程" },
    result: { name: "tools/result", does: "观察工具的最终结果" },
    stopping: { name: "agent/turn-stopping", does: "在轮次即将结束时决定是否继续", note: "按顺序执行，没有 next()" },
  },
  fires: "触发时机：{w}",
  before: "在「{p}」之前",
  during: "在「{p}」期间",
  end: "在轮次即将结束时",
  codeTitle: "钩子插件的结构",
  codeComment: "一个普通的 Cordis 插件：监听扩展点",
  codeHandler: "handler 是你编写的处理函数",
  note: "Hook 插件就是一个普通的 Cordis 插件：它监听扩展点来改变系统行为，不需要修改 agent 循环。",
};
type Strings = typeof zh;
type HookId = keyof Strings["hooks"];
interface Slot {
  hook: HookId;
  phase: number;
  when: "before" | "during" | "end";
}

const en: Strings = {
  title: "Common hook extension points",
  desc: "One agent turn passes through the phases below. Click a hook on the timeline to see when it fires and what it can do.",
  phases: ["User input", "Model request", "Streaming response", "Tool calls", "Turn ends"],
  hooks: {
    "pre-step": { name: "agent/pre-step", does: "Accepts, rewrites or rejects the input before the model request" },
    request: { name: "agent/request", does: "Adjusts control parameters before a model request" },
    stream: { name: "llm/stream", does: "Wraps the model request process" },
    result: { name: "tools/result", does: "Observes the final result of tools" },
    stopping: { name: "agent/turn-stopping", does: "Decides whether to continue when the turn is about to end", note: "Runs in order, with no next()" },
  },
  fires: "When it fires: {w}",
  before: "before “{p}”",
  during: "during “{p}”",
  end: "as the turn is about to end",
  codeTitle: "Shape of a hook plugin",
  codeComment: "An ordinary Cordis plugin: listen on the extension point",
  codeHandler: "handler is the function you write",
  note: "A hook plugin is just an ordinary Cordis plugin: it listens on an extension point and changes behaviour without modifying the agent loop.",
};

/** 每个 Hook 钉在时间轴上的位置 */
const SLOTS: Slot[] = [
  { hook: "pre-step", phase: 1, when: "before" },
  { hook: "request", phase: 1, when: "before" },
  { hook: "stream", phase: 2, when: "during" },
  { hook: "result", phase: 3, when: "during" },
  { hook: "stopping", phase: 4, when: "end" },
];
/** 时间轴每一列上显示的 Hook（下标 = 阶段序号） */
const PIN_AT: HookId[] = ["pre-step", "request", "stream", "result", "stopping"];

export default function HookFlow() {
  const S = useVizStrings(zh, en);
  const [sel, setSel] = useState<HookId>("pre-step");
  const slot = SLOTS.find((s) => s.hook === sel)!;
  const hook = S.hooks[sel];
  const when =
    slot.when === "before" ? interpolate(S.before, { p: S.phases[slot.phase] }) : slot.when === "during" ? interpolate(S.during, { p: S.phases[slot.phase] }) : S.end;
  const code = ["export function apply(ctx: Context) {", `  // ${S.codeComment}`, `  ctx.on('${hook.name}', handler)`, "}", `// ${S.codeHandler}`];

  return (
    <VizFrame title={S.title} desc={S.desc}>
      <div className="@container space-y-4">
        <div className="overflow-x-auto rounded-xl border border-line bg-surface-3/60 px-3 pb-4 pt-4">
          <div className="relative mx-auto min-w-[36rem] max-w-[46rem]">
            <div className="grid grid-cols-5">
              {PIN_AT.map((id) => {
                const on = id === sel;
                return (
                  <div key={id} className="flex justify-center">
                    <motion.div animate={on ? { y: [0, -4, 0] } : { y: 0 }} transition={on ? { repeat: Infinity, duration: 1.6, ease: "easeInOut" } : { duration: 0.2 }}>
                      <button
                        onClick={() => setSel(id)}
                        className={`relative rounded-full border px-2 py-0.5 font-mono text-[10px] transition-colors ${
                          on ? "border-brand-500" : "border-line bg-surface-2 text-fg-2 hover:border-brand-400 hover:text-fg"
                        }`}
                      >
                        {on && <motion.span layoutId="hf-pill" className="absolute inset-0 rounded-full bg-brand-500" transition={{ type: "spring", stiffness: 400, damping: 30 }} />}
                        <span className={`relative ${on ? "text-white" : ""}`}>{S.hooks[id].name}</span>
                      </button>
                    </motion.div>
                  </div>
                );
              })}
            </div>
            <div className="grid grid-cols-5">
              {PIN_AT.map((id) => (
                <div key={id} className="flex justify-center">
                  <div className={`h-5 w-px ${id === sel ? "bg-brand-500" : "bg-line"}`} />
                </div>
              ))}
            </div>
            <div className="relative grid grid-cols-5">
              <div className="absolute inset-x-[10%] top-1/2 h-0.5 -translate-y-1/2 bg-line" />
              {S.phases.map((p, i) => {
                const on = PIN_AT[i] === sel;
                return (
                  <div key={p} className="relative flex justify-center">
                    <span className={`h-3 w-3 rounded-full border-2 bg-surface-2 transition-all ${on ? "scale-125 border-brand-500" : "border-ink-400 dark:border-ink-600"}`} />
                  </div>
                );
              })}
            </div>
            <div className="grid grid-cols-5">
              {S.phases.map((p, i) => (
                <div key={p} className={`mt-1.5 px-0.5 text-center text-xs leading-4 ${PIN_AT[i] === sel ? "font-semibold text-fg" : "text-fg-2"}`}>
                  {p}
                </div>
              ))}
            </div>
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={sel}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
            className="grid gap-4 rounded-xl border border-line bg-surface-2 p-4 @xl:grid-cols-2 @xl:items-center"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-brand-500/10 px-2 py-1 font-mono text-xs font-semibold text-brand-700 dark:text-brand-300">{hook.name}</span>
                <span className="text-xs text-fg-3">{interpolate(S.fires, { w: when })}</span>
              </div>
              <p className="mt-2 text-sm leading-6 text-fg">{hook.does}</p>
              {"note" in hook && <p className="mt-1 text-xs text-warn-600 dark:text-warn-400">{hook.note}</p>}
            </div>
            <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0f1320] text-xs">
              <div className="border-b border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] text-zinc-500">{S.codeTitle}</div>
              <pre className="overflow-x-auto p-3 font-mono leading-6">
                {code.map((line, i) => (
                  <span key={i} className="block whitespace-pre">
                    {tokenize(line, "ts").map((t, k) => (
                      <span key={k} className={`tok-${t.type}`}>{t.text}</span>
                    ))}
                  </span>
                ))}
              </pre>
            </div>
          </motion.div>
        </AnimatePresence>

        <p className="flex gap-2 rounded-xl border border-aqua-500/30 bg-aqua-500/[0.07] p-3 text-sm leading-6 text-fg-2">
          <Puzzle size={16} className="mt-1 shrink-0 text-aqua-500" />
          {S.note}
        </p>
      </div>
    </VizFrame>
  );
}
