import { useState } from "react";
import { AlertTriangle, CheckCircle2, Info, Lightbulb, RotateCcw } from "lucide-react";
import { useLocale } from "@/i18n";
import { getUI, interpolate } from "@/data/chapters";
import { renderInline } from "@/components/ui/Inline";
import { CodeBlock } from "@/components/ui/CodeBlock";
import { getSnippet } from "@/content/snippets";
import type { Block } from "@/types/content";
import { Visual } from "@/components/visualizations/registry";

export function Callout({ kind, title, text }: { kind: "info" | "tip" | "warn" | "tested"; title?: string; text: string }) {
  const { locale } = useLocale();
  const labels = getUI(locale).callout;
  const map = {
    info: { icon: Info, cls: "border-brand-200 bg-brand-50 dark:border-brand-800 dark:bg-brand-950/40", iconCls: "text-brand-500" },
    tip: { icon: Lightbulb, cls: "border-aqua-500/30 bg-aqua-500/[0.07]", iconCls: "text-aqua-500" },
    warn: { icon: AlertTriangle, cls: "border-warn-500/30 bg-warn-500/[0.07]", iconCls: "text-warn-500" },
    tested: { icon: CheckCircle2, cls: "border-ok-500/30 bg-ok-500/[0.07]", iconCls: "text-ok-500" },
  } as const;
  const m = map[kind];
  const Icon = m.icon;
  return (
    <div className={`flex gap-3 rounded-xl border p-4 text-sm leading-6 ${m.cls}`}>
      <Icon size={18} className={`mt-1 shrink-0 ${m.iconCls}`} />
      <div>
        <div className="font-semibold text-fg">{title ?? labels[kind]}</div>
        <div className="text-fg-2">{renderInline(text)}</div>
      </div>
    </div>
  );
}

