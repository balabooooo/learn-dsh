import { motion } from "framer-motion";
import { ArrowRight, Plug, Settings2 } from "lucide-react";
import { StepControls, VizFrame } from "./shared";
import { useStepped, useVizStrings } from "./useViz";

const zh = {
  title: "LLM 适配器：stream() 必须按顺序产出分片",
  desc: "适配器把你的模型服务的响应转换成 dsh 的流式分片（StreamChunk）。点击播放：左侧是适配器逐个 yield 的分片，右侧是 dsh 组装出的模型输出。",
  chunks: "适配器 yield 的分片",
  output: "dsh 组装出的模型输出",
  block: "内容块",
  done: "已完成",
  streaming: "接收中…",
  how: "怎么写：继承 LlmAdapter 并实现 stream(options)，把 dsh 的统一请求转换成你的服务能接受的格式，再把响应转换回 dsh 的流式分片。",
  register: "注册适配器：ctx.llm.registerAdapter(providers, adapter)",
  noAdapter: "如果你的模型服务已经兼容 OpenAI 等常见协议，通常不需要写适配器：在 Settings → Models → Custom model API 中填写提供商 ID、Base URL 和协议即可。",
  steps: [
    { title: "① 开启文本块", text: "每个内容块以 block-start 开始：index 是块的编号，blockType 说明这是一个文本块。" },
    { title: "② 流式输出文本", text: "用 text-delta 逐段输出文本，这里一次性给出 'Hello'。" },
    { title: "③ 结束文本块", text: "每个内容块以 block-end 结束，并附上完整的块：{ type: 'text', text: 'Hello' }。" },
    { title: "④ 开启工具调用块", text: "工具调用块同样先 block-start，blockType 为 'tool-call'。" },
    { title: "⑤ 逐段给出参数", text: "tool-call-delta 携带工具调用的 id、name，以及一段参数文本 argumentsDelta。" },
    { title: "⑥ 结束工具调用块", text: "block-end 附上完整的 tool-call 块：id、name 与参数字符串。" },
    { title: "⑦ 报告 token 用量", text: "usage 分片给出 inputTokens 与 outputTokens。" },
    { title: "⑧ 给出结束原因", text: "finish 的 reason.kind 为 'stop' 表示正常结束；为 'tool-calls' 时表示需要执行工具。" },
  ],
};
type Strings = typeof zh;

const en: Strings = {
  title: "LLM adapters: stream() must yield chunks in order",
  desc: "An adapter converts your model service's response into dsh stream chunks (StreamChunk). Press play: the left side shows the chunks the adapter yields one by one, the right side shows the model output dsh assembles.",
  chunks: "Chunks yielded by the adapter",
  output: "Model output assembled by dsh",
  block: "Block",
  done: "Complete",
  streaming: "Receiving…",
  how: "How: extend LlmAdapter and implement stream(options), converting dsh's unified request into your service's format and the response back into dsh stream chunks.",
  register: "Register it: ctx.llm.registerAdapter(providers, adapter)",
  noAdapter: "If your model service already speaks a common protocol such as OpenAI's, you usually do NOT need an adapter: enter the provider ID, Base URL and protocol in Settings → Models → Custom model API.",
  steps: [
    { title: "1. Start a text block", text: "Every content block starts with block-start: index is the block number and blockType says this is a text block." },
    { title: "2. Stream the text", text: "Text is streamed with text-delta chunks; here 'Hello' arrives in one piece." },
    { title: "3. End the text block", text: "Every content block ends with block-end, carrying the complete block: { type: 'text', text: 'Hello' }." },
    { title: "4. Start a tool-call block", text: "A tool-call block also starts with block-start, with blockType set to 'tool-call'." },
    { title: "5. Stream the arguments", text: "tool-call-delta carries the call's id and name, plus a piece of argument text in argumentsDelta." },
    { title: "6. End the tool-call block", text: "block-end carries the complete tool-call block: id, name and the argument string." },
    { title: "7. Report token usage", text: "The usage chunk reports inputTokens and outputTokens." },
    { title: "8. Give the finish reason", text: "A reason.kind of 'stop' in finish means a normal end; 'tool-calls' means tools must be executed." },
  ],
};

const CHUNKS = [
  { type: "block-start", rest: ", index: 0, blockType: 'text' }", color: "text-brand-300" },
  { type: "text-delta", rest: ", index: 0, text: 'Hello' }", color: "text-ok-400" },
  { type: "block-end", rest: ", index: 0, block: { type: 'text', text: 'Hello' } }", color: "text-violet-400" },
  { type: "block-start", rest: ", index: 1, blockType: 'tool-call' }", color: "text-brand-300" },
  { type: "tool-call-delta", rest: `, index: 1, id: 'call-123', name: 'bash', argumentsDelta: '{"command":"ls"}' }`, color: "text-ok-400" },
  { type: "block-end", rest: ", index: 1, block: { type: 'tool-call', … } }", color: "text-violet-400" },
  { type: "usage", rest: ", usage: { inputTokens: 100, outputTokens: 50 } }", color: "text-warn-400" },
  { type: "finish", rest: ", reason: { kind: 'stop' } }", color: "text-aqua-400" },
];

