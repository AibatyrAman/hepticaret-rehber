// Builds a static copy of the guide for plain file hosting (DirectAdmin / Apache) and zips it.
//   npm run build:demo                         → served at /hepticaret-rehber/
//   DEMO_BASE=/baska-klasor/ npm run build:demo → served at /baska-klasor/
import { execSync } from "node:child_process";
import { cpSync, existsSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const base = process.env.DEMO_BASE ?? "/hepticaret-rehber/";
if (!/^\/[a-z0-9-]+\/$/.test(base)) throw new Error(`DEMO_BASE must look like /klasor-adi/ (got ${base})`);
const folder = base.slice(1, -1);
const out = resolve("build-demo/client");
const zip = resolve(`${folder}.zip`);

rmSync("build-demo", { recursive: true, force: true });
execSync("npx react-router build", { stdio: "inherit", env: { ...process.env, DEMO_BASE: base } });

// Prerendered pages land in build-demo/client/<folder>/ while assets sit at the root. On the server the
// uploaded folder already is <folder>/, so lift the pages up one level.
cpSync(`${out}/${folder}`, out, { recursive: true });
rmSync(`${out}/${folder}`, { recursive: true });

// Apache: serve the prerendered pages, fall back to the app shell for anything else, keep the demo out of search engines.
writeFileSync(`${out}/.htaccess`, `Options -Indexes
DirectoryIndex index.html

<IfModule mod_headers.c>
  Header set X-Robots-Tag "noindex, nofollow"
  <FilesMatch "\\.(js|css|webp|woff2?)$">
    Header set Cache-Control "public, max-age=31536000, immutable"
  </FilesMatch>
  <FilesMatch "\\.(html|data)$">
    Header set Cache-Control "no-cache"
  </FilesMatch>
</IfModule>

<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase ${base}
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule ^ __spa-fallback.html [L]
</IfModule>

ErrorDocument 404 ${base}__spa-fallback.html
`);
writeFileSync(`${out}/robots.txt`, "User-agent: *\nDisallow: /\n");

if (existsSync(zip)) rmSync(zip);
execSync(`cd "${out}" && zip -qr "${zip}" .`);
console.log(`\nHazır: ${zip}\nDirectAdmin'de public_html/${folder}/ klasörüne yükleyip açın. Adres: https://demos.mertari.com${base}rehber`);
