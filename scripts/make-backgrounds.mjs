/**
 * Makes full-bleed background copies of the photos the page uses behind
 * text (profile.heroPhoto and profile.contactPhoto in src/data.js):
 *
 *   src/assets/gallery/bg/<name>-1920.webp   for desktop screens
 *   src/assets/gallery/bg/<name>-960.webp    for phones
 *
 * They are cropped to a wide 3:2 frame and compressed harder than gallery
 * photos, because they sit under a dark wash where fine detail is not seen.
 * The source is the original in gallery-originals/ when present, otherwise
 * the large gallery copy.
 *
 * Usage: npm run gallery (runs after the gallery script), or on its own:
 *        node scripts/make-backgrounds.mjs
 */
import { mkdir, readdir } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { profile } from '../src/data.js';

const ORIGINALS = 'gallery-originals';
const FULL = 'src/assets/gallery/full';
const OUT = 'src/assets/gallery/bg';
const WIDTHS = [1920, 960];

const kb = (bytes) => `${Math.round(bytes / 1024)} KB`;

async function sourceFor(name) {
  const originals = await readdir(ORIGINALS).catch(() => []);
  const original = originals.find((file) => path.parse(file).name === name);
  return original ? path.join(ORIGINALS, original) : path.join(FULL, `${name}.webp`);
}

await mkdir(OUT, { recursive: true });
const names = [...new Set([profile.heroPhoto, profile.contactPhoto].filter(Boolean))];

for (const name of names) {
  const source = await sourceFor(name);
  // The contact photo sits under a heavy wash: a soft blur removes leaf-level
  // detail nobody can see there and makes the file several times smaller.
  const veiled = name === profile.contactPhoto && name !== profile.heroPhoto;
  for (const width of WIDTHS) {
    const destination = path.join(OUT, `${name}-${width}.webp`);
    let image = sharp(source)
      .rotate()
      .resize(width, Math.round((width * 2) / 3), { fit: 'cover', withoutEnlargement: true });
    if (veiled) image = image.blur(width / 900);
    const info = await image.webp({ quality: width > 1000 ? 62 : 58 }).toFile(destination);
    console.info(`${destination}  ${info.width}×${info.height}  ${kb(info.size)}`);
  }
}
