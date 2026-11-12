import {
  Bell, Building2, CalendarCheck, ChartColumn, Check, CircleCheck, Clock, CreditCard, FileText, Handshake, MessageSquare,
  Package, Play, Search, ShieldCheck, Store, Upload, User, Users, Wallet, type LucideIcon,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { formatGuideDate, guideAssetUrl } from "../services/guide-registry";
import type { GuideFactIcon, GuideTopic, GuideTopicContent } from "../services/guide.types";
import { GuideInline } from "./guide-inline";

const FACT_ICONS: Record<GuideFactIcon, LucideIcon> = {
  clock: Clock, wallet: Wallet, check: CircleCheck, user: User, building: Building2, file: FileText,
  package: Package, search: Search, message: MessageSquare, handshake: Handshake, shield: ShieldCheck,
  card: CreditCard, chart: ChartColumn, store: Store, upload: Upload, bell: Bell,
};

export function GuideMetaRow({ topic, audience, readMinutes }: { topic: GuideTopic; audience: string[]; readMinutes: number }) {
  const { t } = useTranslation("common");
  return (
    <div className="flex flex-wrap gap-x-[18px] gap-y-2 text-[13.5px] font-medium text-slate-600">
      {audience.length > 0 ? (
        <span className="inline-flex items-center gap-1.5">
          <Users aria-hidden className="h-4 w-4 text-slate-500" />
          {t("business.guide.topic.audience")} <strong className="font-semibold text-ink">{audience.join(", ")}</strong>
        </span>
      ) : null}
      <span className="inline-flex items-center gap-1.5"><Clock aria-hidden className="h-4 w-4 text-slate-500" />{t("business.guide.topic.readTime", { minutes: readMinutes })}</span>
      <span className="inline-flex items-center gap-1.5">
        <CalendarCheck aria-hidden className="h-4 w-4 text-slate-500" />
        {t("business.guide.topic.lastUpdated")} <time dateTime={topic.updatedAt}>{formatGuideDate(topic.updatedAt)}</time>
      </span>
      {topic.videoUrl && topic.videoDuration ? (
        <span className="inline-flex items-center gap-1.5"><Play aria-hidden className="h-4 w-4 text-slate-500" />{t("business.guide.topic.videoLength", { duration: topic.videoDuration })}</span>
      ) : null}
    </div>
  );
}

export function GuideFacts({ facts }: { facts: GuideTopicContent["facts"] }) {
  return (
    <dl className="my-7 grid gap-3 sm:grid-cols-3">
      {facts.map((fact) => {
        const Icon = FACT_ICONS[fact.icon];
        return (
          <div key={fact.label} className="flex items-center gap-3 rounded-2xl border border-line bg-white px-[18px] py-4">
            <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700"><Icon className="h-5 w-5" /></span>
            <span className="flex flex-col">
              <dt className="text-xs font-semibold text-slate-600">{fact.label}</dt>
              <dd className="m-0 text-[15px] font-bold leading-snug text-ink">{fact.value}</dd>
            </span>
          </div>
        );
      })}
    </dl>
  );
}

export function GuideFlow({ flow }: { flow: GuideTopicContent["flow"] }) {
  const steps = [...flow.steps.map((step, index) => ({ ...step, badge: String(index + 1), done: false })),
    ...(flow.result ? [{ ...flow.result, badge: "", done: true }] : [])];
  return (
    <section aria-labelledby="guide-flow-heading" className="mb-7 rounded-[20px] border border-line bg-white p-[22px]">
      <h2 id="guide-flow-heading" className="m-0 mb-4 text-[15px] font-bold text-ink">{flow.title}</h2>
      <ol className="m-0 grid list-none gap-3 p-0 md:auto-cols-fr md:grid-flow-col md:gap-2">
        {steps.map((step, index) => (
          <li key={step.target} className="relative md:text-center">
            {index < steps.length - 1 ? (
              <span aria-hidden className="absolute top-5 hidden border-t-2 border-dashed border-slate-300 md:block md:left-[calc(50%+24px)] md:right-[calc(-50%+24px)]" />
            ) : null}
            <a href={`#${step.target}`} className="flex items-center gap-3 rounded-lg text-[13px] font-semibold text-slate-700 no-underline hover:text-ink md:flex-col md:gap-2.5">
              <span className={`relative z-[1] grid h-10 w-10 shrink-0 place-items-center rounded-full font-extrabold ${step.done ? "bg-brand-500 text-navy-900" : "bg-navy-900 text-white"}`}>
                {step.done ? <Check aria-hidden className="h-5 w-5" strokeWidth={3} /> : step.badge}
              </span>
              <GuideInline text={step.label} />
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function GuideVideo({ topic }: { topic: GuideTopic }) {
  const { t } = useTranslation("common");
  if (!topic.videoUrl) return null;
  return (
    <a
      href={topic.videoUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="relative mb-2 mt-6 block overflow-hidden rounded-[20px] shadow-[0_16px_40px_rgba(20,30,44,0.12)]"
    >
      <img src={guideAssetUrl(topic.slug, "kapak.webp")} alt="" width={1440} height={810} loading="lazy" decoding="async" className="block h-auto w-full" />
      <span aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,transparent_55%,rgba(20,30,44,0.7))]" />
      <span className="absolute inset-x-[22px] bottom-[18px] flex items-center gap-4 text-white">
        <span aria-hidden className="grid h-[60px] w-[60px] shrink-0 place-items-center rounded-full bg-brand-500 shadow-[0_10px_30px_rgba(0,0,0,0.35)]">
          <Play className="ms-1 h-6 w-6 fill-navy-900 text-ink" />
        </span>
        <strong className="flex-1 text-base">{t("business.guide.topic.watchVideo", { title: topic.shortTitle })}</strong>
        {topic.videoDuration ? <span className="rounded-lg bg-navy-900/75 px-2 py-1 text-[13px] font-bold">{topic.videoDuration}</span> : null}
      </span>
    </a>
  );
}
