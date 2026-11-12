import type { ReactNode } from "react";
import { Link } from "~/components/shared/navigation/LocalizedLink";
import { guideTopicPath } from "../services/guide-registry";

// **bold**, [[Button label]], [text](topic:<slug>) or [text](/internal/path). No HTML is ever injected.
const TOKEN = /(\*\*[^*]+\*\*|\[\[[^\]]+\]\]|\[[^\]]+\]\([^)]+\))/g;
const LINK = /^\[([^\]]+)\]\(([^)]+)\)$/;

export const KBD_CLASS =
  "whitespace-nowrap rounded-md font-sans border border-b-2 border-line bg-slate-100 px-1.5 py-px text-[0.92em] font-semibold text-ink";

function linkTarget(href: string): string {
  return href.startsWith("topic:") ? guideTopicPath(href.slice("topic:".length)) : href;
}

export function GuideInline({ text }: { text: string }) {
  const parts = text.split(TOKEN).filter(Boolean);
  return (
    <>
      {parts.map((part, index): ReactNode => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return <strong key={index} className="font-bold text-ink">{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith("[[") && part.endsWith("]]")) {
          return <kbd key={index} className={KBD_CLASS}>{part.slice(2, -2)}</kbd>;
        }
        const link = LINK.exec(part);
        if (link) {
          return (
            <Link key={index} to={linkTarget(link[2])} className="font-semibold text-brand-700 underline underline-offset-2 hover:text-brand-900">
              {link[1]}
            </Link>
          );
        }
        return part;
      })}
    </>
  );
}
