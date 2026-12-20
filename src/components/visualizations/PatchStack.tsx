import type { ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp, Terminal } from "lucide-react";
import { StepControls, TermLine, VizFrame } from "./shared";
import { useStepped } from "@/hooks";
import { useVizStrings } from "./useViz";

const zh = {
  title: "启动时如何组装：patch 逐层叠加",
  desc: "dsh 启动的本质是生成一棵插件树：从空的插件列表开始，把多个 patch 文件按固定顺序叠加。后面的层优先级更高。",
  hint: "后叠加的层优先级更高 · later layers have higher priority",
  empty: "空的插件列表",
  layers: [
    { name: "profile 列出的各个 bundle", sub: "例如 dsh-base、web-app", mono: "dsh-base, web-app" },
    { name: "profile 自己的 cordis.patch.yml", sub: "该 profile 的持久设置", mono: "profiles/web/cordis.patch.yml" },
    { name: "$DSH_HOME/cordis.patch.yml", sub: "本机所有 profile 共享", mono: "$DSH_HOME/cordis.patch.yml" },
    { name: "命令行 --patch 覆盖层", sub: "临时生效，仅本次启动", mono: "dsh web --patch ./x/cordis.yml" },
  ],
  top: "优先级最高",
  dump: "列出实际加载的插件",
  applied: "已叠加",
  steps: [
    { title: "起点：空的插件列表", text: "一切从一个空的插件列表开始。dsh --profile web --dump-config 可以列出最终实际加载的插件。" },
    { title: "第 1 层：profile 列出的各个 bundle", text: "bundle 是带 patch 文件的 npm 包，声明“我要插入或覆盖哪些插件配置项”。例如 dsh-base 是绝大多数 profile 的基础。" },
    { title: "第 2 层：profile 自己的 cordis.patch.yml", text: "这是该 profile 的持久设置，保存在 $DSH_HOME/profiles/<名字>/ 中，覆盖 bundle 里的同名配置项。" },
    { title: "第 3 层：$DSH_HOME/cordis.patch.yml", text: "这一层由本机上的所有 profile 共享，优先级高于 profile 自己的设置。" },
    { title: "第 4 层：命令行 --patch 覆盖层", text: "每次启动时临时生效，优先级最高。后面的层可以覆盖前面的层：越晚叠加，越说了算。" },
    { title: "规则一：按行覆盖，不是深合并", text: "后一层覆盖某个配置项时，会替换它的整个 config。想保留的设置必须一并再写一遍，否则就会丢失。" },
    { title: "规则二：同一服务只能有一个提供方", text: "例如沙箱文件系统与普通文件系统都提供 ctx.fs，同时加载会导致启动失败。" },
  ],
  ruleA: {
    earlier: "较前的一层",
    later: "较后的一层",
    result: "生效结果",
    lost: "timeout 没有再写 → 丢失",
    kept: "整个 config 被替换",
  },
  ruleB: { sandbox: "沙箱文件系统", normal: "普通文件系统", provides: "提供 ctx.fs", fail: "启动失败", why: "两个提供方同时加载" },
};
const en = {
  title: "Assembling at startup: stacking patches",
  desc: "Starting dsh means generating a plugin tree: begin with an empty plugin list and stack patch files in a fixed order. Later layers have higher priority.",
  hint: "后叠加的层优先级更高 · later layers have higher priority",
  empty: "empty plugin list",
  layers: [
    { name: "bundles listed by the profile", sub: "for example dsh-base, web-app", mono: "dsh-base, web-app" },
    { name: "the profile's own cordis.patch.yml", sub: "that profile's persistent settings", mono: "profiles/web/cordis.patch.yml" },
    { name: "$DSH_HOME/cordis.patch.yml", sub: "shared by all profiles on this machine", mono: "$DSH_HOME/cordis.patch.yml" },
    { name: "command-line --patch overlay", sub: "temporary, per launch", mono: "dsh web --patch ./x/cordis.yml" },
  ],
  top: "highest priority",
  dump: "lists the actually loaded plugins",
  applied: "applied",
  steps: [
    { title: "Start: an empty plugin list", text: "Everything begins with an empty plugin list. dsh --profile web --dump-config lists the plugins that are actually loaded." },
    { title: "Layer 1: bundles listed by the profile", text: "A bundle is an npm package with a patch file declaring which plugin entries it inserts or overrides. dsh-base is the base of most profiles." },
    { title: "Layer 2: the profile's own cordis.patch.yml", text: "These are that profile's persistent settings, stored under $DSH_HOME/profiles/<name>/, overriding entries with the same id from the bundles." },
    { title: "Layer 3: $DSH_HOME/cordis.patch.yml", text: "This layer is shared by all profiles on the machine and has higher priority than the profile's own settings." },
    { title: "Layer 4: the command-line --patch overlay", text: "Temporary, effective for this launch only, with the highest priority. Later layers override earlier ones: the last layer wins." },
    { title: "Rule 1: override per entry, no deep merge", text: "When a later layer overrides an entry it replaces its ENTIRE config. Settings you want to keep must be written again, or they are lost." },
    { title: "Rule 2: one service, one provider", text: "For example the sandbox fs and the normal fs both provide ctx.fs. Loading both makes startup fail." },
  ],
  ruleA: {
    earlier: "earlier layer",
    later: "later layer",
    result: "effective",
    lost: "timeout was not written again → lost",
    kept: "the whole config is replaced",
  },
  ruleB: { sandbox: "sandbox fs", normal: "normal fs", provides: "provides ctx.fs", fail: "startup fails", why: "both providers loaded at once" },
};

