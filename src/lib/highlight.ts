import type { Lang } from "@/types/content";

type TokType = "comment" | "string" | "keyword" | "number" | "prop" | "plain";

export interface Tok {
  type: TokType;
  text: string;
}

const KEYWORDS = new Set(
  (
    "const let var function return export import type interface class extends new async await yield from in of if else for while " +
    "try catch throw true false null undefined this super default as void static private public protected implements " +
    "def print None True False and or not with lambda pass raise"
  ).split(" "),
);

const HASH_LANGS = new Set(["yaml", "sh", "python", "py"]);
const CODE_LANGS = new Set(["ts", "js", "python", "py"]);

/** 极简语法高亮：注释、字符串、关键字、数字、对象/配置键。够读代码即可。 */
export function tokenize(code: string, lang: Lang): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  const n = code.length;
  const push = (type: TokType, text: string) => {
    if (text) out.push({ type, text });
  };
  const peek = (k: number) => code[k] ?? "";

  while (i < n) {
    const c = code[i];

    if ((HASH_LANGS.has(lang) && c === "#") || (c === "/" && peek(i + 1) === "/")) {
      let j = code.indexOf("\n", i);
      if (j < 0) j = n;
      push("comment", code.slice(i, j));
      i = j;
      continue;
    }

    if (c === '"' || c === "'" || c === "`") {
      let j = i + 1;
      while (j < n && code[j] !== c && code[j] !== "\n") {
        if (code[j] === "\\") j++;
        j++;
      }
      j = Math.min(j + 1, n);
      push(peek(j) === ":" && lang !== "ts" && lang !== "js" ? "prop" : "string", code.slice(i, j));
      i = j;
      continue;
    }

    if (/[A-Za-z_$]/.test(c)) {
      let j = i + 1;
      while (j < n && /[A-Za-z0-9_$]/.test(code[j])) j++;
      const word = code.slice(i, j);
      let k = j;
      while (k < n && code[k] === " ") k++;
      const isKey = peek(k) === ":";
      if (lang === "yaml" || lang === "json") push(isKey ? "prop" : "plain", word);
      else if (CODE_LANGS.has(lang)) push(isKey ? "prop" : KEYWORDS.has(word) ? "keyword" : "plain", word);
      else push("plain", word);
      i = j;
      continue;
    }

    if (/[0-9]/.test(c) && !/[A-Za-z_$]/.test(peek(i - 1))) {
      let j = i + 1;
      while (j < n && /[0-9a-fA-FxX._]/.test(code[j])) j++;
      push("number", code.slice(i, j));
      i = j;
      continue;
    }

    if (lang === "yaml" && c === "-" && peek(i + 1) === " ") {
      push("keyword", "-");
      i += 1;
      continue;
    }

    let j = i + 1;
    while (j < n && !/[A-Za-z0-9_$"'`#\/\-]/.test(code[j])) j++;
    push("plain", code.slice(i, j));
    i = j;
  }
  return out;
}
