import { AnimatePresence, motion } from "framer-motion";
import { RotateCcw, Trash2, TriangleAlert } from "lucide-react";
import { tokenize } from "@/lib/highlight";
import type { Lang } from "@/types/content";
import { FlowArrow, FlowNode, StepControls, TermLine, VizFrame } from "./shared";
import type { NodeState } from "./shared";
import { useStepped, useVizStrings } from "./useViz";

const zh = {
  title: "依赖注入：加载顺序由依赖决定",
  desc: "cordis.yml 里 consumer.ts 写在 greeter.ts 前面，但 greeter 先运行——顺序由依赖关系决定，与书写位置无关。",
  ymlFile: "cordis.yml",
  remove: "删除 greeter.ts",
  restore: "恢复 greeter.ts",
  term: "终端",
  silent: "（没有任何输出）",
  forever: "consumer 永远停在 PENDING：没有报错，也没有输出。",
  greeter: "greeter.ts",
  provides: "提供 greeter 服务",
  removed: "已从列表删除",
  pending: "PENDING",
  box: "Context 容器",
  waits: "等待声明的服务就绪",
  consumer: "consumer.ts",
  needs: "inject = ['greeter']",
  applied: "apply 已调用",
  provide: "提供 provide",
  inject: "注入 inject",
  steps: [
    {
      title: "两个插件都从 PENDING 开始",
      text: "插件刚被容器登记时状态是 PENDING，还没有运行 apply。配置文件里 consumer.ts 写在 greeter.ts 前面。",
    },
    {
      title: "greeter.ts 先运行，提供 ctx.greeter",
      text: "greeter 没有依赖，所以立即运行并挂出 greeter 服务。谁先谁后由依赖决定，和文件里的书写顺序无关。",
    },
    {
      title: "容器等依赖就绪，才调用 consumer 的 apply",
      text: "consumer 声明了 inject = ['greeter']。容器等到 greeter 服务就绪，才调用它的 apply——此时 ctx.greeter 一定存在。",
    },
    {
      title: "终端打印 Hello, world!",
      text: "apply 里调用 ctx.greeter，终端输出 Hello, world!。如果 greeter 晚于 consumer 加载，结果完全一样。",
    },
    {
      title: "删掉 greeter.ts：consumer 永远 PENDING",
      text: "把 ./greeter.ts 从 cordis.yml 中删除，就没有任何插件提供 greeter。consumer 会一直停在 PENDING：不报错，也没有输出。这是「插件没反应」最常见的原因。",
    },
  ],
};

const en = {
  title: "Dependency injection: load order is decided by dependencies",
  desc: "In cordis.yml, consumer.ts is listed before greeter.ts, yet greeter runs first — order is decided by dependencies, not by position in the file.",
  ymlFile: "cordis.yml",
  remove: "Remove greeter.ts",
  restore: "Restore greeter.ts",
  term: "Terminal",
  silent: "(no output at all)",
  forever: "consumer stays PENDING forever: no error, no output.",
  greeter: "greeter.ts",
  provides: "provides the greeter service",
  removed: "removed from the list",
  pending: "PENDING",
  box: "Context container",
  waits: "waits for the declared service",
  consumer: "consumer.ts",
  needs: "inject = ['greeter']",
  applied: "apply called",
  provide: "provide",
  inject: "inject",
  steps: [
    {
      title: "Both plugins start as PENDING",
      text: "When the container registers a plugin it is PENDING: apply has not run yet. In the config file, consumer.ts is listed before greeter.ts.",
    },
    {
      title: "greeter.ts runs first and provides ctx.greeter",
      text: "greeter has no dependencies, so it runs immediately and exposes the greeter service. Order is decided by dependencies, not by position in the file.",
    },
    {
      title: "The container waits for the dependency, then calls consumer's apply",
      text: "consumer declares inject = ['greeter']. Only once the greeter service is ready does the container call its apply — ctx.greeter is guaranteed to exist.",
    },
    {
      title: "The console prints Hello, world!",
      text: "apply calls ctx.greeter and the console prints Hello, world!. If greeter were loaded after consumer, the result would be exactly the same.",
    },
    {
      title: "Remove greeter.ts: consumer stays PENDING forever",
      text: "Delete ./greeter.ts from cordis.yml and nothing provides greeter. consumer stays PENDING forever: no error, no output. This is the most common cause of \"my plugin does nothing\".",
    },
  ],
};

const YML = ["- name: './consumer.ts'", "- name: './greeter.ts'"];

