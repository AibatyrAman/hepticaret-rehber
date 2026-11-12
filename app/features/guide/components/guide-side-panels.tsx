import { ChevronDown } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "~/components/shared/navigation/LocalizedLink";
import { guideTopicPath } from "../services/guide-registry";
import type { GuideNavGroup, GuideTopicContent } from "../services/guide.types";

const HEADING = "m-0 mb-2.5 text-[11.5px] font-bold uppercase tracking-[0.08em] text-slate-500";
const ACTIVE_OFFSET = 140;

/** Topic navigation. Groups open and close in place; only the current group starts open. */
export function GuideSidebar({ nav, currentSlug, currentGroup }: { nav: GuideNavGroup[]; currentSlug: string; currentGroup: string }) {
  const { t } = useTranslation("common");
  return (
    <nav aria-label={t("business.guide.topic.topicsLabel")}>
      <h2 className={HEADING}>{t("business.guide.topic.topicsHeading")}</h2>
      {nav.map((group) => (
        <details key={group.id} open={group.id === currentGroup} className="group border-b border-line py-1.5 last:border-0">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm font-bold text-ink hover:bg-white [&::-webkit-details-marker]:hidden">
            <span>{group.title}</span>
            <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              {group.topics.length}
              <ChevronDown aria-hidden className="h-4 w-4 transition group-open:rotate-180" />
            </span>
          </summary>
          <ul className="m-0 mb-1 mt-1 list-none p-0">
            {group.topics.map((topic) => {
              const current = topic.slug === currentSlug;
              return (
                <li key={topic.slug}>
                  <Link
                    to={guideTopicPath(topic.slug)}
                    aria-current={current ? "page" : undefined}
                    className={`block rounded-lg border-s-2 px-2.5 py-[7px] text-[13.5px] leading-snug no-underline ${current ? "border-brand-500 bg-brand-50 font-bold text-brand-900" : "border-transparent text-slate-600 hover:bg-white hover:text-ink"}`}
                  >
                    {topic.shortTitle}
                  </Link>
                </li>
              );
            })}
          </ul>
        </details>
      ))}
    </nav>
  );
}

/** Topic navigation for screens without the left column, placed above the article. */
export function GuideSidebarCompact(props: { nav: GuideNavGroup[]; currentSlug: string; currentGroup: string }) {
  const { t } = useTranslation("common");
  return (
    <details className="group mb-6 rounded-2xl border border-line bg-white px-4 py-3 lg:hidden">
      <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-bold text-ink [&::-webkit-details-marker]:hidden">
        {t("business.guide.topic.allTopics")}
        <ChevronDown aria-hidden className="h-4 w-4 text-slate-500 transition group-open:rotate-180" />
      </summary>
      <div className="mt-3">
        <GuideSidebar {...props} />
      </div>
    </details>
  );
}

function useActiveSection(ids: string[]): string | undefined {
  const [active, setActive] = useState(ids[0]);
  const key = ids.join("|"); // stable dependency; the array itself is rebuilt every render
  useEffect(() => {
    const list = key.split("|");
    let frame = 0;
    const update = () => {
      frame = 0;
      const passed = list.filter((id) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < ACTIVE_OFFSET);
      setActive(passed.at(-1) ?? list[0]);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    addEventListener("scroll", schedule, { passive: true });
    return () => {
      removeEventListener("scroll", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [key]);
  return active;
}

function tocEntries(content: GuideTopicContent, faqTitle: string) {
  return [
    ...content.sections.map((section) => ({ id: section.id, label: section.step ? `${section.step}. ${section.title}` : section.title })),
    { id: "sss", label: faqTitle },
  ];
}

function GuideTocLinks({ content, faqTitle }: { content: GuideTopicContent; faqTitle: string }) {
  const entries = tocEntries(content, faqTitle);
  const active = useActiveSection(entries.map((entry) => entry.id));
  return entries.map((entry) => (
    <a
      key={entry.id}
      href={`#${entry.id}`}
      aria-current={entry.id === active ? "location" : undefined}
      className={`block border-s-2 py-1.5 ps-3 text-[13.5px] no-underline ${entry.id === active ? "border-brand-500 font-bold text-ink" : "border-line text-slate-600 hover:text-ink"}`}
    >
      {entry.label}
    </a>
  ));
}

/** Collapsible "On this page" box for screens where the right rail is hidden. */
export function GuideTocCompact({ content, faqTitle }: { content: GuideTopicContent; faqTitle: string }) {
  const { t } = useTranslation("common");
  return (
    <details className="group mt-6 rounded-2xl border border-line bg-white px-4 py-3 xl:hidden">
      <summary className="flex cursor-pointer list-none items-center justify-between text-[13px] font-bold uppercase tracking-[0.08em] text-slate-600 [&::-webkit-details-marker]:hidden">
        {t("business.guide.topic.onThisPage")}
        <ChevronDown aria-hidden className="h-4 w-4 transition group-open:rotate-180" />
      </summary>
      <nav aria-label={t("business.guide.topic.onThisPage")} className="mt-3">
        <GuideTocLinks content={content} faqTitle={faqTitle} />
      </nav>
    </details>
  );
}

export function GuideCtaCard({ cta, className = "" }: { cta: GuideTopicContent["cta"]; className?: string }) {
  return (
    <div className={`rounded-[18px] bg-[linear-gradient(130deg,var(--color-navy-900)_0%,var(--color-navy-800)_100%)] p-5 text-white ${className}`}>
      <strong className="mb-1.5 block text-base leading-snug">{cta.title}</strong>
      <p className="m-0 mb-3.5 text-[13px] leading-normal text-slate-300">{cta.text}</p>
      <Link
        to={cta.href}
        className="block rounded-[10px] bg-brand-500 p-[11px] text-center text-sm font-extrabold text-navy-900 no-underline hover:bg-brand-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        {cta.label}
      </Link>
    </div>
  );
}

export function GuideRail({ content, faqTitle }: { content: GuideTopicContent; faqTitle: string }) {
  const { t } = useTranslation("common");
  return (
    <div className="sticky top-5">
      <nav aria-label={t("business.guide.topic.onThisPage")}>
        <h2 className={HEADING}>{t("business.guide.topic.onThisPage")}</h2>
        <GuideTocLinks content={content} faqTitle={faqTitle} />
      </nav>
      <GuideCtaCard cta={content.cta} className="mt-6" />
    </div>
  );
}
