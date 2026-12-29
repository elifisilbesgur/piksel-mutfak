/** Backend proxy'ye JSON POST. Anahtar uygulamada durmaz; yalnızca proxy adresi bilinir. */
import Constants from 'expo-constants';

export type ApiErrorKind = 'network' | 'timeout' | 'server' | 'busy' | 'limit' | 'unusable';

export class ApiError extends Error {
  constructor(
    readonly kind: ApiErrorKind,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/**
 * Öncelik: EXPO_PUBLIC_API_URL. Yoksa geliştirmede Metro'nun çalıştığı bilgisayarın 8787 portu
 * (telefon aynı Wi-Fi'da olduğu sürece ek ayar gerekmez).
 */
export function apiBaseUrl(): string | null {
  const configured = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (configured) return configured.replace(/\/+$/, '');
  const host = Constants.expoConfig?.hostUri?.split(':')[0];
  return __DEV__ && host ? `http://${host}:8787` : null;
}

export type PostJson = (path: string, body: unknown, timeoutMs: number) => Promise<unknown>;

/** Backend'in 429 yanıtındaki günlük sınır kodları. */
const LIMIT_MESSAGES: Readonly<Record<string, string>> = {
  daily_photo_limit: 'Bugünkü fotoğraf hakkın doldu. Yarın yenilenir; şimdilik adını yazabilirsin.',
  daily_photo_total: 'Fotoğraftan tanıma bugünlük doldu. Yarın tekrar dene; şimdilik adını yazabilirsin.',
  daily_recipe_limit: 'Bugünkü yeni tarif hakkın doldu. Yarın yenilenir.',
  daily_recipe_total: 'Yeni tarifler bugünlük doldu. Yarın tekrar dene.',
};

async function tooMany(res: Response): Promise<ApiError> {
  const data: unknown = await res.json().catch(() => null);
  const message = isRecord(data) && typeof data.error === 'string' ? LIMIT_MESSAGES[data.error] : undefined;
  return message ? new ApiError('limit', message) : new ApiError('busy', 'Çok fazla istek gönderildi. Biraz sonra tekrar dene.');
}

/** userId: günlük hakların sayıldığı rastgele kurulum kimliği (bkz. installId). */
export async function postJson(path: string, body: unknown, timeoutMs: number, userId: string): Promise<unknown> {
  const base = apiBaseUrl();
  if (!base) throw new ApiError('network', 'Sunucu adresi ayarlı değil.');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const token = process.env.EXPO_PUBLIC_APP_TOKEN;
    const res = await fetch(base + path, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-user-id': userId, ...(token ? { 'x-app-token': token } : {}) },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (res.status === 429) throw await tooMany(res);
    if (!res.ok) throw new ApiError('server', `Sunucu hatası (${res.status}).`);
    return await res.json();
  } catch (e) {
    if (e instanceof ApiError) throw e;
    if (controller.signal.aborted) throw new ApiError('timeout', 'Sunucu zamanında yanıt vermedi.');
    throw new ApiError('network', 'Sunucuya ulaşılamadı. İnternet bağlantını kontrol et.');
  } finally {
    clearTimeout(timer);
  }
}

export const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
