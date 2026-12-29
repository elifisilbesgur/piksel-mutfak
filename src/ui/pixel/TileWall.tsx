import { StyleSheet, View } from 'react-native';

import { colors } from '../theme';

const ROWS = 40;

/** Mutfak duvarı: yatay fayans derzleri. */
export function TileWall() {
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.wall, overflow: 'hidden', pointerEvents: 'none' }]}>
      {Array.from({ length: ROWS }, (_, i) => (
        <View key={i} style={{ height: 48, borderBottomWidth: 3, borderColor: colors.wallTile, flexDirection: 'row' }}>
          {Array.from({ length: 24 }, (_, j) => (
            <View key={j} style={{ width: 72, marginLeft: j === 0 && i % 2 ? -36 : 0, borderRightWidth: 3, borderColor: colors.wallTile }} />
          ))}
        </View>
      ))}
    </View>
  );
}
