/** Backend proxy'ye JSON POST. Anahtar uygulamada durmaz; yalnızca proxy adresi bilinir. */
import Constants from 'expo-constants';

export type ApiErrorKind = 'network' | 'timeout' | 'server' | 'busy' | 'unusable';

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
 * (telefon aynı Wi-Fi'da olduğu için Expo Go'da ek ayar gerekmez).
 */
export function apiBaseUrl(): string | null {
  const configured = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (configured) return configured.replace(/\/+$/, '');
  const host = Constants.expoConfig?.hostUri?.split(':')[0];
  return __DEV__ && host ? `http://${host}:8787` : null;
}

export async function postJson(path: string, body: unknown, timeoutMs: number): Promise<unknown> {
  const base = apiBaseUrl();
  if (!base) throw new ApiError('network', 'Sunucu adresi ayarlı değil.');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const token = process.env.EXPO_PUBLIC_APP_TOKEN;
    const res = await fetch(base + path, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...(token ? { 'x-app-token': token } : {}) },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (res.status === 429) throw new ApiError('busy', 'Çok fazla istek gönderildi. Biraz sonra tekrar dene.');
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
