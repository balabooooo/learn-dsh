import { Fragment } from "react";

const CODE_CLASS = "rounded bg-brand-500/10 px-1.5 py-0.5 font-mono text-[0.9em] text-brand-700 dark:text-brand-300";

/** 行内标记：**粗体**、`代码`（粗体内部可包含代码） */
export function renderInline(text: string, codeClass = CODE_CLASS) {
  return text
    .split(/(\*\*[^*]+\*\*|`[^`]+`)/g)
    .filter(Boolean)
    .map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return (
          <strong key={i}>
            {part
              .slice(2, -2)
              .split(/(`[^`]+`)/g)
              .filter(Boolean)
              .map((p, k) =>
                p.startsWith("`") && p.endsWith("`") ? <code key={k} className={codeClass}>{p.slice(1, -1)}</code> : <Fragment key={k}>{p}</Fragment>,
              )}
          </strong>
        );
      }
      if (part.startsWith("`") && part.endsWith("`")) {
        return <code key={i} className={codeClass}>{part.slice(1, -1)}</code>;
      }
      return <Fragment key={i}>{part}</Fragment>;
    });
}