export function Quiz({ questions }: { questions: { q: string; options: string[]; answer: number; explain: string }[] }) {
  const { locale } = useLocale();
  const t = getUI(locale).quiz;
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const answered = Object.keys(answers).length;
  const correct = questions.filter((q, i) => answers[i] === q.answer).length;

  return (
    <div className="rounded-2xl border border-line bg-surface-2 p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-base font-bold text-fg">{t.title}</h3>
        {answered > 0 && (
          <span className="rounded-full bg-brand-500/10 px-3 py-0.5 text-xs font-semibold text-brand-600 dark:text-brand-300">
            {interpolate(t.score, { a: correct, b: questions.length })}
          </span>
        )}
      </div>
      <ol className="space-y-5">
        {questions.map((q, qi) => {
          const picked = answers[qi];
          const revealed = picked !== undefined;
          return (
            <li key={qi}>
              <div className="mb-2 text-sm font-semibold text-fg">
                <span className="mr-2 text-brand-500">{qi + 1}.</span>
                {renderInline(q.q)}
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {q.options.map((opt, oi) => {
                  const isAnswer = oi === q.answer;
                  const isPicked = picked === oi;
                  let cls = "border-line bg-surface hover:border-brand-400 dark:bg-surface-3";
                  if (revealed && isAnswer) cls = "border-ok-500 bg-ok-500/10 text-ok-700 dark:text-ok-300";
                  else if (revealed && isPicked) cls = "border-bad-500 bg-bad-500/10 text-bad-600 dark:text-bad-400";
                  else if (revealed) cls = "border-line bg-surface opacity-60 dark:bg-surface-3";
                  return (
                    <button
                      key={oi}
                      disabled={revealed}
                      onClick={() => setAnswers((a) => ({ ...a, [qi]: oi }))}
                      className={`rounded-lg border px-3 py-2 text-left text-sm leading-5 transition-colors ${cls}`}
                    >
                      <span className="mr-1.5 font-mono text-xs opacity-70">{String.fromCharCode(65 + oi)}</span>
                      {renderInline(opt)}
                    </button>
                  );
                })}
              </div>
              {revealed && (
                <div className={`mt-2 rounded-lg px-3 py-2 text-sm leading-5 ${picked === q.answer ? "bg-ok-500/10 text-ok-700 dark:text-ok-300" : "bg-warn-500/10 text-warn-700 dark:text-warn-300"}`}>
                  <span className="font-semibold">{picked === q.answer ? t.correct : t.wrong}：</span>
                  {renderInline(q.explain)}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {answered === questions.length && answered > 0 && (
        <button
          onClick={() => setAnswers({})}
          className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs font-semibold text-fg-2 hover:border-brand-400 hover:text-brand-600 dark:hover:text-brand-300"
        >
          <RotateCcw size={14} /> {t.retry}
        </button>
      )}
    </div>
  );
}

export function Glossary({ terms }: { terms: { term: string; def: string }[] }) {
  const { locale } = useLocale();
  const t = getUI(locale).glossary;
  const [q, setQ] = useState("");
  const shown = terms.filter((x) => !q || x.term.toLowerCase().includes(q.toLowerCase()) || x.def.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-surface-2 shadow-sm">
      <div className="border-b border-line bg-surface-3/60 px-4 py-3">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t.search}
          className="w-full rounded-lg border border-line bg-surface px-3 py-1.5 text-sm text-fg outline-none focus:border-brand-500"
        />
      </div>
      <table className="w-full text-sm">
        <thead className="text-left text-xs text-fg-3">
          <tr>
            <th className="px-4 py-2 font-semibold">{t.term}</th>
            <th className="px-4 py-2 font-semibold">{t.def}</th>
          </tr>
        </thead>
        <tbody>
          {shown.map((x) => (
            <tr key={x.term} className="border-t border-line align-top">
              <td className="w-1/3 px-4 py-2.5 font-mono font-semibold text-brand-700 dark:text-brand-300">{x.term}</td>
              <td className="px-4 py-2.5 leading-6 text-fg-2">{renderInline(x.def)}</td>
            </tr>
          ))}
          {shown.length === 0 && (
            <tr>
              <td colSpan={2} className="px-4 py-6 text-center text-fg-3">
                {t.empty}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export function BlockRenderer({ blocks }: { blocks: Block[] }) {
  return (
    <div className="prose-content text-[15px] leading-7 text-fg-2">
      {blocks.map((b, i) => {
        switch (b.t) {
          case "h2":
            return (
              <h2 key={i} id={b.id} className="flex items-center gap-3 border-b border-line pb-2 pt-10 text-2xl font-bold tracking-tight text-fg">
                <span className="h-6 w-1 rounded-full bg-brand-500" />
                {b.text}
              </h2>
            );
          case "h3":
            return (
              <h3 key={i} id={b.id} className="pt-6 text-lg font-bold text-fg">
                {b.text}
              </h3>
            );
          case "p":
            return <p key={i}>{renderInline(b.text)}</p>;
          case "code": {
            const s = getSnippet(b.s);
            if (!s) return <Callout key={i} kind="warn" text={`Snippet not found: ${b.s}`} />;
            return (
              <div key={i}>
                <CodeBlock snippet={s} file={b.file} from={b.from} to={b.to} />
              </div>
            );
          }
          case "compare":
            return (
              <div key={i} className="grid gap-3 lg:grid-cols-2">
                <div>
                  <div className="mb-1 text-xs font-semibold text-fg-3">{b.tsTitle ?? "TypeScript"}</div>
                  <CodeBlock snippet={getSnippet(b.ts)!} />
                </div>
                <div>
                  <div className="mb-1 text-xs font-semibold text-fg-3">{b.pyTitle ?? "Python"}</div>
                  <CodeBlock snippet={getSnippet(b.py)!} />
                </div>
              </div>
            );
          case "list":
            return b.ordered ? (
              <ol key={i} className="list-decimal space-y-1 pl-6">
                {b.items.map((x, k) => (
                  <li key={k}>{renderInline(x)}</li>
                ))}
              </ol>
            ) : (
              <ul key={i} className="list-disc space-y-1 pl-6 marker:text-brand-400">
                {b.items.map((x, k) => (
                  <li key={k}>{renderInline(x)}</li>
                ))}
              </ul>
            );
          case "table":
            return (
              <div key={i} className="overflow-x-auto rounded-xl border border-line bg-surface-2">
                <table className="w-full text-sm leading-5">
                  <thead className="bg-surface-3/60 text-left text-xs text-fg-3">
                    <tr>
                      {b.headers.map((h, k) => (
                        <th key={k} className="px-3 py-2 font-semibold">
                          {renderInline(h)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {b.rows.map((r, k) => (
                      <tr key={k} className="border-t border-line align-top">
                        {r.map((c, j) => (
                          <td key={j} className="px-3 py-2">
                            {renderInline(c)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case "callout":
            return <Callout key={i} kind={b.kind} title={b.title} text={b.text} />;
          case "visual":
            return (
              <div key={i}>
                <Visual id={b.id} />
              </div>
            );
          case "quiz":
            return <Quiz key={i} questions={b.questions} />;
          case "glossary":
            return <Glossary key={i} terms={b.terms} />;
          default:
            return null;
        }
      })}
    </div>
  );
}
