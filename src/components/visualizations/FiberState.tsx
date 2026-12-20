import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { VizFrame } from "./shared";
import { useVizStrings } from "./useViz";

type St = "PENDING" | "LOADING" | "ACTIVE" | "FAILED" | "UNLOADING" | "DISPOSED";
const PTS: Record<St, { x: number; y: number }> = {
  PENDING: { x: 15, y: 25 },
  LOADING: { x: 50, y: 25 },
  ACTIVE: { x: 85, y: 25 },
  FAILED: { x: 15, y: 75 },
  UNLOADING: { x: 50, y: 75 },
  DISPOSED: { x: 85, y: 75 },
};
const STATES: St[] = ["PENDING", "LOADING", "ACTIVE", "FAILED", "UNLOADING", "DISPOSED"];
const EDGES: [St, St][] = [
  ["PENDING", "LOADING"],
  ["LOADING", "ACTIVE"],
  ["LOADING", "FAILED"],
  ["ACTIVE", "UNLOADING"],
  ["UNLOADING", "DISPOSED"],
];
/** via[k]：从 path[k] 走到 path[k+1] 所经过的迁移；-1 表示换了新的插件实例 */
const SCEN: { path: St[]; via: number[] }[] = [
  { path: ["PENDING", "LOADING", "ACTIVE"], via: [0, 1] },
  { path: ["PENDING", "LOADING", "FAILED"], via: [0, 2] },
  { path: ["PENDING"], via: [] },
  { path: ["ACTIVE", "UNLOADING", "DISPOSED", "PENDING", "LOADING", "ACTIVE"], via: [3, 4, -1, 0, 1] },
];
const RELOAD = 3;

const zh = {
  title: "插件 fiber 的状态机",
  desc: "每个被加载的插件实例在 Cordis 中叫做一个 fiber。选择一个场景，看它如何沿着状态机移动。",
  transitions: ["依赖的服务全部就绪", "apply 执行成功", "apply 抛出错误或配置校验失败", "被卸载（配置修改、热重载、依赖消失）", "清理完成"],
  terminal: "终态",
  newInst: "换成新的插件实例，重新加载",
  legend: "迁移条件",
  scenarios: [
    { name: "正常加载", text: "依赖的服务全部就绪 → 进入 LOADING；apply 执行成功 → ACTIVE。" },
    { name: "apply 抛错", text: "apply 抛出错误或配置校验失败 → FAILED，插件不会提供服务。" },
    { name: "依赖缺失", text: "它声明依赖的服务没有任何插件提供，所以一直停在 PENDING。这是“插件没反应”最常见的原因。" },
    { name: "热重载", text: "配置修改后旧实例被卸载：UNLOADING，清理完成后 DISPOSED；随后新的插件实例重新走一遍加载流程。" },
  ],
};
const en: typeof zh = {
  title: "The state machine of a plugin fiber",
  desc: "Each loaded plugin instance is called a fiber in Cordis. Pick a scenario and watch the token move through the states.",
  transitions: ["all injected services are ready", "apply succeeded", "apply threw, or config validation failed", "unloaded (config change, hot reload, dependency gone)", "cleanup finished"],
  terminal: "terminal",
  newInst: "a new plugin instance is loaded",
  legend: "Transitions",
  scenarios: [
    { name: "Normal load", text: "All injected services become ready → LOADING; apply succeeds → ACTIVE." },
    { name: "apply throws", text: "apply throws or config validation fails → FAILED. The plugin never provides its service." },
    { name: "Missing dependency", text: "Nothing provides the service it injects, so it stays PENDING forever. This is the most common reason a plugin “does nothing”." },
    { name: "Hot reload", text: "After a config change the old instance is unloaded: UNLOADING, then DISPOSED once cleanup finishes. A new plugin instance then goes through loading again." },
  ],
};

