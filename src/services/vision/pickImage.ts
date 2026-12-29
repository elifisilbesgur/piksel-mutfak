import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

import type { VisionImage } from './visionService';

const MAX_EDGE = 1280;

export class CameraPermissionError extends Error {}

/** Fotoğraf çeker/seçer, uzun kenarı küçültüp JPEG base64 döner. Vazgeçilirse null. */
export async function pickImage(source: 'camera' | 'library'): Promise<VisionImage | null> {
  if (source === 'camera') {
    const { granted } = await ImagePicker.requestCameraPermissionsAsync();
    if (!granted) throw new CameraPermissionError('Kamera izni verilmedi. Galeriden seçebilir ya da tarihi elle girebilirsin.');
  }
  const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 1 };
  const result = source === 'camera' ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
  const asset = result.canceled ? undefined : result.assets[0];
  if (!asset) return null;

  const context = ImageManipulator.manipulate(asset.uri);
  if (Math.max(asset.width, asset.height) > MAX_EDGE)
    context.resize(asset.width >= asset.height ? { width: MAX_EDGE } : { height: MAX_EDGE });
  const rendered = await context.renderAsync();
  const saved = await rendered.saveAsync({ base64: true, compress: 0.8, format: SaveFormat.JPEG });
  if (!saved.base64) throw new Error('Fotoğraf hazırlanamadı.');
  return { base64: saved.base64.replace(/^data:[^,]*,/, ''), mediaType: 'image/jpeg' };
}
