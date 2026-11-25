import registryJson from "../content/topics.json";
import { GUIDE_ROLE_IDS, type GuideNavGroup, type GuideRegistry, type GuideRoleId, type GuideTopic } from "./guide.types";

export const GUIDE_BASE_PATH = "/rehber";
export const GUIDE_ASSET_PATH = "/assets/rehber";
/** Absolute origin for structured data and social previews; the guide is published only on the Turkish storefront. */
export const GUIDE_SITE_ORIGIN = "https://hepticaret.com";

export const guideRegistry = registryJson as GuideRegistry;

export const guideTopicPath = (slug: string) => `${GUIDE_BASE_PATH}/${slug}`;
/** Anchor of a group on the /rehber index, so breadcrumbs can point at it. */
export const guideGroupAnchor = (groupId: string) => `rehber-${groupId}`;
/** Base path the app is served from: "/" normally, "/<folder>/" for a static demo in a subfolder. */
const BASE_URL = (import.meta.env?.BASE_URL ?? "/").replace(/\/$/, "");
export const guideAssetUrl = (slug: string, file: string) => `${BASE_URL}${GUIDE_ASSET_PATH}/${slug}/${file}`;

/** youtube.com/watch?v=ID or youtu.be/ID → privacy-enhanced embed URL; null for anything else. */
export function youtubeEmbedUrl(url: string): string | null {
  let parsed: URL;
  try { parsed = new URL(url); } catch { return null; }
  const id = parsed.hostname === "youtu.be" ? parsed.pathname.slice(1) : parsed.searchParams.get("v");
  return id && /^[\w-]{11}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}?rel=0` : null;
}

const DATE_FORMAT = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** "2026-11-11" → "11 Kasım 2026". UTC keeps server render and hydration identical. */
export function formatGuideDate(isoDate: string): string {
  return DATE_FORMAT.format(new Date(`${isoDate}T00:00:00Z`));
}

export function findGuideTopic(slug: string): GuideTopic | undefined {
  return guideRegistry.topics.find((topic) => topic.slug === slug);
}

export function guideNavigation(): GuideNavGroup[] {
  return guideRegistry.groups.map((group) => ({
    ...group,
    topics: guideRegistry.topics
      .filter((topic) => topic.group === group.id)
      .map(({ slug, shortTitle, title, roles }) => ({ slug, shortTitle, title, roles })),
  }));
}

export function isGuideRole(value: string | null): value is GuideRoleId {
  return value !== null && (GUIDE_ROLE_IDS as readonly string[]).includes(value);
}

/** Role titles for a topic; empty when the topic applies to every role. */
export function guideAudience(topic: GuideTopic): string[] {
  if (GUIDE_ROLE_IDS.every((id) => topic.roles.includes(id))) return [];
  return guideRegistry.roles.filter((role) => topic.roles.includes(role.id)).map((role) => role.title);
}
