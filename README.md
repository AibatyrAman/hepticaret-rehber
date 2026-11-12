# HepTicaret Kullanım Rehberi

The step-by-step guide pages served at `hepticaret.com/rehber/<konu>`: 25 topics with annotated screenshots, an "On this page" menu and FAQs.

This repository holds **only the frontend**. It needs no backend, API or database: all content is static JSON and images. The `app/features/guide` folder can be copied into the HepTicaret storefront unchanged (see [INTEGRATION.md](INTEGRATION.md)).

## Running it

Requires Node.js 20.19 or later (24 recommended).

```bash
npm ci
npm run dev
```

Open http://localhost:5173/rehber.

For a production run:

```bash
npm run build
npm start          # http://localhost:3000/rehber
```

Static demo for plain file hosting (DirectAdmin, Apache), with no Node.js on the server:

```bash
npm run build:demo                          # → hepticaret-rehber.zip, served at /hepticaret-rehber/
DEMO_BASE=/baska-klasor/ npm run build:demo # another folder name
```

Every page is prerendered to HTML. The zip also holds an `.htaccess` (fallback page, caching, `noindex`) and a `robots.txt` that keeps the demo out of search engines. Upload the zip into `public_html/<folder>/` and extract it there.

Checks:

```bash
npm run typecheck
npm run test:guide   # content schema, images, links, wording
```

## Layout

| Path | What it holds |
|---|---|
| `app/features/guide/` | **The module itself.** Drops into the storefront unchanged |
| `app/features/guide/content/topics.json` | Roles, groups and topics (reading order) |
| `app/features/guide/content/YAZIM-KILAVUZU.md` | Style guide for topic text and screenshots |
| `app/features/guide/content/topics/<slug>.json` | The content of each topic |
| `app/styles/guide.css` | Tailwind entry for the guide pages (same as the storefront) |
| `public/assets/rehber/<slug>/` | Annotated screenshots (webp) |
| `app/components`, `app/i18n`, `app/services`, `app/utils`, `app/routes`, `app/root.tsx` | **For this preview only.** Simplified stand-ins for the storefront's header, footer, link, translation and SEO helpers. Not copied into the storefront |
| `integration/storefront.patch` | The small edits to existing storefront files (route, sitemap, translations, CI) |

## Adding or editing content

- Read the style guide first: [`app/features/guide/content/YAZIM-KILAVUZU.md`](app/features/guide/content/YAZIM-KILAVUZU.md) (Turkish). It fixes verbs, terms, fact labels and screenshot rules; `npm run test:guide` enforces the rules marked ✓ there.
- Each topic is one JSON file. The schema is in `app/features/guide/services/guide.types.ts`.
- Each topic in `topics.json` also carries:
  - `roles`: who the topic is for (`tedarikci`, `alici`, `bayilik-veren`, `girisimci`, `bayilik-alan`). Drives the role filter on `/rehber` (`/rehber?role=tedarikci`, as the storefront footer links), the "Kimler için" line, and previous/next links, which skip topics that share no role with the current one.
  - `updatedAt`: the date the text and screenshots were last checked against the live site (`YYYY-MM-DD`). Update it whenever you change a topic.
- Topics are listed group by group in `topics.json`; that order is the reading order.
- Inline markup:
  - `**kalın**`
  - `[[Buton adı]]`
  - `[metin](topic:slug)` for a link to another guide
  - `[metin](/yol)` for a link to a site page
- `videoUrl` in `topics.json` is empty for now. Adding a YouTube link shows the video block. That topic then needs `videoDuration` and `public/assets/rehber/<slug>/kapak.webp`, and the test enforces both.
- Run `npm run test:guide` after any change. A topic that fails this check must not go live.

In the preview, links to pages outside the guide (sign-up, panel, etc.) redirect to hepticaret.com.
