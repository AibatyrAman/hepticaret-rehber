import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";
import type { GuideRegistry, GuideTopicContent } from "./services/guide.types";
import { validateGuideTopic } from "./services/guide-validation";

const root = resolve(import.meta.dirname, "../../..");
const contentDir = resolve(import.meta.dirname, "content/topics");
const assetDir = resolve(root, "public/assets/rehber");
const registry = JSON.parse(readFileSync(resolve(import.meta.dirname, "content/topics.json"), "utf8")) as GuideRegistry;
const imageExists = (slug: string, file: string) => existsSync(resolve(assetDir, slug, file));
const readTopic = (file: string) => JSON.parse(readFileSync(resolve(contentDir, file), "utf8")) as GuideTopicContent;

test("registry slugs and groups are consistent", () => {
  const slugs = registry.topics.map((topic) => topic.slug);
  assert.equal(new Set(slugs).size, slugs.length, "duplicate topic slug");
  const groups = new Set(registry.groups.map((group) => group.id));
  for (const topic of registry.topics) {
    assert.ok(groups.has(topic.group), `${topic.slug}: unknown group ${topic.group}`);
    assert.match(topic.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/, `${topic.slug}: slug must be kebab-case`);
    assert.match(topic.videoDuration, /^\d:\d\d$/, `${topic.slug}: videoDuration must be m:ss`);
    if (topic.videoUrl) {
      assert.match(topic.videoUrl, /^https:\/\//, `${topic.slug}: videoUrl must be https`);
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
    slug: "yok", summary: "kısa", lead: "", facts: [],
    flow: { title: "Akış", steps: [{ target: "adim-1", label: "Bir" }, { target: "sss", label: "[iki](topic:destek)" }] },
    sections: [
      { id: "Adim 1", title: "Bölüm 1", step: 2, blocks: [{ type: "paragraph", text: "[dış](https://example.com)" }] },
      { id: "sss", title: "SSS", blocks: [{ type: "paragraph", text: "x" }] },
    ],
    next: [{ topic: "yok", title: "x", text: "y" }],
    faq: [],
    cta: { title: "x", text: "y", label: "z", href: "https://example.com" },
  };
  const problems = validateGuideTopic(broken, registry, () => false);
  for (const expected of ["unknown slug", "summary", "lead is empty", "facts", "flow target", "bad section id", "bölüm", "bad link", "bad next topic", "faq", "cta href", "reserved section id", "must not contain a link"]) {
    assert.ok(problems.some((problem) => problem.includes(expected)), `expected a problem about ${expected}`);
  }
});
