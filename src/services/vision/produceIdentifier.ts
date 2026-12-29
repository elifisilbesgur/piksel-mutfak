import { ApiError, isRecord, type PostJson } from '../api/apiClient';
import { toJpeg } from './toJpeg';
import type { ProduceGuess, VisionImage } from './visionService';

const TIMEOUT_MS = 45_000;
const MAX_EDGE = 1280;

/** Sunucu yanıtı güvenilmez girdi sayılır. */
export function toProduceGuess(data: unknown): ProduceGuess {
  if (!isRecord(data) || !Array.isArray(data.names)) throw new ApiError('unusable', 'Ürün tanınamadı.');
  const names = data.names.filter((n): n is string => typeof n === 'string').map((n) => n.trim()).filter(Boolean);
  return { names: [...new Set(names)].slice(0, 3) };
}

export const createProduceIdentifier = (post: PostJson) => async (image: VisionImage): Promise<ProduceGuess> => {
  const { base64 } = await toJpeg(image, MAX_EDGE, true);
  if (!base64) throw new Error('Fotoğraf hazırlanamadı.');
  return toProduceGuess(await post('/vision/produce', { base64: base64.replace(/^data:[^,]*,/, ''), mediaType: 'image/jpeg' }, TIMEOUT_MS));
};
