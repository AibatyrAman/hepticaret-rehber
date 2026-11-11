import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "~/components/shared/navigation/LocalizedLink";
import { guideTopicPath } from "../services/guide-registry";
import type { GuideNavGroup, GuideTopicContent } from "../services/guide.types";

const HEADING = "m-0 mb-2.5 text-[11.5px] font-bold uppercase tracking-[0.08em] text-[#94A3B8]";
const ACTIVE_OFFSET = 140;

export function GuideSidebar({ nav, currentSlug, currentGroup }: { nav: GuideNavGroup[]; currentSlug: string; currentGroup: string }) {
  const { t } = useTranslation("common");
  return (
    <nav aria-label={t("business.guide.topic.topicsLabel")} className="lg:sticky lg:top-5">
      <h2 className={HEADING}>{t("business.guide.topic.topicsHeading")}</h2>
      {nav.map((group) => (
        <div key={group.id} className="border-b border-[#E2E8F0] py-2.5 last:border-0">
          {group.id === currentGroup ? (
            <>
              <p className="m-0 flex justify-between rounded-lg px-2 py-1.5 text-sm font-bold text-[#0F172A]">
                {group.title} <small className="font-semibold text-[#94A3B8]">{group.topics.length}</small>
              </p>
              <ul className="m-0 mt-1.5 list-none p-0">
                {group.topics.map((topic) => {
                  const current = topic.slug === currentSlug;
                  return (
                    <li key={topic.slug}>
                      <Link
                        to={guideTopicPath(topic.slug)}
                        aria-current={current ? "page" : undefined}
                        className={`block rounded-lg border-s-2 px-2.5 py-[7px] text-[13.5px] leading-snug no-underline ${current ? "border-[#1EC87A] bg-[#F0FDF4] font-bold text-[#14532D]" : "border-transparent text-[#64748B] hover:bg-white hover:text-[#0F172A]"}`}
                      >
                        {topic.shortTitle}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </>
          ) : (
            <Link to={guideTopicPath(group.topics[0].slug)} className="flex justify-between rounded-lg px-2 py-1.5 text-sm font-bold text-[#0F172A] no-underline hover:bg-white">
              {group.title} <small className="font-semibold text-[#94A3B8]">{group.topics.length}</small>
            </Link>
          )}
        </div>
      ))}
    </nav>
  );
}

function useActiveSection(ids: string[]): string | undefined {
  const [active, setActive] = useState(ids[0]);
  const key = ids.join("|"); // stable dependency; the array itself is rebuilt every render
  useEffect(() => {
    const list = key.split("|");
    const update = () => {
      const passed = list.filter((id) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < ACTIVE_OFFSET);
      setActive(passed.at(-1) ?? list[0]);
    };
    update();
    addEventListener("scroll", update, { passive: true });
    return () => removeEventListener("scroll", update);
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
      className={`block border-s-2 py-1.5 ps-3 text-[13.5px] no-underline ${entry.id === active ? "border-[#1EC87A] font-bold text-[#0F172A]" : "border-[#E2E8F0] text-[#64748B]"}`}
    >
      {entry.label}
    </a>
  ));
}

/** Collapsible "On this page" box for screens where the right rail is hidden. */
export function GuideTocCompact({ content, faqTitle }: { content: GuideTopicContent; faqTitle: string }) {
  const { t } = useTranslation("common");
  return (
    <details className="mt-6 rounded-2xl border border-[#E2E8F0] bg-white px-4 py-3 xl:hidden">
      <summary className="cursor-pointer text-[13px] font-bold uppercase tracking-[0.08em] text-[#64748B]">{t("business.guide.topic.onThisPage")}</summary>
      <nav aria-label={t("business.guide.topic.onThisPage")} className="mt-3">
        <GuideTocLinks content={content} faqTitle={faqTitle} />
      </nav>
    </details>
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
      <div className="mt-6 rounded-[18px] bg-[linear-gradient(135deg,#0F172A_0%,#184E77_100%)] p-5 text-white">
        <strong className="mb-1.5 block text-base leading-snug">{content.cta.title}</strong>
        <p className="m-0 mb-3.5 text-[13px] leading-normal text-[#CBD5E1]">{content.cta.text}</p>
        <Link to={content.cta.href} className="block rounded-[10px] bg-[#1EC87A] p-[11px] text-center text-sm font-extrabold text-[#0F172A] no-underline">
          {content.cta.label}
        </Link>
      </div>
    </div>
  );
}
