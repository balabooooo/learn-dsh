import { useStepped } from "@/hooks";
import { useLocale } from "@/i18n";
import { getUI } from "@/data/chapters";

/** 动画组件通用小工具 */
export function useVizStrings<T extends Record<string, unknown>>(zh: T, en: T): T {
  const { locale } = useLocale();
  return locale === "en" ? en : zh;
}

export { useStepped, useLocale, getUI };
