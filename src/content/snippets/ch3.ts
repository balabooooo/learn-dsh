import type { SnippetMap } from "@/types/content";

const snippets: SnippetMap = {
  "c3-inject": {
    lang: "ts",
    file: "consumer.ts",
    code: `export const inject = ['tools']   // 我需要 tools 服务

export function apply(ctx: Context) {
  ctx.tools.register(/* …… */)  // 运行到这里时，ctx.tools 一定已经就绪
}`,
  },
  "c3-effect": {
    lang: "ts",
    code: `ctx.effect(() => {
  const timer = setInterval(() => console.log('tick'), 1000)
  return () => clearInterval(timer)   // 插件卸载时执行
})`,
  },
};

export default snippets;
