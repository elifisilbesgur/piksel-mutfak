import { parseLocalDate, type LocalDate } from '../../core/date/localDate';
import { ApiError, isRecord, postJson } from '../api/apiClient';
import { isPlausibleExpiry, parseExpiryDates } from './expiryDateParser';
import type { ExpiryReading, ProduceGuess, VisionService } from './visionService';

const TIMEOUT_MS = 45_000;

/** Sunucu yanıtı güvenilmez girdi sayılır: tarih telefonda yeniden doğrulanır. */
export function toExpiryReading(data: unknown): ExpiryReading {
  if (!isRecord(data) || typeof data.rawText !== 'string') throw new ApiError('unusable', 'Etiket okunamadı.');
  const candidates = parseExpiryDates(data.rawText);
  const dates: LocalDate[] = candidates.filter((c) => c.role !== 'production').map((c) => c.date);
  const reported = typeof data.expiryDate === 'string' ? parseLocalDate(data.expiryDate) : null;
  if (reported && isPlausibleExpiry(reported) && !dates.includes(reported)) {
    // Ham metinde açıkça SKT etiketli tarih varsa o önce gelir.
    if (candidates[0]?.role === 'expiry') dates.push(reported);
    else dates.unshift(reported);
  }
  const name = typeof data.productName === 'string' ? data.productName.trim() : '';
  return { dates: dates.slice(0, 3), productName: name || null };
}

export function toProduceGuess(data: unknown): ProduceGuess {
  if (!isRecord(data) || !Array.isArray(data.names)) throw new ApiError('unusable', 'Ürün tanınamadı.');
  const names = data.names.filter((n): n is string => typeof n === 'string').map((n) => n.trim()).filter(Boolean);
  return { names: [...new Set(names)].slice(0, 3) };
}

export const cloudVisionService: VisionService = {
  readExpiry: async (image) => toExpiryReading(await postJson('/vision/expiry', image, TIMEOUT_MS)),
  identifyProduce: async (image) => toProduceGuess(await postJson('/vision/produce', image, TIMEOUT_MS)),
};
