import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, type StyleProp, type ViewStyle } from 'react-native';

import { colors, PX } from '../theme';
import { PixelBox } from './PixelBox';
import { PixelText } from './PixelText';

interface Props {
  label: string;
  onPress: () => void;
  tone?: 'primary' | 'danger' | 'plain';
  selected?: boolean;
  disabled?: boolean;
  busy?: boolean;
  compact?: boolean;
  icon?: ReactNode;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

const FILL = { primary: colors.butter, danger: colors.tomato, plain: colors.paper } as const;

export function PixelButton({ label, onPress, tone = 'plain', selected, disabled, busy, compact, icon, accessibilityLabel, style }: Props) {
  const off = disabled || busy;
  const fill = selected ? colors.ink : FILL[tone];
  const color = selected || tone === 'danger' ? colors.white : colors.ink;
  return (
    <Pressable
      onPress={onPress}
      disabled={off}
      hitSlop={compact ? 4 : 0}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: !!off, busy: !!busy, ...(selected === undefined ? {} : { selected }) }}
      style={({ pressed }) => [{ opacity: disabled ? 0.45 : 1, transform: [{ translateY: pressed ? PX : 0 }] }, style]}
    >
      <PixelBox
        fill={fill}
        raised={!selected}
        style={{
          minHeight: compact ? 40 : 48,
          paddingVertical: PX * 2,
          paddingHorizontal: compact ? 12 : 16,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
        }}
      >
        {busy ? <ActivityIndicator color={color} /> : icon}
        <PixelText size={compact ? 15 : 17} bold color={color} style={{ textAlign: 'center', flexShrink: 1 }}>
          {label}
        </PixelText>
      </PixelBox>
    </Pressable>
  );
}
