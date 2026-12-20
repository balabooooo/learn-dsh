import { AnimatePresence, motion } from "framer-motion";
import { FlowArrow, FlowNode, StepControls, VizFrame, type NodeState } from "./shared";
import { useStepped } from "@/hooks";
import { useVizStrings } from "./useViz";

const zh = {
  title: "能力 seam：可替换能力的三种角色",
  desc: "seam 指一项可以被整体替换的能力。以“执行 Bash 命令”为例，三种角色各司其职：定义接口、提供实现、使用能力。",
  roles: { consumer: "Consumer · 消费方", definition: "Service Definition · 接口", provider: "Service Provider · 提供方" },
  inject: "inject shell",
  impl: "实现 implements",
  noDirect: "提供方与消费方互不直接依赖",
  local: "在本机执行",
  remote: "在远程沙箱执行",
  remoteName: "远程沙箱实现",
  unchanged: "接口与消费方都不用改",
  toolNote: "模型可调用的工具",
  migrate: "一起迁移",
  tools: ["Bash", "终端 terminal", "LSP"],
  facts: [
    "ctx.shell = 一个 Cordis 服务 + 请求、结果类型",
    "dsh-bash-local 实现 ctx.shell · 多个实现，由配置选择",
    "dsh-tool-bash  inject ['shell']  → 注册模型可调用的工具",
    "config: 换一个提供方 → 接口与消费方不变",
    "文件系统 + 子进程 = 同一个执行环境 → Bash、终端、LSP 一起迁移",
  ],
  steps: [
    { title: "① 定义：约定接口", text: "Service Definition（dsh-shell）定义这项能力的接口：一个 Cordis 服务，以及它的请求、结果类型。" },
    { title: "② 提供方：给出实现", text: "Service Provider（dsh-bash-local）在本机执行命令。可以有不只一个实现，通过配置文件选择使用哪一个。" },
    { title: "③ 消费方：使用能力", text: "Consumer（dsh-tool-bash）把它变成模型可调用的工具。消费方注入的是定义（接口），从不直接依赖某个提供方。" },
    { title: "④ 替换提供方", text: "把提供方换成远程沙箱实现。因为消费方只依赖接口，接口和消费方都不用改。" },
    { title: "⑤ 整个能力一起迁移", text: "文件系统和子进程共用同一个执行环境。换成远程沙箱后，Bash、终端、LSP 工具会一起迁移到远程，不需要为每个工具各写一个“远程版”。" },
  ],
};
const en: typeof zh = {
  title: "Capability seams: three roles of a replaceable capability",
  desc: "A seam is a capability that can be replaced as a whole. Taking “run a Bash command” as the example, three roles cooperate: define the interface, provide the implementation, consume the capability.",
  roles: { consumer: "Consumer · 消费方", definition: "Service Definition · 接口", provider: "Service Provider · 提供方" },
  inject: "inject shell",
  impl: "implements 实现",
  noDirect: "the provider and the consumer never depend on each other directly",
  local: "runs locally",
  remote: "runs in a remote sandbox",
  remoteName: "remote sandbox implementation",
  unchanged: "interface and consumer stay unchanged",
  toolNote: "模型可调用的工具 model-callable tool",
  migrate: "migrate together",
  tools: ["Bash", "terminal 终端", "LSP"],
  facts: [
    "ctx.shell = a Cordis service + request / result types",
    "dsh-bash-local implements ctx.shell · several implementations, chosen via config",
    "dsh-tool-bash  inject ['shell']  → registers a model-callable tool",
    "config: swap the provider → interface and consumer unchanged",
    "file system + subprocess = one execution environment → Bash, terminal, LSP migrate together",
  ],
  steps: [
    { title: "① Definition: agree on an interface", text: "The Service Definition (dsh-shell) defines the interface of the capability: a Cordis service plus its request and result types." },
    { title: "② Provider: implement it", text: "The Service Provider (dsh-bash-local) runs commands on this machine. Several implementations may exist, and the config file chooses which one to use." },
    { title: "③ Consumer: use the capability", text: "The Consumer (dsh-tool-bash) turns it into a model-callable tool. The consumer injects the definition (the interface), never a specific provider." },
    { title: "④ Replace the provider", text: "Swap the provider for a remote sandbox implementation. Because the consumer depends only on the interface, neither the interface nor the consumer changes." },
    { title: "⑤ The whole capability migrates together", text: "The file system and subprocesses share one execution environment. With a remote sandbox, the Bash, terminal and LSP tools migrate to the remote together — no per-tool “remote version” needed." },
  ],
};

