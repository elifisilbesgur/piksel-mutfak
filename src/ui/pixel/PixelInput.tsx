import { TextInput, type TextInputProps } from 'react-native';

import { colors, fonts } from '../theme';
import { PixelBox } from './PixelBox';

interface Props extends Omit<TextInputProps, 'ref'> {
  invalid?: boolean;
}

export function PixelInput({ invalid = false, style, ...rest }: Props) {
  return (
    <PixelBox fill={colors.white} border={invalid ? colors.tomato : colors.ink} style={{ padding: 6 }}>
      <TextInput
        placeholderTextColor="#73738a"
        maxFontSizeMultiplier={1.5}
        {...rest}
        style={[{ fontFamily: fonts.regular, fontSize: 23, position: 'relative', color: colors.ink, minHeight: 38, paddingHorizontal: 8, paddingVertical: 4 }, style]}
      />
    </PixelBox>
  );
}
