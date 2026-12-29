import { useRef, useEffect, useState } from 'react';
import { View } from 'react-native';

import { ApiError } from '../../services/api/apiClient';
import { CameraPermissionError, pickImage } from '../../services/vision/pickImage';
import type { VisionImage } from '../../services/vision/visionService';
import { PixelButton } from '../pixel/PixelButton';
import { PixelText } from '../pixel/PixelText';

interface Props {
  /** Fotoğrafı işler; kullanıcıya gösterilecek sorun metni döndürebilir. */
  onImage: (image: VisionImage) => Promise<string | null>;
  busyText: string;
}

export function PhotoReader({ onImage, busyText }: Props) {
  const [busy, setBusy] = useState<'camera' | 'library' | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const run = async (source: 'camera' | 'library') => {
    setBusy(source);
    setProblem(null);
    let message: string | null = null;
    try {
      const image = await pickImage(source);
      if (image && alive.current) message = await onImage(image);
    } catch (e) {
      if (!(e instanceof ApiError || e instanceof CameraPermissionError)) console.error(e);
      message = e instanceof ApiError || e instanceof CameraPermissionError ? e.message : 'Fotoğraf açılamadı. Başka bir fotoğraf dene.';
    }
    if (!alive.current) return;
    setProblem(message);
    setBusy(null);
  };

  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <PixelButton label="Kamera" compact busy={busy === 'camera'} disabled={busy === 'library'} onPress={() => void run('camera')} style={{ flex: 1 }} />
        <PixelButton label="Galeri" compact busy={busy === 'library'} disabled={busy === 'camera'} onPress={() => void run('library')} style={{ flex: 1 }} />
      </View>
      {(busy || problem) && (
        <PixelText size={15} accessibilityLiveRegion="polite" color={problem ? '#b3331f' : undefined}>
          {busy ? busyText : problem}
        </PixelText>
      )}
    </View>
  );
}
