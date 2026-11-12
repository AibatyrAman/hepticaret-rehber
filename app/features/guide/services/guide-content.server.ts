import { findGuideTopic, guideAudience, guideNavigation, guideRegistry } from "./guide-registry";
import type { GuideBlock, GuideTopic, GuideTopicContent, GuideTopicLoaderData } from "./guide.types";

// Server-only: topic bodies stay out of the client bundle and arrive as loader data.
const files = import.meta.glob<GuideTopicContent>("../content/topics/*.json", { eager: true, import: "default" });
const contents = new Map(Object.values(files).map((content) => [content.slug, content]));

const WORDS_PER_MINUTE = 180;
const MIN_READ_MINUTES = 2;

function blockWords(block: GuideBlock): string {
  switch (block.type) {
    case "paragraph": case "note": return block.text;
    case "checklist": return block.items.map((item) => `${item.title} ${item.text}`).join(" ");
    case "figure": return block.fields.join(" ");
    case "fields": case "list": return block.items.join(" ");
    case "image": return "";
  }
}

function readMinutes(content: GuideTopicContent): number {
  const text = [
    content.lead,
    ...content.sections.flatMap((section) => [section.title, ...section.blocks.map(blockWords)]),
    ...content.faq.flatMap((item) => [item.question, item.answer]),
  ].join(" ");
  return Math.max(MIN_READ_MINUTES, Math.ceil(text.split(/\s+/).filter(Boolean).length / WORDS_PER_MINUTE));
}

/** Topics that are listed in the registry and have published content, in registry order. */
export function publishedGuideTopics() {
  return guideRegistry.topics.filter((topic) => contents.has(topic.slug));
}

export function getGuideTopicData(slug: string): GuideTopicLoaderData | null {
  const topic = findGuideTopic(slug);
  const content = contents.get(slug);
  const group = guideRegistry.groups.find((item) => item.id === topic?.group);
  if (!topic || !content || !group) return null;
  const published = publishedGuideTopics();
  const index = published.findIndex((item) => item.slug === slug);
  const pick = (item: GuideTopic | undefined) => (item ? { slug: item.slug, title: item.title } : null);
  // Previous/next follow the reader's role: a supplier moves from supplier sign-up to verification, not to franchisor sign-up.
  const sharesRole = (item: GuideTopic) => item.roles.some((role) => topic.roles.includes(role));
  const publishedSlugs = new Set(published.map((item) => item.slug));
  const nav = guideNavigation()
    .map((navGroup) => ({ ...navGroup, topics: navGroup.topics.filter((item) => publishedSlugs.has(item.slug)) }))
    .filter((navGroup) => navGroup.topics.length > 0);
  return {
    topic, group, content, nav,
    audience: guideAudience(topic),
    previous: pick(published.slice(0, index).reverse().find(sharesRole)),
    following: pick(published.slice(index + 1).find(sharesRole)),
    readMinutes: readMinutes(content),
  };
}
