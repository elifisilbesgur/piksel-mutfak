import * as ImagePicker from 'expo-image-picker';

import type { VisionImage } from './visionService';

export class CameraPermissionError extends Error {}

/** Fotoğraf çeker/seçer. Vazgeçilirse null. */
export async function pickImage(source: 'camera' | 'library'): Promise<VisionImage | null> {
  if (source === 'camera') {
    const { granted } = await ImagePicker.requestCameraPermissionsAsync();
    if (!granted) throw new CameraPermissionError('Kamera izni verilmedi. Galeriden seçebilir ya da tarihi elle girebilirsin.');
  }
  const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 1 };
  const result = source === 'camera' ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
  const asset = result.canceled ? undefined : result.assets[0];
  return asset ? { uri: asset.uri, width: asset.width, height: asset.height } : null;
}
