import "../styles/guide.css";

import StorefrontHeader from "~/components/shared/layout/StorefrontHeader";
import SiteFooter from "~/components/shared/layout/SiteFooter";
import { GuideHome } from "~/features/guide/components/guide-home";

export function meta() {
  return [
    { title: "Kullanım Rehberi | HepTicaret" },
    { name: "description", content: "Kayıttan teklif onayına kadar HepTicaret'teki her işlemi ekran görüntüleriyle adım adım anlatan rehberler." },
  ];
}

/** Preview of /rehber. In the storefront the existing guide page shows GuideTopicList (or GuideHome). */
export default function GuideIndex() {
  return (
    <div className="min-h-screen bg-canvas">
      <StorefrontHeader mainContentId="guide-index" />
      <main id="guide-index" className="mx-auto max-w-[1320px] px-4 pb-20 pt-6 sm:px-6 md:pt-8">
        <GuideHome />
      </main>
      <SiteFooter />
    </div>
  );
}
