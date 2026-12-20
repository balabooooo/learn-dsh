import type { ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FileCode2, FileJson, Folder, Info, Layers, TextCursorInput } from "lucide-react";
import { tokenize } from "@/lib/highlight";
import { StepControls, TermLine, VizFrame } from "./shared";
import { useStepped, useVizStrings } from "./useViz";

const zh = {
  title: "打包并安装插件",
  desc: "临时实验可以用 --patch 覆盖层；要让插件长期可用，就把它打包成一个 bundle。点击播放，走完从三个文件到启动加载的全过程。",
  bundleDir: "hello-plugin/",
  files: {
    pkg: "声明 dsh.bundle",
    patch: "profile 列出此 bundle 时应用的补丁层",
    js: "插件代码",
  },
  contents: "三个文件各做什么",
  what: { pkg: "package.json：声明 dsh.bundle，告诉 dsh 补丁文件在哪里。", patch: "cordis.patch.yml：一个 YAML 列表，声明要插入哪些插件配置项。", js: "index.js：插件代码本身，导出 apply 函数。" },
  note: "注意：cordis.patch.yml 里的 name 写包名 dsh-hello-plugin，而不是本地文件路径（临时 --patch 覆盖层才写绝对路径）。",
  terminal: "终端",
  layers: "profile demo 的配置层（示意）",
  existing: "已有的层…",
  newLayer: "新增的层",
  loaded: "启动时随 profile 一起加载",
  steps: [
    { title: "一个最小的 bundle 有三个文件", text: "hello-plugin/ 目录下是 package.json、cordis.patch.yml 和 index.js。" },
    { title: "package.json：声明 dsh.bundle", text: "除了 name、version、type、main、files 这些常规字段，dsh.bundle.patch 指向补丁文件 ./cordis.patch.yml。" },
    { title: "cordis.patch.yml：name 写包名", text: "补丁文件里是一个 insert 列表：id 是这一项的标识，name 写包名 dsh-hello-plugin，而不是本地文件路径。" },
    { title: "安装到 profile", text: "运行 dsh plugin --profile demo add ./hello-plugin，把这个 bundle 加入 demo 这个 profile。这条命令会把包管理操作转发给 pnpm。" },
    { title: "检查配置", text: "运行 dsh --profile demo --dump-config，在输出的层列表中检查是否出现了 hello 这一层。" },
    { title: "启动", text: "运行 dsh --profile demo：dsh 以 demo 这个 profile 启动，你的插件随之加载。" },
  ],
};
type Strings = typeof zh;

const en: Strings = {
  title: "Package and install a plugin",
  desc: "For quick experiments the --patch overlay is enough; to make a plugin permanently available, package it as a bundle. Press play to go from three files to a loaded plugin.",
  bundleDir: "hello-plugin/",
  files: {
    pkg: "Declares dsh.bundle",
    patch: "The patch layer applied when a profile lists this bundle",
    js: "Plugin code",
  },
  contents: "What the three files do",
  what: {
    pkg: "package.json: declares dsh.bundle and tells dsh where the patch file is.",
    patch: "cordis.patch.yml: a YAML list declaring which plugin config entries to insert.",
    js: "index.js: the plugin code itself, exporting apply.",
  },
  note: "Note: the name in cordis.patch.yml is the package name dsh-hello-plugin, not a local file path (a temporary --patch overlay is what uses an absolute path).",
  terminal: "Terminal",
  layers: "Config layers of profile demo (illustrative)",
  existing: "Existing layers…",
  newLayer: "New layer",
  loaded: "Loaded with the profile at startup",
  steps: [
    { title: "A minimal bundle has three files", text: "The hello-plugin/ directory holds package.json, cordis.patch.yml and index.js." },
    { title: "package.json: declare dsh.bundle", text: "Besides the usual name, version, type, main and files fields, dsh.bundle.patch points at the patch file ./cordis.patch.yml." },
    { title: "cordis.patch.yml: use the package name", text: "The patch file is an insert list: id identifies the entry, and name is the package name dsh-hello-plugin, not a local file path." },
    { title: "Install into a profile", text: "Run dsh plugin --profile demo add ./hello-plugin to add the bundle to the demo profile. The command forwards package management to pnpm." },
    { title: "Check the config", text: "Run dsh --profile demo --dump-config and check that the hello layer appears in the list." },
    { title: "Start", text: "Run dsh --profile demo: dsh starts with the demo profile and your plugin is loaded with it." },
  ],
};

const PKG = [
  "{",
  '  "name": "dsh-hello-plugin",',
  '  "version": "0.1.0",',
  '  "type": "module",',
  '  "main": "index.js",',
  '  "files": ["index.js", "cordis.patch.yml"],',
  '  "dsh": { "bundle": { "patch": "./cordis.patch.yml" } }',
  "}",
].join("\n");
const PATCH = ["- insert:", "    - id: hello", "      name: dsh-hello-plugin"].join("\n");
const HL = { pkg: [6], patch: [2] };
const TERMS = [
  { at: 3, text: "dsh plugin --profile demo add ./hello-plugin" },
  { at: 4, text: "dsh --profile demo --dump-config" },
  { at: 5, text: "dsh --profile demo" },
];

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-[#0f1320] text-xs">
      <div className="border-b border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[11px] text-zinc-500">{title}</div>
      {children}
    </div>
  );
}

