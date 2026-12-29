/** Uygulama simgesi (piksel buzdolabı) ve sekme simgeleri. */
import { box, Canvas, OUTLINE, shade } from './canvas.mts';

const MINT = '#7fc8b8';

export const fridge = () =>
  new Canvas()
    .body(box(3, 1, 12, 13), MINT)
    .flat(box(3, 5, 12, 5), OUTLINE)
    .flat(box(5, 2, 5, 3), '#fbf3df')
    .flat(box(5, 7, 5, 10), '#fbf3df')
    .dots('#e0533d', [9, 8], [10, 8], [9, 9], [10, 9])
    .dots('#4f9a3a', [10, 7])
    .dots(shade(MINT, 0.6), [4, 2], [4, 6])
    .dots('#5a5a6e', [4, 14], [5, 14], [10, 14], [11, 14])
    .outline();

export const cookbook = () =>
  new Canvas()
    .body(box(3, 2, 12, 13), '#e0533d')
    .flat(box(3, 2, 4, 13), '#a83a2a')
    .flat(box(5, 12, 12, 12), '#fbf3df')
    .flat(box(7, 4, 10, 6), '#fbf3df')
    .flat(box(6, 4, 11, 5), '#fbf3df')
    .flat(box(7, 7, 10, 8), '#dcd3c2')
    .outline();
