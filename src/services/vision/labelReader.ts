/** Etiketteki yazıyı telefonun içinde okur: internet gerekmez, fotoğraf telefondan çıkmaz. */
import { requireOptionalNativeModule } from 'expo';

import type { LocalDate } from '../../core/date/localDate';
import { parseExpiryDates } from './expiryDateParser';
import { toJpeg } from './toJpeg';
import type { VisionImage } from './visionService';

interface TextModule {
  recognizeText(uri: string): Promise<{ text: string }>;
}

/** Tarih yazısı küçük olur; ürün tanımadakinden büyük boyutta okunur. */
const MAX_EDGE = 2400;

const textModule = requireOptionalNativeModule<TextModule>('ExpoMlkitOcr');

export const canReadLabels = textModule !== null;

/** Yazıcı baskısında sık karışan harfler, yalnızca tarih gibi duran parçalarda: "I2.O5.2027" → "12.05.2027". */
export const fixDigits = (text: string): string =>
  text.replace(/\b[\dOoIl]+(?:[-./][\dOoIl]+)+\b/g, (t) =>
    (t.match(/\d/g)?.length ?? 0) >= 4 ? t.replace(/[Oo]/g, '0').replace(/[Il]/g, '1') : t,
  );

export function datesFromLabel(text: string, now?: LocalDate): LocalDate[] {
  return parseExpiryDates(fixDigits(text), now)
    .filter((c) => c.role !== 'production')
    .map((c) => c.date)
    .slice(0, 3);
}

export async function readLabel(image: VisionImage): Promise<LocalDate[]> {
  if (!textModule) throw new Error('Etiket okuma modülü bu kurulumda yok.');
  const { uri } = await toJpeg(image, MAX_EDGE);
  return datesFromLabel((await textModule.recognizeText(uri)).text);
}
