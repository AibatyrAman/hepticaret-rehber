import { Check } from "lucide-react";
import { useLoaderData } from "react-router";
import { useTranslation } from "react-i18next";
import SiteFooter from "~/components/shared/layout/SiteFooter";
import StorefrontHeader from "~/components/shared/layout/StorefrontHeader";
import { Link } from "~/components/shared/navigation/LocalizedLink";
import { translateForLocale } from "~/i18n/translate";
import { composePageMeta, getMetaLocale } from "~/services/seo";
import { sanitizeForMeta } from "~/services/format";
import { serializeJsonForHtml } from "~/utils/serialize-json-for-html.js";
import type { Route } from "../pages/+types/guide-topic-page";
import { GUIDE_BASE_PATH, guideTopicPath } from "../services/guide-registry";
import type { GuideSection, GuideTopicLoaderData } from "../services/guide.types";
import { GuideFacts, GuideFlow, GuideMetaRow, GuideVideo } from "./guide-article-intro";
import { GuideFaq, GuideNextSteps, GuidePager, GuideSupportLine } from "./guide-article-outro";
import { GuideBlockView } from "./guide-blocks";
import { GuideInline } from "./guide-inline";
import { GuideRail, GuideSidebar, GuideTocCompact } from "./guide-side-panels";

export const meta: Route.MetaFunction = (args) => {
  const topic = (args.data as GuideTopicLoaderData | undefined) ?? null;
  const translate = (key: string, options?: Record<string, string>) => translateForLocale(getMetaLocale(args), key, options);
  if (!topic) {
    return composePageMeta(args, [{ title: translate("common:business.guide.title") }], { canonicalPath: GUIDE_BASE_PATH, robots: "noindex, follow" });
  }
  const title = sanitizeForMeta(translate("common:business.guide.topic.metaTitle", { title: topic.topic.title }));
  const description = sanitizeForMeta(topic.content.summary);
  return composePageMeta(
    args,
    [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "article" },
    ],
    { canonicalPath: guideTopicPath(topic.topic.slug), robots: "index, follow", includeOpenGraphUrl: true },
  );
};

const plain = (text: string) => text.replace(/\*\*|\[\[|\]\]/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");

function SectionView({ slug, section }: { slug: string; section: GuideSection }) {
  const badge = section.step ?? (section.done ? <Check aria-hidden className="h-5 w-5" strokeWidth={3} /> : null);
  return (
    <section aria-labelledby={section.id} className="mt-14 first:mt-10">
      <h2 id={section.id} className="m-0 mb-3.5 flex scroll-mt-24 items-center gap-3.5 text-[22px] font-extrabold leading-tight tracking-tight text-[#0F172A] md:text-[26px]">
        {badge !== null ? (
          <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-[10px] text-base ${section.done ? "bg-[#1EC87A] text-[#0F172A]" : "bg-[#0F172A] text-white"}`}>{badge}</span>
        ) : null}
        {section.title}
      </h2>
      <div className="space-y-[18px]">
        {section.blocks.map((block, index) => <GuideBlockView key={`${section.id}-${index}`} slug={slug} block={block} />)}
      </div>
    </section>
  );
}

export default function GuideTopicScreen() {
  const loaderData = useLoaderData<GuideTopicLoaderData>();
  const { topic, group, content, nav, previous, following, readMinutes } = loaderData;
  const { t } = useTranslation("common");
  const faqTitle = t("business.guide.topic.faqHeading");
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: content.faq.map((item) => ({ "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: plain(item.answer) } })),
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <StorefrontHeader mainContentId="guide-main" />
      <div className="bg-[linear-gradient(135deg,#0F172A_0%,#1E293B_60%,#0F2B3E_100%)] text-white">
        <div className="mx-auto flex max-w-[1320px] items-center gap-4 px-4 py-5 sm:px-6">
          <Link to={GUIDE_BASE_PATH} className="text-[15px] font-bold text-white no-underline">{t("business.guide.topic.home")}</Link>
          <span className="hidden text-sm text-[#94A3B8] sm:inline">{t("business.guide.topic.tagline")}</span>
        </div>
      </div>

      <div className="mx-auto grid max-w-[1320px] items-start gap-10 px-4 pb-20 pt-7 sm:px-6 lg:grid-cols-[230px_minmax(0,1fr)] xl:grid-cols-[250px_minmax(0,1fr)_230px]">
        <aside className="order-2 lg:order-none">
          <GuideSidebar nav={nav} currentSlug={topic.slug} currentGroup={group.id} />
        </aside>

        <main id="guide-main" tabIndex={-1} className="min-w-0 text-[16.5px] leading-[1.75] text-[#334155] outline-none">
          <nav aria-label={t("business.guide.topic.breadcrumbLabel")} className="mb-[18px] text-[13px] text-[#94A3B8]">
            <Link to={GUIDE_BASE_PATH} className="text-[#64748B] no-underline">{t("business.guide.topic.home")}</Link> › {group.title}
          </nav>
          <span className="inline-block rounded-full border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-1 text-xs font-bold text-[#14532D]">{group.title}</span>
          <h1 className="m-0 mb-3 mt-3.5 text-[28px] font-black leading-tight tracking-tight text-[#0F172A] md:text-[38px]">{topic.title}</h1>
          <p className="m-0 mb-4 max-w-[680px] text-[16.5px] leading-[1.65] md:text-lg"><GuideInline text={content.lead} /></p>
          <GuideMetaRow topic={topic} readMinutes={readMinutes} />
          <GuideFacts facts={content.facts} />
          <GuideFlow flow={content.flow} />
          <GuideTocCompact content={content} faqTitle={faqTitle} />
          <GuideVideo topic={topic} />
          {content.sections.map((section) => <SectionView key={section.id} slug={topic.slug} section={section} />)}
          <GuideNextSteps items={content.next} />
          <GuideFaq items={content.faq} />
          <GuideSupportLine />
          <GuidePager previous={previous} following={following} />
        </main>

        <aside className="hidden xl:block">
          <GuideRail content={content} faqTitle={faqTitle} />
        </aside>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonForHtml(faqSchema) }} />
      <SiteFooter />
    </div>
  );
}
