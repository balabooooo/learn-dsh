import { AnimatePresence, motion } from "framer-motion";
import { Brain, ClipboardList, NotebookPen, Wrench } from "lucide-react";
import { StepControls, TermLine, VizFrame } from "./shared";
import { useStepped, useVizStrings } from "./useViz";

const zh = {
  title: "模型负责的部分 vs agent harness 负责的部分",
  desc: "以「修好失败的测试」这个任务为例，看看一次任务里谁在做什么。",
  task: "任务：修好失败的测试",
  brain: "模型 = 大脑",
  body: "agent harness = 身体 / 工作台 / 记忆",
  brainItems: ["根据上下文生成输出", "决定下一步做什么", "决定调用哪个工具"],
  bodyItems: [
    "组装提示词与上下文",
    "执行工具：读文件、跑命令、搜索网页",
    "循环：模型 → 工具 → 模型…",
    "会话日志：记录一切，可恢复",
    "安全：沙箱与权限审批",
  ],
  acting: "现在行动的一方",
  sideBrain: "模型（大脑）",
  sideBody: "harness（身体）",
  logTitle: "会话日志 · 实时预览",
  logs: [
    "harness: prompt 已组装 → 发送给模型",
    "model: 决定调用 read 工具 → tests/test_foo.py",
    "harness: 工具执行完成 → 返回文件内容",
    "harness: 工具结果加入上下文 → 再次请求模型",
    "model: 生成最终回答",
    "harness: 全部事件已写入会话日志",
  ],
  final: "模型是大脑，harness 是身体、工作台和记忆。",
  steps: [
    {
      title: "harness 组装提示词",
      text: "harness 把任务、仓库说明和可用工具整理成 prompt，连同上下文一起发给模型。模型只接收一段上下文。",
    },
    {
      title: "模型输出：调用 read 工具",
      text: "模型只做一件事：根据上下文生成输出。这里它决定下一步是读取测试文件，并选择调用 read 工具。",
    },
    {
      title: "harness 执行工具",
      text: "读懂模型的意图后，harness 真的去读文件、跑命令或搜索网页。模型本身不会执行任何操作。",
    },
    {
      title: "harness 把结果送回模型",
      text: "工具结果作为新的上下文再次发给模型。模型 → 工具 → 模型……这个循环由 harness 负责。",
    },
    {
      title: "模型写出最终答案",
      text: "信息足够时，模型生成最终回答：问题在哪里、应该怎么改。",
    },
    {
      title: "harness 记录一切",
      text: "整个过程被写入会话日志，中断后可以恢复。遇到有风险的操作时，harness 还会先向用户请求确认。",
    },
  ],
};

const en = {
  title: "What the model does vs what the agent harness does",
  desc: "Follow one task — \"fix the failing test\" — and see who does what.",
  task: "Task: fix the failing test",
  brain: "Model = brain",
  body: "agent harness = body / workbench / memory",
  brainItems: ["Generates output from context", "Decides what to do next", "Decides which tool to call"],
  bodyItems: [
    "Assembles the prompt and context",
    "Executes tools: read files, run commands, search the web",
    "Loops: model → tool → model…",
    "Session log: records everything, recoverable",
    "Safety: sandbox and permission approval",
  ],
  acting: "Acting now",
  sideBrain: "Model (brain)",
  sideBody: "harness (body)",
  logTitle: "Session log · live preview",
  logs: [
    "harness: prompt assembled → sent to model",
    "model: decides to call read tool → tests/test_foo.py",
    "harness: tool finished → returns file contents",
    "harness: tool result added to context → model asked again",
    "model: writes final answer",
    "harness: all events written to the session log",
  ],
  final: "The model is the brain; the harness is the body, workbench and memory.",
  steps: [
    {
      title: "The harness assembles the prompt",
      text: "The harness turns the task, the repo notes and the available tools into a prompt, and sends it with the context to the model. The model only receives a piece of context.",
    },
    {
      title: "The model outputs: call the read tool",
      text: "The model does exactly one thing: generate output from context. Here it decides the next step is to read the test file, and picks the read tool.",
    },
    {
      title: "The harness executes the tool",
      text: "Having understood the model's intent, the harness actually reads the file, runs the command or searches the web. The model itself never executes anything.",
    },
    {
      title: "The harness feeds the result back",
      text: "The tool result is sent to the model again as fresh context. The model → tool → model… loop is the harness's job.",
    },
    {
      title: "The model writes the final answer",
      text: "Once it has enough information, the model produces the final answer: where the problem is and how to fix it.",
    },
    {
      title: "The harness records everything",
      text: "The whole process is written to the session log, so an interrupted run can be recovered. When a risky operation comes up, the harness also asks the user for approval first.",
    },
  ],
};

