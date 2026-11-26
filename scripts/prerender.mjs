/**
 * Runs after `vite build` and the server build of src/entry-server.jsx
 * (see "build" in package.json) and finishes dist/ for production:
 *
 * 1. Pre-renders the page into dist/index.html, so the content is in the
 *    HTML itself: it shows before any JavaScript runs, and search engines and
 *    link previews read it without running scripts.
 * 2. Preloads what the first screen needs (hero photo, heading and body
 *    fonts), so the browser starts fetching them straight away.
 * 3. Adds schema.org data (Person + WebSite) from src/data.js, which helps
 *    search engines show a proper result for the name.
 * 4. Writes sitemap.xml.
 */
import { readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { experience, profile, skills } from '../src/data.js';

const DIST = 'dist';
const SERVER_BUILD = 'dist-ssr';
const site = profile.siteUrl;
const fullName = `${profile.firstName} ${profile.lastName}`;

const { render } = await import(pathToFileURL(path.resolve(SERVER_BUILD, 'entry-server.js')).href);
const assets = await readdir(path.join(DIST, 'assets'));
const asset = (pattern) => assets.find((file) => pattern.test(file));

/* ── preloads for the first screen ── */
const preloads = [];
for (const font of [/^fraunces-latin-opsz-italic-.*\.woff2$/, /^satoshi-400-.*\.woff2$/]) {
  const file = asset(font);
  if (file) {
    preloads.push(
      `<link rel="preload" href="./assets/${file}" as="font" type="font/woff2" crossorigin />`,
    );
  }
}
const heroLarge = asset(new RegExp(`^${profile.heroPhoto}-1920-.*\\.webp$`));
const heroSmall = asset(new RegExp(`^${profile.heroPhoto}-960-.*\\.webp$`));
if (heroLarge && heroSmall) {
  preloads.push(
    `<link rel="preload" as="image" href="./assets/${heroLarge}" imagesrcset="./assets/${heroSmall} 960w, ./assets/${heroLarge} 1920w" imagesizes="100vw" fetchpriority="high" />`,
  );
}

/* ── schema.org ── */
const [locality, region] = profile.location.split(',').map((part) => part.trim());
const education = experience.find((entry) => entry.university);
const portrait = asset(/^photo-.*\.(jpe?g|png|webp)$/);
const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  '@id': `${site}#person`,
  name: fullName,
  givenName: profile.firstName,
  familyName: profile.lastName,
  jobTitle: profile.role,
  description: profile.lede,
  url: site,
  image: portrait ? `${site}assets/${portrait}` : `${site}og-image.jpg`,
  email: `mailto:${profile.email}`,
  address: {
    '@type': 'PostalAddress',
    addressLocality: locality,
    addressRegion: region,
    addressCountry: 'IN',
  },
  worksFor: { '@type': 'Organization', name: experience[0].org },
  ...(education && {
    alumniOf: { '@type': 'CollegeOrUniversity', name: education.org },
  }),
  knowsAbout: [...new Set(skills.flatMap((group) => group.items))],
  sameAs: [profile.linkedin, profile.github, profile.instagram].filter(Boolean),
};
const website = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: fullName,
  url: site,
  author: { '@id': `${site}#person` },
};
const jsonLd = (data) =>
  `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;

/* ── assemble ── */
const app = render()
  // React adds an image preload for every <img> it renders, including photos
  // far down the page; those would compete with the hero. The head already
  // preloads exactly what the first screen needs.
  .replace(/<link rel="preload" as="image"[^>]*\/>/g, '')
  // The server build writes asset paths from the domain root ("/assets/…"),
  // but the site lives in a sub-folder on GitHub Pages: keep them relative.
  .replace(/(^|[\s"',(])\/assets\//g, '$1./assets/');

const template = await readFile(path.join(DIST, 'index.html'), 'utf8');
if (!template.includes('<div id="root"></div>'))
  throw new Error('dist/index.html has no empty #root');
const html = template
  .replace('<div id="root"></div>', `<div id="root">${app}</div>`)
  .replace(
    '</head>',
    `    ${[...preloads, jsonLd(person), jsonLd(website)].join('\n    ')}\n  </head>`,
  );
await writeFile(path.join(DIST, 'index.html'), html);

const today = new Date().toISOString().slice(0, 10);
await writeFile(
  path.join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${site}</loc>
    <lastmod>${today}</lastmod>
  </url>
</urlset>
`,
);

await rm(SERVER_BUILD, { recursive: true, force: true });
console.info(
  `prerendered dist/index.html (${Math.round(html.length / 1024)} KB), ${preloads.length} preloads, schema.org Person + WebSite, sitemap.xml`,
);
