import { Text, type TextProps } from 'react-native';

import { colors, fonts } from '../theme';

/** Bu yazı tipleri aynı puntoda sistem yazısından küçük görünür. */
const OPTICAL = 1.25;

interface Props extends TextProps {
  size?: number;
  bold?: boolean;
  color?: string;
}

/** Piksel yazı. Uzun okuma metninde (tarif adımları) sistem yazı tipi kullanılır. */
export function PixelText({ size = 16, bold = false, color = colors.ink, style, ...rest }: Props) {
  return (
    <Text
      maxFontSizeMultiplier={1.5}
      {...rest}
      style={[{ fontFamily: bold ? fonts.bold : fonts.regular, fontSize: Math.round(size * OPTICAL), lineHeight: Math.round(size * 1.35), color }, style]}
    />
  );
}
