import { useState } from "react";
import { LayoutGroup, motion } from "framer-motion";
import { SkipForward } from "lucide-react";
import { StepControls, TermLine, VizFrame } from "./shared";
import { useStepped, useVizStrings } from "./useViz";

const zh = {
  title: "一次工具调用的流水线",
  desc: "模型发出的每一次工具调用都会经过 ctx.tools 的执行流水线。切换两种调用：一个被放行，一个在 tools/pre-execute 被钩子拒绝。",
  scenarios: { allowed: "放行：name = Cordis", denied: "拒绝：name = Blocked" },
  nodes: {
    call: { title: "模型发出工具调用", sub: "greet" },
    pre: { title: "tools/pre-execute", sub: "策略：允许、拒绝或询问用户" },
    deny: { title: "拒绝：返回拒绝原因作为工具结果", sub: "被拒绝的调用不会执行 execute" },
    exec: { title: "tools/execute", sub: "包装执行过程：超时、重试、统计" },
    run: { title: "执行插件的 execute", sub: "真正运行工具的函数" },
    post: { title: "tools/post-execute", sub: "可以替换展示内容" },
    result: { title: "tools/result", sub: "观察最终结果" },
    log: { title: "工具结果写回会话日志" },
    back: { title: "结果交给模型", sub: "模型看到带拒绝原因的错误结果，可以据此调整行为" },
  },
  skipped: "已跳过",
  console: "流水线日志",
  legendTitle: "该用哪个扩展点",
  legend: [
    { need: "允许、拒绝或询问用户", hook: "tools/pre-execute" },
    { need: "不可被后续撤销的最终拒绝", hook: "ctx.tools.guard()" },
    { need: "加超时、重试或统计", hook: "tools/execute" },
    { need: "改变结果内容", hook: "tools/post-execute" },
    { need: "只是观察结果", hook: "tools/result" },
  ],
  steps: {
    allowed: [
      { title: "模型发出工具调用", text: "模型决定调用 greet，参数是 { name: 'Cordis' }。这次调用进入工具注册表 ctx.tools 的执行流水线。" },
      { title: "tools/pre-execute：策略检查", text: "第一个扩展点 tools/pre-execute 决定策略：允许、拒绝或询问用户。这里没有钩子拦截，调用被允许继续。" },
      { title: "tools/execute：包装执行过程", text: "tools/execute 事件包裹整个执行过程，适合在这里加超时、重试或统计。" },
      { title: "执行插件的 execute", text: "真正运行 greet 的 execute(args)，返回规范值 'Hello, Cordis!'，再由 output.render 转成模型看到的文本。" },
      { title: "tools/post-execute：可以替换展示内容", text: "结果产生后经过 tools/post-execute，监听器可以在这里替换展示内容；这里保持不变。" },
      { title: "tools/result：观察最终结果", text: "tools/result 让你观察工具的最终结果：tool-logger 插件在这里打印 [tool-logger] greet -> Hello, Cordis!" },
      { title: "工具结果写回会话日志", text: "最终结果作为工具结果交还给调用方：call(Cordis) -> [{\"type\":\"text\",\"text\":\"Hello, Cordis!\"}]。" },
    ],
    denied: [
      { title: "模型发出工具调用", text: "模型再次调用 greet，这次参数是 { name: 'Blocked' }。" },
      { title: "tools/pre-execute：钩子拒绝", text: "一个监听 tools/pre-execute 的钩子发现 name 是 'Blocked'，返回 { kind: 'deny', reason: 'Denied by policy.' }。" },
      { title: "拒绝：返回拒绝原因作为工具结果", text: "被拒绝的调用不会执行 execute：tools/execute 和工具自己的 execute 都被跳过，拒绝原因作为工具结果返回。" },
      { title: "tools/result：观察最终结果", text: "观察者仍然能看到这次结果：[tool-logger] greet -> Error: Denied by policy." },
      { title: "结果交给模型", text: "模型看到一条带有拒绝原因的错误结果：Error: Denied by policy. 它可以据此调整行为。" },
    ],
  },
};
type Strings = typeof zh;
type Scenario = keyof Strings["steps"];
type NodeId = keyof Strings["nodes"];

