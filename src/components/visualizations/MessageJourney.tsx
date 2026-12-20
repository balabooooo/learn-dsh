import { motion } from "framer-motion";
import { StepControls, VizFrame } from "./shared";
import { useStepped } from "@/hooks";
import { useVizStrings } from "./useViz";

const COLS = 6;
const ROW_H = 34;
const HEAD_H = 44;
type Tone = "brand" | "ok" | "violet" | "aqua" | "warn";
const COLOR: Record<Tone, string> = { brand: "#4d6bfe", ok: "#10b981", violet: "#8b5cf6", aqua: "#12b99d", warn: "#d97706" };
type Arrow = { from: number; to: number; step: number; tone: Tone; key: keyof typeof zh.labels };
const ARROWS: Arrow[] = [
  { from: 0, to: 1, step: 0, tone: "brand", key: "send" },
  { from: 1, to: 2, step: 1, tone: "ok", key: "turnStart" },
  { from: 1, to: 3, step: 2, tone: "warn", key: "assemble" },
  { from: 1, to: 2, step: 3, tone: "ok", key: "userMsg" },
  { from: 1, to: 4, step: 4, tone: "violet", key: "request" },
  { from: 4, to: 1, step: 4, tone: "violet", key: "stream" },
  { from: 1, to: 2, step: 5, tone: "ok", key: "assistantMsg" },
  { from: 1, to: 5, step: 6, tone: "aqua", key: "runTool" },
  { from: 5, to: 1, step: 6, tone: "aqua", key: "toolResult" },
  { from: 1, to: 2, step: 7, tone: "ok", key: "toolCall" },
  { from: 1, to: 2, step: 7, tone: "ok", key: "toolResultLog" },
  { from: 1, to: 2, step: 8, tone: "ok", key: "turnEnd" },
  { from: 1, to: 0, step: 8, tone: "brand", key: "showReply" },
];
const pct = (n: number) => `${(n / COLS) * 100}%`;

const zh = {
  title: "一条消息的完整旅程",
  desc: "step（步骤）= 一次模型请求加上这次响应引发的全部工具执行；turn（轮次）= 零个或多个 step，从接收用户输入开始，到没有任何待办事项时结束。",
  lifelines: ["用户", "agent loop", "会话日志", "系统提示词", "模型", "工具"],
  short: ["用户", "loop", "日志", "提示词", "模型", "工具"],
  labels: {
    send: "发送消息",
    turnStart: "turn/start",
    assemble: "组装提示词与 schema",
    userMsg: "user/message",
    request: "发送请求",
    stream: "流式返回文本/工具调用",
    assistantMsg: "assistant/message",
    runTool: "执行工具",
    toolResult: "返回工具结果",
    toolCall: "tool/call",
    toolResultLog: "tool/result",
    turnEnd: "turn/end",
    showReply: "显示回复",
    loop: "直到模型不再调用工具",
  },
  insight: "模型每一轮看到的上下文，都是由 harness 从会话日志重新推导出来的——而不是在内存里维护一份对话数组。",
  steps: [
    { title: "① 用户发送消息", text: "用户输入一条消息，交给 agent loop。" },
    { title: "② 记录 turn/start", text: "agent loop 开始一个 turn（轮次），并把这个事实写入会话日志。" },
    { title: "③ 组装系统提示词与工具 schema", text: "agent loop 取出系统提示词，并附上已注册工具的 schema。" },
    { title: "④ 记录 user/message", text: "用户的输入被写入会话日志。之后每一轮发给模型的上下文，都从这份日志重建。" },
    { title: "⑤ 发送请求，模型流式返回", text: "agent loop 把请求发给模型，模型流式返回文本或工具调用——这是 step（步骤）的核心。" },
    { title: "⑥ 记录 assistant/message", text: "模型返回的内容被写入会话日志。" },
    { title: "⑦ 模型要求调用工具", text: "agent loop 执行对应的工具，工具把结果返回给 agent loop。" },
    { title: "⑧ 记录 tool/call 与 tool/result", text: "两次写入日志后，agent loop 带着工具结果再次请求模型，直到模型不再调用工具。" },
    { title: "⑨ 记录 turn/end 并显示回复", text: "没有任何待办事项时 turn 结束：记录 turn/end，并把回复显示给用户。" },
  ],
};
const en: typeof zh = {
  title: "The complete journey of a message",
  desc: "A step = one model request plus the tool executions it triggers; a turn = zero or more steps, from receiving the user's input until nothing is pending.",
  lifelines: ["User", "agent loop", "Session log", "System prompt", "Model", "Tools"],
  short: ["User", "loop", "log", "prompt", "Model", "Tools"],
  labels: {
    send: "sends message",
    turnStart: "turn/start",
    assemble: "build prompt + schemas",
    userMsg: "user/message",
    request: "request",
    stream: "streams text / tool calls",
    assistantMsg: "assistant/message",
    runTool: "run tool",
    toolResult: "tool result",
    toolCall: "tool/call",
    toolResultLog: "tool/result",
    turnEnd: "turn/end",
    showReply: "show reply",
    loop: "until no more tool calls",
  },
  insight: "The context the model sees each round is re-derived by the harness from the session log — there is no in-memory conversation array.",
  steps: [
    { title: "① The user sends a message", text: "The user types a message and hands it to the agent loop." },
    { title: "② Log turn/start", text: "The agent loop starts a turn and records that fact in the session log." },
    { title: "③ Assemble the system prompt and tool schemas", text: "The agent loop takes the system prompt and attaches the schemas of the registered tools." },
    { title: "④ Log user/message", text: "The user's input is written to the session log. Every context sent to the model from now on is rebuilt from this log." },
    { title: "⑤ Send the request; the model streams back", text: "The agent loop sends the request and the model streams back text or tool calls — the core of a step." },
    { title: "⑥ Log assistant/message", text: "What the model returned is written to the session log." },
    { title: "⑦ The model asks for a tool", text: "The agent loop runs the tool, and the tool returns its result to the agent loop." },
    { title: "⑧ Log tool/call and tool/result", text: "After both writes, the agent loop requests the model again with the tool results, until the model stops calling tools." },
    { title: "⑨ Log turn/end and show the reply", text: "With nothing pending, the turn ends: turn/end is logged and the reply is shown to the user." },
  ],
};

