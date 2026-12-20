import type { ComponentType } from "react";

export type Locale = "zh" | "en";

/** 章节 slug，顺序见 data/chapters.ts */
export type ChapterSlug = "prereq" | "intro" | "quickstart" | "architecture" | "modules" | "plugins" | "advanced" | "appendix";

export type Lang = "ts" | "js" | "json" | "yaml" | "sh" | "text" | "python" | "py";

export interface Snippet {
  lang: Lang;
  code: string;
  /** 可选：文件名标签，例如 "cordis.yml" */
  file?: string;
}

export type SnippetMap = Record<string, Snippet>;

export interface QuizQuestion {
  q: string;
  options: string[];
  /** 正确选项下标 */
  answer: number;
  explain: string;
}

export type CalloutKind = "info" | "tip" | "warn" | "tested";

export type Block =
  | { t: "h2"; id: string; text: string }
  | { t: "h3"; id: string; text: string }
  | { t: "p"; text: string }
  | { t: "code"; s: string; file?: string; from?: number; to?: number }
  | { t: "compare"; ts: string; py: string; tsTitle?: string; pyTitle?: string }
  | { t: "list"; items: string[]; ordered?: boolean }
  | { t: "table"; headers: string[]; rows: string[][] }
  | { t: "callout"; kind: CalloutKind; title?: string; text: string }
  | { t: "visual"; id: VisualId }
  | { t: "quiz"; questions: QuizQuestion[] }
  | { t: "glossary"; terms: { term: string; def: string }[] };

/** 所有交互动画组件的 id。新增组件时在此登记，并在 visuals/index.tsx 中映射。 */
export type VisualId =
  | "plugin-vs-traditional"
  | "di-concept"
  | "brain-body"
  | "boot-sequence"
  | "first-plugin"
  | "layered-panorama"
  | "patch-stack"
  | "di-assembly"
  | "event-dispatch"
  | "fiber-state"
  | "message-journey"
  | "session-log"
  | "seam"
  | "module-map"
  | "profile-builder"
  | "lifecycle-timeline"
  | "waterfall"
  | "config-schema"
  | "tool-pipeline"
  | "hook-flow"
  | "adapter-stream"
  | "bundle-install";

export interface ChapterContent {
  blocks: Block[];
}

export type VisualComponent = ComponentType<Record<string, never>>;