const en: Strings = {
  title: "The pipeline of one tool call",
  desc: "Every tool call the model makes goes through the execution pipeline of ctx.tools. Switch between two calls: one is allowed, the other is denied by a hook on tools/pre-execute.",
  scenarios: { allowed: "Allowed: name = Cordis", denied: "Denied: name = Blocked" },
  nodes: {
    call: { title: "The model issues a tool call", sub: "greet" },
    pre: { title: "tools/pre-execute", sub: "Policy: allow, deny or ask the user" },
    deny: { title: "Denied: the denial reason becomes the tool result", sub: "A denied call never runs execute" },
    exec: { title: "tools/execute", sub: "Wraps execution: timeouts, retries, stats" },
    run: { title: "Run the plugin's execute", sub: "The function that actually does the work" },
    post: { title: "tools/post-execute", sub: "May replace what is displayed" },
    result: { title: "tools/result", sub: "Observe the final result" },
    log: { title: "The tool result is written to the session log" },
    back: { title: "The result goes back to the model", sub: "The model sees an error result carrying the denial reason and can adapt" },
  },
  skipped: "Skipped",
  console: "Pipeline log",
  legendTitle: "Which extension point to use",
  legend: [
    { need: "Allow, deny or ask the user", hook: "tools/pre-execute" },
    { need: "A final denial that cannot be undone later", hook: "ctx.tools.guard()" },
    { need: "Add timeouts, retries or stats", hook: "tools/execute" },
    { need: "Change the result content", hook: "tools/post-execute" },
    { need: "Only observe the result", hook: "tools/result" },
  ],
  steps: {
    allowed: [
      { title: "The model issues a tool call", text: "The model decides to call greet with { name: 'Cordis' }. The call enters the execution pipeline of the tool registry ctx.tools." },
      { title: "tools/pre-execute: policy check", text: "The first extension point, tools/pre-execute, decides the policy: allow, deny or ask the user. No hook intercepts here, so the call is allowed to continue." },
      { title: "tools/execute: wrapping execution", text: "The tools/execute event wraps the whole execution, which makes it the place for timeouts, retries or stats." },
      { title: "Run the plugin's execute", text: "greet's execute(args) really runs and returns the canonical value 'Hello, Cordis!', which output.render turns into the text the model sees." },
      { title: "tools/post-execute: may replace what is displayed", text: "Once the result exists it passes through tools/post-execute, where a listener may replace what is displayed; here nothing changes." },
      { title: "tools/result: observe the final result", text: "tools/result lets you observe the final result: the tool-logger plugin prints [tool-logger] greet -> Hello, Cordis! here." },
      { title: "The tool result is written to the session log", text: "The final result is handed back to the caller: call(Cordis) -> [{\"type\":\"text\",\"text\":\"Hello, Cordis!\"}]." },
    ],
    denied: [
      { title: "The model issues a tool call", text: "The model calls greet again, this time with { name: 'Blocked' }." },
      { title: "tools/pre-execute: a hook denies it", text: "A hook listening on tools/pre-execute sees that name is 'Blocked' and returns { kind: 'deny', reason: 'Denied by policy.' }." },
      { title: "Denied: the denial reason becomes the tool result", text: "A denied call never runs execute: both tools/execute and the tool's own execute are skipped, and the denial reason is returned as the tool result." },
      { title: "tools/result: observe the final result", text: "Observers still see this result: [tool-logger] greet -> Error: Denied by policy." },
      { title: "The result goes back to the model", text: "The model sees an error result carrying the denial reason: Error: Denied by policy. It can adapt its behaviour accordingly." },
    ],
  },
};