function ArrowRow({ a, show, label }: { a: Arrow; show: boolean; label: string }) {
  const fwd = a.to > a.from;
  const color = COLOR[a.tone];
  const left = Math.min(a.from, a.to);
  return (
    <div className="relative" style={{ height: ROW_H }}>
      <div className="absolute top-1/2" style={{ left: pct(left + 0.5), width: pct(Math.abs(a.to - a.from)) }}>
        <motion.div
          className={`absolute top-0 h-px ${fwd ? "left-0" : "right-0"}`}
          style={{ background: color }}
          initial={false}
          animate={{ width: show ? "100%" : "0%", opacity: show ? 1 : 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
        />
        <motion.span
          className={`absolute top-1/2 -translate-y-1/2 border-y-[4px] border-y-transparent ${fwd ? "right-0 border-l-[6px]" : "left-0 border-r-[6px]"}`}
          style={fwd ? { borderLeftColor: color } : { borderRightColor: color }}
          initial={false}
          animate={{ opacity: show ? 1 : 0 }}
          transition={{ delay: show ? 0.4 : 0, duration: 0.1 }}
        />
      </div>
      <motion.span
        className="absolute left-1/2 top-0 -translate-x-1/2 whitespace-nowrap rounded bg-surface-2 px-1 text-[10px] leading-3"
        style={{ color }}
        initial={false}
        animate={{ opacity: show ? 1 : 0 }}
        transition={{ delay: show ? 0.3 : 0, duration: 0.2 }}
      >
        {label}
      </motion.span>
    </div>
  );
}

export default function MessageJourney() {
  const S = useVizStrings(zh, en);
  const viz = useStepped({ totalSteps: 9, interval: 1800 });
  const step = viz.currentStep;
  const active = ARROWS.filter((a) => a.step === step).flatMap((a) => [a.from, a.to]);
  const loopTop = HEAD_H + 4 * ROW_H + ROW_H / 2;
  const loopH = 6 * ROW_H;

  return (
    <VizFrame title={S.title} desc={S.desc}>
      <div className="@container overflow-hidden rounded-xl border border-line bg-surface-2">
        <div className="grid text-center" style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)`, height: HEAD_H }}>
          {S.lifelines.map((name, c) => (
            <motion.div key={c} animate={{ opacity: active.includes(c) ? 1 : 0.55 }} className="flex items-center justify-center px-0.5 text-[10px] font-semibold leading-3 text-fg @[440px]:text-xs">
              <span className="hidden @[440px]:inline">{name}</span>
              <span className="@[440px]:hidden">{S.short[c]}</span>
            </motion.div>
          ))}
        </div>
        <div className="relative">
          {Array.from({ length: COLS }, (_, c) => (
            <motion.div
              key={c}
              className="absolute bottom-0 top-0 border-l border-dashed"
              style={{ left: pct(c + 0.5) }}
              animate={{ borderColor: active.includes(c) ? "#4d6bfe" : "var(--line)" }}
            />
          ))}
          {step >= 7 && (
            <motion.div
              className="absolute border-l-2 border-dashed border-violet-500"
              style={{ left: `calc(${pct(1.5)} - 7px)`, top: loopTop, height: loopH }}
              initial={{ scaleY: 0, transformOrigin: "bottom" }}
              animate={{ scaleY: 1 }}
              transition={{ duration: 0.6 }}
            >
              <span className="absolute -top-[5px] -left-[4px] border-x-[3px] border-b-[6px] border-x-transparent border-b-violet-500" />
            </motion.div>
          )}
          {ARROWS.map((a, i) => (
            <ArrowRow key={i} a={a} show={a.step <= step} label={S.labels[a.key]} />
          ))}
          {step === 7 && (
            <motion.span className="absolute right-1 text-[10px] text-violet-600 dark:text-violet-400" style={{ top: loopTop - 14 }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
              ↻ {S.labels.loop}
            </motion.span>
          )}
        </div>
      </div>
      <motion.div
        animate={{ borderColor: step === 8 ? "#4d6bfe" : "var(--line)", backgroundColor: step === 8 ? "rgba(77,107,254,0.08)" : "rgba(0,0,0,0)" }}
        className="mt-3 rounded-xl border px-3 py-2 text-xs leading-5 text-fg-2"
      >
        <span className="font-semibold text-fg">{S.insight}</span>
      </motion.div>
      <div className="mt-4">
        <StepControls viz={viz} steps={S.steps} />
      </div>
    </VizFrame>
  );
}
