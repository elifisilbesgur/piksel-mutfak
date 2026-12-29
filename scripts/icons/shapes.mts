/** Yeniden kullanılabilir ikon şablonları. Yeni malzeme = şablon + renk (bkz. specs.mts). */
import { any, box, Canvas, minus, oval, OUTLINE, rows, shade, stroke } from './canvas.mts';

const G = '#4f9a3a';
const STEM = '#7a4b2a';
const c = () => new Canvas();

export const round = (col: string, o: { rx?: number; ry?: number; leaf?: string | null; stem?: boolean; cy?: number } = {}) => {
  const { rx = 5.6, ry = 5.4, leaf = G, stem = true, cy = 9 } = o;
  const p = c().body(oval(7.5, cy, rx, ry), col).dots(shade(col, 0.65), [5, 6], [4, 7]);
  if (stem) p.dots(STEM, [7, 3], [7, 2]);
  if (leaf) p.dots(leaf, [8, 2], [9, 1], [9, 2], [10, 1]);
  return p;
};
/** Yıldız yapraklı (domates, hurma). */
export const calyx = (col: string, green = G) =>
  round(col, { leaf: null, stem: false, ry: 5.2 }).dots(green, [7, 2], [5, 4], [6, 4], [7, 4], [8, 4], [9, 4], [10, 4], [7, 3], [4, 5], [11, 5], [7, 5]);
export const citrus = (col: string, rx = 5.6) =>
  round(col, { rx, leaf: G }).dots(shade(col, -0.18), [9, 8], [7, 10], [10, 10], [6, 12], [9, 12]);
export const stoneFruit = (col: string, blush: string) =>
  round(col).flat(oval(10.5, 10, 2.4, 3), blush).dots(shade(col, -0.3), [7, 5], [7, 6], [7, 7], [8, 8]);
export const crowned = (col: string) =>
  round(col, { leaf: null, stem: false }).dots(shade(col, -0.2), [6, 3], [8, 3], [7, 3], [6, 2], [9, 2]).dots(shade(col, 0.45), [9, 9], [6, 10]);
export const lemonish = (col: string) =>
  c().body(any(oval(7.5, 8, 5.2, 4.2), box(1, 7, 3, 9), box(12, 7, 14, 9)), col).dots(shade(col, 0.6), [5, 6], [6, 5]).dots(G, [13, 5], [12, 5], [13, 4]);
/** Kesit: dilimlenmiş meyve/sebze (kivi, avokado, greyfurt...). */
export const cut = (skin: string, flesh: string, core: string, seeds?: string) => {
  const p = c().body(oval(7.5, 8, 6.2, 6.2), skin).flat(oval(7.5, 8, 4.9, 4.9), flesh).flat(oval(7.5, 8, 1.6, 1.6), core);
  return seeds ? p.dots(seeds, [7, 5], [8, 11], [4, 8], [11, 8], [5, 6], [10, 6], [5, 10], [10, 10]) : p;
};
export const pearShape = (col: string) =>
  c().body(any(oval(7.5, 10, 4.9, 4.4), oval(7.5, 5.5, 2.7, 3)), col).dots(STEM, [7, 2], [8, 1]).dots(G, [9, 2], [10, 2]).dots(shade(col, 0.6), [5, 8]);
export const avocado = () =>
  c().body(any(oval(7.5, 9.5, 5, 4.9), oval(7.5, 5, 3, 3.5)), '#3f6b2e').flat(any(oval(7.5, 9.5, 3.7, 3.7), oval(7.5, 5, 1.8, 2.4)), '#dbe58a').body(oval(7.5, 10, 2, 2), '#8a5a35');