type Tone = "brand" | "violet" | "aqua" | "bad" | "ink";
const TONE: Record<NodeId, Tone> = {
  call: "ink",
  pre: "violet",
  deny: "bad",
  exec: "violet",
  run: "brand",
  post: "violet",
  result: "aqua",
  log: "ink",
  back: "bad",
};
const COLOR: Record<Tone, string> = {
  brand: "border-brand-300 bg-brand-50 text-brand-800 dark:border-brand-700 dark:bg-brand-950/50 dark:text-brand-200",
  violet: "border-violet-500/40 bg-violet-500/10 text-violet-600 dark:text-violet-400",
  aqua: "border-aqua-500/40 bg-aqua-500/10 text-aqua-700 dark:text-aqua-300",
  bad: "border-bad-500/40 bg-bad-500/10 text-bad-600 dark:text-bad-400",
  ink: "border-line bg-surface-2 text-fg",
};
const ORDER: Record<Scenario, NodeId[]> = {
  allowed: ["call", "pre", "exec", "run", "post", "result", "log"],
  denied: ["call", "pre", "deny", "exec", "run", "result", "back"],
};
/** 访问顺序：拒绝时跳过 execute，直接从 pre-execute 到 tools/result */
const PATH: Record<Scenario, NodeId[]> = {
  allowed: ORDER.allowed,
  denied: ["call", "pre", "deny", "result", "back"],
};
const TOKEN: Record<Scenario, string[]> = {
  allowed: ['greet({ name: "Cordis" })', 'greet({ name: "Cordis" })', 'greet({ name: "Cordis" })', '"Hello, Cordis!"', '"Hello, Cordis!"', '"Hello, Cordis!"', '"Hello, Cordis!"'],
  denied: ['greet({ name: "Blocked" })', 'greet({ name: "Blocked" })', '"Error: Denied by policy."', '"Error: Denied by policy."', '"Error: Denied by policy."'],
};
const LOGS: Record<Scenario, { at: number; text: string; bad?: boolean }[]> = {
  allowed: [
    { at: 0, text: `ctx.tools.execute({ calls: [{ name: 'greet', arguments: '{"name":"Cordis"}' }] … })` },
    { at: 3, text: `greet.execute({ name: "Cordis" }) -> "Hello, Cordis!"` },
    { at: 5, text: "[tool-logger] greet -> Hello, Cordis!" },
    { at: 6, text: `call(Cordis) -> [{"type":"text","text":"Hello, Cordis!"}]` },
  ],
  denied: [
    { at: 0, text: `ctx.tools.execute({ calls: [{ name: 'greet', arguments: '{"name":"Blocked"}' }] … })` },
    { at: 1, text: `tools/pre-execute -> { kind: 'deny', reason: 'Denied by policy.' }` },
    { at: 3, text: "[tool-logger] greet -> Error: Denied by policy.", bad: true },
    { at: 4, text: `call(Blocked) -> [{"type":"text","text":"Error: Denied by policy."}]`, bad: true },
  ],
};
const spring = { type: "spring", stiffness: 300, damping: 26 } as const;

