import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { Pause, Play, RotateCcw, SkipBack, SkipForward, Sparkles } from "lucide-react";
import { useLocale } from "@/i18n";
import { getUI, interpolate } from "@/data/chapters";
import type { useStepped } from "@/hooks";

export type Tone = "brand" | "aqua" | "ok" | "warn" | "bad" | "violet" | "ink";
export type NodeState = "idle" | "active" | "done" | "dim";

const TONE: Record<Tone, { text: string; border: string; bg: string; dot: string }> = {
  brand: { text: "text-brand-700 dark:text-brand-200", border: "border-brand-300 dark:border-brand-700", bg: "bg-brand-50 dark:bg-brand-950/50", dot: "bg-brand-500" },
  aqua: { text: "text-aqua-700 dark:text-aqua-300", border: "border-aqua-500/40", bg: "bg-aqua-500/10", dot: "bg-aqua-400" },
  ok: { text: "text-ok-600 dark:text-ok-400", border: "border-ok-500/40", bg: "bg-ok-500/10", dot: "bg-ok-500" },
  warn: { text: "text-warn-600 dark:text-warn-400", border: "border-warn-500/40", bg: "bg-warn-500/10", dot: "bg-warn-500" },
  bad: { text: "text-bad-600 dark:text-bad-400", border: "border-bad-500/40", bg: "bg-bad-500/10", dot: "bg-bad-500" },
  violet: { text: "text-violet-600 dark:text-violet-400", border: "border-violet-500/40", bg: "bg-violet-500/10", dot: "bg-violet-500" },
  ink: { text: "text-fg", border: "border-line", bg: "bg-surface-2", dot: "bg-ink-400" },
};

export type SteppedViz = ReturnType<typeof useStepped>;

/** 动画卡片外壳 */
export function VizFrame({ title, desc, children }: { title: string; desc?: string; children: ReactNode }) {
  return (
    <figure className="my-6 overflow-hidden rounded-2xl border border-line bg-surface-2 shadow-sm">
      <figcaption className="border-b border-line bg-gradient-to-r from-brand-500/[0.07] to-transparent px-5 py-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-fg">
          <Sparkles size={15} className="text-brand-500" />
          {title}
        </div>
        {desc && <p className="mt-1 text-xs leading-5 text-fg-2">{desc}</p>}
      </figcaption>
      <div className="p-5">{children}</div>
    </figure>
  );
}

/** 播放控制条：上一步 / 播放 / 下一步 / 重置 + 当前步骤说明 */
export function StepControls({ viz, steps }: { viz: SteppedViz; steps: { title: string; text: string }[] }) {
  const { locale } = useLocale();
  const t = getUI(locale).viz;
  const s = steps[Math.min(viz.currentStep, steps.length - 1)];
  const btn = "rounded-md p-1.5 text-fg-2 transition-colors hover:bg-brand-500/10 hover:text-brand-600 disabled:opacity-30 disabled:hover:bg-transparent";

  return (
    <div className="space-y-3">
      <motion.div
        key={viz.currentStep}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-lg border border-brand-200 bg-brand-50 px-4 py-3 dark:border-brand-800 dark:bg-brand-950/40"
      >
        <div className="mb-1 text-sm font-semibold text-brand-800 dark:text-brand-200">{s?.title}</div>
        <div className="text-sm leading-5 text-brand-700 dark:text-brand-300">{s?.text}</div>
      </motion.div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1">
          <button onClick={viz.reset} className={btn} title={t.reset}>
            <RotateCcw size={16} />
          </button>
          <button onClick={viz.prev} disabled={viz.isFirst} className={btn} title={t.prev}>
            <SkipBack size={16} />
          </button>
          <button
            onClick={viz.toggle}
            className="rounded-md bg-brand-500 p-2 text-white shadow-sm transition-colors hover:bg-brand-600"
            title={viz.isPlaying ? t.pause : t.play}
          >
            {viz.isPlaying ? <Pause size={16} /> : <Play size={16} />}
          </button>
          <button onClick={viz.next} disabled={viz.isLast} className={btn} title={t.next}>
            <SkipForward size={16} />
          </button>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex gap-1">
            {steps.map((_, i) => (
              <button
                key={i}
                onClick={() => viz.goTo(i)}
                className={`h-2 w-2 rounded-full transition-all ${i === viz.currentStep ? "w-4 bg-brand-500" : i < viz.currentStep ? "bg-brand-300 dark:bg-brand-700" : "bg-line"}`}
              />
            ))}
          </div>
          <span className="font-mono text-xs text-fg-3">{interpolate(t.step, { a: viz.currentStep + 1, b: steps.length })}</span>
        </div>
      </div>
    </div>
  );
}

