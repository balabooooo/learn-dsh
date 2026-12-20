import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { GitBranch, RotateCcw, Terminal } from "lucide-react";
import { StepControls, VizFrame } from "./shared";
import { useStepped } from "@/hooks";
import { useVizStrings } from "./useViz";

type Role = "turn" | "user" | "assistant" | "call" | "tool";
const ROLES: Role[] = ["turn", "user", "assistant", "call", "tool", "turn"];
const FORK_AT = 3;

const zh = {
  title: "会话日志：事件溯源",
  desc: "会话日志是一个仅追加的事件列表，每一行记录一件已发生的事实。点击播放，看日志逐行增长，右侧的上下文如何从日志中重建。",
  file: "sessions/session.v4.jsonl",
  log: "会话日志 · 仅追加",
  ctx: "模型看到的上下文",
  rebuilt: "从日志重建",
  empty: "（日志为空，上下文也为空）",
  roles: { user: "user", assistant: "assistant", tool: "tool", call: "工具调用" },
  lines: [
    { type: "turn/start", rest: "" },
    { type: "user/message", rest: ',"text":"列出 src/ 下的文件"' },
    { type: "assistant/message", rest: ',"text":"我来运行 ls。"' },
    { type: "tool/call", rest: ',"name":"bash","args":{"cmd":"ls src/"}' },
    { type: "tool/result", rest: ',"output":"main.ts\\nutils.ts"' },
    { type: "turn/end", rest: "" },
  ],
  cards: { user: "列出 src/ 下的文件", assistant: "我来运行 ls。", call: "→ bash: ls src/", tool: "main.ts\nutils.ts" },
  steps: [
    { title: "追加一行：turn/start", text: "一个 turn 开始。日志里新增一行，记录“轮次开始了”这个事实。" },
    { title: "追加一行：user/message", text: "用户发了一条消息。右侧的上下文随即多出这条用户消息——它是从日志重建出来的。" },
    { title: "追加一行：assistant/message", text: "助手回复了，并带有一个工具调用。上下文里多了一条 assistant 消息。" },
    { title: "追加一行：tool/call", text: "调用了某个工具。这一行挂在刚才那条 assistant 消息上，记下模型要求调用什么。" },
    { title: "追加一行：tool/result", text: "工具返回了结果。上下文里多出一条工具结果，下一次请求模型时它就能看到。" },
    { title: "追加一行：turn/end", text: "轮次结束。日志的每一行都是已发生的事实；模型可见的内容，都来自这份日志。" },
  ],
  resume: "中断后恢复 Resume",
  fork: "分叉 Fork",
  exit: "退出演示",
  resumeNote: "重新回放日志 → 上下文恢复为中断前的样子",
  forkNote: "从第 3 行分叉出新会话：前 3 行被复制，之后可以走上不同的后续",
  newSession: "新会话",
  copied: "（复制自原日志）",
  copiedTag: "分叉点",
  forkNew: '{"type":"user/message","text":"…"}',
  principle: "模型可见，就意味着已记录。",
  principleSub: "每一次发给模型的请求都必须能够从日志重建；任何新的、模型可见的输入，都必须对应一个会话事件。",
};
const en: typeof zh = {
  title: "Session log: event sourcing",
  desc: "The session log is an append-only list of events; each line records one fact that happened. Press play to watch the log grow line by line while the context on the right is rebuilt from it.",
  file: "sessions/session.v4.jsonl",
  log: "Session log · append-only",
  ctx: "What the model sees",
  rebuilt: "rebuilt from the log",
  empty: "(the log is empty, so the context is empty)",
  roles: { user: "user", assistant: "assistant", tool: "tool", call: "tool call" },
  lines: [
    { type: "turn/start", rest: "" },
    { type: "user/message", rest: ',"text":"list the files under src/"' },
    { type: "assistant/message", rest: ',"text":"Let me run ls."' },
    { type: "tool/call", rest: ',"name":"bash","args":{"cmd":"ls src/"}' },
    { type: "tool/result", rest: ',"output":"main.ts\\nutils.ts"' },
    { type: "turn/end", rest: "" },
  ],
  cards: { user: "list the files under src/", assistant: "Let me run ls.", call: "→ bash: ls src/", tool: "main.ts\nutils.ts" },
  steps: [
    { title: "Append a line: turn/start", text: "A turn begins. A new line is added to the log, recording the fact “the turn started”." },
    { title: "Append a line: user/message", text: "The user sent a message. The context on the right gains that user message — rebuilt from the log." },
    { title: "Append a line: assistant/message", text: "The assistant replied, including a tool call. The context gains an assistant message." },
    { title: "Append a line: tool/call", text: "A tool was called. This line attaches to the previous assistant message and records what the model asked to call." },
    { title: "Append a line: tool/result", text: "The tool returned a result. The context gains a tool result, visible to the model on its next request." },
    { title: "Append a line: turn/end", text: "The turn ends. Every line of the log is a fact that happened; everything the model can see comes from this log." },
  ],
  resume: "Resume",
  fork: "Fork",
  exit: "Exit demo",
  resumeNote: "replay the log → the context is restored to what it was before the interruption",
  forkNote: "fork a new session at line 3: the first 3 lines are copied, and a different continuation may follow",
  newSession: "new session",
  copied: "(copied from the original log)",
  copiedTag: "fork point",
  forkNew: '{"type":"user/message","text":"…"}',
  principle: "If the model can see it, it has been logged.",
  principleSub: "Every request sent to the model must be reconstructible from the log; any new model-visible input must be a session event.",
};

