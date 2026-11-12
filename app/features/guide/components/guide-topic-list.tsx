import { ArrowRight, Check, LifeBuoy, Search, X } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router";
import { Link } from "~/components/shared/navigation/LocalizedLink";
import { guideGroupAnchor, guideNavigation, guideRegistry, guideTopicPath, isGuideRole } from "../services/guide-registry";
import type { GuideRoleId } from "../services/guide.types";
import { GUIDE_ROLE_ICONS, guideGroupIcon } from "./guide-icons";

export const GUIDE_TOPICS_ANCHOR = "rehberler";

const normalize = (value: string) => value.toLocaleLowerCase("tr-TR").normalize("NFC").trim();

/** Words that say nothing about the task ("nasıl ürün yüklerim" → "ürün yüklerim"). */
const STOP_WORDS = new Set(["nasıl", "nedir", "nerede", "neden", "ne", "ve", "ile", "bir", "için", "mi", "mı", "mu", "mü", "ben", "benim", "olarak", "yapılır", "yaparım"]);

/**
 * Rough Turkish stem: drops the last few letters of longer words so verb and noun forms meet
 * ("yüklemek", "yükledim" → "yükle" matches "Ürün yükleme"; "almak" → "alma" matches "Teklif alma").
 */
const stem = (word: string) => (word.length <= 4 ? word : word.slice(0, Math.max(4, word.length - 3)));

export function searchTerms(query: string): string[] {
  return normalize(query).split(/[^\p{L}\p{N}]+/u).filter((word) => word.length >= 2 && !STOP_WORDS.has(word)).map(stem);
}

/** Topics matching every term; if none does, topics matching any term. */
function matchTopics<T>(items: T[], text: (item: T) => string, terms: string[]): Set<T> {
  if (terms.length === 0) return new Set(items);
  const haystacks = items.map((item) => [item, normalize(text(item))] as const);
  const all = haystacks.filter(([, hay]) => terms.every((term) => hay.includes(term)));
  const found = all.length > 0 ? all : haystacks.filter(([, hay]) => terms.some((term) => hay.includes(term)));
  return new Set(found.map(([item]) => item));
}

type Props = {
  /** Controlled search text, for pages that put the search box elsewhere (see GuideHome). */
  query?: string;
  onQueryChange?: (value: string) => void;
  /** Inside GuideHome: the hero already shows the search box, eyebrow and description. */
  embedded?: boolean;
};

/**
 * Topic index for /rehber, filterable by role (?role=tedarikci, as the storefront footer links) and by title.
 * With a role selected, topics are numbered in reading order so the list doubles as that role's path.
 * Topic pages are Turkish-only, so other languages do not list them.
 */
