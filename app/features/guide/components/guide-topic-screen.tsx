import { Check, ChevronRight } from "lucide-react";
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
import { GUIDE_ASSET_PATH, GUIDE_BASE_PATH, GUIDE_SITE_ORIGIN, guideGroupAnchor, guideTopicPath } from "../services/guide-registry";
import type { GuideSection, GuideTopicContent, GuideTopicLoaderData } from "../services/guide.types";
import { GuideFacts, GuideFlow, GuideMetaRow, GuideVideo } from "./guide-article-intro";
import { GuideFaq, GuideNextSteps, GuidePager, GuideSupportLine } from "./guide-article-outro";
import { GuideBlockView } from "./guide-blocks";
import { GuideInline } from "./guide-inline";
import { GuideCtaCard, GuideRail, GuideSidebar, GuideSidebarCompact, GuideTocCompact } from "./guide-side-panels";

/** First screenshot of the topic, used as the social preview image. */
function firstImageUrl(slug: string, content: GuideTopicContent): string | null {
  for (const section of content.sections) {
    for (const block of section.blocks) {
      if (block.type === "image" || block.type === "figure") return `${GUIDE_SITE_ORIGIN}${GUIDE_ASSET_PATH}/${slug}/${block.image.src}`;
    }
  }
  return null;
}

export const meta: Route.MetaFunction = (args) => {
  const topic = (args.data as GuideTopicLoaderData | undefined) ?? null;
  const translate = (key: string, options?: Record<string, string>) => translateForLocale(getMetaLocale(args), key, options);
  if (!topic) {
    return composePageMeta(args, [{ title: translate("common:business.guide.title") }], { canonicalPath: GUIDE_BASE_PATH, robots: "noindex, follow" });
  }
  const title = sanitizeForMeta(translate("common:business.guide.topic.metaTitle", { title: topic.topic.title }));
  const description = sanitizeForMeta(topic.content.summary);
  const image = firstImageUrl(topic.topic.slug, topic.content);
  return composePageMeta(
    args,
    [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "article" },
      ...(image ? [{ property: "og:image", content: image }, { name: "twitter:card", content: "summary_large_image" }] : []),
    ],
    { canonicalPath: guideTopicPath(topic.topic.slug), robots: "index, follow", includeOpenGraphUrl: true },
  );
};

const plain = (text: string) => text.replace(/\*\*|\[\[|\]\]/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");

function structuredData({ topic, group, content }: GuideTopicLoaderData, homeTitle: string) {
  const url = `${GUIDE_SITE_ORIGIN}${guideTopicPath(topic.slug)}`;
  const image = firstImageUrl(topic.slug, content);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        "@id": `${url}#article`,
        headline: topic.title,
        description: content.summary,
        inLanguage: "tr-TR",
        dateModified: topic.updatedAt,
        mainEntityOfPage: url,
        ...(image ? { image } : {}),
        publisher: { "@type": "Organization", name: "HepTicaret", url: GUIDE_SITE_ORIGIN },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: homeTitle, item: `${GUIDE_SITE_ORIGIN}${GUIDE_BASE_PATH}` },
          { "@type": "ListItem", position: 2, name: group.title, item: `${GUIDE_SITE_ORIGIN}${GUIDE_BASE_PATH}#${guideGroupAnchor(group.id)}` },
          { "@type": "ListItem", position: 3, name: topic.title, item: url },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: content.faq.map((item) => ({ "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: plain(item.answer) } })),
      },
    ],
  };
}

function SectionView({ slug, section }: { slug: string; section: GuideSection }) {
  const badge = section.step ?? (section.done ? <Check aria-hidden className="h-5 w-5" strokeWidth={3} /> : null);
  return (
    <section aria-labelledby={section.id} className="mt-14 first:mt-10">
      <h2 id={section.id} className="m-0 mb-3.5 flex scroll-mt-24 items-center gap-3.5 text-[22px] font-extrabold leading-tight tracking-tight text-ink md:text-[26px]">
        {badge !== null ? (
          <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-[10px] text-base ${section.done ? "bg-brand-500 text-navy-900" : "bg-navy-900 text-white"}`}>{badge}</span>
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
  const { topic, audience, group, content, nav, previous, following, readMinutes } = loaderData;
  const { t } = useTranslation("common");
  const faqTitle = t("business.guide.topic.faqHeading");
  const home = t("business.guide.topic.home");

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <StorefrontHeader mainContentId="guide-main" />
      <div className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-[1320px] items-baseline gap-3 px-4 py-3.5 sm:px-6">
          <Link to={GUIDE_BASE_PATH} className="text-[15px] font-extrabold text-ink no-underline hover:text-brand-700">{home}</Link>
          <span className="hidden text-sm text-slate-600 sm:inline">{t("business.guide.topic.tagline")}</span>
        </div>
      </div>

      <div className="mx-auto grid max-w-[1320px] items-start gap-10 px-4 pb-20 pt-7 sm:px-6 lg:grid-cols-[230px_minmax(0,1fr)] xl:grid-cols-[250px_minmax(0,1fr)_230px]">
        <aside className="hidden lg:sticky lg:top-5 lg:block lg:max-h-[calc(100vh-2.5rem)] lg:overflow-y-auto">
          <GuideSidebar nav={nav} currentSlug={topic.slug} currentGroup={group.id} />
        </aside>

        <main id="guide-main" tabIndex={-1} className="min-w-0 text-[16.5px] leading-[1.75] text-slate-700 outline-none">
          <GuideSidebarCompact nav={nav} currentSlug={topic.slug} currentGroup={group.id} />
          <nav aria-label={t("business.guide.topic.breadcrumbLabel")} className="mb-3 text-[13px] text-slate-600">
            <ol className="m-0 flex list-none flex-wrap items-center gap-1 p-0">
              <li><Link to={GUIDE_BASE_PATH} className="text-slate-600 no-underline hover:text-ink">{home}</Link></li>
              <li aria-hidden><ChevronRight className="h-3.5 w-3.5 text-slate-500 rtl:rotate-180" /></li>
              <li>
                <Link to={`${GUIDE_BASE_PATH}#${guideGroupAnchor(group.id)}`} className="font-semibold text-brand-700 no-underline hover:text-brand-900">{group.title}</Link>
              </li>
            </ol>
          </nav>
          <h1 className="m-0 mb-3 text-[28px] font-black leading-tight tracking-tight text-ink md:text-[38px]">{topic.title}</h1>
          <p className="m-0 mb-4 max-w-[680px] text-[16.5px] leading-[1.65] md:text-lg"><GuideInline text={content.lead} /></p>
          <GuideMetaRow topic={topic} audience={audience} readMinutes={readMinutes} />
          <GuideVideo topic={topic} />
          <GuideFacts facts={content.facts} />
          <GuideFlow flow={content.flow} />
          <GuideTocCompact content={content} faqTitle={faqTitle} />
          {content.sections.map((section) => <SectionView key={section.id} slug={topic.slug} section={section} />)}
          <GuideNextSteps items={content.next} />
          <GuideCtaCard cta={content.cta} className="mt-10 xl:hidden" />
          <GuideFaq items={content.faq} />
          <GuideSupportLine />
          <GuidePager previous={previous} following={following} />
        </main>

        <aside className="hidden xl:block">
          <GuideRail content={content} faqTitle={faqTitle} />
        </aside>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonForHtml(structuredData(loaderData, home)) }} />
      <SiteFooter />
    </div>
  );
}