export const berries = (col: string, leaf = true) => {
  const p = c();
  for (const [x, y] of [[7.5, 12], [5.5, 9.5], [9.5, 9.5], [3.5, 7], [7.5, 7], [11.5, 7]] as const) p.body(oval(x, y, 1.9, 1.9), col);
  for (const [x, y] of [[5, 9], [9, 9], [3, 6], [7, 6], [11, 6], [7, 11]] as const) p.set(x, y, shade(col, 0.6));
  p.dots(STEM, [7, 4], [7, 3], [8, 2]);
  return leaf ? p.dots(G, [5, 3], [6, 3], [5, 4], [9, 4], [10, 3], [9, 3]) : p;
};
/** Böğürtlen/ahududu/dut: tek, boğumlu meyve. */
export const drupelet = (col: string) => {
  const p = c().body(any(oval(7.5, 8, 4.6, 4), oval(7.5, 10.5, 3.2, 3.4)), col);
  for (let y = 5; y < 14; y++) for (let x = 3; x < 13; x++) if ((x + y * 2) % 4 === 0) p.over(box(x, y, x, y), shade(col, 0.45));
  return p.dots(G, [5, 3], [6, 3], [7, 3], [8, 3], [9, 3], [7, 2], [4, 4], [10, 4]);
};
export const strawberry = () => {
  const p = c().body(rows([5, 3, 12], [6, 2, 13], [7, 2, 13], [8, 2, 13], [9, 3, 12], [10, 4, 11], [11, 5, 10], [12, 6, 9], [13, 7, 8]), '#dd3b3b');
  return p.dots('#ffe08a', [5, 7], [8, 7], [11, 7], [6, 9], [9, 9], [7, 11]).dots(G, [4, 4], [5, 4], [6, 4], [7, 4], [8, 4], [9, 4], [10, 4], [11, 4], [6, 5], [9, 5], [7, 3], [8, 2]);
};
export const cherries = (col: string) =>
  c().dots(STEM, [8, 2], [7, 3], [6, 4], [5, 5], [5, 6], [9, 3], [10, 4], [10, 5], [11, 6]).dots(G, [9, 1], [10, 1], [11, 1], [10, 2], [9, 2])
    .body(oval(4.5, 10, 3, 3), col).body(oval(11, 10, 3, 3), col).dots(shade(col, 0.65), [3, 9], [10, 9]);
export const banana = () =>
  c().body(minus(oval(6, 5, 8, 8.6), oval(5, 2, 7.4, 8.2)), '#f4cf3e').dots('#6b4a22', [13, 3], [12, 3], [2, 12], [1, 11]);
export const wedge = (rind: string, flesh: string, seed?: string) => {
  const m = rows([5, 1, 14], [6, 1, 14], [7, 2, 13], [8, 2, 13], [9, 3, 12], [10, 4, 11], [11, 6, 9]);
  const p = c().flat(any(m, rows([12, 5, 10], [11, 3, 12], [10, 2, 13], [9, 1, 14], [8, 1, 14], [7, 1, 14])), rind)
    .flat(rows([5, 2, 13], [6, 2, 13], [7, 2, 13], [8, 3, 12], [9, 4, 11], [10, 5, 10]), flesh).flat(box(2, 5, 13, 5), shade(flesh, 0.3));
  return seed ? p.dots(seed, [4, 7], [7, 7], [10, 7], [6, 9], [9, 9]) : p;
};
export const pineapple = () => {
  const p = c().body(oval(7.5, 10, 4.2, 4.4), '#e3a72f');
  for (let y = 6; y < 15; y++) for (let x = 3; x < 13; x++) if ((x + y) % 3 === 0) p.over(box(x, y, x, y), '#b87a1d');
  return p.dots(G, [7, 1], [7, 2], [7, 3], [7, 4], [8, 4], [8, 3], [5, 2], [6, 3], [6, 4], [10, 2], [9, 3], [9, 4], [5, 4], [10, 4]);
};
/** Çapraz uzun sebze. */
export const long = (col: string, o: { cap?: string; r0?: number; r1?: number; stripes?: boolean } = {}) => {
  const { cap = G, r0 = 2, r1 = 2.4, stripes } = o;
  const p = c().body(stroke(11, 4, 4.5, 10.5, r0, r1), col);
  if (stripes) p.over((x, y) => (x + y) % 5 === 0 && x - y < 4, shade(col, 0.35));
  return p.dots(cap, [12, 3], [13, 2], [13, 3], [12, 2], [11, 3], [12, 4]);
};
export const eggplant = () =>
  c().body(any(stroke(10, 5, 5.5, 10, 2, 3.6)), '#5d2f7d').dots('#a578c6', [5, 8], [4, 9], [6, 7]).dots(G, [10, 3], [11, 3], [12, 3], [11, 4], [12, 4], [12, 5], [13, 2], [10, 4], [12, 6]);
export const root = (col: string, leaf = G) =>
  c().body(stroke(10, 5.5, 3.5, 12, 2.7, 0.6), col).dots(shade(col, -0.25), [8, 7], [9, 8], [6, 9], [7, 10])
    .dots(leaf, [11, 3], [12, 2], [13, 1], [12, 4], [13, 3], [14, 3], [11, 1], [11, 2], [13, 5], [14, 5], [12, 3]);
/** Yumru + yaprak (turp, pancar, şalgam, kereviz). */
export const tuber = (col: string, leaf = G) =>
  c().body(oval(7.5, 9.5, 4.6, 3.9), col).dots(col, [7, 14], [8, 13]).dots(shade(col, 0.6), [5, 8], [5, 9])
    .dots(leaf, [7, 5], [7, 4], [7, 3], [5, 4], [5, 3], [4, 2], [6, 5], [9, 4], [10, 3], [10, 2], [8, 5], [7, 2], [4, 3], [11, 2]);
