# Learn DSH

交互式学习 DeepSeek Harness（dsh）的开源课程网站：用 22 个可逐步播放的交互动画，把 dsh 的架构、模块和插件开发讲清楚。

- 在线地址：https://37qx6f6opyt86jlbvqm.traesite.cn
- 面向读者：算法工程师。无需前端背景，TypeScript、异步、依赖注入等概念都会对照 Python 写法解释
- 支持中文 / English 切换，浅色 / 深色主题，学习进度保存在浏览器本地
- 内容基于 dsh 0.3.0-rc.4

## 课程内容

| 章节 | 标题 | 内容 |
| --- | --- | --- |
| 0 | 预备知识：软件概念补课 | Node.js、TypeScript、包管理与依赖注入，用 Python 对照着学（按需选读） |
| 1 | DeepSeek Harness 是什么 | 模型与 harness 的分工，「一切皆插件」，dsh 的几种运行形态 |
| 2 | 快速上手 | 安装启动、第一次对话、加载第一个插件、安全边界 |
| 3 | 整体架构 | 分层全景、patch 叠加、Context / 服务 / 事件 / 效果、会话日志 |
| 4 | 模块地图 | `packages/` 下各包的职责、能力族、支撑层与 profile / bundle |
| 5 | 插件开发实战 | hello 插件、模型可调用的工具、Hook、LLM 适配器、插件打包 |
| 6 | 进阶话题 | Python SDK、会话格式、测试规范与贡献约定 |
| 附录 | 附录 | 术语表、目录速查、常用命令、延伸阅读与实测记录 |

第 0～6 章末尾配有自测题，答对答错都会给出解析。

## 本地开发

需要 Node.js 20.19+ 或 22.12+（Vite 7 的要求）。

```bash
npm install
npm run dev
```

打开终端里打印的地址（默认 `http://localhost:5173`）即可预览。

```bash
npm run build     # 类型检查 + 构建到 dist/
npm run preview   # 本地预览构建产物
```

## 目录结构

```
src/
├── content/
│   ├── zh/ en/          # 中英文课程内容（块 DSL）
│   └── snippets/        # 代码片段（中英文共用）
├── components/
│   ├── content/         # 内容块渲染器
│   ├── layout/ ui/      # 布局与基础组件
│   └── visualizations/  # 交互动画组件
├── i18n/ui.ts           # 界面文案
├── pages/               # 首页与章节页
└── data/chapters.ts     # 章节顺序与首页路线
```

- 动画组件位于 `src/components/visualizations/`，每个文件默认导出一个无 props 的组件，并在 `registry.tsx` 中登记。
- 课程内容的块类型定义在 `src/types/content.ts`。

## 技术栈

Vite 7 · React 19 · TypeScript · Tailwind CSS v4 · Framer Motion · React Router（HashRouter）

## English

Learn DSH is an interactive course for DeepSeek Harness (dsh), DeepSeek's open-source agent harness. It explains the architecture, the module map and plugin development through 22 step-by-step interactive visuals, aimed at ML engineers: every software concept is compared with its Python equivalent, so no frontend background is needed.

The site is available in Chinese and English. To run it locally: `npm install && npm run dev`.
