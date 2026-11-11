import registryJson from "../content/topics.json";
import type { GuideNavGroup, GuideRegistry, GuideTopic } from "./guide.types";

export const GUIDE_BASE_PATH = "/rehber";
export const GUIDE_ASSET_PATH = "/assets/rehber";

export const guideRegistry: GuideRegistry = registryJson;

export const guideTopicPath = (slug: string) => `${GUIDE_BASE_PATH}/${slug}`;
export const guideAssetUrl = (slug: string, file: string) => `${GUIDE_ASSET_PATH}/${slug}/${file}`;

export function findGuideTopic(slug: string): GuideTopic | undefined {
  return guideRegistry.topics.find((topic) => topic.slug === slug);
}

export function guideNavigation(): GuideNavGroup[] {
  return guideRegistry.groups.map((group) => ({
    ...group,
    topics: guideRegistry.topics
      .filter((topic) => topic.group === group.id)
      .map(({ slug, shortTitle }) => ({ slug, shortTitle })),
  }));
}
