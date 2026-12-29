/**
 * 16×16 çizimleri yumuşatmadan (nearest-neighbor) büyütür ve PNG olarak yazar.
 *   npm run icons
 * Çıktı: assets/pixel/icons/*.png (@1x/@2x/@3x), assets/images/*.png,
 *        src/ui/pixel/iconRegistry.ts  (elle düzenleme)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { PNG } from 'pngjs';

import { cookbook, fridge } from './icons/appArt.mts';
import { rgb, SIZE, type Canvas } from './icons/canvas.mts';
import { categoryIcons, ingredientIcons } from './icons/specs.mts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const iconDir = path.join(root, 'assets/pixel/icons');
const imageDir = path.join(root, 'assets/images');
/** @1x kenar = 96 px; 32/48/64/96 dp gösterimlerinde piksel sınırları hizalı kalır. */
const BASE_SCALE = 6;

function render(c: Canvas, scale: number, canvasPx = SIZE * scale, background?: string): Buffer {
  const png = new PNG({ width: canvasPx, height: canvasPx });
  const off = Math.floor((canvasPx - SIZE * scale) / 2);
  for (let y = 0; y < canvasPx; y++)
    for (let x = 0; x < canvasPx; x++) {
      const color = c.px[Math.floor((y - off) / scale)]?.[Math.floor((x - off) / scale)] ?? background;
      const i = (y * canvasPx + x) * 4;
      if (!color) continue;
      const [r, g, b] = rgb(color);
      png.data.set([r, g, b, 255], i);
    }
  return PNG.sync.write(png, { deflateLevel: 9 });
}

const catalog = JSON.parse(fs.readFileSync(path.join(root, 'assets/data/ingredient_catalog.json'), 'utf8')) as {
  categories: Record<string, { fallbackIcon: string }>;
  ingredients: { icon: string }[];
};
const icons = { ...ingredientIcons, ...categoryIcons };
const needed = [...catalog.ingredients.map((i) => i.icon), ...Object.values(catalog.categories).map((k) => k.fallbackIcon)];
const missing = needed.filter((k) => !icons[k]);
if (missing.length) throw new Error(`Çizimi olmayan ikonlar: ${missing.join(', ')}`);

fs.rmSync(iconDir, { recursive: true, force: true });
fs.mkdirSync(iconDir, { recursive: true });
fs.mkdirSync(imageDir, { recursive: true });

const names = Object.keys(icons).sort();
for (const name of names) {
  const canvas = icons[name]!.outline();
  for (const d of [1, 2, 3])
    fs.writeFileSync(path.join(iconDir, `${name}${d === 1 ? '' : `@${d}x`}.png`), render(canvas, BASE_SCALE * d));
}

for (const [name, art] of [['tab_fridge', fridge()], ['tab_recipes', cookbook()]] as const)
  for (const d of [1, 2, 3])
    fs.writeFileSync(path.join(imageDir, `${name}${d === 1 ? '' : `@${d}x`}.png`), render(art, 2 * d));
fs.writeFileSync(path.join(imageDir, 'icon.png'), render(fridge(), 54, 1024, '#d8def2'));
fs.writeFileSync(path.join(imageDir, 'adaptive-icon.png'), render(fridge(), 38, 1024));
fs.writeFileSync(path.join(imageDir, 'splash-icon.png'), render(fridge(), 32));
fs.writeFileSync(path.join(imageDir, 'favicon.png'), render(fridge(), 3));

fs.mkdirSync(path.join(root, 'src/ui/pixel'), { recursive: true });
fs.writeFileSync(
  path.join(root, 'src/ui/pixel/iconRegistry.ts'),
  `// OTOMATİK ÜRETİLDİ (npm run icons). Elle düzenleme.
import type { ImageSourcePropType } from 'react-native';

export const iconRegistry: Readonly<Record<string, ImageSourcePropType>> = {
${names.map((n) => `  ${n}: require('../../../assets/pixel/icons/${n}.png'),`).join('\n')}
};
`,
);
console.log(`${names.length} ikon üretildi.`);