export default function Seam() {
  const S = useVizStrings(zh, en);
  const viz = useStepped({ totalSteps: 5, interval: 1800 });
  const step = viz.currentStep;
  const remote = step >= 3;
  const st = (n: number): NodeState => (step === n ? "active" : step > n ? "done" : "idle");
  const locked: NodeState = remote ? "active" : "done";

  const consumer = (
    <FlowNode label="dsh-tool-bash" sub={`${S.roles.consumer} · ${remote ? S.unchanged : S.toolNote}`} tone="aqua" state={step < 2 ? "dim" : remote ? "active" : st(2)} mono />
  );
  const definition = (
    <FlowNode label="dsh-shell" sub={S.roles.definition} tone="violet" state={remote ? locked : st(0)} mono />
  );
  const provider = (
    <FlowNode label={remote ? S.remoteName : "dsh-bash-local"} sub={`${S.roles.provider} · ${remote ? S.remote : S.local}`} tone={remote ? "warn" : "ok"} state={remote ? "active" : st(1)} />
  );

  return (
    <VizFrame title={S.title} desc={S.desc}>
      <div className="@container">
        <div className="flex flex-col items-center gap-1 @lg:hidden">
          {consumer}
          <VLabel on={step >= 2} text={S.inject} />
          <FlowArrow dir="down" active={step >= 2} color="brand" />
          {definition}
          <FlowArrow dir="up" active={step >= 1} color="ok" />
          <VLabel on={step >= 1} text={S.impl} />
          {provider}
        </div>
        <div className="hidden items-center justify-center gap-2 @lg:flex">
          {consumer}
          <FlowArrow active={step >= 2} label={S.inject} color="brand" />
          {definition}
          <FlowArrow dir="left" active={step >= 1} label={S.impl} color="ok" />
          <AnimatePresence mode="wait">
            <motion.div key={remote ? "remote" : "local"} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              {provider}
            </motion.div>
          </AnimatePresence>
        </div>
        <motion.div animate={{ opacity: step >= 2 ? 1 : 0.3 }} className="mx-auto mt-2 w-full max-w-[520px] border-t-2 border-dashed border-fg-3" />
        <motion.p animate={{ opacity: step >= 2 ? 1 : 0.5 }} className="mt-1 text-center text-[11px] text-fg-3">
          ⤳ {S.noDirect}
        </motion.p>

        <div className="mt-3 rounded-xl border border-white/10 bg-[#0f1320] px-3 py-2 font-mono text-xs leading-6 text-zinc-200 shadow-sm">
          <motion.span key={step} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} className="block">
            <span className="text-brand-300">{S.facts[step]}</span>
          </motion.span>
        </div>

        <AnimatePresence>
          {step === 4 && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
              <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 rounded-xl border border-warn-500/40 bg-warn-500/10 p-3">
                {S.tools.map((t) => (
                  <FlowNode key={t} label={t} tone="warn" state="done" className="px-2 py-1" />
                ))}
                <FlowArrow active label={S.migrate} color="ok" />
                <FlowNode label={S.remoteName} tone="ok" state="active" className="px-2 py-1" />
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

function VLabel({ on, text }: { on: boolean; text: string }) {
  return <motion.span animate={{ opacity: on ? 1 : 0.4 }} className="font-mono text-[10px] text-fg-3">{text}</motion.span>;
}