function Code({ lines, lang, hl = [], strike = [] }: { lines: string[]; lang: Lang; hl?: number[]; strike?: number[] }) {
  return (
    <pre className="overflow-x-auto rounded-lg bg-[#0f1320] p-3 font-mono text-xs leading-5 text-zinc-200">
      {lines.map((line, i) => (
        <div key={i} className={`rounded px-1 ${hl.includes(i) ? "bg-warn-500/20" : ""} ${strike.includes(i) ? "text-zinc-500 line-through" : ""}`}>
          <span className="whitespace-pre">
            {tokenize(line, lang).map((t, k) => (
              <span key={k} className={`tok-${t.type}`}>{t.text}</span>
            ))}
          </span>
        </div>
      ))}
    </pre>
  );
}

function VArrow({ active, label, color }: { active: boolean; label: string; color: "brand" | "ok" }) {
  return (
    <div className="relative flex h-12 items-center justify-center">
      <FlowArrow dir="down" active={active} color={color} />
      <span className="absolute left-[calc(50%+16px)] whitespace-nowrap text-[10px] text-fg-3">{label}</span>
    </div>
  );
}

export default function DiConcept() {
  const S = useVizStrings(zh, en);
  const viz = useStepped({ totalSteps: 5, interval: 1800 });
  const s = viz.currentStep;
  const gone = s === 4;

  const gSt: NodeState = gone ? "dim" : s === 0 ? "idle" : "done";
  const cSt: NodeState = gone || s < 3 ? "idle" : "done";
  const boxSt: NodeState = s === 2 ? "active" : s === 3 ? "done" : "idle";
  const badge = (text: string) => (
    <span className="mt-1 inline-block rounded bg-warn-500/15 px-1.5 py-0.5 font-mono text-[10px] text-warn-600 dark:text-warn-400">{text}</span>
  );

  return (
    <VizFrame title={S.title} desc={S.desc}>
      <div className="grid gap-3 lg:grid-cols-2">
        {/* 左：配置 + 终端 */}
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs text-fg-3">{S.ymlFile}</span>
            <button
              onClick={() => viz.goTo(gone ? 3 : 4)}
              className={`flex items-center gap-1 rounded-md border px-2 py-1 text-xs transition-colors ${
                gone
                  ? "border-ok-500/40 bg-ok-500/10 text-ok-600 hover:bg-ok-500/20 dark:text-ok-400"
                  : "border-bad-500/40 bg-bad-500/10 text-bad-600 hover:bg-bad-500/20 dark:text-bad-400"
              }`}
            >
              {gone ? <RotateCcw size={13} /> : <Trash2 size={13} />}
              {gone ? S.restore : S.remove}
            </button>
          </div>
          <Code lines={YML} lang="yaml" hl={gone ? [] : s === 0 ? [0, 1] : [1]} strike={gone ? [1] : []} />
          <div className="rounded-lg bg-[#0f1320] p-3 font-mono text-xs text-zinc-200">
            <div className="mb-1 text-[10px] uppercase tracking-wide text-zinc-500">{S.term}</div>
            {!gone && s >= 3 ? <TermLine text="Hello, world!" tone="ok" /> : <div className="leading-6 text-zinc-500">{S.silent}</div>}
            <AnimatePresence>
              {gone && (
                <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-1 flex items-start gap-1 leading-5 text-warn-400">
                  <TriangleAlert size={13} className="mt-1 shrink-0" />
                  <span>{S.forever}</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* 右：容器装配 */}
        <div className="rounded-xl border border-line bg-surface-3 p-3">
          <div className="flex flex-col items-center">
            <FlowNode
              label={S.greeter}
              sub={gone ? S.removed : s === 0 ? badge(S.pending) : S.provides}
              tone="ok"
              state={gSt}
              mono
              className="max-w-[220px]"
            />
            <VArrow active={!gone && s >= 1} label={S.provide} color="ok" />
            <FlowNode label={S.box} sub={S.waits} tone="brand" state={boxSt} className="max-w-[220px]" />
            <VArrow active={!gone && s >= 2} label={S.inject} color="brand" />
            <motion.div animate={{ opacity: gone ? 0.45 : 1 }}>
              <FlowNode
                label={S.consumer}
                sub={
                  <>
                    <span className="font-mono">{S.needs}</span>
                    {cSt === "done" ? <span className="mt-1 block text-ok-600 dark:text-ok-400">✓ {S.applied}</span> : badge(S.pending)}
                  </>
                }
                tone={cSt === "done" ? "ok" : "warn"}
                state={cSt}
                mono
                className="max-w-[220px]"
              />
            </motion.div>
          </div>
        </div>
      </div>
      <div className="mt-4">
        <StepControls viz={viz} steps={S.steps} />
      </div>
    </VizFrame>
  );
}