export const potato = (col: string) =>
  c().body(any(oval(6, 8.5, 4.6, 4.2), oval(9.5, 8, 4.2, 4)), col).dots(shade(col, -0.35), [5, 8], [9, 6], [11, 9], [7, 11]);
export const pepper = (col: string) =>
  c().body(any(oval(5.3, 9, 3.6, 4.9), oval(9.7, 9, 3.6, 4.9)), col).dots(shade(col, -0.25), [7, 6], [7, 7], [8, 8], [7, 9]).dots(shade(col, 0.6), [4, 7], [4, 8]).dots('#3b7a2c', [6, 4], [7, 4], [8, 4], [9, 4], [7, 3], [7, 2], [8, 2]);
export const chili = (col: string) =>
  c().body(any(stroke(10.5, 5, 8, 9.5, 2, 1.6), stroke(8, 9.5, 2.5, 12, 1.6, 0.4)), col).dots('#3b7a2c', [10, 3], [11, 3], [12, 3], [12, 4], [12, 2], [13, 1]);
export const bulb = (col: string, line: string) =>
  c().body(any(oval(7.5, 9.5, 5.3, 4.2), stroke(7.5, 3, 7.5, 7, 0.6, 2.2)), col).dots(line, [5, 8], [4, 10], [5, 11], [10, 8], [11, 10], [10, 11], [7, 7], [7, 9], [7, 11]).dots('#c9b58a', [6, 14], [8, 14]);
export const garlic = () => bulb('#f3eee4', '#cdbfd0');
/** Demet yapraklı ot. */
export const bunch = (col: string, tie = '#d95f4a') =>
  c().body(any(oval(4.5, 5, 2.9, 2.9), oval(10.5, 5, 2.9, 2.9), oval(7.5, 3.8, 2.9, 2.6), oval(7.5, 7, 3.4, 2)), col).dots(shade(col, 0.45), [4, 4], [7, 3], [10, 4], [6, 6], [9, 7])
    .flat(any(stroke(5.5, 8, 7, 14, 0.7), stroke(9.5, 8, 8, 14, 0.7), box(7, 8, 8, 14)), shade(col, -0.1)).flat(box(6, 10, 9, 10), tie);
/** Tüylü ince ot (dereotu, biberiye, kekik). */
export const sprig = (col: string) => {
  const p = c().flat(stroke(4, 13, 11, 2, 0.6), shade(col, -0.25));
  for (const [x, y] of [[10, 3], [9, 5], [8, 7], [6, 9], [5, 11]] as const)
    p.dots(col, [x - 1, y - 1], [x - 2, y - 1], [x - 3, y - 2], [x + 2, y + 1], [x + 3, y + 1], [x + 4, y]).dots(shade(col, 0.35), [x - 2, y - 2], [x + 3, y]);
  return p;
};
/** Tek büyük yaprak. */
export const leaf = (col: string) =>
  c().body(any(oval(8, 6.5, 4.4, 5.2), stroke(8, 6, 11, 2, 2.4, 0.6)), col).flat(stroke(4, 13.5, 10, 4, 0.55), shade(col, 0.45)).dots(shade(col, 0.45), [6, 6], [10, 8], [9, 9]);
export const head = (col: string) =>
  c().body(oval(7.5, 8, 6.2, 5.8), col).flat(any(minus(oval(6, 8.5, 4, 4.4), oval(5.4, 9.5, 3.6, 4.2)), minus(oval(9.5, 9, 3.6, 4), oval(10, 10, 3.4, 3.8))), shade(col, 0.45)).dots(shade(col, -0.25), [7, 5], [7, 7], [8, 9], [7, 11]);
export const floret = (top: string, stem = '#b9cf7a') =>
  c().body(any(box(6, 9, 9, 14), stroke(4, 9, 7, 11, 1)), stem).body(any(oval(4, 6.5, 2.9, 2.9), oval(11, 6.5, 2.9, 2.9), oval(7.5, 4.4, 3.4, 2.9), oval(7.5, 8, 3.4, 2)), top).dots(shade(top, 0.5), [3, 5], [7, 3], [10, 5], [6, 7]).dots(shade(top, -0.3), [5, 8], [9, 7], [8, 5]);
export const mushroom = () =>
  c().body(box(6, 8, 9, 13), '#efe3cf').body(rows([2, 5, 10], [3, 3, 12], [4, 2, 13], [5, 1, 14], [6, 1, 14], [7, 1, 14], [8, 2, 13]), '#b98a63').dots('#e9d3b8', [5, 4], [9, 3], [11, 6], [4, 6]);