const mono = "whitespace-pre-wrap break-all font-mono text-xs leading-6";

export default function SessionLog() {
  const S = useVizStrings(zh, en);
  const viz = useStepped({ totalSteps: 6, interval: 1400 });
  const step = viz.currentStep;
  const [mode, setMode] = useState<"resume" | "fork" | null>(null);
  const [tick, setTick] = useState(0);
  const [run, setRun] = useState(0);

  useEffect(() => setMode(null), [step]);
  useEffect(() => {
    if (mode !== "resume") return;
    setTick(0);
    const timers = S.lines.map((_, k) => setTimeout(() => setTick(k + 1), 450 * (k + 1)));
    return () => timers.forEach(clearTimeout);
  }, [mode, run, S.lines]);

  const shown = mode === "fork" ? S.lines.length : mode === "resume" ? tick : step + 1;
  const ctxCount = mode === "fork" ? FORK_AT : shown;
  const fresh = (i: number) => (mode === "resume" ? i === tick - 1 : mode === null && i === step);
  const btn = (on: boolean) => `flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs transition-colors ${on ? "border-brand-500 bg-brand-500 text-white" : "border-line bg-surface-2 text-fg-2 hover:border-brand-300 hover:text-fg"}`;

  return (
    <VizFrame title={S.title} desc={S.desc}>
      <div className="rounded-xl border border-brand-300 bg-brand-50 px-3 py-2 dark:border-brand-800 dark:bg-brand-950/40">
        <div className="text-sm font-semibold text-brand-800 dark:text-brand-200">{S.principle}</div>
        <div className="text-xs leading-5 text-brand-700 dark:text-brand-300">{S.principleSub}</div>
      </div>

      <div className="@container mt-3">
        <div className="grid gap-3 @[520px]:grid-cols-2">
          <div className="rounded-xl border border-white/10 bg-[#0f1320] p-3 text-zinc-200 shadow-sm">
            <div className="mb-2 flex items-center gap-1.5 border-b border-white/10 pb-2 font-mono text-[11px] text-zinc-400">
              <Terminal size={13} /> <span className="truncate">{S.file}</span>
              <span className="ml-auto shrink-0 font-sans">{S.log}</span>
            </div>
            <div className={mono}>
              {shown === 0 && <div className="text-zinc-600">{S.empty}</div>}
              <AnimatePresence initial={false}>
                {S.lines.slice(0, shown).map((l, i) => (
                  <motion.div key={i} layout initial={{ opacity: 0, x: -8 }} animate={{ opacity: mode === "fork" && i >= FORK_AT ? 0.35 : 1, x: 0 }} className="flex gap-2">
                    <span className="w-4 shrink-0 text-right text-zinc-600">{i + 1}</span>
                    <span className="min-w-0">
                      <span className="text-zinc-500">{"{"}</span>
                      <span className="text-zinc-400">"type"</span>
                      <span className="text-zinc-500">:</span>
                      <span className={fresh(i) ? "rounded bg-brand-500 px-0.5 text-white" : "text-brand-300"}>"{l.type}"</span>
                      <span className="text-ok-300">{l.rest}</span>
                      <span className="text-zinc-500">{"}"}</span>
                      {mode === "fork" && i === FORK_AT - 1 && <span className="ml-1 rounded bg-warn-500 px-1 text-zinc-900">← {S.copiedTag}</span>}
                    </span>
                  </motion.div>
                ))}
              </AnimatePresence>
              {mode === "fork" && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2 rounded border border-dashed border-zinc-700 p-2">
                  <div className="flex items-center gap-1 font-sans text-[11px] text-zinc-400">
                    <GitBranch size={12} /> <span className="truncate">{S.file}</span> · {S.newSession} <span className="ml-auto shrink-0">{S.copied}</span>
                  </div>
                  {S.lines.slice(0, FORK_AT).map((l, i) => (
                    <div key={i} className="text-zinc-600">{`${i + 1}  {"type":"${l.type}"}${l.rest}}`}</div>
                  ))}
                  <div className="text-ok-300">{`${FORK_AT + 1}  ${S.forkNew}`}</div>
                </motion.div>
              )}
            </div>
          </div>

          <div className="flex flex-col rounded-xl border border-line bg-surface-2 p-3">
            <div className="mb-2 flex items-center justify-between gap-2 text-[11px]">
              <span className="font-semibold text-fg">{mode === "fork" ? `${S.ctx} · ${S.newSession}` : S.ctx}</span>
              <motion.span key={ctxCount} animate={{ opacity: [0, 1] }} className="rounded bg-violet-500/15 px-1.5 py-0.5 font-mono text-violet-600 dark:text-violet-400">
                {S.rebuilt}
              </motion.span>
            </div>
            <div className="flex flex-1 flex-col gap-1.5">
              <AnimatePresence initial={false}>
                {S.lines.slice(0, ctxCount).map((_, i) => {
                  const r = ROLES[i];
                  if (r === "turn") return null;
                  const last = i === ctxCount - 1;
                  return (
                    <motion.div key={i} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={`rounded-lg border px-2.5 py-1.5 text-xs ${r === "user" ? "border-brand-300 bg-brand-50 dark:border-brand-700 dark:bg-brand-950/50" : "border-line bg-surface-3"}`}>
                      <span className="mr-1.5 font-mono text-[10px] font-semibold text-fg-3">{S.roles[r]}</span>
                      <span className={`whitespace-pre-wrap break-words text-fg ${last ? "font-medium" : ""}`}>{S.cards[r]}</span>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
              {ctxCount === 0 && <div className="text-[11px] text-fg-3">{S.empty}</div>}
            </div>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button className={btn(mode === "resume")} onClick={() => (mode === "resume" ? setRun((r) => r + 1) : setMode("resume"))}>
            ▶ {S.resume}
          </button>
          <button className={btn(mode === "fork")} onClick={() => setMode("fork")}>
            <GitBranch size={13} /> {S.fork}
          </button>
          {mode && (
            <button className={btn(false)} onClick={() => setMode(null)}>
              <RotateCcw size={13} /> {S.exit}
            </button>
          )}
        </div>
        <AnimatePresence>
          {mode && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-2 text-xs leading-5 text-fg-2">
              {mode === "resume" ? S.resumeNote : S.forkNote}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
      <div className="mt-4">
        <StepControls viz={viz} steps={S.steps} />
      </div>
    </VizFrame>
  );
}
