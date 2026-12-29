/** 16×16 piksel tuvali: şekiller + otomatik ışık/gölge + koyu dış çizgi. */
export const SIZE = 16;
export const OUTLINE = '#2b2b3a';

type Mask = (x: number, y: number) => boolean;

const hex = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
export const rgb = (c: string): [number, number, number] => [
  parseInt(c.slice(1, 3), 16),
  parseInt(c.slice(3, 5), 16),
  parseInt(c.slice(5, 7), 16),
];
/** t>0 açar, t<0 koyulaştırır. */
export function shade(c: string, t: number): string {
  const target = t > 0 ? 255 : 0;
  return '#' + rgb(c).map((v) => hex(v + (target - v) * Math.abs(t))).join('');
}

export const oval =
  (cx: number, cy: number, rx: number, ry: number): Mask =>
  (x, y) =>
    ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
export const box =
  (x0: number, y0: number, x1: number, y1: number): Mask =>
  (x, y) =>
    x >= x0 && x <= x1 && y >= y0 && y <= y1;
export const any =
  (...m: Mask[]): Mask =>
  (x, y) =>
    m.some((f) => f(x, y));
export const minus =
  (a: Mask, b: Mask): Mask =>
  (x, y) =>
    a(x, y) && !b(x, y);
/** İki nokta arasında kalın çizgi; r uçtan uca r0→r1 değişebilir. */
export const stroke =
  (x0: number, y0: number, x1: number, y1: number, r0: number, r1 = r0): Mask =>
  (x, y) => {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r0 + (r1 - r0) * t;
  };
/** Satır satır [y, x0, x1] listesi. */
export const rows =
  (...r: [number, number, number][]): Mask =>
  (x, y) =>
    r.some(([ry, a, b]) => ry === y && x >= a && x <= b);

export class Canvas {
  readonly px: (string | null)[][] = Array.from({ length: SIZE }, () => Array<string | null>(SIZE).fill(null));

  set(x: number, y: number, c: string | null): this {
    if (x >= 0 && y >= 0 && x < SIZE && y < SIZE) this.px[y]![x] = c;
    return this;
  }
  dots(c: string, ...pts: [number, number][]): this {
    for (const [x, y] of pts) this.set(x, y, c);
    return this;
  }
  flat(m: Mask, c: string): this {
    for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) if (m(x, y)) this.set(x, y, c);
    return this;
  }
  /** Hacimli boyama: sol üst kenar açık, sağ alt kenar koyu. */
  body(m: Mask, c: string): this {
    const hi = shade(c, 0.35);
    const lo = shade(c, -0.25);
    for (let y = 0; y < SIZE; y++)
      for (let x = 0; x < SIZE; x++) {
        if (!m(x, y)) continue;
        this.set(x, y, !m(x + 1, y + 1) || !m(x, y + 1) ? lo : !m(x - 1, y - 1) || !m(x, y - 1) ? hi : c);
      }
    return this;
  }
  /** Yalnızca dolu piksellerin üstüne boyar. */
  over(m: Mask, c: string): this {
    for (let y = 0; y < SIZE; y++)
      for (let x = 0; x < SIZE; x++) if (m(x, y) && this.px[y]![x]) this.set(x, y, c);
    return this;
  }
  outline(c = OUTLINE): this {
    const filled = this.px.map((r) => r.map(Boolean));
    for (let y = 0; y < SIZE; y++)
      for (let x = 0; x < SIZE; x++) {
        if (filled[y]![x]) continue;
        if (filled[y]![x - 1] || filled[y]![x + 1] || filled[y - 1]?.[x] || filled[y + 1]?.[x]) this.set(x, y, c);
      }
    return this;
  }
}