export const stalks = (top: string, bottom: string) =>
  c().body(any(stroke(3.5, 2, 6.5, 13, 1), stroke(11.5, 2, 8.5, 13, 1), box(7, 2, 8, 13)), top).over(box(0, 9, 15, 14), bottom).over(box(0, 13, 15, 14), shade(bottom, -0.15));
export const pod = (col: string, pea?: string) => {
  const p = c().body(minus(oval(8.5, 4, 8, 7.2), oval(8.5, 1.5, 8.4, 5.6)), col);
  return pea ? p.dots(pea, [4, 7], [6, 8], [7, 8], [9, 8], [10, 8], [12, 7]) : p.dots(shade(col, -0.3), [5, 8], [8, 9], [11, 8]);
};
export const corn = () => {
  const p = c().body(oval(7.5, 6.5, 3, 5.3), '#f3c93c');
  for (let y = 2; y < 12; y++) for (let x = 4; x < 12; x++) if ((x + y) % 2 === 0 && y % 2 === 0) p.over(box(x, y, x, y), '#cf9a1f');
  return p.body(any(stroke(3.5, 6, 6, 13, 1.2), stroke(11.5, 6, 9, 13, 1.2), box(6, 12, 9, 14)), '#6aa84a');
};
export const pumpkin = () =>
  c().body(any(oval(4.3, 9, 3.2, 4.4), oval(10.7, 9, 3.2, 4.4), oval(7.5, 9, 3, 4.9)), '#e6842a').dots('#b75e17', [5, 6], [5, 8], [5, 10], [5, 12], [9, 6], [9, 8], [9, 10], [9, 12]).dots('#4a7a2f', [7, 3], [8, 2], [7, 2]);
export const artichoke = () => {
  const p = c().body(oval(7.5, 7, 5, 5.2), '#7fa35a');
  for (const [x, y] of [[4, 6], [7, 4], [10, 6], [5, 9], [9, 9], [7, 7]] as const) p.dots('#a9c987', [x, y], [x + 1, y]).dots('#50733a', [x, y + 1], [x + 1, y + 1]);
  return p.body(box(6, 12, 8, 14), '#8fb068');
};

export const carton = (main: string, accent: string) =>
  c().flat(rows([1, 5, 10], [2, 5, 10], [3, 4, 11], [4, 3, 12]), shade(main, -0.12)).body(box(3, 5, 12, 14), main).flat(box(3, 8, 12, 11), accent).dots(shade(accent, 0.7), [6, 9], [7, 9], [8, 9], [7, 10]).dots(shade(main, -0.3), [7, 4], [8, 4]);
export const cup = (main: string, lid: string, dot: string) =>
  c().body(rows([5, 3, 12], [6, 3, 12], [7, 3, 12], [8, 3, 12], [9, 4, 11], [10, 4, 11], [11, 4, 11], [12, 4, 11], [13, 5, 10]), main).body(box(2, 3, 13, 4), lid).flat(oval(7.5, 8.5, 2, 1.6), dot);
export const tumbler = (glass: string, drink: string) =>
  c().body(rows([3, 3, 12], [4, 3, 12], [5, 3, 12], [6, 4, 11], [7, 4, 11], [8, 4, 11], [9, 4, 11], [10, 4, 11], [11, 5, 10], [12, 5, 10], [13, 5, 10]), glass).over(any(box(4, 5, 11, 10), box(5, 11, 10, 12)), drink).dots(shade(drink, 0.6), [5, 6], [5, 7], [5, 8]);
export const cheese = (col: string, holes = true) => {
  const p = c().flat(rows([4, 10, 13], [5, 7, 13], [6, 4, 13], [7, 1, 13]), shade(col, 0.35)).body(box(1, 8, 13, 12), col);
  return holes ? p.dots(shade(col, -0.3), [4, 10], [5, 10], [9, 9], [11, 11], [10, 6]) : p.dots(shade(col, 0.5), [3, 9], [8, 10]);
};
export const block = (col: string, wrap?: string) => {
  const p = c().flat(rows([5, 4, 14], [6, 3, 13], [7, 2, 12]), shade(col, 0.4)).body(box(1, 8, 11, 12), col).flat(rows([11, 12, 12], [10, 12, 13], [9, 12, 13], [8, 12, 13], [7, 13, 14], [6, 14, 14]), shade(col, -0.2));
  return wrap ? p.flat(any(box(7, 8, 11, 12), rows([5, 10, 14], [6, 9, 13], [7, 8, 12])), wrap) : p;
};
export const egg = (col: string, spots = false) => {
  const p = c().body(any(oval(7.5, 9, 4.6, 5), oval(7.5, 6.5, 3.5, 4.5)), col).dots('#ffffff', [5, 6], [5, 7]);
  return spots ? p.dots('#6d5236', [7, 5], [9, 8], [6, 10], [10, 11], [8, 12]) : p;
};
export const braid = (col: string) =>
  c().body(oval(5, 4, 2.6, 2.4), col).body(oval(9.5, 6, 2.6, 2.4), col).body(oval(5.5, 8.5, 2.6, 2.4), col).body(oval(10, 11, 2.8, 2.6), col);

