import { ui } from "@/i18n/ui";
import type { ChapterSlug, Locale } from "@/types/content";

export type { ChapterSlug };
export type UI = typeof ui.zh;

export const locales: Locale[] = ["zh", "en"];
export const defaultLocale: Locale = "zh";

/** 本站源码仓库 */
export const GITHUB_URL = "https://github.com/balabooooo/learn-dsh";

/** 章节元信息：顺序即侧边栏顺序 */
export const chapterSlugs: ChapterSlug[] = ["prereq", "intro", "quickstart", "architecture", "modules", "plugins", "advanced", "appendix"];

/** 首页路线分组 */
export const pathGroups: { key: "pathCore" | "pathHandsOn" | "pathReference"; slugs: ChapterSlug[] }[] = [
  { key: "pathCore", slugs: ["prereq", "intro", "quickstart", "architecture", "modules"] },
  { key: "pathHandsOn", slugs: ["plugins"] },
  { key: "pathReference", slugs: ["advanced", "appendix"] },
];

export function interpolate(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
}

export function getUI(locale: Locale): UI {
  return locale === "en" ? ui.en : ui.zh;
}
