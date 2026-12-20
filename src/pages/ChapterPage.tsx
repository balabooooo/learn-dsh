import { useEffect, useMemo, useState } from "react";
import { ArrowRight, BookOpen, Check, ChevronLeft, ChevronRight, CircleHelp } from "lucide-react";
import { useParams, Link } from "react-router-dom";
import { useLocale } from "@/i18n";
import { chapterSlugs, getUI, type ChapterSlug } from "@/data/chapters";
import { getContent } from "@/content";
import { useProgress } from "@/hooks";
import { BlockRenderer } from "@/components/content/BlockRenderer";
import type { Block } from "@/types/content";

export function ChapterPage() {
  const { slug } = useParams();
  const { locale } = useLocale();
  const t = getUI(locale);
  const { isDone, toggle } = useProgress();
  const [active, setActive] = useState("");

  const valid = chapterSlugs.includes(slug as ChapterSlug);
  const content = valid ? getContent(locale, slug as ChapterSlug) : undefined;
  const idx = chapterSlugs.indexOf(slug as ChapterSlug);
  const prev = idx > 0 ? chapterSlugs[idx - 1] : null;
  const next = idx < chapterSlugs.length - 1 ? chapterSlugs[idx + 1] : null;
  const base = `/${locale}`;
  const headings = useMemo(() => content?.blocks.filter((b: Block) => b.t === "h2") ?? [], [content]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    if (!content) return;
    const els = content.blocks.filter((b) => b.t === "h2").map((b) => document.getElementById((b as { id: string }).id)).filter(Boolean);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-80px 0px -70% 0px" },
    );
    els.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [slug, content]);

  if (!content) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-24 text-center text-fg-2">
        <p>{t.notFound}</p>
        <Link to={base} className="mt-4 inline-block text-brand-600 dark:text-brand-300">
          {t.nav.backHome}
        </Link>
      </div>
    );
  }

  const meta = t.chapters[slug as ChapterSlug];

  return (
    <div className="mx-auto max-w-6xl px-6 pb-24 lg:pl-10">
      <div className="flex gap-10">
        <article className="min-w-0 max-w-3xl flex-1 pt-10">
          <div className="mb-8">
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-300">
              <BookOpen size={14} />
              {idx === chapterSlugs.length - 1 ? t.nav.appendix : `Chapter ${idx}`}
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-fg sm:text-4xl">{meta.title}</h1>
            <p className="mt-3 text-base leading-7 text-fg-2">{meta.desc}</p>
          </div>

          <BlockRenderer blocks={content.blocks} />

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
            <button
              onClick={() => toggle(slug!)}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                isDone(slug!) ? "bg-ok-500/10 text-ok-600 dark:text-ok-400" : "bg-brand-500 text-white hover:bg-brand-600"
              }`}
            >
              <Check size={16} />
              {isDone(slug!) ? t.nav.completed : t.nav.markComplete}
            </button>
            <div className="flex gap-2">
              {prev && (
                <Link to={`${base}/learn/${prev}`} className="flex items-center gap-1 rounded-lg border border-line px-3 py-2 text-sm text-fg-2 hover:border-brand-400 hover:text-fg">
                  <ChevronLeft size={16} />
                  <span className="hidden sm:inline">{t.chapters[prev].title}</span>
                  <span className="sm:hidden">{t.nav.prev}</span>
                </Link>
              )}
              {next && (
                <Link to={`${base}/learn/${next}`} className="flex items-center gap-1 rounded-lg bg-brand-500 px-3 py-2 text-sm font-semibold text-white hover:bg-brand-600">
                  <span className="hidden sm:inline">{t.chapters[next].title}</span>
                  <span className="sm:hidden">{t.nav.next}</span>
                  <ChevronRight size={16} />
                </Link>
              )}
            </div>
          </div>
        </article>

        {headings.length > 1 && (
          <aside className="hidden w-56 shrink-0 pt-10 xl:block">
            <div className="sticky top-20">
              <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-fg-3">{t.nav.toc}</div>
              <ul className="space-y-1 border-l border-line text-sm">
                {headings.map((h) => {
                  const hid = (h as { id: string }).id;
                  return (
                    <li key={hid}>
                      <a
                        href={`#${hid}`}
                        onClick={(e) => {
                          e.preventDefault();
                          document.getElementById(hid)?.scrollIntoView({ behavior: "smooth", block: "start" });
                        }}
                        className={`-ml-px block border-l-2 py-1 pl-3 leading-5 transition-colors ${active === hid ? "border-brand-500 text-brand-600 dark:text-brand-300" : "border-transparent text-fg-3 hover:text-fg"}`}
                      >
                        {(h as { text: string }).text}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}

export function NotFound() {
  const { locale } = useLocale();
  const t = getUI(locale);
  return (
    <div className="mx-auto max-w-3xl px-6 py-24 text-center">
      <CircleHelp size={48} className="mx-auto mb-4 text-brand-500" />
      <p className="text-lg text-fg-2">{t.notFound}</p>
      <Link to={`/${locale}`} className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-600 dark:text-brand-300">
        {t.nav.backHome}
        <ArrowRight size={16} />
      </Link>
    </div>
  );
}
