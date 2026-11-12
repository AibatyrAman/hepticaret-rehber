/**
 * Kullanım Rehberi content model. Topic files live in ../content/topics/<slug>.json.
 * Text fields accept a small inline markup (see guide-inline.tsx):
 *   **bold**   [[Button label]]   [link text](topic:<slug>) or [link text](/path)
 */

export type GuideGroup = { id: string; title: string };

/** Ids match the storefront's footer links, e.g. /rehber?role=tedarikci. */
export const GUIDE_ROLE_IDS = ["tedarikci", "alici", "bayilik-veren", "girisimci", "bayilik-alan"] as const;
export type GuideRoleId = (typeof GUIDE_ROLE_IDS)[number];
export type GuideRole = { id: GuideRoleId; title: string; description: string };

export type GuideTopic = {
  slug: string;
  group: string;
  /** Who the topic is for; drives the /rehber role filter and previous/next links. */
  roles: GuideRoleId[];
  shortTitle: string;
  title: string;
  /** Date the content and screenshots were last checked against the live site (YYYY-MM-DD). */
  updatedAt: string;
  /** m:ss, required only when videoUrl is set. */
  videoDuration?: string;
  videoUrl: string | null;
};

export type GuideRegistry = { roles: GuideRole[]; groups: GuideGroup[]; topics: GuideTopic[] };

export const GUIDE_FACT_ICONS = [
  "clock", "wallet", "check", "user", "building", "file", "package", "search",
  "message", "handshake", "shield", "card", "chart", "store", "upload", "bell",
] as const;
export type GuideFactIcon = (typeof GUIDE_FACT_ICONS)[number];

export type GuideImage = { src: string; alt: string; width: number; height: number };

export type GuideBlock =
  | { type: "paragraph"; text: string }
  | { type: "checklist"; items: { title: string; text: string }[] }
  | { type: "image"; image: GuideImage }
  /** Screenshot with numbered badges next to the list that explains each badge. */
  | { type: "figure"; image: GuideImage; fields: string[] }
  | { type: "fields"; items: string[] }
  | { type: "note"; tone: "tip" | "info"; text: string }
  | { type: "list"; items: string[] };

export type GuideSection = {
  id: string;
  title: string;
  /** Shows a numbered step badge; matches flow.steps order. */
  step?: number;
  /** Shows a check badge (closing "what's next" section). */
  done?: boolean;
  blocks: GuideBlock[];
};

export type GuideTopicContent = {
  slug: string;
  /** Meta description, 70-160 characters. */
  summary: string;
  lead: string;
  facts: { icon: GuideFactIcon; label: string; value: string }[];
  flow: { title: string; steps: { target: string; label: string }[]; result?: { target: string; label: string } };
  sections: GuideSection[];
  next: { topic: string; title: string; text: string }[];
  faq: { question: string; answer: string }[];
  cta: { title: string; text: string; label: string; href: string };
};

export type GuideNavGroup = GuideGroup & { topics: Pick<GuideTopic, "slug" | "shortTitle" | "title" | "roles">[] };

export type GuideTopicLoaderData = {
  topic: GuideTopic;
  /** Titles of topic.roles, or empty when the topic is for every role. */
  audience: string[];
  group: GuideGroup;
  content: GuideTopicContent;
  nav: GuideNavGroup[];
  previous: Pick<GuideTopic, "slug" | "title"> | null;
  following: Pick<GuideTopic, "slug" | "title"> | null;
  readMinutes: number;
};