export const drumstick = (col: string) =>
  c().body(any(oval(6, 6.5, 4.9, 4.6), stroke(8, 9, 10, 11, 1.8)), col).dots(shade(col, 0.5), [4, 4], [3, 5]).body(any(stroke(10.5, 11, 12, 12.5, 0.8), box(12, 13, 13, 14), box(13, 12, 14, 12)), '#f5efe2');
export const steak = (col: string) =>
  c().body(any(oval(6, 7, 5, 4.6), oval(10, 9.5, 4, 3.8)), '#f0d9cf').flat(any(oval(6, 7, 3.9, 3.4), oval(10, 9.5, 2.9, 2.7)), col).flat(any(stroke(4, 6, 7, 8, 0.6), stroke(9, 9, 11, 11, 0.5)), shade(col, 0.4)).flat(oval(5, 9, 0.9, 0.9), '#fff6ec');
export const chop = (col: string) =>
  c().body(oval(6, 9, 4.6, 4.2), '#f3dccf').flat(oval(6, 9, 3.4, 3), col).dots(shade(col, 0.4), [5, 8], [6, 9]).body(stroke(9, 6, 13, 2, 0.9), '#f5efe2');
export const mince = (col: string) => {
  const p = c().body(any(oval(7.5, 8, 5, 3.4), box(2, 9, 13, 10)), col);
  for (let y = 4; y < 11; y++) for (let x = 2; x < 14; x++) if ((x * 3 + y * 5) % 7 < 2) p.over(box(x, y, x, y), shade(col, 0.4));
  return p.body(box(1, 11, 14, 13), '#e6e6ee');
};
export const patty = (col: string) =>
  c().body(oval(7.5, 6, 4.4, 2.6), col).body(oval(4.5, 10.5, 3.4, 2.4), col).body(oval(10.8, 10.5, 3.4, 2.4), col).dots(shade(col, -0.35), [6, 6], [9, 5], [4, 10], [11, 11]);
export const sausage = (col: string) =>
  c().body(minus(oval(7.5, 5, 6.6, 8.4), any(oval(7.5, 3, 3.8, 6.4), box(0, 0, 15, 2))), col).dots(shade(col, 0.45), [3, 9], [5, 11], [8, 12], [11, 11]).dots('#e8dcc0', [2, 2], [13, 2], [2, 3], [13, 3]);
export const slices = (col: string) => {
  const p = c();
  for (const [x, y] of [[10, 5.5], [7, 8], [4.8, 10.5]] as const) p.body(oval(x, y, 3.9, 3.5), shade(col, -0.2)).flat(oval(x, y, 2.9, 2.5), col).dots('#fbe3dc', [Math.round(x), Math.round(y)], [Math.round(x) - 1, Math.round(y) + 1]);
  return p;
};
export const strips = (a: string, b: string) => {
  const p = c();
  for (const y of [3, 7, 11]) p.body(rows([y, 2, 6], [y + 1, 1, 13], [y + 2, 6, 14]), a).over(box(3, y + 1, 11, y + 1), b);
  return p;
};
export const fish = (col: string) =>
  c().body(any(oval(6.5, 8, 5.4, 3.7), rows([4, 12, 13], [5, 12, 14], [6, 11, 13], [7, 11, 12], [8, 10, 12], [9, 11, 12], [10, 11, 13], [11, 12, 14], [12, 12, 13])), col).flat(box(4, 10, 8, 10), shade(col, 0.6)).dots('#ffffff', [3, 7]).dots(OUTLINE, [4, 7]).dots(shade(col, -0.3), [6, 6], [6, 7], [6, 8], [8, 7], [9, 8]);
export const shrimp = () =>
  c().body(minus(oval(7.5, 7.5, 6, 5.8), any(oval(8.5, 8, 3, 2.7), box(8, 9, 15, 15))), '#f08a68').dots('#fbd0bd', [4, 5], [3, 7], [4, 10], [7, 3]).dots('#c95a3d', [9, 12], [10, 13], [8, 13], [9, 11]).dots(OUTLINE, [11, 5]);
