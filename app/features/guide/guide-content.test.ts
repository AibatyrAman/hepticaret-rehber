import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";
import { GUIDE_ROLE_IDS, type GuideRegistry, type GuideTopicContent } from "./services/guide.types";
import { validateGuideTopic } from "./services/guide-validation";
import { youtubeEmbedUrl } from "./services/guide-registry";

test("youtubeEmbedUrl accepts watch and short links only", () => {
  assert.equal(youtubeEmbedUrl("https://www.youtube.com/watch?v=vrNVUv9Wuqo"), "https://www.youtube-nocookie.com/embed/vrNVUv9Wuqo?rel=0");
  assert.equal(youtubeEmbedUrl("https://youtu.be/C-HzXJlr5vo"), "https://www.youtube-nocookie.com/embed/C-HzXJlr5vo?rel=0");
  assert.equal(youtubeEmbedUrl("https://www.youtube.com/playlist?list=PL1"), null);
  assert.equal(youtubeEmbedUrl("not a url"), null);
});

const root = resolve(import.meta.dirname, "../../..");
const contentDir = resolve(import.meta.dirname, "content/topics");
const assetDir = resolve(root, "public/assets/rehber");
const registry = JSON.parse(readFileSync(resolve(import.meta.dirname, "content/topics.json"), "utf8")) as GuideRegistry;
const imageExists = (slug: string, file: string) => existsSync(resolve(assetDir, slug, file));
const readTopic = (file: string) => JSON.parse(readFileSync(resolve(contentDir, file), "utf8")) as GuideTopicContent;

test("registry slugs and groups are consistent", () => {
  const slugs = registry.topics.map((topic) => topic.slug);
  const order = registry.groups.map((group) => group.id);
  const groupIndexes = registry.topics.map((topic) => order.indexOf(topic.group));
  assert.deepEqual(groupIndexes, [...groupIndexes].sort((a, b) => a - b), "topics must be listed group by group, in group order");
  assert.equal(new Set(slugs).size, slugs.length, "duplicate topic slug");
  const groups = new Set(registry.groups.map((group) => group.id));
  assert.deepEqual(registry.roles.map((role) => role.id), [...GUIDE_ROLE_IDS], "roles must list every role id once, in order");
  for (const group of groups) assert.ok(registry.topics.some((topic) => topic.group === group), `group ${group} has no topics`);
  for (const topic of registry.topics) {
    assert.ok(groups.has(topic.group), `${topic.slug}: unknown group ${topic.group}`);
    assert.ok(topic.roles.length > 0, `${topic.slug}: roles is empty`);
    for (const role of topic.roles) assert.ok((GUIDE_ROLE_IDS as readonly string[]).includes(role), `${topic.slug}: unknown role ${role}`);
    assert.equal(new Set(topic.roles).size, topic.roles.length, `${topic.slug}: duplicate role`);
    assert.match(topic.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/, `${topic.slug}: slug must be kebab-case`);
    assert.match(topic.updatedAt, /^\d{4}-\d{2}-\d{2}$/, `${topic.slug}: updatedAt must be YYYY-MM-DD`);
    assert.ok(!Number.isNaN(Date.parse(topic.updatedAt)), `${topic.slug}: updatedAt is not a real date`);
    if (topic.videoDuration !== undefined) assert.match(topic.videoDuration, /^\d{1,2}:\d\d$/, `${topic.slug}: videoDuration must be m:ss`);
    if (topic.videoUrl) {
      assert.ok(topic.videoDuration, `${topic.slug}: a video needs videoDuration`);
      assert.match(topic.videoUrl, /^https:\/\//, `${topic.slug}: videoUrl must be https`);
      assert.ok(youtubeEmbedUrl(topic.videoUrl), `${topic.slug}: videoUrl must be a YouTube video link (plays in the modal)`);
      assert.ok(imageExists(topic.slug, "kapak.webp"), `${topic.slug}: video needs kapak.webp`);
    }
  }
});

test("every registry topic has content and every content file is registered", () => {
  const files = readdirSync(contentDir).filter((file) => file.endsWith(".json"));
  const contentSlugs = files.map((file) => file.replace(/\.json$/, ""));
  assert.deepEqual([...contentSlugs].sort(), registry.topics.map((topic) => topic.slug).sort());
});

for (const file of readdirSync(contentDir).filter((name) => name.endsWith(".json"))) {
  test(`content ${file} is publishable`, () => {
    const content = readTopic(file);
    assert.equal(`${content.slug}.json`, file, "slug must match the file name");
    assert.deepEqual(validateGuideTopic(content, registry, imageExists), []);
  });
}

test("validator rejects broken content", () => {
  const broken: GuideTopicContent = {
    slug: "yok", summary: "kısa", lead: "", facts: [{ icon: "clock", label: "Neredeyim?", value: "x" }],
    flow: { title: "Akış", steps: [{ target: "adim-1", label: "Bir" }, { target: "sss", label: "[iki](topic:destek)" }], result: { target: "adim-1", label: "Sırada ne var?" } },
    sections: [
      { id: "Adim 1", title: "Bölüm 1", step: 2, blocks: [
        { type: "paragraph", text: "[dış](https://example.com)" },
        { type: "paragraph", text: "[[Kaydet]] düğmesine basın." },
        { type: "note", tone: "info", text: "Gereksiz (spam) klasörüne bakın." },
      ] },
      { id: "sss", title: "SSS", blocks: [{ type: "paragraph", text: "x" }] },
    ],
    next: [{ topic: "yok", title: "x", text: "y" }],
    faq: [{ question: "Kod?", answer: "[[Kodu yeniden gönder]] bağlantısını kullanın." }],
    cta: { title: "x", text: "y", label: "z", href: "https://example.com" },
  };
  const problems = validateGuideTopic(broken, registry, () => false);
  for (const expected of ["unknown slug", "summary", "lead is empty", "facts", "flow target", "bad section id", "bölüm", "bad link", "bad next topic", "faq", "cta href", "reserved section id", "must not contain a link",
    "fact label", "last fact", "flow result", "faq answers", "tıklayın", "istenmeyen e-posta"]) {
    assert.ok(problems.some((problem) => problem.includes(expected)), `expected a problem about ${expected}`);
  }
});
