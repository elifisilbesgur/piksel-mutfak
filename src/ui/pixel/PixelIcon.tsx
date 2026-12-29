import { Image, type ImageStyle, type StyleProp } from 'react-native';

import { catalog, categoryOf } from '../../domain/catalog/ingredientCatalog';
import { iconRegistry } from './iconRegistry';

const FALLBACK = categoryOf(catalog.defaultCategory).fallbackIcon;

interface Props {
  iconKey: string;
  /** Ekran boyutu = 16 × scale; tam kat olduğu için pikseller bulanıklaşmaz. */
  scale?: 2 | 3 | 4 | 6;
  style?: StyleProp<ImageStyle>;
}

/** Süs öğesi: ad her zaman yanında yazdığı için ekran okuyucuya kapalı. */
export function PixelIcon({ iconKey, scale = 3, style }: Props) {
  const size = 16 * scale;
  return (
    <Image
      source={iconRegistry[iconKey] ?? iconRegistry[FALLBACK]!}
      style={[{ width: size, height: size }, style]}
      resizeMode="contain"
      fadeDuration={0}
      accessible={false}
      aria-hidden
    />
  );
}