export const shell = (col: string, inner: string) =>
  c().body(oval(5.5, 8, 4.4, 5.8), col).body(oval(10, 8.5, 4.2, 5.2), col).flat(oval(10, 8.8, 2.8, 3.8), inner).flat(oval(10, 9.4, 1.6, 2), '#ef9a4a');
export const octopus = (col: string) =>
  c().body(any(oval(7.5, 6, 4.4, 4.6), box(2, 9, 3, 12), box(5, 9, 6, 13), box(9, 9, 10, 13), box(12, 9, 13, 12), box(3, 9, 12, 10)), col).dots('#ffffff', [5, 6], [9, 6]).dots(OUTLINE, [6, 6], [10, 6]);
export const squid = (col: string) =>
  c().body(any(rows([1, 7, 8], [2, 6, 9], [3, 4, 11], [4, 3, 12], [5, 5, 10], [6, 5, 10], [7, 5, 10], [8, 5, 10], [9, 5, 10]), box(4, 10, 4, 13), box(6, 10, 6, 14), box(9, 10, 9, 14), box(11, 10, 11, 13)), col).dots(OUTLINE, [6, 8], [9, 8]);

export const loaf = (col: string) =>
  c().body(any(oval(7.5, 6.5, 6.4, 3.9), box(2, 7, 13, 12)), col).flat(box(3, 8, 12, 11), shade(col, 0.45)).dots(shade(col, -0.25), [5, 4], [6, 5], [8, 4], [9, 5]);
export const baguette = (col: string) =>
  c().body(stroke(12, 3, 3, 12, 2.2), col).dots(shade(col, 0.6), [10, 4], [11, 5], [8, 6], [9, 7], [6, 8], [7, 9], [4, 10], [5, 11]);
export const ring = (col: string, seeds?: string) => {
  const p = c().body(minus(oval(7.5, 8, 6.3, 5.8), oval(7.5, 8, 2.2, 1.9)), col);
  return seeds ? p.dots(seeds, [4, 4], [8, 3], [11, 5], [3, 8], [12, 9], [5, 11], [9, 12], [2, 6], [11, 11]) : p;
};
export const bun = (col: string, top?: string) => {
  const p = c().body(any(oval(7.5, 8, 6.2, 4.4), box(2, 9, 13, 11)), col).dots(shade(col, 0.55), [4, 6], [5, 5], [6, 5]);
  return top ? p.dots(top, [5, 7], [8, 5], [10, 7], [7, 8], [11, 9], [4, 9]) : p;
};
export const croissant = () =>
  c().body(minus(oval(7.5, 9.5, 6.7, 6), oval(7.5, 13, 4, 4.4)), '#d9953f').dots('#9c6320', [5, 5], [4, 7], [5, 8], [10, 5], [11, 7], [10, 8], [7, 4], [7, 6], [7, 7]);
export const cakeSlice = (body: string, icing: string, cherry?: string) => {
  const p = c().flat(rows([4, 9, 13], [5, 5, 13], [6, 1, 13]), shade(icing, 0.25)).body(box(1, 7, 13, 13), body).flat(any(box(1, 7, 13, 7), box(1, 10, 13, 10)), icing);
  return cherry ? p.body(oval(10, 3, 1.6, 1.6), cherry) : p;
};
export const flatbread = (col: string, spots: string) =>
  c().body(oval(7.5, 8.5, 6.4, 4.6), col).dots(spots, [4, 7], [7, 6], [10, 8], [6, 10], [9, 11], [5, 9], [11, 6], [8, 8]);
export const triangle = (crust: string, top: string, bits: string) =>
  c().body(rows([2, 2, 13], [3, 1, 14], [4, 2, 13]), crust).body(rows([5, 2, 13], [6, 3, 12], [7, 3, 12], [8, 4, 11], [9, 4, 11], [10, 5, 10], [11, 6, 9], [12, 6, 9], [13, 7, 8]), top).dots(bits, [5, 6], [6, 6], [9, 7], [10, 7], [7, 9], [8, 9], [7, 11]);
export const cookie = (col: string, chip: string) =>
  c().body(oval(7.5, 8, 5.9, 5.7), col).dots(chip, [5, 5], [9, 4], [11, 8], [7, 8], [4, 9], [8, 11], [10, 11], [6, 6]);
