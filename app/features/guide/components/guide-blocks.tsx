import { Check, Info, Maximize2, X } from "lucide-react";
import { useRef, type CSSProperties } from "react";
import { useTranslation } from "react-i18next";
import { guideAssetUrl } from "../services/guide-registry";
import type { GuideBlock, GuideImage } from "../services/guide.types";
import { GuideInline } from "./guide-inline";

const CARD = "rounded-2xl border border-line bg-white";
const WIDE_RATIO = 1.3;
/** Screenshots are captured at 2x; on phones the enlarged view shows them a little above 1x and scrolls. */
const PHONE_ZOOM = 0.6;

/** Screenshot that opens full size in a modal dialog. The dialog restores focus and closes on Esc natively. */
function Screenshot({ slug, image }: { slug: string; image: GuideImage }) {
  const { t } = useTranslation("common");
  const dialog = useRef<HTMLDialogElement>(null);
  const src = guideAssetUrl(slug, image.src);
  const zoomWidth = { "--zoom-w": `${Math.round(image.width * PHONE_ZOOM)}px` } as CSSProperties;
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
        className={`${CARD} group relative block w-full cursor-zoom-in overflow-hidden p-0 text-start shadow-[0_10px_30px_rgba(20,30,44,0.07)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700`}
      >
        <img src={src} alt={image.alt} width={image.width} height={image.height} loading="lazy" decoding="async" className="block h-auto w-full" />
        <span
          aria-hidden
          className="absolute bottom-2.5 end-2.5 inline-flex items-center gap-1.5 rounded-lg bg-navy-900/85 px-2 py-1 text-xs font-semibold text-white transition md:opacity-0 md:group-hover:opacity-100 md:group-focus-visible:opacity-100"
        >
          <Maximize2 className="h-3.5 w-3.5" />
          {t("business.guide.topic.enlargeImage")}
        </span>
        <span className="sr-only">{t("business.guide.topic.enlargeImage")}</span>
      </button>
      <dialog
        ref={dialog}
        aria-label={image.alt}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className="m-auto max-h-[94vh] max-w-[96vw] overflow-auto rounded-2xl bg-white p-0 shadow-2xl backdrop:bg-navy-950/80"
      >
        <form method="dialog" className="sticky start-0 top-0 z-10 flex justify-end p-2">
          <button
            type="submit"
            aria-label={t("business.guide.topic.closeImage")}
            className="grid h-10 w-10 place-items-center rounded-full bg-navy-900 text-white shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
          >
            <X aria-hidden className="h-5 w-5" />
          </button>
        </form>
        <img
          src={src}
          alt=""
          width={image.width}
          height={image.height}
          decoding="async"
          style={zoomWidth}
          className="-mt-14 block h-auto w-(--zoom-w) max-w-none md:w-auto md:max-w-full"
        />
      </dialog>
    </>
  );
}

function NumberedFields({ items }: { items: string[] }) {
  return (
    <ol className={`${CARD} m-0 list-none divide-y divide-line overflow-hidden p-0`}>
      {items.map((item, index) => (
        <li key={item} className="grid grid-cols-[28px_1fr] gap-3 px-[18px] py-3.5 text-[15px] leading-[1.6]">
          <span aria-hidden className="mt-0.5 grid h-[26px] w-[26px] place-items-center rounded-full bg-navy-900 text-[13px] font-extrabold text-white">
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
              <span aria-hidden className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md bg-brand-500 text-navy-900">
                <Check className="h-3.5 w-3.5" strokeWidth={3} />
              </span>
              <span><strong className="text-ink">{item.title}</strong> <GuideInline text={item.text} /></span>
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
        <div className={`flex gap-3 rounded-2xl px-4 py-3.5 text-[15px] leading-[1.6] ${tip ? "bg-brand-50 text-brand-900" : "bg-blue-50 text-blue-900"}`}>
          <span aria-hidden className={`mt-0.5 grid h-[22px] w-[22px] shrink-0 place-items-center rounded-full ${tip ? "bg-brand-500 text-navy-900" : "bg-blue-600 text-white"}`}>
            {tip ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : <Info className="h-3.5 w-3.5" strokeWidth={3} />}
          </span>
          <span><GuideInline text={block.text} /></span>
        </div>
      );
    }
  }
}
