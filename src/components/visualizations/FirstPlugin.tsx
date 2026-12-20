import { AnimatePresence, motion } from "framer-motion";
import { FileCode2, Globe, Terminal } from "lucide-react";
import { tokenize } from "@/lib/highlight";
import type { Lang } from "@/types/content";
import { FlowArrow, FlowNode, StepControls, TermLine, VizFrame } from "./shared";
import type { NodeState } from "./shared";
import { useStepped, useVizStrings } from "./useViz";

const zh = {
  title: "加载第一个本地插件（已实测）",
  desc: "三步：写插件文件 → 写覆盖层 cordis.yml → 用 --patch 启动。下面的过程在真实环境中运行通过。",
  pluginNote: "一个插件 = 一个导出 apply 函数的模块",
  absPath: "name 必须是绝对路径！",
  term: "终端",
  wait: "（等待命令…）",
  calls: "调用 apply(ctx)",
  afterLoad: "加载文件后",
  ready: "Web UI 就绪",
  open: "在浏览器打开这个地址，开始第一次对话。",
  steps: [
    {
      title: "写插件文件 my-plugin.ts",
      text: "一个插件就是一个导出 apply 函数的模块。这里还导出了 name = 'hello-plugin'；apply 里的 console.log 会在插件加载时执行。",
    },
    {
      title: "写覆盖层 cordis.yml",
      text: "用 insert 把插件插入配置列表。注意：name 必须是指向插件文件的绝对路径。",
    },
    {
      title: "启动：dsh web --patch ./scratch-plugin/cordis.yml",
      text: "--patch 把这份覆盖层叠加到启动配置上，其他配置保持不变。",
    },
    {
      title: "dsh 加载文件并调用 apply",
      text: "dsh 加载这个文件，调用 apply(ctx) 并传入当前的 Context，于是终端打印出 [hello-plugin] plugin loaded!",
    },
    {
      title: "Web UI 就绪",
      text: "终端接着打印出访问地址 dsh web: http://127.0.0.1:3080/?token=……。打开它，就能开始第一次对话。",
    },
  ],
};

const en = {
  title: "Loading your first local plugin (tested)",
  desc: "Three steps: write the plugin file → write the overlay cordis.yml → start with --patch. This flow was verified in a real environment.",
  pluginNote: "A plugin = a module that exports an apply function",
  absPath: "name must be an ABSOLUTE path!",
  term: "Terminal",
  wait: "(waiting for a command…)",
  calls: "calls apply(ctx)",
  afterLoad: "after loading the file",
  ready: "Web UI ready",
  open: "Open this address in a browser to start your first conversation.",
  steps: [
    {
      title: "Write the plugin file my-plugin.ts",
      text: "A plugin is just a module that exports an apply function. It also exports name = 'hello-plugin'; the console.log inside apply runs when the plugin loads.",
    },
    {
      title: "Write the overlay cordis.yml",
      text: "insert adds the plugin to the config list. Note: name must be the ABSOLUTE path to the plugin file.",
    },
    {
      title: "Start: dsh web --patch ./scratch-plugin/cordis.yml",
      text: "--patch stacks this overlay on top of the startup config; everything else stays unchanged.",
    },
    {
      title: "dsh loads the file and calls apply",
      text: "dsh loads the file, calls apply(ctx) with the current Context — and the terminal prints [hello-plugin] plugin loaded!",
    },
    {
      title: "Web UI is ready",
      text: "The terminal then prints the access address dsh web: http://127.0.0.1:3080/?token=……. Open it to start your first conversation.",
    },
  ],
};

const TS = [
  "import type { Context } from '@deepseek-ai/cordis'",
  "",
  "export const name = 'hello-plugin'",
  "",
  "export function apply(ctx: Context) {",
  "  console.log('[hello-plugin] plugin loaded!')",
  "}",
];
const YML = ["- insert:", "    - id: hello", "      name: '/absolute/path/to/deepseek-harness/scratch-plugin/src/my-plugin.ts'"];

