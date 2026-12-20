import type { SnippetMap } from "@/types/content";

const snippets: SnippetMap = {
  "install-npx": {
    lang: "sh",
    file: "终端",
    code: `npx @deepseek-ai/dsh web`,
  },
  "install-source": {
    lang: "sh",
    file: "终端",
    code: `git clone https://github.com/deepseek-ai/deepseek-harness.git
cd deepseek-harness
pnpm install        # 安装依赖
pnpm run build      # 构建产物
pnpm dsh web        # 使用已构建的产物启动`,
  },
  "hello-plugin-ts": {
    lang: "ts",
    file: "scratch-plugin/src/my-plugin.ts",
    code: `import type { Context } from '@deepseek-ai/cordis'

export const name = 'hello-plugin'

export function apply(ctx: Context) {
  console.log('[hello-plugin] plugin loaded!')
}`,
  },
  "hello-plugin-yml": {
    lang: "yaml",
    file: "scratch-plugin/cordis.yml",
    code: `- insert:
    - id: hello
      name: '/absolute/path/to/deepseek-harness/scratch-plugin/src/my-plugin.ts'`,
  },
  "hello-plugin-run": {
    lang: "sh",
    file: "终端",
    code: `dsh web --patch ./scratch-plugin/cordis.yml`,
  },
  "hello-plugin-out": {
    lang: "text",
    file: "实际输出",
    code: `[hello-plugin] plugin loaded!
dsh web: http://127.0.0.1:3080/?token=……`,
  },
  "dump-config": {
    lang: "sh",
    file: "终端",
    code: `dsh --profile web --dump-config`,
  },
};

export default snippets;