export default function ToolPipeline() {
  const S = useVizStrings(zh, en);
  const [sc, setSc] = useState<Scenario>("allowed");
  const viz = useStepped({ totalSteps: S.steps[sc].length, interval: 1500 });
  const step = viz.currentStep;
  const path = PATH[sc];
  const active = path[step];
  const denied = sc === "denied";

  return (
    <VizFrame title={S.title} desc={S.desc}>
      <div className="@container space-y-4">
        <div className="flex flex-wrap gap-1.5 text-xs">
          {(Object.keys(zh.scenarios) as Scenario[]).map((k) => (
            <button
              key={k}
              onClick={() => {
                setSc(k);
                viz.reset();
              }}
              className={`rounded-lg border px-3 py-1.5 font-mono transition-colors ${
                sc === k
                  ? k === "denied"
                    ? "border-bad-500/60 bg-bad-500/10 text-bad-600 dark:text-bad-400"
                    : "border-brand-400 bg-brand-500/10 text-brand-700 dark:border-brand-600 dark:text-brand-200"
                  : "border-line bg-surface-2 text-fg-2 hover:border-brand-300"
              }`}
            >
              {S.scenarios[k]}
            </button>
          ))}
        </div>

        <div className="grid gap-4 @3xl:grid-cols-[1fr_auto]">
          <LayoutGroup id="tp">
            <div className="relative pl-5">
              <div className="absolute bottom-4 left-[5px] top-4 w-px bg-line" />
              {ORDER[sc].map((id) => {
                const n = S.nodes[id];
                const idx = path.indexOf(id);
                const isActive = id === active;
                const skipped = denied && idx < 0;
                const done = idx >= 0 && idx < step;
                const cls = isActive
                  ? `${COLOR[TONE[id]]} ring-2 ring-brand-500/25`
                  : done
                    ? COLOR[TONE[id]]
                    : skipped
                      ? "border-dashed border-bad-500/40 text-fg-3 opacity-60"
                      : "border-line bg-surface-2 text-fg-2 opacity-70";
                return (
                  <div key={id} className="relative mb-2">
                    <span
                      className={`absolute -left-5 top-3.5 h-3 w-3 rounded-full border-2 transition-all ${
                        isActive
                          ? "scale-125 border-brand-500 bg-brand-500"
                          : done
                            ? "border-ok-500 bg-ok-500"
                            : skipped
                              ? "border-dashed border-bad-500/60 bg-surface-2"
                              : "border-line bg-surface-2"
                      }`}
                    />
                    <motion.div
                      animate={{ scale: isActive ? 1.02 : 1 }}
                      className={`flex flex-wrap items-center gap-x-3 gap-y-1 overflow-hidden rounded-xl border px-3 py-2 text-xs ${cls}`}
                    >
                      <div className="min-w-0 flex-1 basis-40">
                        <div className="break-words font-semibold">{n.title}</div>
                        {"sub" in n && <div className="mt-0.5 text-[11px] opacity-80">{n.sub}</div>}
                      </div>
                      {isActive && (
                        <div className="flex h-7 shrink-0 items-center">
                          <motion.div
                            layoutId="tp-token"
                            transition={spring}
                            className={`whitespace-nowrap rounded-full px-2 py-1 font-mono text-[10px] text-white shadow ${
                              denied && idx >= 2 ? "bg-bad-500" : "bg-brand-500"
                            }`}
                          >
                            {TOKEN[sc][step]}
                          </motion.div>
                        </div>
                      )}
                      {skipped && (
                        <span className="flex shrink-0 items-center gap-1 rounded bg-bad-500/10 px-1.5 py-0.5 text-[10px] text-bad-600 dark:text-bad-400">
                          <SkipForward size={10} /> {S.skipped}
                        </span>
                      )}
                    </motion.div>
                  </div>
                );
              })}
            </div>
          </LayoutGroup>

          <div className="w-full overflow-hidden rounded-xl border border-white/10 bg-[#0f1320] font-mono text-xs @3xl:w-72">
            <div className="border-b border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] text-zinc-500">{S.console}</div>
            <div className="min-h-[9rem] space-y-0.5 p-3">
              {LOGS[sc].filter((l) => l.at <= step).map((l) => (
                <TermLine key={l.text} text={l.text} tone={l.bad ? "bad" : "plain"} />
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-line text-xs">
          <div className="border-b border-line bg-surface-3/60 px-3 py-1.5 font-semibold text-fg">{S.legendTitle}</div>
          <div className="grid gap-x-4 @md:grid-cols-2">
            {S.legend.map((l) => (
              <div key={l.hook} className="flex items-center gap-2 border-b border-line px-3 py-1.5 last:border-b-0">
                <span className="text-fg-2">{l.need}</span>
                <code className="ml-auto shrink-0 font-mono text-brand-700 dark:text-brand-300">{l.hook}</code>
              </div>
            ))}
          </div>
        </div>
        <StepControls viz={viz} steps={S.steps[sc]} />
      </div>
    </VizFrame>
  );
}