export default function PatchStack() {
  const S = useVizStrings(zh, en);
  const viz = useStepped({ totalSteps: 7, interval: 1800 });
  const step = viz.currentStep;
  const stacked = Math.min(step, 4);

  return (
    <VizFrame title={S.title} desc={S.desc}>
      <div className="@container">
      <div className="grid gap-4 @[560px]:grid-cols-2">
        <div className="rounded-xl border border-line bg-surface-2 p-3">
          <div className="mb-2 flex items-center justify-end gap-1 text-[11px] text-fg-3">
            <ArrowUp size={12} /> {S.hint}
          </div>
          <div className="flex flex-col-reverse gap-1.5">
            <div className="rounded-lg border border-dashed border-line bg-surface-3 px-3 py-2 text-center text-[11px] text-fg-3">{S.empty}</div>
            <AnimatePresence>
              {S.layers.slice(0, stacked).map((layer, i) => (
                <motion.div
                  key={i}
                  layout
                  initial={{ opacity: 0, y: -16, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ type: "spring", stiffness: 300, damping: 24 }}
                  className={`relative rounded-lg border px-3 py-2 ${
                    i === stacked - 1 && step >= 4 ? "border-warn-500/60 bg-warn-500/10" : "border-brand-300 bg-brand-50 dark:border-brand-700 dark:bg-brand-950/50"
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-brand-500 font-mono text-[11px] text-white">{i + 1}</span>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-fg">{layer.name}</div>
                      <div className="text-[11px] text-fg-2">{layer.sub}</div>
                      <div className="truncate font-mono text-[10px] text-fg-3">{layer.mono}</div>
                    </div>
                    {i === stacked - 1 && step === 4 && (
                      <motion.span initial={{ opacity: 0, x: 6 }} animate={{ opacity: 1, x: 0 }} className="ml-auto shrink-0 rounded bg-warn-500 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                        {S.top}
                      </motion.span>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        <div className="min-h-[180px]">
          {step <= 4 ? (
            <div className="rounded-xl border border-white/10 bg-[#0f1320] p-3 font-mono text-xs text-zinc-200 shadow-sm">
              <div className="mb-2 flex items-center gap-1.5 border-b border-white/10 pb-2 text-[11px] text-zinc-400">
                <Terminal size={13} /> <span className="truncate">{S.dump}</span>
              </div>
              <TermLine prompt="$" text="dsh --profile web --dump-config" tone="brand" />
              <div className="h-1" />
              {stacked === 0 ? (
                <TermLine text={`[]  (${S.empty})`} />
              ) : (
                S.layers.slice(0, stacked).map((_, i) => <TermLine key={i} text={`+ layer ${i + 1} ${S.applied}`} tone="ok" />)
              )}
            </div>
          ) : step === 5 ? (
            <RuleA S={S.ruleA} />
          ) : (
            <RuleB S={S.ruleB} />
          )}
        </div>
      </div>
      </div>
      <div className="mt-4">
        <StepControls viz={viz} steps={S.steps} />
      </div>
    </VizFrame>
  );
}

function Row({ who, children, tone }: { who: string; children: ReactNode; tone: "ink" | "brand" | "ok" | "bad" }) {
  const c = {
    ink: "border-line bg-surface-2 text-fg",
    brand: "border-brand-300 bg-brand-50 text-brand-700 dark:border-brand-700 dark:bg-brand-950/50 dark:text-brand-200",
    ok: "border-ok-500/40 bg-ok-500/10 text-ok-600 dark:text-ok-400",
    bad: "border-bad-500/40 bg-bad-500/10 text-bad-600 dark:text-bad-400",
  }[tone];
  return (
    <motion.div initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} className={`rounded-lg border px-3 py-2 ${c}`}>
      <div className="text-[11px] font-semibold">{who}</div>
      <div className="mt-1 flex flex-wrap items-center gap-1 font-mono text-[11px]">{children}</div>
    </motion.div>
  );
}

const chip = "rounded bg-surface-3 px-1.5 py-0.5 text-fg dark:bg-surface-2 dark:text-zinc-200";

function RuleA({ S }: { S: typeof zh.ruleA }) {
  return (
    <div className="space-y-2 rounded-xl border border-line bg-surface-2 p-3">
      <Row who={S.earlier} tone="ink">
        <span className="text-fg-2">{`config: {`}</span>
        <span className={chip}>retries: 3</span>
        <span className={chip}>timeout: 30</span>
        <span className="text-fg-2">{`}`}</span>
      </Row>
      <Row who={`${S.later} — ${S.kept}`} tone="brand">
        <span className="text-fg-2">{`config: {`}</span>
        <span className={chip}>retries: 5</span>
        <span className="text-fg-2">{`}`}</span>
      </Row>
      <Row who={S.result} tone="bad">
        <span className="text-fg-2">{`config: {`}</span>
        <span className={chip}>retries: 5</span>
        <span className="rounded bg-bad-500/15 px-1.5 py-0.5 text-bad-600 line-through dark:text-bad-400">timeout</span>
        <span className="text-fg-2">{`}`}</span>
      </Row>
      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[11px] leading-4 text-bad-600 dark:text-bad-400">
        ✗ {S.lost}
      </motion.p>
    </div>
  );
}

function RuleB({ S }: { S: typeof zh.ruleB }) {
  return (
    <div className="space-y-2 rounded-xl border border-bad-500/40 bg-bad-500/5 p-3">
      <Row who={S.sandbox} tone="ink">
        <span className="rounded bg-brand-500/15 px-1.5 py-0.5 font-mono text-brand-700 dark:text-brand-300">{S.provides}</span>
      </Row>
      <Row who={S.normal} tone="ink">
        <span className="rounded bg-brand-500/15 px-1.5 py-0.5 font-mono text-brand-700 dark:text-brand-300">{S.provides}</span>
      </Row>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex items-center gap-2 rounded-lg border border-bad-500/60 bg-bad-500/10 px-3 py-2 text-xs font-semibold text-bad-600 dark:text-bad-400"
      >
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-bad-500 text-white">✗</span>
        {S.why} → {S.fail}
      </motion.div>
    </div>
  );
}
