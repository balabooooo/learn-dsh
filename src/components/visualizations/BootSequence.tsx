import { motion } from "framer-motion";
import { RefreshCw } from "lucide-react";
import { StepControls, VizFrame } from "./shared";
import { useStepped, useVizStrings } from "./useViz";

const zh = {
  title: "启动 dsh web 时发生了什么",
  desc: "一条命令背后：CLI 选择 profile，启动器叠加补丁层，Cordis 容器按配置装配插件，最后 Web 服务就绪。",
  lines: ["用户", "dsh 命令", "启动器", "Cordis 容器", "Web 服务"],
  linesShort: ["用户", "命令", "启动器", "容器", "Web"],
  arrows: ["运行 dsh web", "选择 profile web", "按顺序叠加 patch 层", "装配插件", "按依赖顺序就绪", "打印访问 URL", "在浏览器打开 UI"],
  steps: [
    {
      title: "用户运行 dsh web",
      text: "在终端执行 dsh web（或 npx @deepseek-ai/dsh web），一切从这里开始。",
    },
    {
      title: "CLI 选择 profile：web",
      text: "dsh 命令根据参数选择启动方案 profile：web。profile 记录了自己要按顺序叠加哪些 bundle。",
    },
    {
      title: "启动器按顺序叠加 patch 层",
      text: "启动器把 bundle 与 patch 等 YAML 层按固定顺序叠加；后面的层优先级更高，可以覆盖前面的层。",
    },
    {
      title: "容器从合并后的配置装配插件",
      text: "叠加得到一份合并后的配置（cordis.yml）。Cordis 容器据此生成一棵插件树。",
    },
    {
      title: "插件按依赖顺序就绪",
      text: "插件不按配置文件的书写顺序加载：每个插件等它声明的依赖服务就绪后，才运行 apply。",
    },
    {
      title: "打印访问地址",
      text: "Web 服务启动，终端打印出访问地址，形如 dsh web: http://127.0.0.1:3080/?token=……",
    },
    {
      title: "在浏览器打开 UI",
      text: "用户在浏览器中打开这个地址，配置模型、选择工作区，然后开始第一次对话。",
    },
  ],
};

const en = {
  title: "What happens when you start dsh web",
  desc: "Behind one command: the CLI picks a profile, the bootloader stacks the patch layers, the Cordis container assembles plugins from config, and the web server comes up.",
  lines: ["User", "dsh CLI", "Bootloader", "Cordis container", "Web server"],
  linesShort: ["User", "CLI", "Boot", "Cont.", "Web"],
  arrows: ["run dsh web", "pick profile web", "stack patch layers", "assemble plugins", "ready in dep. order", "print access URL", "open UI in browser"],
  steps: [
    {
      title: "The user runs dsh web",
      text: "Run dsh web in a terminal (or npx @deepseek-ai/dsh web). Everything starts here.",
    },
    {
      title: "The CLI selects the profile: web",
      text: "From its arguments, the dsh command picks a startup plan, the profile: web. The profile records which bundles to stack, in order.",
    },
    {
      title: "The bootloader stacks the patch layers in order",
      text: "The bootloader stacks YAML layers — bundles, patches — in a fixed order; later layers have higher priority and can override earlier ones.",
    },
    {
      title: "The container assembles plugins from the merged config",
      text: "Stacking produces one merged config (cordis.yml). The Cordis container builds a plugin tree from it.",
    },
    {
      title: "Plugins become ready in dependency order",
      text: "Plugins do not load in the order they are written in the config: each waits for the services it declares to be ready, then runs apply.",
    },
    {
      title: "The access URL is printed",
      text: "The web server starts and the terminal prints the access address, like dsh web: http://127.0.0.1:3080/?token=……",
    },
    {
      title: "The user opens the UI in the browser",
      text: "The user opens that address in a browser, configures a model, picks a workspace and starts the first conversation.",
    },
  ],
};

/** 每条消息：[起点生命线, 终点生命线]；起点 = 终点 表示自调用 */
const GEOM = [
  [0, 1],
  [1, 2],
  [2, 2],
  [2, 3],
  [3, 3],
  [4, 1],
  [0, 4],
];
const pct = (c: number) => `${10 + c * 20}%`;