function Block({ n, kind, done, labels, children }: { n: number; kind: string; done: boolean; labels: Strings; children: string }) {
  return (
    <motion.div layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className={`rounded-lg border px-3 py-2 font-mono text-xs ${done ? "border-ok-500/40 bg-ok-500/10" : "border-brand-400/60 bg-brand-500/10"}`}>
      <div className="flex items-center gap-2 text-[11px] text-fg-3">
        <span>
          {labels.block} {n} · {kind}
        </span>
        <span className={`ml-auto ${done ? "text-ok-600 dark:text-ok-400" : "text-brand-600 dark:text-brand-300"}`}>{done ? labels.done : labels.streaming}</span>
      </div>
      <div className="mt-1 break-all text-fg">
        {children}
        {!done && <span className="animate-pulse-soft">▍</span>}
      </div>
    </motion.div>
  );
}

export default function AdapterStream() {
  const S = useVizStrings(zh, en);
  const viz = useStepped({ totalSteps: CHUNKS.length, interval: 1400 });
  const step = viz.currentStep;

  return (
    <VizFrame title={S.title} desc={S.desc}>
      <div className="@container space-y-4">
        <div className="grid items-center gap-3 @lg:grid-cols-[1fr_auto_1fr]">
          <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0f1320] font-mono text-xs">
            <div className="border-b border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] text-zinc-500">{S.chunks}</div>
            <div className="min-h-[13.5rem] space-y-0.5 p-3">
              {CHUNKS.slice(0, step + 1).map((c, i) => (
                <motion.div key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} className="flex gap-2 leading-6">
                  <span className="w-5 shrink-0 text-right text-zinc-600">{i + 1}</span>
                  <span className="tok-keyword">yield</span>
                  <span className="whitespace-pre text-zinc-300">
                    {"{ type: '"}
                    <span className={c.color}>{c.type}</span>
                    {"'"}
                    {c.rest}
                  </span>
                </motion.div>
              ))}
            </div>
          </div>

          <motion.div key={step} initial={{ scale: 0.6, opacity: 0.3 }} animate={{ scale: 1, opacity: 1 }} className="flex justify-center text-brand-500 @lg:rotate-0 rotate-90">
            <ArrowRight size={18} />
          </motion.div>

          <div className="rounded-xl border border-line bg-surface-3/60 p-3">
            <div className="mb-2 text-[11px] font-semibold text-fg-3">{S.output}</div>
            <div className="min-h-[11.5rem] space-y-2">
              <Block n={0} kind="text" done={step >= 2} labels={S}>
                {step >= 1 ? "Hello" : ""}
              </Block>
              {step >= 3 && (
                <Block n={1} kind="tool-call" done={step >= 5} labels={S}>
                  {`id: call-123 · name: bash · arguments: ${step >= 4 ? '{"command":"ls"}' : ""}`}
                </Block>
              )}
            </div>
            {step >= 6 && (
              <div className="mt-2 flex flex-wrap gap-1.5 border-t border-line pt-2 font-mono text-[11px]">
                {step >= 6 && <span className="rounded bg-warn-500/10 px-2 py-0.5 text-warn-600 dark:text-warn-400">usage: in 100 · out 50</span>}
                {step >= 7 && <span className="rounded bg-aqua-500/10 px-2 py-0.5 text-aqua-700 dark:text-aqua-300">finish: stop</span>}
              </div>
            )}
          </div>
        </div>

        <div className="grid gap-3 text-sm leading-6 @xl:grid-cols-2">
          <p className="flex gap-2 rounded-xl border border-line bg-surface-3/60 p-3 text-fg-2">
            <Plug size={16} className="mt-1 shrink-0 text-brand-500" />
            <span>
              {S.how}
              <code className="mt-1 block rounded bg-surface-2 px-2 py-1 font-mono text-xs text-brand-700 dark:text-brand-300">{S.register}</code>
            </span>
          </p>
          <p className="flex gap-2 rounded-xl border border-aqua-500/30 bg-aqua-500/[0.07] p-3 text-fg-2">
            <Settings2 size={16} className="mt-1 shrink-0 text-aqua-500" />
            {S.noAdapter}
          </p>
        </div>
        <StepControls viz={viz} steps={S.steps} />
      </div>
    </VizFrame>
  );
}