export default function FiberState() {
  const S = useVizStrings(zh, en);
  const [scen, setScen] = useState(0);
  const [run, setRun] = useState(0);
  const [phase, setPhase] = useState(0);
  const sc = SCEN[scen];

  useEffect(() => {
    setPhase(0);
    const timers = sc.via.map((_, k) => setTimeout(() => setPhase(k + 1), (k + 1) * 900));
    return () => timers.forEach(clearTimeout);
  }, [sc, scen, run]);

  const cur = sc.path[phase];
  const past = sc.path.slice(0, phase);
  const walked = sc.via.slice(0, phase);
  const inst = scen === RELOAD && phase >= 3 ? 1 : 0;

  return (
    <VizFrame title={S.title} desc={S.desc}>
      <div className="@container">
      <div className="relative aspect-[3/2] w-full">
        <svg viewBox="0 0 600 400" className="absolute inset-0 h-full w-full" aria-hidden>
          <defs>
            <marker id="fs-idle" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="12" markerHeight="12" orient="auto" markerUnits="userSpaceOnUse">
              <path d="M0 0 L10 5 L0 10 z" fill="var(--fg-3)" />
            </marker>
            <marker id="fs-on" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="12" markerHeight="12" orient="auto" markerUnits="userSpaceOnUse">
              <path d="M0 0 L10 5 L0 10 z" fill="#4d6bfe" />
            </marker>
          </defs>
          {EDGES.map(([a, b], k) => {
            const p = PTS[a], q = PTS[b];
            const ax = p.x * 6, ay = p.y * 4, bx = q.x * 6, by = q.y * 4;
            const len = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / len, uy = (by - ay) / len, r = 96;
            const on = walked.includes(k);
            return (
              <motion.line
                key={k}
                x1={ax + ux * r} y1={ay + uy * r} x2={bx - ux * r} y2={by - uy * r}
                animate={{ stroke: on ? "#4d6bfe" : "var(--line)", strokeWidth: on ? 3 : 1.5 }}
                strokeDasharray={on ? "7 5" : undefined}
                className={on ? "animate-dash" : ""}
                markerEnd={on ? "url(#fs-on)" : "url(#fs-idle)"}
              />
            );
          })}
        </svg>
        {STATES.map((s) => {
          const state = s === cur ? "active" : past.includes(s) ? "done" : "idle";
          const tone = s === "FAILED" ? "border-bad-500/40 bg-bad-500/10 text-bad-600 dark:text-bad-400" : "border-line bg-surface-2 text-fg";
          return (
            <div key={s} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${PTS[s].x}%`, top: `${PTS[s].y}%` }}>
              <motion.div
                animate={{ scale: state === "active" ? 1.1 : 1, opacity: state === "idle" ? 0.55 : 1 }}
                className={`rounded-lg border px-2 py-1.5 font-mono text-[10px] font-semibold @[380px]:text-xs ${state === "active" ? "border-brand-500 bg-brand-50 text-brand-700 ring-2 ring-brand-500/30 dark:bg-brand-950/60 dark:text-brand-200" : tone}`}
              >
                {s}
              </motion.div>
            </div>
          );
        })}
        <motion.div
          key={`${scen}-${run}-${inst}`}
          initial={inst ? { opacity: 0, scale: 0 } : false}
          animate={{ opacity: 1, scale: 1, left: `${PTS[cur].x}%`, top: `${PTS[cur].y}%`, x: "-50%", y: "-50%" }}
          transition={{ left: { duration: 0.7, ease: "easeInOut" }, top: { duration: 0.7, ease: "easeInOut" } }}
          className="pointer-events-none absolute z-10 h-3 w-3 rounded-full bg-brand-500 shadow-[0_0_0_4px_rgba(77,107,254,0.25)]"
        />
        {inst === 1 && (
          <motion.span initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="absolute bottom-0 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md border border-warn-500/40 bg-warn-500/10 px-2 py-0.5 text-[10px] text-warn-600 dark:text-warn-400 @[380px]:text-xs">
            ↻ {S.newInst}
          </motion.span>
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {S.scenarios.map((sc2, i) => (
          <button
            key={i}
            onClick={() => {
              if (i === scen) setRun((r) => r + 1);
              else setScen(i);
            }}
            className={`rounded-lg border px-2.5 py-1.5 text-xs transition-colors ${
              i === scen ? "border-brand-500 bg-brand-500 text-white" : "border-line bg-surface-2 text-fg-2 hover:border-brand-300 hover:text-fg"
            }`}
          >
            {sc2.name}
          </button>
        ))}
      </div>
      <motion.p key={`${scen}-${run}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2 text-xs leading-5 text-fg-2">
        {S.scenarios[scen].text}
      </motion.p>

      <div className="mt-3 grid gap-1.5 @[480px]:grid-cols-2">
        <div className="text-[11px] font-semibold text-fg-3 @[480px]:col-span-2">{S.legend}</div>
        {EDGES.map(([a, b], k) => (
          <motion.div key={k} animate={{ opacity: walked.includes(k) ? 1 : 0.6 }} className="flex items-start gap-2 rounded-md border border-line bg-surface-2 px-2.5 py-1.5">
            <span className={`mt-0.5 h-2 w-2 shrink-0 rounded-full ${walked.includes(k) ? "bg-brand-500" : "bg-line"}`} />
            <span className="min-w-0 text-[11px] leading-4 text-fg-2">
              <span className="font-mono text-fg">{a} → {b}</span>：{S.transitions[k]}
            </span>
          </motion.div>
        ))}
      </div>
      <p className="mt-2 text-[11px] text-fg-3">
        {S.terminal}：FAILED · DISPOSED
      </p>
      </div>
    </VizFrame>
  );
}
