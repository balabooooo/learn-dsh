import { motion } from "framer-motion";
import { Lightbulb, Timer, TimerOff } from "lucide-react";
import { tokenize } from "@/lib/highlight";
import { FlowNode, StepControls, TermLine, VizFrame, type NodeState } from "./shared";
import { useStepped, useVizStrings } from "./useViz";

const zh = {
  title: "生命周期与效果（已实测）",
  desc: "父插件用 ctx.plugin(heartbeat) 挂载一个子插件；子插件把 setInterval 包在 ctx.effect 里并返回清理函数。700 ms 后父插件调用 fiber.dispose()。点击播放，观察控制台输出。",
  parentSub: "父插件 lifecycle-demo：apply(ctx) 挂载子插件，700 ms 后卸载它",
  child: "子插件：heartbeat",
  timer: "定时器：每 200 ms 一次 tick",
  cleared: "清理函数已运行：clearInterval(timer)",
  console: "控制台输出",
  file: "lifecycle.ts",
  marks: [
    { time: "0 ms", label: "挂载" },
    { time: "200 ms", label: "tick" },
    { time: "400 ms", label: "tick" },
    { time: "600 ms", label: "tick" },
    { time: "700 ms", label: "卸载 + 清理" },
    { time: "随后", label: "disposed" },
  ],
  states: ["ACTIVE", "ACTIVE", "ACTIVE", "ACTIVE", "UNLOADING", "DISPOSED"],
  steps: [
    { title: "0 ms：挂载子插件", text: "父插件调用 ctx.plugin(heartbeat)，子插件的函数立即执行，打印 heartbeat plugin loading；ctx.effect 的回调里创建了每 200 ms 触发一次的定时器。" },
    { title: "200 ms：第一次 tick", text: "setInterval 每 200 ms 触发一次，打印 tick。定时器是在 ctx.effect 的回调里创建的，所以 dsh 知道如何清理它。" },
    { title: "400 ms：第二次 tick", text: "子插件保持 ACTIVE，再次打印 tick。" },
    { title: "600 ms：第三次 tick", text: "第三次打印 tick。父插件注册的 700 ms 定时器即将到期。" },
    { title: "700 ms：卸载，清理函数运行", text: "父插件调用 fiber.dispose()。子插件卸载时，ctx.effect 返回的清理函数被执行：clearInterval(timer)，并打印 heartbeat cleaned up。" },
    { title: "disposed：清理完成", text: "所有清理工作（包括异步清理）完成后 dispose 才结束，随后打印 disposed。此后不会再有 tick。" },
  ],
  point: "教学要点：通过 ctx.effect、ctx.on、ctx.tools.register、ctx.plugin 登记的东西，卸载时会自动清理；自己创建的资源（定时器、连接）必须包在 ctx.effect() 里并返回清理函数。fiber.dispose() 会等待所有清理工作（包括异步清理）完成后才结束。",
};
type Strings = typeof zh;

const en: Strings = {
  title: "Lifecycle and effects (verified)",
  desc: "A parent plugin mounts a child plugin with ctx.plugin(heartbeat). The child wraps setInterval in ctx.effect and returns a cleanup function. After 700 ms the parent calls fiber.dispose(). Press play and watch the console.",
  parentSub: "Parent plugin lifecycle-demo: apply(ctx) mounts the child and unloads it after 700 ms",
  child: "Child plugin: heartbeat",
  timer: "Timer: one tick every 200 ms",
  cleared: "Cleanup ran: clearInterval(timer)",
  console: "Console output",
  file: "lifecycle.ts",
  marks: [
    { time: "0 ms", label: "Mount" },
    { time: "200 ms", label: "tick" },
    { time: "400 ms", label: "tick" },
    { time: "600 ms", label: "tick" },
    { time: "700 ms", label: "Unload + cleanup" },
    { time: "then", label: "disposed" },
  ],
  states: ["ACTIVE", "ACTIVE", "ACTIVE", "ACTIVE", "UNLOADING", "DISPOSED"],
  steps: [
    { title: "0 ms: mount the child plugin", text: "The parent calls ctx.plugin(heartbeat). The child's function runs immediately and prints heartbeat plugin loading; inside its ctx.effect callback it creates a timer that fires every 200 ms." },
    { title: "200 ms: first tick", text: "setInterval fires every 200 ms and prints tick. The timer was created inside a ctx.effect callback, so dsh knows how to clean it up." },
    { title: "400 ms: second tick", text: "The child plugin stays ACTIVE and prints tick again." },
    { title: "600 ms: third tick", text: "tick is printed a third time. The parent's 700 ms timer is about to fire." },
    { title: "700 ms: unload, cleanup runs", text: "The parent calls fiber.dispose(). As the child is unloaded, the cleanup function returned by ctx.effect runs: clearInterval(timer), then it prints heartbeat cleaned up." },
    { title: "disposed: cleanup finished", text: "dispose only completes after all cleanup (including async cleanup) has finished; then disposed is printed. No further ticks happen." },
  ],
  point: "Key point: anything registered through ctx.effect, ctx.on, ctx.tools.register or ctx.plugin is cleaned up automatically on unload. Resources you create yourself (timers, connections) must be wrapped in ctx.effect() with a returned cleanup function. fiber.dispose() waits for all cleanup, including async cleanup, to finish.",
};

