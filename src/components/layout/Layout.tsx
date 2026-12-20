import { Outlet, useLocation, useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Check, Menu, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { useLocale } from "@/i18n";
import { chapterSlugs, GITHUB_URL, getUI } from "@/data/chapters";
import { useProgress, useTheme } from "@/hooks";
import type { Locale } from "@/types/content";
import { Link } from "@/components/ui/Link";

/** GitHub 标志（内联 SVG，不依赖图标库中的品牌图标） */
function GithubIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z" />
    </svg>
  );
}

export function Header({ onMenu }: { onMenu: () => void }) {
  const { locale, setLocale } = useLocale();
  const t = getUI(locale);
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const base = `/${locale}`;

  const switchLang = () => {
    const next: Locale = locale === "zh" ? "en" : "zh";
    navigate(location.pathname.replace(/^\/(zh|en)/, `/${next}`) || `/${next}`);
    setLocale(next);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/85 backdrop-blur">
      <div className="flex h-14 items-center gap-3 px-4">
        <button onClick={onMenu} className="rounded-md p-2 text-fg-2 hover:bg-surface-3 lg:hidden" title={t.nav.menu}>
          <Menu size={20} />
        </button>
        <Link to={base} className="flex items-center gap-2 font-bold text-fg">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-500 text-sm text-white">D</span>
          <span className="hidden sm:inline">{t.brand}</span>
        </Link>
        <nav className="ml-auto flex items-center gap-1">
          <Link to={base} className="hidden rounded-md px-3 py-1.5 text-sm text-fg-2 hover:bg-surface-3 hover:text-fg sm:block">
            {t.nav.home}
          </Link>
          <button
            onClick={toggle}
            className="rounded-md p-2 text-fg-2 hover:bg-surface-3 hover:text-fg"
            title={dark ? t.nav.themeToLight : t.nav.themeToDark}
          >
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button
            onClick={switchLang}
            className="ml-1 rounded-md border border-line px-2.5 py-1 font-mono text-xs font-semibold text-fg-2 hover:border-brand-400 hover:text-brand-600 dark:hover:text-brand-300"
          >
            {locale === "zh" ? "EN" : "中文"}
          </button>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            title={t.nav.github}
            className="ml-1 rounded-md p-2 text-fg-2 transition-colors hover:bg-brand-500/10 hover:text-brand-600 dark:hover:text-brand-300"
          >
            <GithubIcon />
          </a>
        </nav>
      </div>
    </header>
  );
}

export function Sidebar() {
  const { locale } = useLocale();
  const t = getUI(locale);
  const { isDone } = useProgress();
  const base = `/${locale}`;
  const done = chapterSlugs.filter((s) => isDone(s)).length;

  return (
    <div className="flex h-full flex-col">
      <div className="px-5 pb-3 pt-5">
        <div className="flex items-center justify-between text-xs text-fg-3">
          <span>{t.nav.progress}</span>
          <span className="font-mono">{done}/{chapterSlugs.length}</span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-3">
          <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-aqua-400 transition-all" style={{ width: `${(done / chapterSlugs.length) * 100}%` }} />
        </div>
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 pb-6">
        {chapterSlugs.map((slug, i) => {
          const meta = t.chapters[slug];
          const num = i === chapterSlugs.length - 1 ? "A" : `${i}`;
          return (
            <Link
              key={slug}
              to={`${base}/learn/${slug}`}
              className="group flex items-start gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors hover:bg-surface-3"
            >
              <span
                className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold ${
                  isDone(slug) ? "bg-ok-500 text-white" : "bg-brand-500/10 text-brand-600 dark:text-brand-300"
                }`}
              >
                {isDone(slug) ? <Check size={13} /> : num}
              </span>
              <span className="min-w-0">
                <span className="block font-semibold leading-5 text-fg">{meta.title}</span>
                <span className="mt-0.5 hidden text-xs leading-4 text-fg-3 xl:block">{meta.desc}</span>
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

export function LocaleLayout() {
  const { locale } = useParams();
  const navigate = useNavigate();
  const { locale: current, setLocale } = useLocale();
  const [open, setOpen] = useState(false);
  const valid = locale === "zh" || locale === "en";

  useEffect(() => {
    if (valid && current !== locale) setLocale(locale as Locale);
    if (!valid) {
      const rest = location.hash.replace(/^#\/[^/]+\/?/, "").replace(/^\?/, "");
      navigate(`/zh${rest ? `/${rest}` : ""}`, { replace: true });
    }
  }, [locale]);

  if (!valid) return null;

  return (
    <div className="min-h-screen">
      <Header onMenu={() => setOpen(true)} />
      <aside className="fixed bottom-0 top-14 hidden w-72 border-r border-line bg-surface lg:block">
        <Sidebar />
      </aside>
      {open && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="h-full w-72 border-r border-line bg-surface shadow-xl">
            <Sidebar />
          </div>
          <div className="flex-1 bg-black/40" onClick={() => setOpen(false)} />
        </div>
      )}
      <main className="lg:pl-72">
        <motion.div key={location.hash} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
          <Outlet />
        </motion.div>
      </main>
    </div>
  );
}
