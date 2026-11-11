import {
  Bell, Building2, ChartColumn, Check, CircleCheck, Clock, CreditCard, FileText, Handshake, MessageSquare,
  Package, Play, Search, ShieldCheck, Store, Upload, User, Wallet, type LucideIcon,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { guideAssetUrl } from "../services/guide-registry";
import type { GuideFactIcon, GuideTopic, GuideTopicContent } from "../services/guide.types";
import { GuideInline } from "./guide-inline";

const FACT_ICONS: Record<GuideFactIcon, LucideIcon> = {
  clock: Clock, wallet: Wallet, check: CircleCheck, user: User, building: Building2, file: FileText,
  package: Package, search: Search, message: MessageSquare, handshake: Handshake, shield: ShieldCheck,
  card: CreditCard, chart: ChartColumn, store: Store, upload: Upload, bell: Bell,
};

export function GuideMetaRow({ topic, readMinutes }: { topic: GuideTopic; readMinutes: number }) {
  const { t } = useTranslation("common");
  return (
    <div className="flex flex-wrap gap-[18px] text-[13.5px] font-medium text-[#64748B]">
      <span className="inline-flex items-center gap-1.5"><Clock aria-hidden className="h-4 w-4 text-[#94A3B8]" />{t("business.guide.topic.readTime", { minutes: readMinutes })}</span>
      {topic.videoUrl ? (
        <span className="inline-flex items-center gap-1.5"><Play aria-hidden className="h-4 w-4 text-[#94A3B8]" />{t("business.guide.topic.videoLength", { duration: topic.videoDuration })}</span>
      ) : null}
    </div>
  );
}

export function GuideFacts({ facts }: { facts: GuideTopicContent["facts"] }) {
  return (
    <div className="my-7 grid gap-3 sm:grid-cols-3">
      {facts.map((fact) => {
        const Icon = FACT_ICONS[fact.icon];
        return (
          <div key={fact.label} className="flex items-center gap-3 rounded-2xl border border-[#E2E8F0] bg-white px-[18px] py-4">
            <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#F0FDF4] text-[#16A360]"><Icon className="h-5 w-5" /></span>
            <span>
              <small className="block text-xs font-semibold text-[#64748B]">{fact.label}</small>
              <strong className="text-[15px] text-[#0F172A]">{fact.value}</strong>
            </span>
          </div>
        );
      })}
    </div>
  );
}

export function GuideFlow({ flow }: { flow: GuideTopicContent["flow"] }) {
  const steps = [...flow.steps.map((step, index) => ({ ...step, badge: String(index + 1), done: false })),
    ...(flow.result ? [{ ...flow.result, badge: "", done: true }] : [])];
  return (
    <section aria-labelledby="guide-flow-heading" className="mb-7 rounded-[20px] border border-[#E2E8F0] bg-white p-[22px]">
      <h2 id="guide-flow-heading" className="m-0 mb-4 text-[15px] font-bold text-[#0F172A]">{flow.title}</h2>
      <ol className="m-0 grid list-none gap-3 p-0 md:auto-cols-fr md:grid-flow-col md:gap-2">
        {steps.map((step, index) => (
          <li key={step.target} className="relative md:text-center">
            {index < steps.length - 1 ? (
              <span aria-hidden className="absolute top-5 hidden border-t-2 border-dashed border-[#CBD5E1] md:block md:left-[calc(50%+24px)] md:right-[calc(-50%+24px)]" />
            ) : null}
            <a href={`#${step.target}`} className="flex items-center gap-3 text-[13px] font-semibold text-[#334155] no-underline md:flex-col md:gap-2.5">
              <span className={`relative z-[1] grid h-10 w-10 shrink-0 place-items-center rounded-full font-extrabold ${step.done ? "bg-[#1EC87A] text-[#0F172A]" : "bg-[#0F172A] text-white"}`}>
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
      className="relative mb-2 block overflow-hidden rounded-[20px] shadow-[0_16px_40px_rgba(15,23,42,0.12)]"
    >
      <img src={guideAssetUrl(topic.slug, "kapak.webp")} alt="" width={1440} height={810} loading="lazy" decoding="async" className="block h-auto w-full" />
      <span aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,transparent_55%,rgba(15,23,42,0.65))]" />
      <span className="absolute inset-x-[22px] bottom-[18px] flex items-center gap-4 text-white">
        <span aria-hidden className="grid h-[60px] w-[60px] shrink-0 place-items-center rounded-full bg-[#1EC87A] shadow-[0_10px_30px_rgba(0,0,0,0.35)]">
          <Play className="ms-1 h-6 w-6 fill-[#0F172A] text-[#0F172A]" />
        </span>
        <strong className="flex-1 text-base">{t("business.guide.topic.watchVideo", { title: topic.shortTitle })}</strong>
        <span className="rounded-lg bg-[rgba(15,23,42,0.7)] px-2 py-1 text-[13px] font-bold">{topic.videoDuration}</span>
      </span>
    </a>
  );
}
