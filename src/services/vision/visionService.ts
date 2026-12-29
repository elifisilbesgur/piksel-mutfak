import type { LocalDate } from '../../core/date/localDate';

/** Telefondaki fotoğraf dosyası. Küçültme/dönüştürme okuyan servisin işidir. */
export interface VisionImage {
  uri: string;
  width: number;
  height: number;
}

export interface ProduceGuess {
  /** Türkçe ürün adları, en olası önce; boşsa tanınamadı. */
  names: string[];
}

export interface VisionService {
  /** Etiket okuma yerel modül ister; Expo Go'da ve tarayıcıda yoktur. */
  readonly canReadLabels: boolean;
  /** Etiketi telefonun içinde okur. En olası tarih önce; boşsa tarih okunamadı. */
  readExpiry(image: VisionImage): Promise<LocalDate[]>;
  /** Fotoğrafı backend'e gönderir; günlük hakkı vardır. */
  identifyProduce(image: VisionImage): Promise<ProduceGuess>;
}