function Code({ code, lang, hl }: { code: string; lang: "json" | "yaml"; hl: number[] }) {
  return (
    <pre className="overflow-x-auto p-3 font-mono leading-6">
      {code.split("\n").map((line, i) => (
        <motion.div key={i} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} className={`flex rounded ${hl.includes(i) ? "bg-brand-500/20" : ""}`}>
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

export default function BundleInstall() {
  const S = useVizStrings(zh, en);
  const viz = useStepped({ totalSteps: S.steps.length, interval: 2000 });
  const step = viz.currentStep;
  const section = step >= 3 ? "term" : String(step);
  const files = [
    { key: "pkg" as const, name: "package.json", icon: FileJson, step: 1 },
    { key: "patch" as const, name: "cordis.patch.yml", icon: TextCursorInput, step: 2 },
    { key: "js" as const, name: "index.js", icon: FileCode2, step: 0 },
  ];

  return (
    <VizFrame title={S.title} desc={S.desc}>
      <div className="@container space-y-4">
        <div className="grid gap-4 @lg:grid-cols-[minmax(0,14rem)_1fr]">
          <div className="rounded-xl border border-line bg-surface-3/60 p-3 font-mono text-xs">
            <div className="flex items-center gap-1.5 font-semibold text-fg">
              <Folder size={14} className="text-brand-500" />
              {S.bundleDir}
            </div>
            {files.map((f, i) => {
              const Icon = f.icon;
              const on = step === 0 || step === f.step;
              return (
                <button
                  key={f.key}
                  onClick={() => viz.goTo(f.step)}
                  className={`mt-1 flex w-full items-center gap-2 rounded-lg border px-2 py-1.5 text-left transition-colors ${
                    on ? "border-brand-400 bg-brand-500/10 text-fg" : "border-transparent text-fg-2 hover:bg-surface-2"
                  }`}
                >
                  <span className="text-fg-3">{i === files.length - 1 ? "└──" : "├──"}</span>
                  <Icon size={14} className="shrink-0" />
                  <span>{f.name}</span>
                </button>
              );
            })}
            <ul className="mt-3 space-y-1.5 border-t border-line pt-3 font-sans text-[11px] leading-4">
              {files.map((f) => (
                <li key={f.key} className="flex gap-1.5 text-fg-2">
                  <span className="font-mono text-fg">{f.name}</span>
                  <span className="text-fg-3">{S.files[f.key]}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <AnimatePresence mode="wait">
              <motion.div key={section} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.15 }}>
                {step === 0 && (
                  <div className="space-y-2 rounded-xl border border-line bg-surface-3/60 p-3 text-sm leading-6">
                    <div className="text-xs font-semibold text-fg-3">{S.contents}</div>
                    {files.map((f) => (
                      <p key={f.key} className="text-fg-2">
                        {S.what[f.key]}
                      </p>
                    ))}
                  </div>
                )}
                {step === 1 && (
                  <Panel title="package.json">
                    <Code code={PKG} lang="json" hl={HL.pkg} />
                  </Panel>
                )}
                {step === 2 && (
                  <Panel title="cordis.patch.yml">
                    <Code code={PATCH} lang="yaml" hl={HL.patch} />
                  </Panel>
                )}
                {step >= 3 && (
                  <div className="space-y-3">
                    <Panel title={S.terminal}>
                      <div className="space-y-0.5 p-3">
                        {TERMS.filter((t) => t.at <= step).map((t) => (
                          <TermLine key={t.text} prompt="$" text={t.text} tone={t.at === step ? "brand" : "plain"} />
                        ))}
                      </div>
                    </Panel>
                    {step >= 4 && (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-xl border border-line bg-surface-3/60 p-3 text-xs">
                        <div className="mb-2 flex items-center gap-1.5 font-semibold text-fg">
                          <Layers size={13} className="text-brand-500" />
                          {S.layers}
                        </div>
                        <div className="rounded-md border border-dashed border-line px-3 py-1.5 text-fg-3">{S.existing}</div>
                        <motion.div
                          initial={{ opacity: 0, x: 12 }}
                          animate={{ opacity: 1, x: 0 }}
                          className="mt-1.5 flex flex-wrap items-center gap-2 rounded-md border border-brand-400 bg-brand-500/10 px-3 py-1.5 font-mono text-fg"
                        >
                          hello → dsh-hello-plugin
                          <span className="rounded bg-brand-500 px-1.5 py-0.5 font-sans text-[10px] text-white">{step >= 5 ? S.loaded : S.newLayer}</span>
                        </motion.div>
                      </motion.div>
                    )}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
            {step <= 2 && (
              <p className="flex gap-2 rounded-xl border border-warn-500/30 bg-warn-500/[0.07] p-3 text-xs leading-5 text-warn-600 dark:text-warn-400">
                <Info size={14} className="mt-0.5 shrink-0" />
                {S.note}
              </p>
            )}
          </div>
        </div>
        <StepControls viz={viz} steps={S.steps} />
      </div>
    </VizFrame>
  );
}
