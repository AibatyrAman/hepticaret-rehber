import { ArrowRight } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "~/components/shared/navigation/LocalizedLink";
import { guideNavigation, guideTopicPath } from "../services/guide-registry";

/** Topic index for /rehber. Topic pages are Turkish-only, so other languages do not list them. */
export function GuideTopicList() {
  const { t, i18n } = useTranslation("common");
  if (!i18n.language.toLowerCase().startsWith("tr")) return null;
  return (
    <section className="mt-10" aria-labelledby="guide-topics-heading">
      <h2 id="guide-topics-heading" className="text-2xl font-semibold text-[#141e2c]">{t("business.guide.topic.indexHeading")}</h2>
      <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">{t("business.guide.topic.indexDescription")}</p>
      <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {guideNavigation().map((group) => (
          <article key={group.id} className="rounded-2xl border border-slate-200 bg-white p-6">
            <h3 className="text-lg font-semibold text-[#141e2c]">{group.title}</h3>
            <ul className="mt-3 space-y-1">
              {group.topics.map((topic) => (
                <li key={topic.slug}>
                  <Link
                    to={guideTopicPath(topic.slug)}
                    className="group flex min-h-11 items-center justify-between gap-3 rounded-lg px-2 text-sm font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-800"
                  >
                    {topic.shortTitle}
                    <ArrowRight aria-hidden className="size-4 shrink-0 text-slate-400 group-hover:text-emerald-700 rtl:rotate-180" />
                  </Link>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