export function FlowNode({
  label,
  sub,
  tone = "ink",
  state = "idle",
  className = "",
  onClick,
  mono,
}: {
  label: ReactNode;
  sub?: ReactNode;
  tone?: Tone;
  state?: NodeState;
  className?: string;
  onClick?: () => void;
  mono?: boolean;
}) {
  const c = TONE[tone];
  const active = state === "active";
  const done = state === "done";
  return (
    <motion.div
      onClick={onClick}
      animate={{ scale: active ? 1.04 : 1, opacity: state === "dim" ? 0.4 : 1 }}
      transition={{ type: "spring", stiffness: 300, damping: 22 }}
      className={`relative flex flex-col items-center justify-center rounded-xl border px-3 py-2 text-center text-xs leading-4 ${
        active
          ? `${c.border} ${c.bg} ${c.text} ring-2 ring-brand-500/25`
          : done
            ? `${c.border} ${c.bg} ${c.text}`
            : `${c.border} ${c.bg} ${state === "dim" ? "text-fg-2" : "text-fg"}`
      } ${onClick ? "cursor-pointer" : ""} ${className}`}
    >
      <span className={`absolute -left-1 -top-1 h-2 w-2 rounded-full ${c.dot} ${active ? "animate-pulse-soft" : ""}`} />
      <div className={`font-semibold ${mono ? "font-mono" : ""}`}>{label}</div>
      {sub && <div className="mt-0.5 text-[11px] opacity-75">{sub}</div>}
      {done && <span className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-ok-500 text-white">✓</span>}
    </motion.div>
  );
}

/** 带箭头的连线；active 时虚线流动 */
export function FlowArrow({
  active,
  dir = "right",
  label,
  className = "",
  color = "brand",
}: {
  active?: boolean;
  dir?: "right" | "down" | "left" | "up";
  label?: ReactNode;
  className?: string;
  color?: "brand" | "ok" | "bad" | "ink";
}) {
  const stroke = color === "brand" ? "#4d6bfe" : color === "ok" ? "#10b981" : color === "bad" ? "#f43f5e" : "#9aa3b2";
  const rot = { right: 0, down: 90, left: 180, up: 270 }[dir];
  const vertical = dir === "down" || dir === "up";
  return (
    <div className={`relative flex items-center justify-center ${vertical ? "flex-col" : ""} ${className}`}>
      {label && !vertical && (
        <span className="absolute -top-4 whitespace-nowrap rounded bg-surface-2 px-1 text-[10px] text-fg-3">{label}</span>
      )}
      <svg
        width="48"
        height="16"
        viewBox="0 0 48 16"
        style={{ transform: `rotate(${rot}deg)` }}
        className={vertical ? "my-0.5" : ""}
      >
        <line
          x1="2"
          y1="8"
          x2="40"
          y2="8"
          stroke={active ? stroke : "var(--line)"}
          strokeWidth={active ? 2 : 1.5}
          strokeDasharray="5 5"
          className={active ? "animate-dash" : ""}
        />
        <path d="M38 3 L46 8 L38 13 Z" fill={active ? stroke : "var(--line)"} />
      </svg>
    </div>
  );
}

/** 终端输出行 */
export function TermLine({ text, tone = "plain", prompt }: { text: string; tone?: "plain" | "ok" | "bad" | "brand"; prompt?: string }) {
  const color = tone === "ok" ? "text-ok-400" : tone === "bad" ? "text-bad-400" : tone === "brand" ? "text-brand-300" : "text-zinc-300";
  return (
    <motion.div initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} className="font-mono text-xs leading-6">
      {prompt && <span className="text-brand-300">{prompt} </span>}
      <span className={color}>{text}</span>
    </motion.div>
  );
}
