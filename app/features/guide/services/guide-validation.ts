import { GUIDE_FACT_ICONS, type GuideBlock, type GuideImage, type GuideRegistry, type GuideTopicContent } from "./guide.types";

const SECTION_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const IMAGE_FILE = /^[a-z0-9]+(?:-[a-z0-9]+)*\.webp$/;
const LINK = /\[([^\]]+)\]\(([^)]+)\)/g;
const SUMMARY_MIN = 70;
const SUMMARY_MAX = 160;
const MIN_FAQ = 3;
const FACT_COUNT = 3;
/** DOM ids the page already uses (FAQ, flow heading, main landmark). */
const RESERVED_IDS = ["sss", "guide-flow-heading", "guide-main"];
/** Fact card labels (see content/YAZIM-KILAVUZU.md); the last card is always the outcome. */
export const GUIDE_FACT_LABELS = ["Süre", "Nerede", "Gerekenler", "Ücret", "Gizlilik", "Sonuç"];
const OUTCOME_LABEL = "Sonuç";
/** Wording the style guide replaces: pattern → what to write instead. */
const WORDING_RULES: [RegExp, string][] = [
  [/bölüm/i, 'do not mention "bölüm"'],
  [/(düğmesine|düğmeye|simgesine|\]\]'?\p{L}*|\*\*'?\p{L}*) (basın|bastığınız)/u, 'buttons and links are clicked: write "tıklayın"'],
  [/(gereksiz|istenmeyen) \(spam\)|istenmeyen e-posta klasör/iu, 'write "istenmeyen e-posta (spam)"'],
];

/** Every customer-visible string of a topic, for link and wording checks. */
function texts(content: GuideTopicContent): string[] {
  const blockTexts = (block: GuideBlock): string[] => {
    switch (block.type) {
      case "paragraph": case "note": return [block.text];
      case "checklist": return block.items.flatMap((item) => [item.title, item.text]);
      case "image": return [block.image.alt];
      case "figure": return [block.image.alt, ...block.fields];
      case "fields": case "list": return block.items;
    }
  };
  return [
    content.summary, content.lead,
    ...content.facts.flatMap((fact) => [fact.label, fact.value]),
    content.flow.title, ...content.flow.steps.map((step) => step.label), content.flow.result?.label ?? "",
    ...content.sections.flatMap((section) => [section.title, ...section.blocks.flatMap(blockTexts)]),
    ...content.next.flatMap((item) => [item.title, item.text]),
    ...content.faq.flatMap((item) => [item.question, item.answer]),
    content.cta.title, content.cta.text, content.cta.label,
  ];
}

function images(content: GuideTopicContent): GuideImage[] {
  return content.sections.flatMap((section) =>
    section.blocks.flatMap((block) => (block.type === "image" || block.type === "figure" ? [block.image] : [])),
  );
}

/** Returns human-readable problems; an empty list means the topic can be published. */
export function validateGuideTopic(
  content: GuideTopicContent,
  registry: GuideRegistry,
  imageExists: (slug: string, file: string) => boolean,
): string[] {
  const problems: string[] = [];
  const slugs = new Set(registry.topics.map((topic) => topic.slug));
  if (!slugs.has(content.slug)) problems.push(`unknown slug ${content.slug}`);
  if (content.summary.length < SUMMARY_MIN || content.summary.length > SUMMARY_MAX) {
    problems.push(`summary must be ${SUMMARY_MIN}-${SUMMARY_MAX} chars (has ${content.summary.length})`);
  }
  if (!content.lead.trim()) problems.push("lead is empty");
  if (content.facts.length !== FACT_COUNT) problems.push(`facts must have ${FACT_COUNT} items`);
  content.facts.filter((fact) => !GUIDE_FACT_ICONS.includes(fact.icon)).forEach((fact) => problems.push(`unknown fact icon ${fact.icon}`));
  content.facts.filter((fact) => !GUIDE_FACT_LABELS.includes(fact.label)).forEach((fact) => problems.push(`fact label must be one of ${GUIDE_FACT_LABELS.join(", ")}: ${fact.label}`));
  if (content.facts.length > 0 && content.facts.at(-1)?.label !== OUTCOME_LABEL) problems.push(`last fact must be ${OUTCOME_LABEL}`);
  if (new Set(content.facts.map((fact) => fact.label)).size !== content.facts.length) problems.push("duplicate fact label");
  if (content.flow.result && /sırada ne var/i.test(content.flow.result.label)) problems.push("flow result must name an outcome, not \"Sırada ne var?\"");
  content.faq.filter((item) => /\[\[/.test(item.answer)).forEach((item) => problems.push(`faq answers use **bold** for buttons, not [[ ]]: ${item.question}`));

  const ids = content.sections.map((section) => section.id);
  if (new Set(ids).size !== ids.length) problems.push("duplicate section id");
  ids.filter((id) => !SECTION_ID.test(id)).forEach((id) => problems.push(`bad section id ${id}`));
  ids.filter((id) => RESERVED_IDS.includes(id)).forEach((id) => problems.push(`reserved section id ${id}`));
  const targets = [...content.flow.steps.map((step) => step.target), ...(content.flow.result ? [content.flow.result.target] : [])];
  targets.filter((target) => !ids.includes(target)).forEach((target) => problems.push(`flow target ${target} has no section`));
  if (new Set(targets).size !== targets.length) problems.push("duplicate flow target");
  // Flow labels render inside an <a>; a link there would nest anchors.
  [...content.flow.steps, ...(content.flow.result ? [content.flow.result] : [])]
    .filter((step) => new RegExp(LINK.source).test(step.label))
    .forEach((step) => problems.push(`flow label must not contain a link: ${step.label}`));
  const steps = content.sections.flatMap((section) => (section.step ? [section.step] : []));
  if (steps.join() !== content.flow.steps.map((_, index) => index + 1).join()) {
    problems.push("numbered sections must be 1..n in order and match flow.steps");
  }
  content.sections.filter((section) => section.blocks.length === 0).forEach((section) => problems.push(`section ${section.id} is empty`));

  for (const image of images(content)) {
    if (!IMAGE_FILE.test(image.src)) problems.push(`bad image file name ${image.src}`);
    else if (!imageExists(content.slug, image.src)) problems.push(`missing image ${image.src}`);
    if (!image.alt.trim()) problems.push(`image ${image.src} has no alt text`);
    if (!Number.isInteger(image.width) || !Number.isInteger(image.height) || image.width <= 0 || image.height <= 0) {
      problems.push(`image ${image.src} needs integer width/height`);
    }
  }

  content.next.filter((item) => !slugs.has(item.topic) || item.topic === content.slug).forEach((item) => problems.push(`bad next topic ${item.topic}`));
  if (content.faq.length < MIN_FAQ) problems.push(`faq needs at least ${MIN_FAQ} items`);
  if (!content.cta.href.startsWith("/") || content.cta.href.startsWith("//")) problems.push("cta href must be an internal path");

  for (const text of texts(content)) {
    for (const [pattern, advice] of WORDING_RULES) {
      if (pattern.test(text)) problems.push(`wording (${advice}): ${text.slice(0, 60)}`);
    }
    for (const [, , href] of text.matchAll(LINK)) {
      const topic = href.startsWith("topic:") ? href.slice("topic:".length) : null;
      if (topic !== null ? !slugs.has(topic) : !href.startsWith("/") || href.startsWith("//")) problems.push(`bad link ${href}`);
    }
  }
  return problems;
}
