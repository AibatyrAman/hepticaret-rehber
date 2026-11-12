import { Link } from "react-router";

/** Simplified stand-in for the storefront header (which needs the backend for menus and session). */
export default function StorefrontHeader({ mainContentId }: { mainContentId: string }) {
  return (
    <header className="border-b border-line bg-white">
      <a href={`#${mainContentId}`} className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2">
        İçeriğe geç
      </a>
      <div className="mx-auto flex max-w-[1320px] items-center justify-between px-4 py-4 sm:px-6">
        <Link to="/rehber" className="text-xl font-black tracking-tight text-ink no-underline">
          Hep<span className="text-brand-600">Ticaret</span>.com
        </Link>
        <a href="https://hepticaret.com" className="rounded-lg bg-[#102d40] px-4 py-2 text-sm font-bold text-white no-underline">
          Siteye git
        </a>
      </div>
    </header>
  );
}
