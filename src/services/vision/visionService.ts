import type { LocalDate } from '../../core/date/localDate';

export interface VisionImage {
  base64: string;
  mediaType: 'image/jpeg';
}

export interface ExpiryReading {
  /** En olası tarih önce; boşsa tarih okunamadı. */
  dates: LocalDate[];
  /** Etikette görülen ürün adı (varsa). */
  productName: string | null;
}

export interface ProduceGuess {
  /** Türkçe ürün adları, en olası önce; boşsa tanınamadı. */
  names: string[];
}

/**
 * Görüntüden okuma sözleşmesi. Expo Go'da bulut sürümü kullanılır; development build'de
 * cihaz üstü bir sürüm aynı arayüzü uygulayarak yerine geçebilir.
 */
export interface VisionService {
  readExpiry(image: VisionImage): Promise<ExpiryReading>;
  identifyProduce(image: VisionImage): Promise<ProduceGuess>;
}