export function GuideTopicList({ query: controlledQuery, onQueryChange, embedded = false }: Props) {
  const { t, i18n } = useTranslation("common");
  const [searchParams, setSearchParams] = useSearchParams();
  const [localQuery, setLocalQuery] = useState("");
  if (!i18n.language.toLowerCase().startsWith("tr")) return null;

  const query = controlledQuery ?? localQuery;
  const setQuery = onQueryChange ?? setLocalQuery;
  const roleParam = searchParams.get("role");
  const role = isGuideRole(roleParam) ? roleParam : null;
  const needle = normalize(query);
  const terms = searchTerms(query);

  const navigation = guideNavigation();
  const candidates = navigation.flatMap((group) => group.topics.filter((topic) => !role || topic.roles.includes(role)).map((topic) => ({ group, topic })));
  const matches = matchTopics(candidates, ({ group, topic }) => `${topic.shortTitle} ${topic.title} ${group.title}`, terms);
  const filtered = navigation
    .map((group) => ({ ...group, topics: [...matches].filter((match) => match.group.id === group.id).map((match) => match.topic) }))
    .filter((group) => group.topics.length > 0);
  let order = 0;
  const groups = filtered.map((group) => ({ ...group, topics: group.topics.map((topic) => ({ ...topic, order: ++order })) }));
  const showOrder = role !== null && !needle;

  const selectRole = (next: string | null) => {
    const params = new URLSearchParams(searchParams);
    if (next) params.set("role", next);
    else params.delete("role");
    setSearchParams(params, { replace: true, preventScrollReset: true });
  };
  const roleCount = (id: GuideRoleId) => guideRegistry.topics.filter((topic) => topic.roles.includes(id)).length;

  return (
    <section id={GUIDE_TOPICS_ANCHOR} className="mt-12 scroll-mt-6" aria-labelledby="guide-topics-heading">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          {embedded ? null : <p className="m-0 text-xs font-bold uppercase tracking-[0.14em] text-brand-700">{t("business.guide.topic.home")}</p>}
          <h2 id="guide-topics-heading" className="m-0 mt-2 text-[28px] font-black leading-tight tracking-tight text-ink md:text-[32px]">{t("business.guide.topic.indexHeading")}</h2>
          {embedded ? null : <p className="m-0 mt-2 max-w-2xl text-base leading-7 text-slate-600">{t("business.guide.topic.indexDescription")}</p>}
        </div>
        {embedded ? null : (
          <label className="relative block w-full md:max-w-xs">
            <span className="sr-only">{t("business.guide.topic.searchLabel")}</span>
            <Search aria-hidden className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t("business.guide.topic.searchPlaceholder")}
              className="min-h-12 w-full rounded-2xl border border-line bg-white ps-10 pe-3 text-sm text-ink shadow-[0_1px_2px_rgba(20,30,44,0.05)] placeholder:text-slate-500 focus:border-brand-600 focus:outline-4 focus:outline-brand-100"
            />
          </label>
        )}
      </div>

      {/* Role picker: scrolls sideways on phones, five cards in a row on wide screens. */}
      <div className="mt-7 flex items-center justify-between gap-3">
        <h3 className="m-0 text-sm font-bold text-ink">{t("business.guide.topic.roleFilterLabel")}</h3>
        {role ? (
          <button type="button" onClick={() => selectRole(null)} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-sm font-semibold text-brand-700 hover:bg-brand-50 hover:text-brand-900">
            <X aria-hidden className="size-4" />{t("business.guide.topic.roleAll")}
          </button>
        ) : null}
      </div>
      <div className="-mx-4 mt-3 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-5">
        {guideRegistry.roles.map((item) => {
          const Icon = GUIDE_ROLE_ICONS[item.id];
          const active = role === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => selectRole(active ? null : item.id)}
              className={`group relative flex w-60 shrink-0 snap-start flex-col items-start gap-3 rounded-2xl border p-4 text-start transition sm:w-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 ${
                active
                  ? "border-brand-600 bg-white shadow-[0_0_0_4px_var(--color-brand-100),0_12px_30px_rgba(20,30,44,0.08)]"
                  : "border-line bg-white hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-[0_12px_30px_rgba(20,30,44,0.07)]"
              }`}
            >
              <span className="flex w-full items-center justify-between">
                <span aria-hidden className={`grid size-11 place-items-center rounded-xl transition ${active ? "bg-brand-600 text-white" : "bg-brand-50 text-brand-700 group-hover:bg-brand-100"}`}>
                  <Icon className="size-5" />
                </span>
                {active ? (
                  <span aria-hidden className="grid size-6 place-items-center rounded-full bg-brand-600 text-white"><Check className="size-3.5" strokeWidth={3} /></span>
                ) : (
                  <span className="text-xs font-semibold text-slate-500">{t("business.guide.topic.guideCount", { count: roleCount(item.id) })}</span>
                )}
              </span>
              <span>
                <strong className="block text-[15px] text-ink">{item.title}</strong>
                <span className="mt-1 block text-[13px] leading-snug text-slate-600">{item.description}</span>
              </span>
            </button>
          );
        })}
      </div>

      <p aria-live="polite" className="sr-only">{t("business.guide.topic.resultCount", { count: order })}</p>

      {embedded && needle ? (
        <p className="m-0 mt-6 flex flex-wrap items-center gap-2 text-sm text-slate-600">
          {t("business.guide.topic.searchResultsFor", { query: query.trim() })}
          <button type="button" onClick={() => setQuery("")} className="inline-flex items-center gap-1 rounded-full border border-line bg-white px-2.5 py-1 text-[13px] font-semibold text-ink hover:border-brand-500">
            <X aria-hidden className="size-3.5" />{t("business.guide.topic.clearSearch")}
          </button>
        </p>
      ) : null}

      {showOrder ? (
        <p className="m-0 mt-6 inline-flex items-center gap-2 rounded-full bg-brand-50 px-3.5 py-1.5 text-[13px] font-semibold text-brand-900">
          {t("business.guide.topic.rolePathHint")}
        </p>
      ) : null}

      {groups.length === 0 ? (
        <div className="mt-6 flex flex-col items-center rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <span aria-hidden className="grid size-12 place-items-center rounded-2xl bg-slate-100 text-slate-500"><Search className="size-5" /></span>
          <p className="m-0 mt-4 max-w-md text-[15px] text-slate-600">{t("business.guide.topic.noResults")}</p>
          <Link to={guideTopicPath("destek")} className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-brand-700 no-underline hover:text-brand-900">
            <LifeBuoy aria-hidden className="size-4" />{t("business.guide.topic.supportLink")}
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {groups.map((group) => {
            const Icon = guideGroupIcon(group.id);
            return (
              <article key={group.id} id={guideGroupAnchor(group.id)} className="flex min-w-0 scroll-mt-24 flex-col rounded-3xl border border-line bg-white p-2 shadow-[0_1px_2px_rgba(20,30,44,0.04)]">
                <header className="flex items-center gap-3 px-4 pb-3 pt-4">
                  <span aria-hidden className="grid size-10 place-items-center rounded-xl bg-navy-900 text-white"><Icon className="size-[18px]" /></span>
                  <span className="min-w-0">
                    <h3 className="m-0 text-[17px] font-bold text-ink">{group.title}</h3>
                    <span className="text-xs font-semibold text-slate-500">{t("business.guide.topic.guideCount", { count: group.topics.length })}</span>
                  </span>
                </header>
                <ul className="m-0 list-none space-y-0.5 p-0">
                  {group.topics.map((topic) => (
                    <li key={topic.slug}>
                      <Link
                        to={guideTopicPath(topic.slug)}
                        className="group flex min-h-12 items-center gap-3 rounded-2xl px-4 py-2 no-underline transition hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-700"
                      >
                        {showOrder ? (
                          <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full border border-brand-200 bg-brand-50 text-xs font-extrabold text-brand-800 group-hover:border-brand-600 group-hover:bg-brand-600 group-hover:text-white">
                            {topic.order}
                          </span>
                        ) : null}
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold text-ink">{topic.shortTitle}</span>
                          <span className="mt-0.5 block truncate text-[12.5px] text-slate-500 group-hover:text-slate-600">{topic.title}</span>
                        </span>
                        <ArrowRight aria-hidden className="size-4 shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-brand-700 rtl:rotate-180" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
