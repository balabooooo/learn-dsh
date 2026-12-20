import type { SnippetMap } from "@/types/content";

const snippets: SnippetMap = {
  // 5.1 准备工作
  "c5-mkdir": {
    lang: "sh",
    file: "终端",
    code: `mkdir -p tmp/cordis-tutorial
cd tmp/cordis-tutorial`,
  },
  "c5-run": {
    lang: "sh",
    file: "终端",
    code: `node --import tsx ../../vendor/cordis/bin.js`,
  },

  // 5.2 第一个插件
  "c5-hello-ts": {
    lang: "ts",
    file: "hello.ts",
    code: `import type { Context } from '@deepseek-ai/cordis'

export const name = 'hello'

export function apply(ctx: Context) {
  console.log('hello from my first plugin')
}`,
  },
  "c5-hello-yml": {
    lang: "yaml",
    file: "cordis.yml",
    code: `- name: './hello.ts'`,
  },
  "c5-hello-out": {
    lang: "text",
    file: "实际输出",
    code: `hello from my first plugin`,
  },

  // 5.3 生命周期与效果
  "c5-lifecycle-ts": {
    lang: "ts",
    file: "lifecycle.ts",
    code: `import type { Context } from '@deepseek-ai/cordis'

export const name = 'lifecycle-demo'

function heartbeat(ctx: Context) {
  console.log('heartbeat plugin loading')
  ctx.effect(() => {
    const timer = setInterval(() => console.log('tick'), 200)
    return () => {
      clearInterval(timer)
      console.log('heartbeat cleaned up')
    }
  })
}

export function apply(ctx: Context) {
  const fiber = ctx.plugin(heartbeat)
  ctx.effect(() => {
    const timer = setTimeout(async () => {
      await fiber.dispose()
      console.log('disposed')
      process.exit(0)
    }, 700)
    return () => clearTimeout(timer)
  })
}`,
  },
  "c5-lifecycle-out": {
    lang: "text",
    file: "实际输出",
    code: `heartbeat plugin loading
tick
tick
tick
heartbeat cleaned up
disposed`,
  },

  // 5.4 服务与依赖注入
  "c5-greeter-ts": {
    lang: "ts",
    file: "greeter.ts",
    code: `import { Service, type Context } from '@deepseek-ai/cordis'

declare module '@deepseek-ai/cordis' {
  interface Context {
    greeter: GreeterService
  }
}

export class GreeterService extends Service {
  constructor(ctx: Context) {
    super(ctx, 'greeter')
  }

  greet(who: string) {
    return \`Hello, \${who}!\`
  }
}

export const name = 'greeter'

export function apply(ctx: Context) {
  ctx.plugin(GreeterService)
}`,
  },
  "c5-consumer-ts": {
    lang: "ts",
    file: "consumer.ts",
    code: `import type { Context } from '@deepseek-ai/cordis'

export const name = 'consumer'
export const inject = ['greeter']

export function apply(ctx: Context) {
  console.log(ctx.greeter.greet('world'))
}`,
  },
  "c5-di-yml": {
    lang: "yaml",
    file: "cordis.yml",
    code: `- name: './consumer.ts'
- name: './greeter.ts'`,
  },
  "c5-di-out": {
    lang: "text",
    file: "实际输出",
    code: `Hello, world!`,
  },

  // 5.5 事件与 waterfall
  "c5-stats-ts": {
    lang: "ts",
    file: "stats.ts",
    code: `import { Service, type Context } from '@deepseek-ai/cordis'

declare module '@deepseek-ai/cordis' {
  interface Context {
    stats: StatsService
  }
  interface Events {
    'stats/report'(name: string, count: number): void
  }
}

export class StatsService extends Service {
  private counts = new Map<string, number>()

  constructor(ctx: Context) {
    super(ctx, 'stats')
  }

  bump(name: string) {
    const next = (this.counts.get(name) ?? 0) + 1
    this.counts.set(name, next)
    this.ctx.emit('stats/report', name, next)
  }
}

export const name = 'stats'

export function apply(ctx: Context) {
  ctx.plugin(StatsService)
}`,
  },
  "c5-reporter-ts": {
    lang: "ts",
    file: "reporter.ts",
    code: `import type { Context } from '@deepseek-ai/cordis'
import type {} from './stats.ts'

export const name = 'reporter'
export const inject = ['stats']

export function apply(ctx: Context) {
  ctx.on('stats/report', (name, count) => {
    console.log(\`[stats] \${name} -> \${count}\`)
  })
  ctx.stats.bump('tool_call')
  ctx.stats.bump('tool_call')
  ctx.stats.bump('prompt')
}`,
  },
  "c5-stats-out": {
    lang: "text",
    file: "实际输出",
    code: `[stats] tool_call -> 1
[stats] tool_call -> 2
[stats] prompt -> 1`,
  },
  "c5-waterfall-ts": {
    lang: "ts",
    file: "waterfall-demo.ts",
    code: `import type { Context } from '@deepseek-ai/cordis'

declare module '@deepseek-ai/cordis' {
  interface Events {
    'demo/transform'(input: string, next: () => Promise<string>): Promise<string>
  }
}

export const name = 'waterfall-demo'

export function apply(ctx: Context) {
  // 监听器 1：把下游的结果转成大写
  ctx.on('demo/transform', async (input, next) => {
    const downstream = await next()
    return downstream.toUpperCase()
  })

  // 监听器 2：遇到包含 blocked 的输入时直接给出结果，不再往下传
  ctx.on('demo/transform', async (input, next) => {
    if (input.includes('blocked')) return '** blocked **'
    return next()
  })

  void (async () => {
    console.log(await ctx.waterfall('demo/transform', 'hello', async () => 'hello'))
    console.log(await ctx.waterfall('demo/transform', 'blocked words', async () => 'blocked words'))
  })()
}`,
  },
  "c5-waterfall-out": {
    lang: "text",
    file: "实际输出",
    code: `HELLO
** BLOCKED **`,
  },

  // 5.6 配置与校验
  "c5-config-ts": {
    lang: "ts",
    file: "config-demo.ts",
    code: `import type { Context } from '@deepseek-ai/cordis'
import Schema from '@deepseek-ai/schemastery'

export const name = 'config-demo'

export interface Config {
  greeting: string
  targets: string[]
}

export const Config: Schema<Config> = Schema.object({
  greeting: Schema.string().default('Hello'),
  targets: Schema.array(String).default(['world']),
})

export function apply(ctx: Context, config: Config) {
  for (const target of config.targets) {
    console.log(\`\${config.greeting}, \${target}!\`)
  }
}`,
  },
  "c5-config-yml": {
    lang: "yaml",
    file: "cordis.yml",
    code: `- name: './config-demo.ts'
  config:
    targets: ['alpha', 'beta']`,
  },
  "c5-config-out": {
    lang: "text",
    file: "实际输出",
    code: `Hello, alpha!
Hello, beta!`,
  },
  "c5-config-error": {
    lang: "text",
    file: "校验错误信息",
    code: `ValidationError: invalid config:
  - $.targets expected array but got not-an-array (at targets, ……/cordis.yml:3:14)`,
  },

  // 5.7 写一个模型可调用的工具
  "c5-greet-tool-ts": {
    lang: "ts",
    file: "greet-tool.ts",
    code: `import type { Context } from '@deepseek-ai/cordis'
import { defineTool } from '@deepseek-ai/dsh-tools'

export const name = 'greet-tool'
export const inject = ['tools']

export function apply(ctx: Context) {
  ctx.tools.register(defineTool({
    name: 'greet',
    description: 'Greet the named person.',
    parameters: {
      name: { type: 'string', required: true, description: 'Who to greet' },
    },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => [{ type: 'text', text: value }],
    },
    async execute(args) {
      return \`Hello, \${args.name}!\`
    },
  }))
}`,
  },
  "c5-tool-logger-ts": {
    lang: "ts",
    file: "tool-logger.ts",
    code: `import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-tools'

export const name = 'tool-logger'
export const inject = ['tools']

export function apply(ctx: Context) {
  ctx.on('tools/result', (exec, result) => {
    const text = result.content
      .map(block => (block.type === 'text' ? block.text : ''))
      .join('')
    console.log(\`[tool-logger] \${exec.name} -> \${text}\`)
  })
}`,
  },
  "c5-drive-ts": {
    lang: "ts",
    file: "drive.ts",
    code: `import type { Context } from '@deepseek-ai/cordis'
import { brandString } from '@deepseek-ai/dsh-brand'
import type { ToolCallId } from '@deepseek-ai/dsh-llm'

export const name = 'drive'
export const inject = ['tools']

export function apply(ctx: Context) {
  setTimeout(async () => {
    const result = await ctx.tools.execute({
      calls: [{
        type: 'tool-call', id: brandString<ToolCallId>('demo-1'),
        name: 'greet', arguments: JSON.stringify({ name: 'Cordis' }),
      }],
      signal: new AbortController().signal,
    })
    console.log('tool replied:', JSON.stringify(result.results[0]?.result.content))
    process.exit(0)
  }, 300)
}`,
  },
  "c5-tool-yml": {
    lang: "yaml",
    file: "cordis.yml",
    code: `- name: '@deepseek-ai/dsh-session-store'
- name: '@deepseek-ai/dsh-session-data-persisted'
- name: '@deepseek-ai/dsh-session-projection'
- name: '@deepseek-ai/dsh-system-prompt'
- name: '@deepseek-ai/dsh-tools'
- name: '@deepseek-ai/dsh-tool-registry-native'
- name: './tool-logger.ts'
- name: './greet-tool.ts'
- name: './drive.ts'`,
  },
  "c5-tool-out": {
    lang: "text",
    file: "实际输出",
    code: `[tool-logger] greet -> Hello, Cordis!
tool replied: [{"type":"text","text":"Hello, Cordis!"}]`,
  },
  "c5-tool-patch-yml": {
    lang: "yaml",
    file: "覆盖层 cordis.yml",
    code: `- insert:
    - id: greet-tool
      name: '/absolute/path/to/greet-tool.ts'`,
  },

  // 5.8 Hook：拦截工具调用
  "c5-deny-gate-ts": {
    lang: "ts",
    file: "TypeScript",
    code: `import type { Context } from '@deepseek-ai/cordis'
import type {} from '@deepseek-ai/dsh-tools'

export const name = 'deny-gate'
export const inject = ['tools']

export function apply(ctx: Context) {
  ctx.on('tools/pre-execute', async (exec, next) => {
    const args = exec.arguments as { name?: string }
    if (exec.name === 'greet' && args.name === 'Blocked') {
      return { kind: 'deny', reason: 'Denied by policy.' }
    }
    return next()
  })
}`,
  },
  "c5-deny-out": {
    lang: "text",
    file: "实际输出",
    code: `[tool-logger] greet -> Hello, Cordis!
call(Cordis) -> [{"type":"text","text":"Hello, Cordis!"}]
[tool-logger] greet -> Error: Denied by policy.
call(Blocked) -> [{"type":"text","text":"Error: Denied by policy."}]`,
  },

  // 5.9 添加斜杠命令
  "c5-command-ts": {
    lang: "ts",
    file: "TypeScript",
    code: `ctx.commands.register({
  name: 'plan',
  description: 'Enter plan mode',
  input: { hint: '<message>' },
  handler: ({ agent, rawInput }) => {
    // 直接针对 agent 执行，不会产生模型消息
    return { kind: 'success', text: 'plan mode selected' }
  },
})`,
  },

  // 5.10 往系统提示词里加内容
  "c5-prompt-section-ts": {
    lang: "ts",
    file: "TypeScript",
    code: `ctx.systemPrompt.section({
  name: 'tool:bash',
  order: 100,
  text: 'Prefer bash for file and process operations.',
})`,
  },

  // 5.11 接入自定义模型：LLM 适配器
  "c5-adapter-ts": {
    lang: "ts",
    file: "TypeScript",
    code: `import type { Context } from '@deepseek-ai/cordis'
import Schema from '@deepseek-ai/schemastery'
import { LlmAdapter, type GenerateOptions, type StreamChunk } from '@deepseek-ai/dsh-llm'

class MyAdapter extends LlmAdapter {
  private apiKey: string

  constructor(apiKey: string) {
    super()
    this.apiKey = apiKey
  }

  async *stream(options: GenerateOptions): AsyncIterable<StreamChunk> {
    // 1. 把 options.messages 转换成你的服务所需的格式
    // 2. 调用流式 API
    // 3. 把响应转换成 StreamChunk 序列并 yield
  }
}

export interface Config {
  apiKey: string
  providers: string[]
}

export const Config: Schema<Config> = Schema.object({
  apiKey: Schema.string().required(),
  providers: Schema.array(Schema.string()).required(),
})

export const name = 'my-llm-adapter'
export const inject = ['llm']

export function apply(ctx: Context, config: Config) {
  const adapter = new MyAdapter(config.apiKey)
  ctx.llm.registerAdapter(config.providers, adapter)
}`,
  },
  "c5-adapter-chunks-ts": {
    lang: "ts",
    file: "TypeScript",
    code: `// 1. 每个内容块以 block-start 开始
yield { type: 'block-start', index: 0, blockType: 'text' }
// 2. 用 text-delta 流式输出文本
yield { type: 'text-delta', index: 0, text: 'Hello' }
// 3. 每个内容块以 block-end 结束，并附上完整的块
yield { type: 'block-end', index: 0, block: { type: 'text', text: 'Hello' } }
// 4. 工具调用块：先 block-start，再逐段给出参数文本，最后 block-end
yield { type: 'block-start', index: 1, blockType: 'tool-call' }
yield { type: 'tool-call-delta', index: 1, id: brandString<ToolCallId>('call-123'), name: 'bash', argumentsDelta: '{"command":"ls"}' }
yield { type: 'block-end', index: 1, block: { type: 'tool-call', id: brandString<ToolCallId>('call-123'), name: 'bash', arguments: '{"command":"ls"}' } }
// 5. token 用量
yield { type: 'usage', usage: { inputTokens: 100, outputTokens: 50 } }
// 6. 结束原因；kind 为 'tool-calls' 时表示需要执行工具
yield { type: 'finish', reason: { kind: 'stop' } }`,
  },

  // 5.12 打包与安装插件
  "c5-bundle-tree": {
    lang: "text",
    file: "目录结构",
    code: `hello-plugin/
├── package.json       # 声明 dsh.bundle
├── cordis.patch.yml   # profile 列出此 bundle 时应用的补丁层
└── index.js           # 插件代码`,
  },
  "c5-bundle-package-json": {
    lang: "json",
    file: "package.json",
    code: `{
  "name": "dsh-hello-plugin",
  "version": "0.1.0",
  "type": "module",
  "main": "index.js",
  "files": ["index.js", "cordis.patch.yml"],
  "dsh": { "bundle": { "patch": "./cordis.patch.yml" } }
}`,
  },
  "c5-bundle-patch-yml": {
    lang: "yaml",
    file: "cordis.patch.yml",
    code: `- insert:
    - id: hello
      name: dsh-hello-plugin`,
  },
  "c5-bundle-install": {
    lang: "sh",
    file: "终端",
    code: `dsh plugin --profile demo add ./hello-plugin
dsh --profile demo --dump-config    # 检查是否出现该层
dsh --profile demo                   # 启动`,
  },

  // 5.13 调试：插件没反应怎么办
  "c5-diagnose-ts": {
    lang: "ts",
    file: "TypeScript",
    code: `import { FiberState, type Context } from '@deepseek-ai/cordis'

export const name = 'diagnose'

export function apply(ctx: Context) {
  setTimeout(() => {
    for (const runtime of ctx.registry.values()) {
      for (const fiber of runtime.fibers) {
        if (fiber.state === FiberState.PENDING) {
          console.log(\`\${fiber.name} is PENDING — a required service is missing\`)
        }
        if (fiber.state === FiberState.FAILED) {
          console.log(\`\${fiber.name} is FAILED\`)
        }
      }
    }
    for (const message of ctx.logger.buffer) {
      if (message.type === 'error') console.log('[buffered error]', message.name, String(message.args[0]))
    }
    process.exit(0)
  }, 800)
}`,
  },

  // 5.14 读一个真实的工具包：dsh-tool-todo
  "c5-todo-config-ts": {
    lang: "ts",
    file: "TypeScript",
    code: `export const Config: z<Config> = z.object({
  allowParallelInProgress: z.boolean().required(),
  // ……
})`,
  },
  "c5-todo-params-ts": {
    lang: "ts",
    file: "TypeScript",
    code: `parameters: {
  todos: {
    type: 'array',
    required: true,
    description: 'The COMPLETE task list, replacing any previous list.',
    items: {
      type: 'object',
      additionalProperties: false,
      properties: {
        content: { type: 'string', required: true, description: 'What the task is — a short imperative line.' },
        status: { type: 'string', required: true, enum: ['pending', 'in_progress', 'completed'] },
      },
    },
  },
},`,
  },
  "c5-todo-args-ts": {
    lang: "ts",
    file: "TypeScript",
    code: `if (content.length === 0) {
  throw new ToolArgsError([\`todos[\${index}].content must be a non-empty string\`])
}`,
  },
  "c5-todo-execute-ts": {
    lang: "ts",
    file: "TypeScript",
    code: `execute(args, exec) {
  const todos = toTodoList(args.todos, allowParallelInProgress)
  if (!exec.agent) {
    throw new ToolContextUnavailableError('todo_write requires an owning agent session')
  }
  exec.agent.session.append('todo/write', { todos })
  return { todos, counts: { /* …… */ } }
}`,
  },
};

export default snippets;
