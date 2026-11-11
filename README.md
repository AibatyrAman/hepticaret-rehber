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

Checks:

```bash
npm run typecheck
npm run test:guide   # content schema, images, links, wording
```

## Layout

| Path | What it holds |
|---|---|
| `app/features/guide/` | **The module itself.** Drops into the storefront unchanged |
| `app/features/guide/content/topics.json` | Topic list and groups (sidebar order) |
| `app/features/guide/content/topics/<slug>.json` | The content of each topic |
| `app/styles/guide.css` | Tailwind entry for the guide pages (same as the storefront) |
| `public/assets/rehber/<slug>/` | Annotated screenshots (webp) |
| `app/components`, `app/i18n`, `app/services`, `app/utils`, `app/routes`, `app/root.tsx` | **For this preview only.** Simplified stand-ins for the storefront's header, footer, link, translation and SEO helpers. Not copied into the storefront |
| `integration/storefront.patch` | The small edits to existing storefront files (route, sitemap, translations, CI) |

## Adding or editing content

- Each topic is one JSON file. The schema is in `app/features/guide/services/guide.types.ts`.
- Inline markup:
  - `**kalın**`
  - `[[Buton adı]]`
  - `[metin](topic:slug)` for a link to another guide
  - `[metin](/yol)` for a link to a site page
- `videoUrl` in `topics.json` is empty for now. Adding a YouTube link shows the video block. That topic then needs `public/assets/rehber/<slug>/kapak.webp`, and the test enforces it.
- Run `npm run test:guide` after any change. A topic that fails this check must not go live.

In the preview, links to pages outside the guide (sign-up, panel, etc.) redirect to hepticaret.com.
