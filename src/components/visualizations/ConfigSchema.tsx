import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, XCircle } from "lucide-react";
import { tokenize } from "@/lib/highlight";
import { FlowArrow, TermLine, VizFrame } from "./shared";
import { useVizStrings } from "./useViz";

const zh = {
  title: "配置与校验（已实测）",
  desc: "插件用 Schema 声明配置模式；加载时框架用它校验 cordis.yml 里的 config，并补齐默认值。点选三种配置，看结果有什么不同。",
  file: "config-demo.ts",
  configFile: "cordis.yml",
  schemaTitle: "插件 config-demo 声明的配置模式（节选）",
  variants: { a: "只写 targets", b: "两项都写", c: "targets 写成字符串" },
  checkTitle: "加载时：校验并填充默认值",
  from: { config: "来自配置", default: "由默认值补齐", error: "类型不符" },
  result: { ok: "校验通过：调用 apply(ctx, config)", fail: "校验失败：插件进入 FAILED 状态，不会以错误的配置启动" },
  console: "控制台输出",
  principle: "原则：配置错误要大声失败（fail loudly on bad config）。能通过模式表达的约束写进模式，让错误在加载阶段就暴露，而不是运行到一半才出问题。",
};
type Strings = typeof zh;
type Variant = keyof Strings["variants"];
type Status = keyof Strings["from"];

const en: Strings = {
  title: "Configuration and validation (verified)",
  desc: "A plugin declares its config schema with Schema; at load time the framework validates the config from cordis.yml against it and fills in defaults. Pick one of three configs and compare what happens.",
  file: "config-demo.ts",
  configFile: "cordis.yml",
  schemaTitle: "Config schema declared by the config-demo plugin (excerpt)",
  variants: { a: "Only targets", b: "Both fields", c: "targets as a string" },
  checkTitle: "At load time: validate and fill defaults",
  from: { config: "From config", default: "Filled by default", error: "Wrong type" },
  result: { ok: "Validation passed: apply(ctx, config) is called", fail: "Validation failed: the plugin enters FAILED and never starts with a bad config" },
  console: "Console output",
  principle: "Principle: fail loudly on bad config. Put every constraint you can express into the schema so the error surfaces at load time, instead of halfway through a run.",
};

const SCHEMA = [
  "export const Config = Schema.object({",
  "  greeting: Schema.string().default('Hello'),",
  "  targets: Schema.array(String).default(['world']),",
  "})",
  "",
  "export function apply(ctx: Context, config: Config) {",
  "  for (const target of config.targets) {",
  "    console.log(`${config.greeting}, ${target}!`)",
  "  }",
  "}",
].join("\n");
const CONFIGS: Record<Variant, string> = {
  a: "- name: './config-demo.ts'\n  config:\n    targets: ['alpha', 'beta']",
  b: "- name: './config-demo.ts'\n  config:\n    greeting: 'Hi'\n    targets: ['world']",
  c: "- name: './config-demo.ts'\n  config:\n    targets: 'not-an-array'",
};
/** 配置变化时，模式中需要关注的那一行 */
const HL: Record<Variant, number[]> = { a: [1], b: [], c: [2] };
const CHECK: Record<Variant, { key: string; value: string; status: Status }[]> = {
  a: [
    { key: "greeting", value: "'Hello'", status: "default" },
    { key: "targets", value: "['alpha', 'beta']", status: "config" },
  ],
  b: [
    { key: "greeting", value: "'Hi'", status: "config" },
    { key: "targets", value: "['world']", status: "config" },
  ],
  c: [{ key: "targets", value: "'not-an-array'", status: "error" }],
};
const OUT: Record<Variant, { text: string; bad?: boolean }[]> = {
  a: [{ text: "Hello, alpha!" }, { text: "Hello, beta!" }],
  b: [{ text: "Hi, world!" }],
  c: [{ text: "ValidationError: invalid config:", bad: true }, { text: "  - $.targets expected array but got not-an-array", bad: true }],
};
const BADGE: Record<Status, string> = {
  config: "bg-aqua-500/10 text-aqua-700 dark:text-aqua-300",
  default: "bg-brand-500/10 text-brand-700 dark:text-brand-300",
  error: "bg-bad-500/10 text-bad-600 dark:text-bad-400",
};

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0f1320] text-xs">
      <div className="border-b border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[11px] text-zinc-500">{title}</div>
      {children}
    </div>
  );
}