export default function BootSequence() {
  const S = useVizStrings(zh, en);
  const viz = useStepped({ totalSteps: 7, interval: 1800 });
  const s = viz.currentStep;
  const cur = GEOM[s];
  const lit = (c: number) => c === cur[0] || c === cur[1];

  return (
    <VizFrame title={S.title} desc={S.desc}>
      <div className="relative overflow-hidden rounded-xl border border-line bg-surface-3">
        {/* 生命线 */}
        <div className="pointer-events-none absolute inset-x-0 bottom-2 top-12">
          {[0, 1, 2, 3, 4].map((c) => (
            <motion.div
              key={c}
              animate={{ opacity: lit(c) ? 1 : 0.55 }}
              className="absolute bottom-0 top-0 w-px border-l border-dashed"
              style={{ left: pct(c), borderColor: lit(c) ? "var(--color-brand-400)" : "var(--line)" }}
            />
          ))}
        </div>

        {/* 表头 */}
        <div className="relative grid grid-cols-5 px-1 pt-2">
          {S.lines.map((name, c) => (
            <div key={c} className="flex justify-center">
              <motion.div
                animate={{ scale: lit(c) ? 1.05 : 1 }}
                className={`max-w-full rounded-md px-1.5 py-1 text-center text-[10px] leading-tight sm:text-[11px] ${
                  lit(c) ? "bg-brand-500 font-semibold text-white" : "bg-surface-2 text-fg-2"
                }`}
              >
                <span className="max-[400px]:hidden">{name}</span>
                <span className="hidden max-[400px]:inline">{S.linesShort[c]}</span>
              </motion.div>
            </div>
          ))}
        </div>

        {/* 消息：从上到下依次点亮 */}
        <div className="relative grid grid-cols-5 pb-2">
          {GEOM.map(([from, to], i) => {
            const state = i < s ? "done" : i === s ? "active" : "todo";
            const d = Math.abs(to - from);
            const rtl = to < from;
            const left = 50 / (d + 1);
            const width = (100 * d) / (d + 1);
            const endX = rtl ? left : left + width;
            const line = state === "todo" ? "bg-brand-300 dark:bg-brand-700" : state === "active" ? "bg-brand-500" : "bg-brand-400 dark:bg-brand-300";
            return (
              <div key={i} className="relative h-10" style={{ gridColumn: `${Math.min(from, to) + 1} / ${Math.max(from, to) + 2}`, gridRow: i + 1 }}>
                <span
                  className={`absolute left-1/2 top-0 -translate-x-1/2 whitespace-nowrap rounded bg-surface-3 px-1 text-[10px] leading-4 ${
                    state === "active" ? "font-semibold text-brand-700 dark:text-brand-200" : state === "todo" ? "text-fg-3" : "text-fg-2"
                  }`}
                >
                  {S.arrows[i]}
                </span>
                {d === 0 ? (
                  <motion.div
                    initial={false}
                    animate={{ scale: state === "todo" ? 0.85 : 1, opacity: state === "todo" ? 0.5 : 1 }}
                    className={`absolute left-1/2 top-[18px] -translate-x-1/2 rounded-md border p-1 ${
                      state === "todo" ? "border-line bg-surface-2 text-fg-3" : "border-brand-400 bg-brand-500/15 text-brand-700 dark:text-brand-200"
                    }`}
                  >
                    <RefreshCw size={11} />
                  </motion.div>
                ) : (
                  <>
                    <div className="absolute top-[26px] h-px bg-line" style={{ left: `${left}%`, width: `${width}%` }} />
                    <motion.div
                      initial={false}
                      animate={{ scaleX: state === "todo" ? 0 : 1 }}
                      transition={{ duration: 0.45, ease: "easeOut" }}
                      className={`absolute top-[26px] h-0.5 rounded ${line}`}
                      style={{ left: `${left}%`, width: `${width}%`, transformOrigin: rtl ? "right center" : "left center" }}
                    />
                    <motion.div
                      initial={false}
                      animate={{ opacity: state === "todo" ? 0 : 1, scale: state === "active" ? [0.6, 1.3, 1] : 1 }}
                      transition={{ delay: state === "active" ? 0.4 : 0, duration: 0.3 }}
                      className={`absolute top-[23px] h-2 w-2 rotate-45 rounded-[2px] ${line}`}
                      style={{ left: `calc(${endX}% - 4px)` }}
                    />
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
      <div className="mt-4">
        <StepControls viz={viz} steps={S.steps} />
      </div>
    </VizFrame>
  );
}
