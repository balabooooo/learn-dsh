import type { SnippetMap } from "@/types/content";

const snippets: SnippetMap = {
  "py-ts-vars": {
    lang: "ts",
    file: "TypeScript",
    code: `const count: number = 3
let name = 'dsh'                   // 类型可以省略，编译器自动推断

function greet(who: string): string {   // 参数类型、返回值类型
  return \`Hello, \${who}!\`          // 反引号字符串可插值，相当于 f-string
}

const add = (a: number, b: number) => a + b   // 箭头函数，相当于 lambda`,
  },
  "py-vars": {
    lang: "python",
    file: "Python",
    code: `count: int = 3
name = 'dsh'                   # Python 不要求类型标注

def greet(who: str) -> str:     # 参数类型、返回值类型
    return f"Hello, {who}!"     # f-string

add = lambda a, b: a + b        # lambda`,
  },
  "py-ts-async": {
    lang: "ts",
    file: "TypeScript",
    code: `async function run() {
  const result = await callModel()
  console.log(result)
}`,
  },
  "py-async": {
    lang: "python",
    file: "Python",
    code: `async def run():
    result = await call_model()
    print(result)`,
  },
  "py-ts-import": {
    lang: "ts",
    file: "TypeScript",
    code: `import { defineTool } from '@deepseek-ai/dsh-tools'
import type { Context } from '@deepseek-ai/cordis'
export function apply(ctx: Context) {}`,
  },
  "py-import": {
    lang: "python",
    file: "Python",
    code: `from dsh_tools import defineTool
from cordis import Context   # 在 Python 中，import 类型同样会加载模块

def apply(ctx: Context): ...  # def 本身就把函数暴露给其他文件使用`,
  },
  "py-ts-interface": {
    lang: "ts",
    file: "TypeScript",
    code: `interface Config {
  greeting: string
  maxRetries: number
}`,
  },
  "py-interface": {
    lang: "python",
    file: "Python",
    code: `from dataclasses import dataclass

@dataclass
class Config:
    greeting: str
    max_retries: int`,
  },
  "py-ts-merge": {
    lang: "ts",
    file: "TypeScript · 声明合并",
    code: `declare module '@deepseek-ai/cordis' {
  interface Context {
    tools: ToolsService
  }
}`,
  },
  "py-ts-class": {
    lang: "ts",
    file: "TypeScript",
    code: `class GreeterService extends Service {
  constructor(ctx: Context) {       // 构造函数
    super(ctx, 'greeter')            // 调用父类构造函数
  }
  greet(who: string) { return \`Hello, \${who}!\` }
}`,
  },
  "py-ts-class-py": {
    lang: "python",
    file: "Python",
    code: `class Greeter(Service):
    def __init__(self, ctx):
        super().__init__(ctx, 'greeter')

    def greet(self, who: str) -> str:
        return f"Hello, {who}!"`,
  },
  "yaml-basic": {
    lang: "yaml",
    file: "config.yml",
    code: `# 一个 YAML 列表，包含两个配置项（每一项是一个 Cordis 配置项）
- id: greeter              # 稳定的标识
  name: './greeter.ts'     # 插件文件路径
- id: consumer
  name: './consumer.ts'
  config:                  # 传给插件的配置
    greeting: 'Hi'`,
  },
  "yaml-js": {
    lang: "yaml",
    file: "cordis.yml",
    code: `- id: my-plugin
  name: './my-plugin.ts'
  config:
    apiKey: !!js process.env.MY_KEY    # 加载时用一段 JavaScript 表达式求值`,
  },
};

export default snippets;