/** 每一步里，被点亮的职责序号（分别对应模型 / harness 的职责列表） */
const BRAIN_ON: number[][] = [[], [0, 1, 2], [], [], [0], []];
const BODY_ON: number[][] = [[0], [], [1], [2], [], [3, 4]];

export default function BrainBody() {
  const S = useVizStrings(zh, en);
  const viz = useStepped({ totalSteps: 6, interval: 1800 });
  const s = viz.currentStep;
  const side = BRAIN_ON[s].length > 0 ? "brain" : "body";

  const item = (text: string, on: boolean, tone: "violet" | "brand") => (
    <motion.div
      animate={{ opacity: on ? 1 : 0.55, x: on ? 4 : 0 }}
      className={`flex items-start gap-2 rounded-lg border px-2.5 py-1.5 text-xs leading-5 ${
        on
          ? tone === "violet"
            ? "border-violet-400/60 bg-violet-500/15 text-fg"
            : "border-brand-400/60 bg-brand-500/15 text-fg"
          : "border-line bg-surface-2 text-fg-2"
      }`}
    >
      <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${on ? "bg-fg" : "bg-ink-400"}`} />
      <span>{text}</span>
    </motion.div>
  );

  const card = (on: boolean, tone: "violet" | "brand") =>
    `rounded-xl border bg-surface-3 p-3 transition-colors ${on ? (tone === "violet" ? "border-violet-400/60" : "border-brand-400/60") : "border-line"}`;

  return (
    <VizFrame title={S.title} desc={S.desc}>
      <div className="flex items-center gap-2 rounded-lg border border-line bg-surface-3 px-3 py-2 text-xs font-semibold text-fg">
        <ClipboardList size={14} className="text-brand-500" />
        {S.task}
      </div>

      {/* 谁在行动 */}
      <div className="mt-3">
        <div className="mb-1 text-[11px] text-fg-3">{S.acting}</div>
        <div className="grid grid-cols-2 rounded-full border border-line bg-surface-3 p-1 text-xs font-semibold">
          {(["brain", "body"] as const).map((k) => (
            <div key={k} className="relative z-10 flex items-center justify-center gap-1 rounded-full px-2 py-1.5">
              {side === k && (
                <motion.span
                  layoutId="bb-pill"
                  transition={{ type: "spring", stiffness: 300, damping: 28 }}
                  className={`absolute inset-0 -z-10 rounded-full ${k === "brain" ? "bg-violet-500" : "bg-brand-500"}`}
                />
              )}
              <span className={`relative flex items-center gap-1 ${side === k ? "text-white" : "text-fg-2"}`}>
                {k === "brain" ? <Brain size={13} /> : <Wrench size={13} />}
                <span className="max-[400px]:hidden">{k === "brain" ? S.sideBrain : S.sideBody}</span>
                <span className="hidden max-[400px]:inline">{k === "brain" ? S.brain : S.body.split("=")[0]}</span>
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <motion.div animate={{ opacity: side === "brain" ? 1 : 0.7 }} className={card(side === "brain", "violet")}>
          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-violet-600 dark:text-violet-400">
            <Brain size={14} />
            {S.brain}
          </div>
          <div className="space-y-1.5">{S.brainItems.map((t, i) => <div key={t}>{item(t, BRAIN_ON[s].includes(i), "violet")}</div>)}</div>
        </motion.div>
        <motion.div animate={{ opacity: side === "body" ? 1 : 0.7 }} className={card(side === "body", "brand")}>
          <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-brand-700 dark:text-brand-200">
            <Wrench size={14} />
            {S.body}
          </div>
          <div className="space-y-1.5">{S.bodyItems.map((t, i) => <div key={t}>{item(t, BODY_ON[s].includes(i), "brand")}</div>)}</div>
        </motion.div>
      </div>

      {/* 会话日志 */}
      <div className="mt-3 overflow-hidden rounded-xl border border-white/10 bg-[#0f1320]">
        <div className="flex items-center gap-1.5 border-b border-white/10 bg-white/[0.04] px-3 py-1.5 font-mono text-[11px] text-zinc-400">
          <NotebookPen size={12} />
          {S.logTitle}
        </div>
        <div className="space-y-0.5 p-3">
          {S.logs.map((t, i) => i <= s && <TermLine key={t} text={t} tone={t.startsWith("model") ? "brand" : "plain"} />)}
        </div>
      </div>

      <AnimatePresence>
        {s === 5 && (
          <motion.blockquote
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-3 rounded-xl border border-brand-300 bg-brand-50 px-4 py-3 text-center text-sm font-semibold text-brand-800 dark:border-brand-700 dark:bg-brand-950/40 dark:text-brand-200"
          >
            {S.final}
          </motion.blockquote>
        )}
      </AnimatePresence>

      <div className="mt-4">
        <StepControls viz={viz} steps={S.steps} />
      </div>
    </VizFrame>
  );
}
