import { Check, Info } from "lucide-react";
import { guideAssetUrl } from "../services/guide-registry";
import type { GuideBlock, GuideImage } from "../services/guide.types";
import { GuideInline } from "./guide-inline";

const CARD = "rounded-2xl border border-[#E2E8F0] bg-white";
const WIDE_RATIO = 1.3;

function Screenshot({ slug, image }: { slug: string; image: GuideImage }) {
  return (
    <div className={`${CARD} overflow-hidden shadow-[0_10px_30px_rgba(15,23,42,0.07)]`}>
      <img
        src={guideAssetUrl(slug, image.src)}
        alt={image.alt}
        width={image.width}
        height={image.height}
        loading="lazy"
        decoding="async"
        className="block h-auto w-full"
      />
    </div>
  );
}

function NumberedFields({ items }: { items: string[] }) {
  return (
    <ol className={`${CARD} m-0 list-none divide-y divide-[#E2E8F0] overflow-hidden p-0`}>
      {items.map((item, index) => (
        <li key={item} className="grid grid-cols-[28px_1fr] gap-3 px-[18px] py-3.5 text-[15px] leading-[1.6]">
          <span aria-hidden className="mt-0.5 grid h-[26px] w-[26px] place-items-center rounded-full bg-[#0F172A] text-[13px] font-extrabold text-white">
            {index + 1}
          </span>
          <span><GuideInline text={item} /></span>
        </li>
      ))}
    </ol>
  );
}

export function GuideBlockView({ slug, block }: { slug: string; block: GuideBlock }) {
  switch (block.type) {
    case "paragraph":
      return <p className="m-0"><GuideInline text={block.text} /></p>;
    case "checklist":
      return (
        <ul className="m-0 grid list-none gap-2.5 p-0 sm:grid-cols-2">
          {block.items.map((item) => (
            <li key={item.title} className={`${CARD} flex gap-3 px-4 py-3.5 text-[15px] leading-normal`}>
              <span aria-hidden className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md bg-[#1EC87A] text-[#0F172A]">
                <Check className="h-3.5 w-3.5" strokeWidth={3} />
              </span>
              <span><strong className="text-[#0F172A]">{item.title}</strong> <GuideInline text={item.text} /></span>
            </li>
          ))}
        </ul>
      );
    case "image":
      return <Screenshot slug={slug} image={block.image} />;
    case "figure":
      return (
        // Wide screenshots get the full column; tall ones sit next to their numbered list.
        <div className={`grid items-start gap-6 ${block.image.width / block.image.height > WIDE_RATIO ? "" : "lg:grid-cols-2"}`}>
          <Screenshot slug={slug} image={block.image} />
          <NumberedFields items={block.fields} />
        </div>
      );
    case "fields":
      return <NumberedFields items={block.items} />;
    case "list":
      return (
        <ul className="m-0 list-disc space-y-2 ps-6">
          {block.items.map((item) => <li key={item}><GuideInline text={item} /></li>)}
        </ul>
      );
    case "note": {
      const tip = block.tone === "tip";
      return (
        <div className={`flex gap-3 rounded-2xl px-4 py-3.5 text-[15px] leading-[1.6] ${tip ? "bg-[#F0FDF4] text-[#166534]" : "bg-[#EFF6FF] text-[#1E3A8A]"}`}>
          <span aria-hidden className={`mt-0.5 grid h-[22px] w-[22px] shrink-0 place-items-center rounded-full ${tip ? "bg-[#1EC87A] text-[#0F172A]" : "bg-[#2563EB] text-white"}`}>
            {tip ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : <Info className="h-3.5 w-3.5" strokeWidth={3} />}
          </span>
          <span><GuideInline text={block.text} /></span>
        </div>
      );
    }
  }
}
