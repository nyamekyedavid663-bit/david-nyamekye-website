/* ============================================================
   Set the site's public URL.

   Canonical tags, sitemap.xml, robots.txt and the social preview
   image all need an absolute URL, which only exists once the site
   is deployed. Run this after the first deploy:

     node tools/set-site-url.js https://your-site.example

   It is idempotent: run it again if you move to a custom domain.
   ============================================================ */

"use strict";

const fs = require("fs");
const path = require("path");

const PAGES = ["index", "about", "solutions", "projects", "news", "support", "contact"];

const root = path.resolve(__dirname, "..");
const raw = process.argv[2];

if (!raw) {
  console.error("Usage: node tools/set-site-url.js https://your-site.example");
  process.exit(1);
}

const url = raw.trim().replace(/\/+$/, "");

if (!/^https?:\/\/[^/]+/i.test(url)) {
  console.error(`Not a usable absolute URL: ${raw}`);
  process.exit(1);
}

const OG_IMAGE = "/assets/images/og-image.jpg";

let touched = 0;

for (const page of PAGES) {
  const file = path.join(root, `${page}.html`);
  const original = fs.readFileSync(file, "utf8");
  let html = original;

  // cleanUrls is enabled in vercel.json, so canonical/social URLs have no .html suffix.
  const canonicalHref = page === "index" ? `${url}/` : `${url}/${page}`;

  // og:image / twitter:image must be absolute.
  html = html.replace(/(<meta property="og:image" content=")[^"]*(">)/, `$1${url}${OG_IMAGE}$2`);
  html = html.replace(/(<meta name="twitter:image" content=")[^"]*(">)/, `$1${url}${OG_IMAGE}$2`);

  // og:url
  if (/<meta property="og:url" content="[^"]*">/.test(html)) {
    html = html.replace(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${canonicalHref}">`);
  } else {
    html = html.replace(
      /(<meta property="og:site_name" content="[^"]*">)/,
      `$1\n  <meta property="og:url" content="${canonicalHref}">`
    );
  }

  // canonical
  if (/<link rel="canonical" href="[^"]*">/.test(html)) {
    html = html.replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${canonicalHref}">`);
  } else {
    html = html.replace(
      /(<link rel="icon" href="[^"]*")/,
      `<link rel="canonical" href="${canonicalHref}">\n  $1`
    );
  }

  if (html !== original) {
    fs.writeFileSync(file, html);
    touched++;
  }
}

// sitemap.xml
const today = new Date().toISOString().slice(0, 10);
const entries = PAGES.map((page) => {
  const loc = page === "index" ? `${url}/` : `${url}/${page}`;
  const priority = page === "index" ? "1.0" : "0.8";
  return [
    "  <url>",
    `    <loc>${loc}</loc>`,
    `    <lastmod>${today}</lastmod>`,
    "    <changefreq>monthly</changefreq>",
    `    <priority>${priority}</priority>`,
    "  </url>",
  ].join("\n");
}).join("\n");

const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  entries,
  "</urlset>",
  "",
].join("\n");

fs.writeFileSync(path.join(root, "sitemap.xml"), sitemap);

// robots.txt
fs.writeFileSync(
  path.join(root, "robots.txt"),
  ["User-agent: *", "Allow: /", "", `Sitemap: ${url}/sitemap.xml`, ""].join("\n")
);

console.log(`Site URL: ${url}`);
console.log(`Updated ${touched}/${PAGES.length} pages, wrote sitemap.xml and robots.txt`);
