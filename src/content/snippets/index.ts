import type { SnippetMap } from "@/types/content";
import ch0 from "./ch0";
import ch1 from "./ch1";
import ch2 from "./ch2";
import ch3 from "./ch3";
import ch4 from "./ch4";
import ch5 from "./ch5";
import ch6 from "./ch6";
import appendix from "./appendix";

/** 全站代码片段注册表。内容块通过 { t: "code", s: "id" } 引用，代码本身与语言无关。 */
export const SNIPPETS: SnippetMap = {
  ...ch0,
  ...ch1,
  ...ch2,
  ...ch3,
  ...ch4,
  ...ch5,
  ...ch6,
  ...appendix,
};

export function getSnippet(id: string): SnippetMap[string] | undefined {
  return SNIPPETS[id];
}
