import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, PX } from '../theme';

interface Props {
  fill?: string;
  border?: string;
  /** Üstte ışık, altta gölge şeridi. */
  raised?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

/** Köşeleri çentikli piksel çerçeve. */
export function PixelBox({ fill = colors.paper, border = colors.ink, raised = false, style, children }: Props) {
  return (
    <View style={[styles.box, style]}>
      <View style={[styles.layer, { left: PX, right: PX, top: 0, bottom: 0, backgroundColor: border }]} />
      <View style={[styles.layer, { left: 0, right: 0, top: PX, bottom: PX, backgroundColor: border }]} />
      <View style={[styles.layer, { left: PX, right: PX, top: PX, bottom: PX, backgroundColor: fill }]} />
      {raised && (
        <>
          <View style={[styles.layer, { left: PX, right: PX, top: PX, height: PX, backgroundColor: 'rgba(255,255,255,0.45)' }]} />
          <View style={[styles.layer, { left: PX, right: PX, bottom: PX, height: PX, backgroundColor: 'rgba(43,43,58,0.22)' }]} />
        </>
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { padding: PX * 4 },
  layer: { position: 'absolute', pointerEvents: 'none' },
});