const CODE = `function heartbeat(ctx: Context) {
  console.log('heartbeat plugin loading')
  ctx.effect(() => {
    const timer = setInterval(() => console.log('tick'), 200)
    return () => {
      clearInterval(timer)
      console.log('heartbeat cleaned up')
    }
  })
}

export function apply(ctx: Context) {
  const fiber = ctx.plugin(heartbeat)
  ctx.effect(() => {
    const timer = setTimeout(async () => {
      await fiber.dispose()
      console.log('disposed')
    }, 700)
    return () => clearTimeout(timer)
  })
}`.split("\n");
/** 每一步高亮的代码行（0 起始下标） */
const HL: number[][] = [[1, 12], [3], [3], [3], [5, 6, 15], [16]];
const LOGS = ["heartbeat plugin loading", "tick", "tick", "tick", "heartbeat cleaned up", "disposed"];

export default function LifecycleTimeline() {
  const S = useVizStrings(zh, en);
  const viz = useStepped({ totalSteps: S.steps.length, interval: 1800 });
  const step = viz.currentStep;
  const hl = HL[step];
  const n = S.marks.length;
  const childState: NodeState = step >= 5 ? "dim" : "active";
  const timerOn = step <= 3;

  return (
    <VizFrame title={S.title} desc={S.desc}>
      <div className="@container space-y-4">
        <div className="grid gap-4 @xl:grid-cols-2">
          <div className="rounded-xl border border-line bg-surface-3/60 p-3">
            <FlowNode label="lifecycle-demo" sub={S.parentSub} tone="ink" state={step === 4 ? "active" : "idle"} mono />
            <div className="my-1 flex items-center justify-center gap-2 text-[11px] text-fg-3">
              <span className="h-3 w-px bg-line" />
              {S.child}
            </div>
            <FlowNode label="heartbeat" sub={<span className="font-mono">{S.states[step]}</span>} tone="brand" state={childState} mono />
            <motion.div
              key={timerOn ? "on" : "off"}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className={`mt-3 flex items-center gap-2 rounded-lg border px-3 py-1.5 text-[11px] ${
                timerOn
                  ? "border-brand-300 bg-brand-50 text-brand-700 dark:border-brand-700 dark:bg-brand-950/50 dark:text-brand-200"
                  : "border-line bg-surface-2 text-fg-2"
              }`}
            >
              {timerOn ? <Timer size={13} className="animate-pulse-soft" /> : <TimerOff size={13} />}
              {timerOn ? S.timer : S.cleared}
            </motion.div>
          </div>

          <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0f1320] font-mono text-xs">
            <div className="border-b border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] text-zinc-500">{S.console}</div>
            <div className="min-h-[10rem] space-y-0.5 p-3">
              {LOGS.slice(0, step + 1).map((t, i) => (
                <TermLine key={`${i}-${t}`} text={t} tone={i === 0 || t === "disposed" ? "brand" : t === "tick" ? "plain" : "ok"} />
              ))}
            </div>
          </div>
        </div>

        <div className="px-1 pt-4">
          <div className="relative">
            <div className="absolute top-[7px] h-0.5 bg-line" style={{ left: `${100 / (2 * n)}%`, right: `${100 / (2 * n)}%` }} />
            <motion.div
              className="absolute top-[7px] h-0.5 bg-brand-500"
              initial={false}
              animate={{ width: `${(step * 100) / n}%` }}
              transition={{ type: "spring", stiffness: 120, damping: 22 }}
              style={{ left: `${100 / (2 * n)}%` }}
            />
            <div className="relative grid" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
              {S.marks.map((m, i) => {
                const on = i === step;
                const past = i < step;
                return (
                  <button key={i} onClick={() => viz.goTo(i)} className="flex flex-col items-center gap-1 px-0.5">
                    <span
                      className={`h-4 w-4 rounded-full border-2 bg-surface-2 transition-colors ${
                        on ? "scale-125 border-brand-500" : past ? "border-brand-300 dark:border-brand-700" : "border-line"
                      }`}
                    />
                    <span className={`font-mono text-[10px] ${on ? "text-brand-600 dark:text-brand-300" : "text-fg-3"}`}>{m.time}</span>
                    <span className="text-center text-[11px] leading-4 text-fg-2">{m.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0f1320] text-xs">
          <div className="border-b border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[11px] text-zinc-500">{S.file}</div>
          <pre className="overflow-x-auto p-3 font-mono leading-6">
            {CODE.map((line, i) => (
              <motion.div
                key={i}
                initial={false}
                animate={{ backgroundColor: hl.includes(i) ? "rgba(77, 107, 254, 0.18)" : "rgba(77, 107, 254, 0)" }}
                className="flex rounded"
              >
                <span className="w-7 shrink-0 select-none pr-3 text-right text-zinc-600">{i + 1}</span>
                <span className="whitespace-pre">
                  {line ? tokenize(line, "ts").map((t, k) => (
                    <span key={k} className={`tok-${t.type}`}>{t.text}</span>
                  )) : " "}
                </span>
              </motion.div>
            ))}
          </pre>
        </div>

        <p className="flex gap-2 rounded-xl border border-aqua-500/30 bg-aqua-500/[0.07] p-3 text-sm leading-6 text-fg-2">
          <Lightbulb size={16} className="mt-1 shrink-0 text-aqua-500" />
          {S.point}
        </p>
        <StepControls viz={viz} steps={S.steps} />
      </div>
    </VizFrame>
  );
}