function Code({ code, lang, hl }: { code: string; lang: "ts" | "yaml"; hl: number[] }) {
  return (
    <pre className="overflow-x-auto p-3 font-mono leading-6">
      {code.split("\n").map((line, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, x: -6 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.04 }}
          className={`flex rounded ${hl.includes(i) ? "bg-brand-500/20" : ""}`}
        >
          <span className="whitespace-pre">
            {tokenize(line, lang).map((t, k) => (
              <span key={k} className={`tok-${t.type}`}>{t.text}</span>
            ))}
          </span>
        </motion.div>
      ))}
    </pre>
  );
}

export default function ConfigSchema() {
  const S = useVizStrings(zh, en);
  const [v, setV] = useState<Variant>("a");
  const failed = v === "c";

  return (
    <VizFrame title={S.title} desc={S.desc}>
      <div className="@container space-y-4">
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(zh.variants) as Variant[]).map((k) => (
            <button
              key={k}
              onClick={() => setV(k)}
              className={`rounded-lg border px-3 py-1.5 text-xs transition-colors ${
                v === k ? "border-brand-400 bg-brand-500/10 font-semibold text-brand-700 dark:border-brand-600 dark:text-brand-200" : "border-line bg-surface-2 text-fg-2 hover:border-brand-300"
              }`}
            >
              <span className="mr-1.5 font-mono text-fg-3">{k.toUpperCase()}</span>
              {S.variants[k]}
            </button>
          ))}
        </div>

        <Panel title={S.file}>
          <Code code={SCHEMA} lang="ts" hl={HL[v]} />
        </Panel>

        <div className="grid items-stretch gap-3 @2xl:grid-cols-[1fr_auto_1fr_auto_1fr]">
          <AnimatePresence mode="wait">
            <motion.div key={v} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}>
              <Panel title={S.configFile}>
                <Code code={CONFIGS[v]} lang="yaml" hl={[]} />
              </Panel>
            </motion.div>
          </AnimatePresence>
          <div className="hidden justify-center @2xl:flex">
            <FlowArrow active />
          </div>
          <div className="flex justify-center @2xl:hidden">
            <FlowArrow dir="down" active />
          </div>
          <div className="rounded-xl border border-line bg-surface-3/60 p-3 text-xs">
            <div className="mb-2 font-semibold text-fg">{S.checkTitle}</div>
            {CHECK[v].map((r) => (
              <motion.div key={`${v}-${r.key}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-wrap items-center gap-2 py-1">
                <code className="font-mono text-fg">{r.key}</code>
                <span className="break-all font-mono text-fg-2">{r.value}</span>
                <span className={`ml-auto rounded px-1.5 py-0.5 text-[11px] ${BADGE[r.status]}`}>{S.from[r.status]}</span>
              </motion.div>
            ))}
            <div className={`mt-2 flex gap-2 border-t border-line pt-2 leading-5 ${failed ? "text-bad-600 dark:text-bad-400" : "text-ok-600 dark:text-ok-400"}`}>
              {failed ? <XCircle size={14} className="mt-0.5 shrink-0" /> : <CheckCircle2 size={14} className="mt-0.5 shrink-0" />}
              {failed ? S.result.fail : S.result.ok}
            </div>
          </div>
          <div className="hidden justify-center @2xl:flex">
            <FlowArrow active={false} color={failed ? "bad" : "brand"} />
          </div>
          <div className="flex justify-center @2xl:hidden">
            <FlowArrow dir="down" active={false} color={failed ? "bad" : "brand"} />
          </div>
          <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0f1320] font-mono text-xs">
            <div className="border-b border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] text-zinc-500">{S.console}</div>
            <div className="min-h-[5.5rem] space-y-0.5 p-3">
              {OUT[v].map((l, i) => (
                <TermLine key={`${v}-${i}`} text={l.text} tone={l.bad ? "bad" : "ok"} />
              ))}
            </div>
          </div>
        </div>

        <p className="rounded-xl border border-bad-500/30 bg-bad-500/[0.07] p-3 text-sm leading-6 text-fg-2">
          <span className="font-semibold text-bad-600 dark:text-bad-400">{S.principle}</span>
        </p>
      </div>
    </VizFrame>
  );
}
