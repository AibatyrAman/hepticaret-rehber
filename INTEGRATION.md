# Moving it into the storefront

The patch was produced against storefront commit `22ab366f1b0129961e8189b3d19ae74f2c0908c0`. All commands run from the storefront root.

## 1. Copy the files

```bash
cp -R <this-repo>/app/features/guide app/features/guide
cp <this-repo>/app/styles/guide.css app/styles/guide.css
cp -R <this-repo>/public/assets/rehber public/assets/rehber
```

Do **not** copy anything outside `app/features/guide`, `app/styles/guide.css` and `public/assets/rehber`. The rest exists only for the standalone preview, and the storefront already has the real versions.

## 2. Apply the edits to existing files

```bash
git apply <this-repo>/integration/storefront.patch
```

What the patch changes:

| File | Change |
|---|---|
| `app/routes.ts` | Adds the route `rehber/:slug` → `features/guide/pages/guide-topic-page.tsx` |
| `app/features/content/pages/guide-page.tsx` | Shows the topic list (`GuideTopicList`) on `/rehber` |
| `app/services/sitemap.ts` | Adds the 25 topics to the sitemap |
| `shared/public-locales.mjs` | Treats `/rehber/<slug>` as a public page; switching language goes to `/rehber` |
| `server/discovery-observations.mjs` | Groups `/rehber/:slug` in the crawler report |
| `app/locales/{tr-TR,en-US,ar-EG}/common.json`, `app/i18n/resources.d.ts` | Adds the `business.guide.topic.*` keys |
| `package.json`, `.github/workflows/*.yml` | Adds the `test:guide` script and runs it in CI |

If the patch no longer applies because the storefront has moved on, make the edits in the table above by hand. Each one is 1–6 lines.

## 3. Check

```bash
npm run i18n:check
npm run typecheck
npm run test:guide
npm run build
```

## Notes

- `guide-content.server.ts` is server-only. The loader must stay in the route file (`pages/guide-topic-page.tsx`), otherwise the client build fails.
- The topic pages are Turkish only. In other languages, `/rehber` does not list them.