function Panel({ file, lines, lang, on, note, hl }: { file: string; lines: string[]; lang: Lang; on: boolean; note: string; hl: number[] }) {
  return (
    <div className={`overflow-hidden rounded-xl border bg-[#0f1320] transition-colors ${on ? "border-brand-500" : "border-white/10"}`}>
      <div className="flex items-center gap-1.5 border-b border-white/10 bg-white/[0.04] px-3 py-1.5 font-mono text-[11px] text-brand-200/80">
        <FileCode2 size={12} className="shrink-0" />
        <span className="truncate">{file}</span>
      </div>
      <pre className="overflow-x-auto p-3 font-mono text-xs leading-5 text-zinc-200">
        {lines.map((line, i) => (
          <div key={i} className={`-mx-1 rounded px-1 ${on && hl.includes(i) ? "bg-warn-500/25" : ""}`}>
            <span className="whitespace-pre">
              {line
                ? tokenize(line, lang).map((t, k) => (
                    <span key={k} className={`tok-${t.type}`}>{t.text}</span>
                  ))
                : " "}
            </span>
          </div>
        ))}
      </pre>
      <div className="border-t border-white/10 px-3 py-1.5 text-[11px] leading-4 text-warn-400">{note}</div>
    </div>
  );
}

export default function FirstPlugin() {
  const S = useVizStrings(zh, en);
  const viz = useStepped({ totalSteps: 5, interval: 1800 });
  const s = viz.currentStep;
  const st = (i: number): NodeState => (s === i ? "active" : s > i ? "done" : "idle");

  return (
    <VizFrame title={S.title} desc={S.desc}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Panel file="scratch-plugin/src/my-plugin.ts" lines={TS} lang="ts" on={s === 0} note={S.pluginNote} hl={[2, 4, 5]} />
        <Panel file="scratch-plugin/cordis.yml" lines={YML} lang="yaml" on={s === 1} note={S.absPath} hl={[2]} />
      </div>

      {/* dsh 加载 → 调用 apply → 就绪 */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-1 rounded-xl border border-line bg-surface-3 p-3">
        <FlowNode label="dsh" sub="--patch" tone="brand" state={st(2)} />
        <div className="flex flex-col items-center px-1">
          <span className="mb-3 whitespace-nowrap text-[10px] text-fg-3">{S.afterLoad}</span>
          <FlowArrow active={s >= 3} />
        </div>
        <FlowNode label={S.calls} sub="apply(ctx)" mono tone="violet" state={st(3)} />
        <FlowArrow active={s >= 4} color="ok" />
        <FlowNode label={S.ready} tone="ok" state={st(4)} />
      </div>

      {/* 终端 */}
      <div className={`mt-3 overflow-hidden rounded-xl border bg-[#0f1320] transition-colors ${s >= 2 ? "border-brand-500" : "border-white/10"}`}>
        <div className="flex items-center gap-1.5 border-b border-white/10 bg-white/[0.04] px-3 py-1.5 font-mono text-[11px] text-zinc-400">
          <Terminal size={12} />
          {S.term}
        </div>
        <div className="space-y-0.5 p-3">
          {s < 2 && <div className="font-mono text-xs leading-6 text-zinc-500">{S.wait}</div>}
          {s >= 2 && <TermLine prompt="$" text="dsh web --patch ./scratch-plugin/cordis.yml" />}
          {s >= 3 && <TermLine text="[hello-plugin] plugin loaded!" tone="ok" />}
          {s >= 4 && <TermLine text="dsh web: http://127.0.0.1:3080/?token=……" tone="brand" />}
        </div>
        <AnimatePresence>
          {s === 4 && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-1.5 border-t border-white/10 px-3 py-1.5 text-[11px] text-ok-400"
            >
              <Globe size={12} />
              {S.open}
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
