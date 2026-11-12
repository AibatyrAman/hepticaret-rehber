import { ArrowRight, LifeBuoy, Mail, Search } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "~/components/shared/navigation/LocalizedLink";
import { findGuideTopic, guideTopicPath } from "../services/guide-registry";
import { GUIDE_TOPICS_ANCHOR, GuideTopicList } from "./guide-topic-list";

/** Guides people open most; shown as shortcuts under the search. */
const POPULAR = ["tedarikci-kaydi", "urun-yukleme", "teklif-alma", "firma-bilgileri-ve-dogrulama", "bayilik-ilani"];

/**
 * Landing for /rehber: one question and a search box, then the role-aware topic list and a help band.
 * The storefront's guide page already has its own hero; it can use GuideTopicList alone, or this instead.
 */
export function GuideHome() {
  const { t, i18n } = useTranslation("common");
  const [query, setQuery] = useState("");
  if (!i18n.language.toLowerCase().startsWith("tr")) return null;

  const jumpToResults = (event: FormEvent) => {
    event.preventDefault();
    document.getElementById(GUIDE_TOPICS_ANCHOR)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      {/* The light lives in the frame: a gradient border that turns brand-green at the corners and a soft outer glow. */}
      <section className="relative isolate overflow-hidden rounded-[28px] border-[1.5px] border-transparent px-5 pb-10 pt-12 text-center [background:linear-gradient(180deg,var(--color-brand-50)_0%,white_60%)_padding-box,conic-gradient(from_200deg,var(--color-brand-300),var(--color-line)_22%,var(--color-line)_45%,var(--color-brand-400)_55%,var(--color-line)_70%,var(--color-line)_90%,var(--color-brand-300))_border-box] shadow-[0_0_0_6px_color-mix(in_oklab,var(--color-brand-100)_45%,transparent),0_24px_70px_-28px_color-mix(in_oklab,var(--color-brand-500)_60%,transparent)] sm:px-10 md:pb-12 md:pt-16">
        <div aria-hidden className="pointer-events-none absolute -start-24 -top-24 -z-10 size-72 rounded-full bg-brand-200/45 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-28 -end-24 -z-10 size-72 rounded-full bg-brand-100/70 blur-3xl" />
        <h1 className="m-0 text-[32px] font-black leading-tight tracking-tight text-ink md:text-[44px]">{t("business.guide.topic.heroTitle")}</h1>

        <form
          role="search"
          onSubmit={jumpToResults}
          className="mx-auto mt-7 flex max-w-2xl items-center gap-2 rounded-2xl border border-line bg-white p-2 text-start shadow-[0_14px_40px_-14px_rgba(20,30,44,0.22)] transition focus-within:border-brand-600 focus-within:ring-4 focus-within:ring-brand-100"
        >
          <label className="relative flex-1">
            <span className="sr-only">{t("business.guide.topic.searchLabel")}</span>
            <Search aria-hidden className="pointer-events-none absolute start-3 top-1/2 size-5 -translate-y-1/2 text-slate-500" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t("business.guide.topic.searchPlaceholder")}
              className="h-12 w-full rounded-xl bg-transparent ps-11 pe-2 text-base text-ink outline-none placeholder:text-slate-500"
            />
          </label>
          <button type="submit" className="hidden h-12 shrink-0 rounded-xl bg-navy-900 px-6 sm:block text-sm font-bold text-white transition hover:bg-navy-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700">
            {t("business.guide.topic.heroSearchButton")}
          </button>
        </form>

        <div className="mx-auto mt-5 flex max-w-2xl flex-wrap items-center justify-center gap-2">
          <span className="me-1 text-[13px] font-semibold text-slate-500">{t("business.guide.topic.heroPopular")}</span>
          {POPULAR.map((slug) => {
            const topic = findGuideTopic(slug);
            return topic ? (
              <Link key={slug} to={guideTopicPath(slug)} className="rounded-full border border-line bg-white px-3 py-1.5 text-[13px] font-semibold text-slate-700 no-underline transition hover:border-brand-500 hover:text-brand-800">
                {topic.shortTitle}
              </Link>
            ) : null;
          })}
        </div>
      </section>

      <GuideTopicList query={query} onQueryChange={setQuery} embedded />

      <section className="mt-14 flex flex-col items-start gap-6 rounded-3xl border border-line bg-white p-6 sm:p-8 md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-4">
          <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-700"><LifeBuoy className="size-6" /></span>
          <div>
            <h2 className="m-0 text-xl font-bold text-ink">{t("business.guide.topic.helpTitle")}</h2>
            <p className="m-0 mt-1 max-w-xl text-[15px] leading-relaxed text-slate-600">{t("business.guide.topic.helpText")}</p>
          </div>
        </div>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <Link to={guideTopicPath("destek")} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-navy-900 px-5 text-sm font-bold text-white no-underline transition hover:bg-navy-800">
            {t("business.guide.topic.helpGuide")}<ArrowRight aria-hidden className="size-4 rtl:rotate-180" />
          </Link>
          <Link to="/iletisim" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line px-5 text-sm font-bold text-ink no-underline transition hover:border-brand-500">
            <Mail aria-hidden className="size-4" />{t("business.guide.topic.helpContact")}
          </Link>
        </div>
      </section>
    </>
  );
}
