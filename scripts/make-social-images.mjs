/**
 * Makes the files browsers and link previews ask for, into public/:
 *
 *   og-image.jpg          1200×630 card shown when the site is shared
 *   favicon.svg           tab icon (sharp at any size)
 *   favicon-48.png        tab icon for browsers and Google results that want a PNG
 *   apple-touch-icon.png  180×180 home-screen icon on iPhone/iPad
 *   icon-192.png, icon-512.png and site.webmanifest  for Android home screens
 *
 * Usage: node scripts/make-social-images.mjs   (re-run after changing the
 * hero photo, name or role in src/data.js)
 */
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { profile } from '../src/data.js';

const OUT = 'public';
const MOSS = '#2d372b';
const SNOW = '#f1f1f1';
const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

await mkdir(OUT, { recursive: true });

/* ── icon ── */
// `square` fills the corners too: iOS paints transparent corners black.
const icon = (
  size,
  square = false,
) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 40 40">
  ${square ? `<rect width="40" height="40" fill="${MOSS}"/>` : `<circle cx="20" cy="20" r="20" fill="${MOSS}"/>`}
  <circle cx="20" cy="20" r="16.5" fill="none" stroke="${SNOW}" stroke-opacity=".35" stroke-width=".8"/>
  <text x="20" y="25.6" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="16.5" fill="${SNOW}">RB</text>
</svg>`;

await writeFile(path.join(OUT, 'favicon.svg'), icon(40).replace(/ width="40" height="40"/, ''));
for (const [file, size] of [
  ['favicon-48.png', 48],
  ['apple-touch-icon.png', 180],
  ['icon-192.png', 192],
  ['icon-512.png', 512],
]) {
  await sharp(Buffer.from(icon(size, size >= 180)))
    .png()
    .toFile(path.join(OUT, file));
}

await writeFile(
  path.join(OUT, 'site.webmanifest'),
  `${JSON.stringify(
    {
      name: `${profile.firstName} ${profile.lastName} — ${profile.role}`,
      short_name: profile.firstName,
      start_url: './',
      display: 'browser',
      background_color: '#e9e3e1',
      theme_color: MOSS,
      icons: [
        { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
      ],
    },
    null,
    2,
  )}\n`,
);

/* ── link-preview card: hero photo, darkened on the left, name and role ── */
const photo = await sharp(`src/assets/gallery/full/${profile.heroPhoto}.webp`)
  .resize(1200, 630, { fit: 'cover', position: 'right' })
  .toBuffer();

const overlay = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs>
    <linearGradient id="wash" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stop-color="${MOSS}" stop-opacity=".92"/>
      <stop offset=".55" stop-color="${MOSS}" stop-opacity=".55"/>
      <stop offset="1" stop-color="${MOSS}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#wash)"/>
  <text x="72" y="96" font-family="Arial, Helvetica, sans-serif" font-size="24" fill="${SNOW}" fill-opacity=".8">${escape(profile.location)}</text>
  <text font-family="Georgia, 'Times New Roman', serif" font-style="italic" font-size="112" fill="${SNOW}">
    <tspan x="66" y="270">${escape(profile.firstName)}</tspan>
    <tspan x="126" y="378">${escape(profile.lastName)}</tspan>
  </text>
  <text x="72" y="490" font-family="Georgia, 'Times New Roman', serif" font-size="38" fill="${SNOW}">${escape(profile.role)}</text>
  <text x="72" y="560" font-family="Arial, Helvetica, sans-serif" font-size="24" fill="${SNOW}" fill-opacity=".75">${escape(profile.siteUrl.replace(/^https?:\/\//, '').replace(/\/$/, ''))}</text>
</svg>`;

const card = await sharp(photo)
  .composite([{ input: Buffer.from(overlay) }])
  .jpeg({ quality: 82, mozjpeg: true })
  .toFile(path.join(OUT, 'og-image.jpg'));

console.info(`public/og-image.jpg ${card.width}×${card.height} ${Math.round(card.size / 1024)} KB`);
console.info(
  'public/ favicon.svg, favicon-48.png, apple-touch-icon.png, icon-192/512.png, site.webmanifest',
);
