import "../styles/guide.css";

import { useTranslation } from "react-i18next";
import StorefrontHeader from "~/components/shared/layout/StorefrontHeader";
import SiteFooter from "~/components/shared/layout/SiteFooter";
import { GuideTopicList } from "~/features/guide/components/guide-topic-list";

export function meta() {
  return [{ title: "Kullanım Rehberi | HepTicaret" }];
}

/** Preview of /rehber. In the storefront the list sits inside the existing guide page. */
export default function GuideIndex() {
  const { t } = useTranslation("common");
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <StorefrontHeader mainContentId="guide-index" />
      <main id="guide-index" className="mx-auto max-w-[1320px] px-4 pb-20 pt-10 sm:px-6">
        <h1 className="text-3xl font-black tracking-tight text-[#0F172A] md:text-4xl">{t("business.guide.topic.home")}</h1>
        <GuideTopicList />
      </main>
      <SiteFooter />
    </div>
  );
}