export const waffle = (a: string, b: string) => {
  const p = c().body(box(2, 3, 13, 13), a);
  for (let y = 5; y < 13; y += 3) for (let x = 4; x < 13; x += 3) p.flat(box(x, y, x + 1, y + 1), b);
  return p;
};
export const pile = (col: string) =>
  c().body(rows([5, 7, 8], [6, 6, 9], [7, 5, 10], [8, 4, 11], [9, 3, 12], [10, 3, 12], [11, 2, 13], [12, 1, 14], [13, 1, 14]), col).dots(shade(col, -0.3), [6, 9], [9, 8], [4, 12], [8, 11], [11, 12]).dots(shade(col, 0.6), [7, 7], [5, 10], [10, 10]);

export const jar = (content: string, lid: string, bits?: string) => {
  const p = c().body(any(box(3, 5, 12, 13), box(4, 4, 11, 14)), shade(content, 0.12)).flat(box(4, 6, 11, 12), content).dots('#ffffff', [4, 6], [4, 7], [4, 8]).body(box(3, 1, 12, 3), lid);
  return bits ? p.dots(bits, [6, 7], [9, 6], [7, 10], [10, 9], [6, 12], [9, 12]) : p.flat(box(6, 8, 10, 11), '#fbf3df').dots(shade(content, -0.2), [7, 9], [8, 9], [9, 9], [7, 10], [8, 10]);
};
export const bottle = (col: string, cap: string, label = '#fbf3df') =>
  c().body(any(box(6, 3, 9, 6), rows([6, 5, 10], [7, 4, 11]), box(4, 8, 11, 14)), col).body(box(6, 1, 9, 2), cap).flat(box(4, 9, 11, 12), label).dots(col, [7, 10], [8, 10], [7, 11], [8, 11]).dots(shade(col, 0.6), [6, 5], [5, 8]);
export const squeeze = (col: string, cap: string) =>
  c().body(any(rows([4, 6, 9], [5, 5, 10]), box(4, 6, 11, 14)), col).body(rows([1, 7, 8], [2, 7, 8], [3, 6, 9]), cap).flat(oval(7.5, 10, 2.4, 2.1), '#fbf3df').dots(col, [7, 9], [8, 10], [7, 10]);
export const can = (col: string, band: string) =>
  c().body(box(4, 3, 11, 13), col).flat(any(box(5, 1, 10, 1), box(4, 2, 11, 2)), '#dfe3ea').flat(box(5, 14, 10, 14), '#aab0bd').flat(rows([7, 4, 11], [8, 4, 11], [9, 4, 11]), band).dots(shade(col, 0.6), [5, 4], [5, 5], [5, 11]);
export const tin = (col: string, sym: string) =>
  c().body(any(box(2, 6, 13, 12), oval(7.5, 12, 6, 2)), col).body(oval(7.5, 5.5, 6, 2.2), '#dfe3ea').flat(oval(7.5, 9.8, 2.8, 1.5), sym).dots('#8d93a3', [7, 5], [8, 5], [9, 5]);
export const bag = (col: string, emblem: string) =>
  c().body(any(rows([1, 4, 11], [2, 5, 10], [3, 4, 11], [4, 3, 12]), box(2, 5, 13, 14)), col).flat(box(5, 2, 10, 2), shade(col, -0.3)).flat(oval(7.5, 9.5, 3.4, 3.2), '#fbf3df').body(oval(7.5, 9.5, 2.1, 1.9), emblem);
export const pack = (col: string, emblem: string) =>
  c().body(box(3, 2, 12, 13), col).flat(any(box(3, 2, 12, 2), box(3, 13, 12, 13)), shade(col, 0.45)).over((x, y) => (y === 2 || y === 13) && x % 2 === 0, shade(col, -0.2)).flat(oval(7.5, 8, 3, 2.8), '#fbf3df').flat(oval(7.5, 8, 1.8, 1.7), emblem);
export const carton2 = (col: string, emblem: string) =>
  c().flat(rows([2, 4, 14], [3, 3, 13], [4, 2, 12]), shade(col, 0.35)).flat(rows([3, 14, 14], [4, 13, 14], [5, 12, 14], [6, 12, 14], [7, 12, 14], [8, 12, 14], [9, 12, 14], [10, 12, 14], [11, 12, 13], [12, 12, 13], [13, 12, 12]), shade(col, -0.25)).body(box(1, 5, 11, 13), col).flat(box(3, 7, 9, 11), '#fbf3df').flat(oval(6, 9, 2, 1.6), emblem);
export const shaker = (col: string) =>
  c().body(any(box(5, 5, 10, 14), box(4, 7, 11, 14)), '#eef2f5').flat(box(5, 8, 10, 13), col).body(box(4, 2, 11, 4), '#9aa1b2').dots(OUTLINE, [6, 2], [8, 2], [9, 3]).dots(shade(col, 0.4), [6, 9], [8, 11], [6, 12]);
