import zh0 from "./zh/ch0";
import zh1 from "./zh/ch1";
import zh2 from "./zh/ch2";
import zh3 from "./zh/ch3";
import zh4 from "./zh/ch4";
import zh5 from "./zh/ch5";
import zh6 from "./zh/ch6";
import zhA from "./zh/appendix";
import en0 from "./en/ch0";
import en1 from "./en/ch1";
import en2 from "./en/ch2";
import en3 from "./en/ch3";
import en4 from "./en/ch4";
import en5 from "./en/ch5";
import en6 from "./en/ch6";
import enA from "./en/appendix";
import type { ChapterContent, ChapterSlug, Locale } from "@/types/content";

const zh: Record<ChapterSlug, ChapterContent> = { prereq: zh0, intro: zh1, quickstart: zh2, architecture: zh3, modules: zh4, plugins: zh5, advanced: zh6, appendix: zhA };
const en: Record<ChapterSlug, ChapterContent> = { prereq: en0, intro: en1, quickstart: en2, architecture: en3, modules: en4, plugins: en5, advanced: en6, appendix: enA };

const all: Record<Locale, Record<ChapterSlug, ChapterContent>> = { zh, en };

export function getContent(locale: Locale, slug: ChapterSlug): ChapterContent {
  return all[locale][slug];
}
