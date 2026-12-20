import { useMemo } from "react";
import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { tokenize } from "@/lib/highlight";
import type { Snippet } from "@/types/content";

export function CodeBlock({ snippet, file, from, to }: { snippet: Snippet; file?: string; from?: number; to?: number }) {
  const [copied, setCopied] = useState(false);
  const lines = useMemo(() => {
    const all = snippet.code.replace(/\n$/, "").split("\n");
    const s = Math.max(0, (from ?? 1) - 1);
    const e = to ?? all.length;
    return all.slice(s, e);
  }, [snippet, from, to]);
  const startLine = from ?? 1;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-[#0f1320] text-[13px] leading-6 shadow-sm">
      <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.04] px-4 py-1.5">
        <span className="font-mono text-xs text-brand-200/80">{file ?? snippet.file ?? snippet.lang}</span>
        <button
          onClick={copy}
          className="flex items-center gap-1 rounded px-2 py-0.5 text-xs text-zinc-400 transition-colors hover:bg-white/10 hover:text-zinc-100"
        >
          {copied ? <Check size={14} /> : <Copy size={14} />}
        </button>
      </div>
      <pre className="overflow-x-auto p-4">
        <code>
          {lines.map((line, idx) => (
            <div key={idx} className="flex">
              <span className="w-8 shrink-0 select-none pr-3 text-right text-zinc-600">{startLine + idx}</span>
              <span className="whitespace-pre">
                {tokenize(line, snippet.lang).map((t, k) => (
                  <span key={k} className={`tok-${t.type}`}>
                    {t.text}
                  </span>
                ))}
              </span>
            </div>
          ))}
        </code>
      </pre>
    </div>
  );
}
