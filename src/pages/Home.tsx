import { ArrowRight, Compass, FlaskConical, Languages, ListChecks, Play, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { useLocale } from "@/i18n";
import { chapterSlugs, getUI, pathGroups } from "@/data/chapters";
import { useProgress } from "@/hooks";
import { getContent } from "@/content";
import { Visual } from "@/components/visualizations/registry";

function HeroLoop({ labels }: { labels: { user: string; reply: string; model: string; tools: string } }) {
  return (
    <div className="relative mx-auto w-full max-w-md">
      <div className="grid grid-cols-3 items-center gap-2 text-xs font-semibold">
        <div className="rounded-xl border border-line bg-surface-2 px-2 py-3 text-center shadow-sm">{labels.user}</div>
        <div className="relative rounded-xl border-2 border-brand-500 bg-brand-500/10 px-2 py-4 text-center shadow-[0_0_30px_rgba(77,107,254,0.25)]">
          <div className="text-brand-600 dark:text-brand-300">Agent Loop</div>
          <div className="font-mono text-[10px] font-normal text-fg-3">ctx.agentLoop</div>
        </div>
        <div className="rounded-xl border border-line bg-surface-2 px-2 py-3 text-center shadow-sm">{labels.reply}</div>
        <div className="col-start-2 rounded-xl border border-violet-500/40 bg-violet-500/10 px-2 py-2 text-center text-violet-600 dark:text-violet-300">{labels.model}</div>
        <div className="col-start-2 mt-2 rounded-xl border border-aqua-500/40 bg-aqua-500/10 px-2 py-2 text-center text-aqua-700 dark:text-aqua-300">{labels.tools}</div>
      </div>
      {[0, 1.2, 0.6, 1.8].map((delay, i) => (
        <span key={i} className="travel-dot" style={{ animationDelay: `${delay}s` }} />
      ))}
    </div>
  );
}

export function Home() {
  const { locale } = useLocale();
  const t = getUI(locale);
  const { completed } = useProgress();
  const base = `/${locale}`;

  const visuals = new Set<string>();
  let quizCount = 0;
  chapterSlugs.forEach((s) =>
    getContent("zh", s).blocks.forEach((b) => {
      if (b.t === "visual") visuals.add(b.id);
      if (b.t === "quiz") quizCount += b.questions.length;
    }),
  );
  const started = completed.size > 0;
  const nextSlug = chapterSlugs.find((s) => !completed.has(s)) ?? "prereq";

  return (
    <div>
      <section className="hero-grid relative overflow-hidden border-b border-line">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 pb-16 pt-14 lg:grid-cols-2 lg:pl-10 lg:pt-20">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 dark:border-brand-800 dark:bg-brand-950/50 dark:text-brand-300">
              <Sparkles size={14} /> {t.home.kicker}
            </div>
            <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-fg sm:text-5xl">
              {t.home.title}
              <br />
              <span className="bg-gradient-to-r from-brand-500 to-aqua-400 bg-clip-text text-transparent">{t.home.titleAccent}</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-fg-2">{t.home.subtitle}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to={`${base}/learn/${started ? nextSlug : "intro"}`} className="inline-flex items-center gap-2 rounded-xl bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-brand-500/30 transition-colors hover:bg-brand-600">
                <Play size={16} />
                {t.home.ctaStart}
              </Link>
              <Link to={`${base}/learn/intro`} className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface-2 px-5 py-2.5 text-sm font-semibold text-fg hover:border-brand-400">
                {t.home.ctaIntro}
                <ArrowRight size={16} />
              </Link>
            </div>
            <div className="mt-8 flex gap-6">
              {[
                [chapterSlugs.length - 1, t.home.statChapters],
                [visuals.size, t.home.statVisuals],
                [quizCount, t.home.statQuiz],
              ].map(([n, label]) => (
                <div key={String(label)}>
                  <div className="text-2xl font-extrabold text-fg">{n}</div>
                  <div className="text-xs text-fg-3">{label}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="animate-float hidden lg:block">
            <HeroLoop
              labels={
                locale === "en"
                  ? { user: "User message", reply: "Reply", model: "Model", tools: "Tools" }
                  : { user: "用户消息", reply: "回复", model: "模型", tools: "工具" }
              }
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-14 lg:pl-10">
        <h2 className="text-2xl font-bold text-fg">{t.home.whyTitle}</h2>
        <p className="mt-2 max-w-3xl leading-7 text-fg-2">{t.home.whyDesc}</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {t.home.features.map((f) => {
            const Icon = [Compass, Play, FlaskConical, ListChecks][t.home.features.indexOf(f)] ?? Compass;
            return (
              <div key={f.title} className="rounded-2xl border border-line bg-surface-2 p-5 transition-shadow hover:shadow-md">
                <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500/10 text-brand-600 dark:text-brand-300">
                  <Icon size={18} />
                </div>
                <div className="font-semibold text-fg">{f.title}</div>
                <p className="mt-1 text-sm leading-6 text-fg-2">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="border-y border-line bg-surface-2/60">
        <div className="mx-auto max-w-6xl px-6 py-14 lg:pl-10">
          <h2 className="text-2xl font-bold text-fg">{t.home.visualTitle}</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-fg-2">{t.home.visualDesc}</p>
          <div className="mt-6">
            <Visual id="message-journey" />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-14 lg:pl-10">
        <h2 className="text-2xl font-bold text-fg">{t.home.roadmapTitle}</h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-fg-2">{t.home.roadmapDesc}</p>
        <div className="mt-8 space-y-8">
          {pathGroups.map((g) => (
            <div key={g.key}>
              <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-fg-3">{t.home[g.key]}</div>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {g.slugs.map((slug) => {
                  const i = chapterSlugs.indexOf(slug);
                  const meta = t.chapters[slug];
                  const done = completed.has(slug);
                  return (
                    <Link key={slug} to={`${base}/learn/${slug}`} className="group relative rounded-2xl border border-line bg-surface-2 p-5 transition-all hover:-translate-y-0.5 hover:border-brand-400 hover:shadow-lg hover:shadow-brand-500/10">
                      <div className="flex items-center justify-between">
                        <span className={`flex h-8 w-8 items-center justify-center rounded-lg font-mono text-sm font-bold ${done ? "bg-ok-500 text-white" : "bg-brand-500/10 text-brand-600 dark:text-brand-300"}`}>
                          {done ? "✓" : i === chapterSlugs.length - 1 ? "A" : i}
                        </span>
                        <ArrowRight size={16} className="text-fg-3 transition-transform group-hover:translate-x-1 group-hover:text-brand-500" />
                      </div>
                      <div className="mt-3 font-semibold leading-6 text-fg">{meta.title}</div>
                      <p className="mt-1 text-sm leading-6 text-fg-2">{meta.desc}</p>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-line py-8 text-center text-xs text-fg-3">
        <div className="flex items-center justify-center gap-2">
          <Languages size={14} /> Learn DSH · DeepSeek Harness 学习站
        </div>
      </footer>
    </div>
  );
}
