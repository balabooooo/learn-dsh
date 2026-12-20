import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FlowArrow, FlowNode, VizFrame, type NodeState } from "./shared";
import { useVizStrings } from "./useViz";

type Mode = "emit" | "parallel" | "serial" | "bail" | "waterfall";
type LState = "idle" | "running" | "done" | "skipped";
const ORDER: Mode[] = ["emit", "parallel", "serial", "bail", "waterfall"];
const TICKS: Record<Mode, number> = { emit: 3, parallel: 6, serial: 5, bail: 5, waterfall: 7 };
const MS: Record<Mode, number> = { emit: 420, parallel: 480, serial: 520, bail: 240, waterfall: 520 };

/** 第 i 个监听器在时刻 t 的状态 */
function listener(mode: Mode, i: number, t: number): LState {
  if (t < 1) return "idle";
  if (mode === "emit") return t < 2 ? "running" : "done";
  if (mode === "parallel") return t >= 3 + i ? "done" : "running";
  if (mode === "serial" || mode === "bail") {
    if (i === 0) return t < 2 ? "running" : "done";
    if (i === 1) return t < 3 ? "idle" : t < 4 ? "running" : "done";
    return t < 4 ? "idle" : "skipped";
  }
  const start = 1 + i * 2;
  return t < start ? "idle" : t < start + 1 ? "running" : "done";
}

/** 发布方：空转 → 分发 → 等待 → 完成 */
function publisher(mode: Mode, t: number): "idle" | "sending" | "waiting" | "done" {
  if (t < 1) return "idle";
  if (mode === "emit") return t < 2 ? "sending" : "done";
  if (mode === "parallel") return t < 2 ? "sending" : t < 6 ? "waiting" : "done";
  if (mode === "waterfall") return t < 2 ? "sending" : t < 7 ? "waiting" : "done";
  return t < 2 ? "sending" : t < 4 ? "waiting" : "done";
}

const NODE: Record<LState, NodeState> = { idle: "idle", running: "active", done: "done", skipped: "dim" };

const zh = {
  title: "五种事件分发方式",
  desc: "发布方不需要知道谁在监听。点击标签切换分发方式，再点一次可重放动画。",
  publisher: "发布方",
  listeners: ["监听器 A", "监听器 B", "监听器 C"],
  pubState: { idle: "待命", sending: "分发中…", waiting: "等待中…", done: "拿到结果 ✓" },
  tabs: { emit: "通知类消息", parallel: "多个观察者", serial: "需要确定答案", bail: "轻量检查", waterfall: "拦截与策略" },
  captions: {
    emit: "同步广播，不关心返回值。",
    parallel: "所有监听器并发执行，发布方一起等待它们全部完成。",
    serial: "按注册顺序逐个执行并等待，遇到有效返回值即停止。",
    bail: "serial 的同步版本：同样逐个执行、遇到有效返回值即停，但不等待异步结果。",
    waterfall: "环绕式中间件：每个监听器可以调用 next() 把处理权交给下一个；不调用就到此为止。",
  },
  subs: {
    emit: ["收到通知", "收到通知", "收到通知"],
    parallel: ["并发执行", "并发执行", "并发执行"],
    serial: ["无有效返回值 → 继续", "返回有效值 → 停止", "不再执行"],
    bail: ["同步返回，无有效值", "同步返回有效值 → 停止", "不再执行"],
    waterfall: ["调用 next()", "调用 next()", "给出最终结果"],
  },
};
const en: typeof zh = {
  title: "Five ways to dispatch an event",
  desc: "The publisher does not need to know who is listening. Click a tab to switch dispatch mode; click it again to replay.",
  publisher: "Publisher",
  listeners: ["Listener A", "Listener B", "Listener C"],
  pubState: { idle: "idle", sending: "dispatching…", waiting: "waiting…", done: "got result ✓" },
  tabs: { emit: "notifications", parallel: "many observers", serial: "definite answers", bail: "lightweight checks", waterfall: "intercept & policy" },
  captions: {
    emit: "Synchronous broadcast; return values are ignored.",
    parallel: "All listeners run concurrently, and the publisher waits for all of them together.",
    serial: "Listeners run one by one in registration order and are awaited; it stops at the first valid return value.",
    bail: "The synchronous version of serial: same one-by-one order and early stop, but without awaiting async results.",
    waterfall: "Surrounding middleware: each listener may call next() to pass control to the next one; not calling it ends the chain here.",
  },
  subs: {
    emit: ["notified", "notified", "notified"],
    parallel: ["concurrent", "concurrent", "concurrent"],
    serial: ["no valid value → continue", "valid value → stop", "never runs"],
    bail: ["sync: no valid value", "sync: valid value → stop", "never runs"],
    waterfall: ["calls next()", "calls next()", "gives final result"],
  },
};

export default function EventDispatch() {
  const S = useVizStrings(zh, en);
  const [mode, setMode] = useState<Mode>("waterfall");
  const [run, setRun] = useState(0);
  const [tick, setTick] = useState(0);
  const ms = MS[mode];

  useEffect(() => {
    setTick(0);
    const timers = Array.from({ length: TICKS[mode] }, (_, k) => setTimeout(() => setTick(k + 1), (k + 1) * ms));
    return () => timers.forEach(clearTimeout);
  }, [mode, run, ms]);

  const ls = [0, 1, 2].map((i) => listener(mode, i, tick));
  const pub = publisher(mode, tick);

  return (
    <VizFrame title={S.title} desc={S.desc}>
      <div className="@container">
        <div className="flex flex-wrap gap-1.5">
          {ORDER.map((m) => (
            <button
              key={m}
              onClick={() => {
                if (m === mode) setRun((r) => r + 1);
                else setMode(m);
              }}
              className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-xs transition-colors ${
                m === mode ? "border-brand-500 bg-brand-500 text-white" : "border-line bg-surface-2 text-fg-2 hover:border-brand-300 hover:text-fg"
              }`}
            >
              {m}
              <span className={`hidden font-sans text-[11px] @md:inline ${m === mode ? "opacity-90" : "text-fg-3"}`}>{S.tabs[m]}</span>
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.p key={mode} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-3 text-xs leading-5 text-fg-2">
            <span className="font-mono font-semibold text-brand-600 dark:text-brand-300">{mode}</span> — {S.captions[mode]}
          </motion.p>
        </AnimatePresence>

        <div className="mt-4 flex items-center gap-2">
          <div className="w-[92px] shrink-0">
            <FlowNode label={S.publisher} sub={S.pubState[pub]} tone="brand" state={pub === "idle" ? "idle" : pub === "done" ? "done" : "active"} />
          </div>
          <div className="flex shrink-0 flex-col gap-2">
            {[0, 1, 2].map((i) => (
              <FlowArrow key={i} active={ls[i] === "running"} />
            ))}
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            {[0, 1, 2].map((i) => (
              <div key={i} className="space-y-1">
                <FlowNode
                  label={`${S.listeners[i]}`}
                  sub={ls[i] === "idle" ? "…" : S.subs[mode][i]}
                  tone={ls[i] === "skipped" ? "ink" : ls[i] === "done" ? "ok" : ls[i] === "running" ? "aqua" : "ink"}
                  state={NODE[ls[i]]}
                  className="w-full"
                />
                {ls[i] === "running" && (
                  <motion.div key={`${mode}-${run}-${i}`} initial={{ width: "0%" }} animate={{ width: "100%" }} transition={{ duration: ms / 1000 }} className="h-0.5 rounded bg-aqua-400" />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </VizFrame>
  );
}
