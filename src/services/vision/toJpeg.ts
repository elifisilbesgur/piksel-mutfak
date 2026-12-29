import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

import type { VisionImage } from './visionService';

/** Uzun kenarı en çok maxEdge olan JPEG üretir. */
export async function toJpeg(image: VisionImage, maxEdge: number, base64 = false) {
  const context = ImageManipulator.manipulate(image.uri);
  if (Math.max(image.width, image.height) > maxEdge) context.resize(image.width >= image.height ? { width: maxEdge } : { height: maxEdge });
  const rendered = await context.renderAsync();
  return rendered.saveAsync({ base64, compress: 0.8, format: SaveFormat.JPEG });
}
