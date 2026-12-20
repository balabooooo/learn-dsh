import { LayoutGroup, motion } from "framer-motion";
import { useState } from "react";
import { AlertTriangle, ArrowDown, ArrowUp } from "lucide-react";
import { StepControls, TermLine, VizFrame } from "./shared";
import { useStepped, useVizStrings } from "./useViz";

const zh = {
  title: "waterfall 瀑布式事件（已实测）",
  desc: "ctx.waterfall('demo/transform', input, fallback) 让监听器依次处理：每个监听器可以调用 next() 把处理权交给下一个。点选一个输入，播放观察调用如何向下传递、结果如何向上返回。",
  caller: "调用方",
  l1: "监听器 1",
  l2: "监听器 2",
  terminal: "终端处理函数",
  iron: "铁律：只做观察或记录的监听器必须调用 next()，否则会无意中截断后续所有处理。",
  console: "控制台输出",
  pick: "选择输入",
  steps: {
    hello: [
      { title: "发出调用", text: "调用方执行 ctx.waterfall('demo/transform', 'hello', fallback)，输入 'hello' 进入第一个监听器。" },
      { title: "监听器 1 调用 next()", text: "监听器 1 先运行：它执行 await next()，把处理权交给下一个监听器，自己等待结果。" },
      { title: "监听器 2 调用 next()，到达终端", text: "输入 'hello' 不包含 blocked，所以监听器 2 返回 next()。后面没有更多监听器，于是调用时传入的终端处理函数运行，原样返回 'hello'。" },
      { title: "结果回到监听器 2", text: "终端处理函数的返回值 'hello' 回到监听器 2，它把这个结果原样交给上游。" },
      { title: "结果回到监听器 1", text: "监听器 1 的 await next() 拿到 'hello'，执行 toUpperCase()，得到 'HELLO'。" },
      { title: "得到最终结果", text: "监听器 1 的返回值就是这次 waterfall 的最终结果，控制台打印 HELLO。" },
    ],
    blocked: [
      { title: "发出调用", text: "调用方执行 ctx.waterfall('demo/transform', 'blocked words', fallback)，输入进入第一个监听器。" },
      { title: "监听器 1 调用 next()", text: "监听器 1 调用 await next()，把输入 'blocked words' 交给监听器 2。" },
      { title: "监听器 2 不调用 next()", text: "输入包含 blocked：监听器 2 直接返回替换消息 '** blocked **'，不再调用 next()，终端处理函数不会运行。" },
      { title: "替换消息回到监听器 1", text: "因为监听器 2 没有继续向下，它的返回值直接成为监听器 1 中 next() 的结果。" },
      { title: "监听器 1 转成大写", text: "监听器 1 拿到 '** blocked **'，执行 toUpperCase()，得到 '** BLOCKED **'。" },
      { title: "得到最终结果", text: "最终结果是 '** BLOCKED **'，控制台打印。后面的处理全部被监听器 2 截断。" },
    ],
  },
};
type Strings = typeof zh;
type Input = keyof Strings["steps"];
interface Pos {
  row: number;
  dir: "down" | "up";
  text: string;
}

const en: Strings = {
  title: "Waterfall events (verified)",
  desc: "ctx.waterfall('demo/transform', input, fallback) lets listeners process the call one after another: each may call next() to pass control to the next listener. Pick an input and play to watch the call go down and the result come back up.",
  caller: "Caller",
  l1: "Listener 1",
  l2: "Listener 2",
  terminal: "Terminal handler",
  iron: "Iron rule: a listener that only observes or logs MUST call next(), otherwise it silently truncates all later processing.",
  console: "Console output",
  pick: "Pick an input",
  steps: {
    hello: [
      { title: "The call is emitted", text: "The caller runs ctx.waterfall('demo/transform', 'hello', fallback). The input 'hello' enters the first listener." },
      { title: "Listener 1 calls next()", text: "Listener 1 runs first: it awaits next(), handing control to the next listener while it waits for the result." },
      { title: "Listener 2 calls next() and the terminal is reached", text: "'hello' does not contain blocked, so listener 2 returns next(). No listener is left, so the terminal handler passed to the call runs and returns 'hello' unchanged." },
      { title: "The result returns to listener 2", text: "The terminal handler's return value 'hello' comes back to listener 2, which passes it upstream unchanged." },
      { title: "The result returns to listener 1", text: "Listener 1's await next() receives 'hello' and calls toUpperCase(), producing 'HELLO'." },
      { title: "The final result", text: "Listener 1's return value is the final result of the waterfall; the console prints HELLO." },
    ],
    blocked: [
      { title: "The call is emitted", text: "The caller runs ctx.waterfall('demo/transform', 'blocked words', fallback). The input enters the first listener." },
      { title: "Listener 1 calls next()", text: "Listener 1 calls await next(), passing the input 'blocked words' to listener 2." },
      { title: "Listener 2 does NOT call next()", text: "The input contains blocked: listener 2 returns the replacement '** blocked **' without calling next(), so the terminal handler never runs." },
      { title: "The replacement returns to listener 1", text: "Because listener 2 did not pass control down, its return value becomes the result of next() inside listener 1." },
      { title: "Listener 1 uppercases it", text: "Listener 1 receives '** blocked **' and calls toUpperCase(), producing '** BLOCKED **'." },
      { title: "The final result", text: "The final result is '** BLOCKED **', which the console prints. Listener 2 truncated everything downstream." },
    ],
  },
};