export const bowl = (food: string, bits: string, dish = '#f0f0f4') =>
  c().body(oval(7.5, 6.5, 5.6, 2.8), food).dots(bits, [5, 5], [8, 5], [10, 6], [6, 6]).body(rows([8, 1, 14], [9, 1, 14], [10, 2, 13], [11, 3, 12], [12, 4, 11], [13, 5, 10]), dish).flat(box(3, 9, 12, 9), '#7f9fd0');
export const nuts = (col: string, line: string) =>
  c().body(oval(5, 6, 3.4, 3.8), col).body(oval(10.5, 6.5, 3.2, 3.6), col).body(oval(7.7, 10.8, 3.6, 3), col).dots(line, [5, 4], [5, 6], [5, 8], [10, 5], [11, 7], [7, 10], [8, 11]);
export const bar = (col: string, wrap: string) => {
  const p = c().body(box(3, 1, 12, 8), col);
  for (const [x, y] of [[4, 2], [7, 2], [10, 2], [4, 5], [7, 5], [10, 5]] as const) p.flat(box(x, y, x + 1, y + 1), shade(col, 0.22));
  return p.body(box(2, 7, 13, 14), wrap).flat(box(4, 10, 11, 11), shade(wrap, 0.6));
};
export const candy = (col: string) =>
  c().body(oval(7.5, 8, 3.8, 3.6), col).body(rows([5, 1, 2], [6, 1, 3], [7, 2, 3], [8, 2, 3], [9, 2, 3], [10, 1, 3], [11, 1, 2]), shade(col, 0.3)).body(rows([5, 13, 14], [6, 12, 14], [7, 12, 13], [8, 12, 13], [9, 12, 13], [10, 12, 14], [11, 13, 14]), shade(col, 0.3)).dots('#ffffff', [6, 6], [7, 9], [9, 8]);
export const cone = (col: string) =>
  c().body(rows([8, 4, 11], [9, 5, 10], [10, 5, 10], [11, 6, 9], [12, 6, 9], [13, 7, 8], [14, 7, 8]), '#d9a35a').body(any(oval(5.4, 5.5, 3, 3), oval(9.8, 5.5, 3, 3), oval(7.5, 3.6, 3, 2.8)), col).dots('#ffffff', [6, 3], [4, 5]);
export const iceCubes = () =>
  c().body(box(2, 7, 7, 13), '#bfe8f7').body(box(8, 8, 13, 13), '#a8dcf0').body(box(5, 1, 10, 6), '#d3f1fb').dots('#ffffff', [6, 2], [7, 2], [6, 3], [3, 8], [4, 8], [3, 9], [9, 9]);
export const dumpling = () => {
  const p = c();
  for (const [x, y] of [[7.5, 4.5], [4.2, 10], [10.8, 10]] as const) p.body(oval(x, y, 3.1, 2.8), '#f1dfba').dots('#c9a875', [Math.floor(x), Math.floor(y) - 1], [Math.floor(x), Math.floor(y)], [Math.floor(x) + 1, Math.floor(y) - 1]);
  return p;
};
export const rolls = (col: string) => {
  const p = c();
  for (const y of [3, 7, 11]) p.body(rows([y, 2, 13], [y + 1, 1, 14], [y + 2, 2, 13]), col).dots(shade(col, -0.35), [5, y + 1], [9, y], [8, y + 1], [12, y + 1]);
  return p;
};
export const sandwich = () =>
  c().body(rows([2, 6, 9], [3, 4, 11], [4, 2, 13], [5, 1, 14]), '#e0b070').flat(rows([6, 1, 14]), '#6cb04a').flat(rows([7, 1, 14]), '#e0533d').flat(rows([8, 1, 14]), '#f4cf5e').body(box(1, 9, 14, 12), '#e0b070');
export const sushi = () =>
  c().body(box(2, 7, 13, 12), '#fbf8f0').body(rows([4, 4, 11], [5, 2, 13], [6, 1, 14]), '#f08a5a').flat(box(6, 4, 9, 12), '#2f4a3a').dots('#ffd0b5', [3, 5], [11, 5]);
/** Kategori yedekleri: rozetli tabela, içinde küçük sembol. */
export const badge = (col: string, draw: (p: Canvas) => void) => {
  const p = c().body(any(box(1, 3, 14, 12), box(3, 1, 12, 14), box(2, 2, 13, 13)), col).flat(any(box(3, 4, 12, 11), box(4, 3, 11, 12)), shade(col, 0.72));
  draw(p);
  return p;
};
