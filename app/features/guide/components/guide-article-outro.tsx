import { ArrowLeft, ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "~/components/shared/navigation/LocalizedLink";
import { guideTopicPath } from "../services/guide-registry";
import type { GuideTopicContent, GuideTopicLoaderData } from "../services/guide.types";
import { GuideInline } from "./guide-inline";

export function GuideNextSteps({ items }: { items: GuideTopicContent["next"] }) {
  const { t } = useTranslation("common");
  if (items.length === 0) return null;
  return (
    <div className="mt-2 grid gap-3.5 md:grid-cols-3">
      {items.map((item) => (
        <Link
          key={item.topic}
          to={guideTopicPath(item.topic)}
          className="flex flex-col gap-1.5 rounded-2xl border border-line bg-white p-[18px] no-underline transition hover:-translate-y-0.5 hover:border-brand-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
        >
          <small className="text-xs font-extrabold uppercase tracking-wide text-brand-700">{t("business.guide.topic.nextStep")}</small>
          <strong className="text-[15.5px] leading-snug text-ink">{item.title}</strong>
          <span className="text-[13.5px] leading-normal text-slate-600">{item.text}</span>
          <span className="mt-auto pt-2 text-[13.5px] font-bold text-ink">{t("business.guide.topic.openGuide")} →</span>
        </Link>
      ))}
    </div>
  );
}

export function GuideFaq({ items }: { items: GuideTopicContent["faq"] }) {
  const { t } = useTranslation("common");
  return (
    <section aria-labelledby="sss" className="mt-14">
      <h2 id="sss" className="m-0 mb-3.5 scroll-mt-24 text-[26px] font-extrabold tracking-tight text-ink">{t("business.guide.topic.faqHeading")}</h2>
      <div className="space-y-2.5">
        {items.map((item, index) => (
          <details key={item.question} open={index === 0} className="group rounded-[14px] border border-line bg-white px-5 py-4">
            <summary className="flex cursor-pointer list-none justify-between gap-3 font-bold text-ink [&::-webkit-details-marker]:hidden">
              {item.question}
              <span aria-hidden className="text-xl leading-none text-slate-500 transition group-open:rotate-45">+</span>
            </summary>
            <p className="m-0 mt-2.5 text-[15px] leading-[1.6] text-slate-600"><GuideInline text={item.answer} /></p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function GuideSupportLine() {
  const { t } = useTranslation("common");
  return (
    <p className="mt-10 border-t border-line pt-5 text-[15px] font-semibold text-slate-700">
      {t("business.guide.topic.supportPrompt")}{" "}
      <Link to={guideTopicPath("destek")} className="text-brand-700 underline underline-offset-2 hover:text-brand-900">{t("business.guide.topic.supportLink")}</Link>
    </p>
  );
}

export function GuidePager({ previous, following }: Pick<GuideTopicLoaderData, "previous" | "following">) {
  const { t } = useTranslation("common");
  const card = "flex max-w-[48%] flex-col gap-0.5 rounded-[14px] border border-line bg-white px-[18px] py-3.5 no-underline hover:border-brand-500";
  return (
    <nav aria-label={t("business.guide.topic.pagerLabel")} className="mt-5 flex justify-between gap-3">
      {previous ? (
        <Link to={guideTopicPath(previous.slug)} className={card}>
          <small className="text-xs font-semibold text-slate-500">{t("business.guide.topic.previousGuide")}</small>
          <strong className="inline-flex items-center gap-1.5 text-[15px] text-ink"><ArrowLeft aria-hidden className="h-4 w-4 shrink-0" />{previous.title}</strong>
        </Link>
      ) : <span />}
      {following ? (
        <Link to={guideTopicPath(following.slug)} className={`${card} text-end`}>
          <small className="text-xs font-semibold text-slate-500">{t("business.guide.topic.nextGuide")}</small>
          <strong className="inline-flex items-center justify-end gap-1.5 text-[15px] text-ink">{following.title}<ArrowRight aria-hidden className="h-4 w-4 shrink-0" /></strong>
        </Link>
      ) : null}
    </nav>
  );
}