const POS: Record<Input, Pos[]> = {
  hello: [
    { row: 0, dir: "down", text: "'hello'" },
    { row: 1, dir: "down", text: "'hello'" },
    { row: 3, dir: "up", text: "'hello'" },
    { row: 2, dir: "up", text: "'hello'" },
    { row: 1, dir: "up", text: "'HELLO'" },
    { row: 0, dir: "up", text: "'HELLO'" },
  ],
  blocked: [
    { row: 0, dir: "down", text: "'blocked words'" },
    { row: 1, dir: "down", text: "'blocked words'" },
    { row: 2, dir: "up", text: "'** blocked **'" },
    { row: 1, dir: "up", text: "'** blocked **'" },
    { row: 1, dir: "up", text: "'** BLOCKED **'" },
    { row: 0, dir: "up", text: "'** BLOCKED **'" },
  ],
};
const L1 = "const downstream = await next()\nreturn downstream.toUpperCase()";
const L2 = "if (input.includes('blocked'))\n  return '** blocked **'\nreturn next()";
const spring = { type: "spring", stiffness: 300, damping: 26 } as const;

export default function Waterfall() {
  const S = useVizStrings(zh, en);
  const viz = useStepped({ totalSteps: 6, interval: 1700 });
  const [input, setInput] = useState<Input>("hello");
  const value = input === "hello" ? "hello" : "blocked words";
  const pos = POS[input][viz.currentStep];
  const last = viz.currentStep === 5;
  const call = `ctx.waterfall('demo/transform', '${value}', fallback)`;
  const rows = [
    { title: S.caller, sub: call },
    { title: S.l1, sub: L1 },
    { title: S.l2, sub: L2 },
    { title: S.terminal, sub: "async () => input" },
  ];

  return (
    <VizFrame title={S.title} desc={S.desc}>
      <div className="@container space-y-4">
        <p className="flex gap-2 rounded-xl border border-warn-500/30 bg-warn-500/[0.07] p-3 text-sm leading-6 text-warn-600 dark:text-warn-400">
          <AlertTriangle size={16} className="mt-1 shrink-0" />
          {S.iron}
        </p>

        <div className="flex flex-wrap items-center gap-1.5 text-xs text-fg-3">
          <span className="mr-1">{S.pick}</span>
          {(["hello", "blocked"] as Input[]).map((k) => (
            <button
              key={k}
              onClick={() => {
                setInput(k);
                viz.reset();
              }}
              className={`rounded-lg border px-2.5 py-1 font-mono transition-colors ${
                input === k ? "border-brand-400 bg-brand-500/10 text-brand-700 dark:border-brand-600 dark:text-brand-200" : "border-line bg-surface-2 text-fg hover:border-brand-300"
              }`}
            >
              '{k === "hello" ? "hello" : "blocked words"}'
            </button>
          ))}
        </div>

        <div className="grid gap-4 @xl:grid-cols-[1fr_auto]">
          <LayoutGroup id="wf">
            <div className="relative pl-5">
              <div className="absolute bottom-4 left-[5px] top-4 w-px bg-line" />
              {rows.map((r, i) => {
                const here = pos.row === i;
                return (
                  <div key={i} className="relative mb-2">
                    <span
                      className={`absolute -left-5 top-3.5 h-3 w-3 rounded-full border-2 bg-surface-2 transition-all ${
                        here ? "scale-125 border-brand-500" : pos.row > i ? "border-ok-500" : "border-line"
                      }`}
                    />
                    <div
                      className={`flex flex-wrap items-center gap-x-3 gap-y-1 overflow-hidden rounded-xl border px-3 py-2 transition-colors ${
                        here ? "border-brand-400 bg-brand-50 dark:border-brand-600 dark:bg-brand-950/40" : "border-line bg-surface-2"
                      }`}
                    >
                      <div className="min-w-0 flex-1 basis-48">
                        <div className="text-xs font-semibold text-fg">{r.title}</div>
                        <pre className="overflow-x-auto font-mono text-[11px] leading-5 text-fg-2">
                          <span className="whitespace-pre">{r.sub}</span>
                        </pre>
                      </div>
                      {here && (
                        <div className="flex h-7 shrink-0 items-center">
                          <motion.div
                            layoutId="wf-token"
                            transition={spring}
                            className={`flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-1 font-mono text-[11px] text-white shadow ${
                              pos.dir === "down" ? "bg-brand-500" : "bg-ok-500"
                            }`}
                          >
                            {pos.dir === "down" ? <ArrowDown size={11} className="shrink-0" /> : <ArrowUp size={11} className="shrink-0" />}
                            {pos.text}
                          </motion.div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </LayoutGroup>

          <div className="w-full overflow-hidden rounded-xl border border-white/10 bg-[#0f1320] font-mono text-xs @xl:w-64">
            <div className="border-b border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] text-zinc-500">{S.console}</div>
            <div className="space-y-0.5 p-3">
              <TermLine prompt="$" text={call} />
              {last && <TermLine text={input === "hello" ? "HELLO" : "** BLOCKED **"} tone="ok" />}
            </div>
          </div>
        </div>
        <StepControls viz={viz} steps={S.steps[input]} />
      </div>
    </VizFrame>
  );
}
