import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, View } from 'react-native';

import { colors } from '../theme';

const P = 3;
/** 5×7 piksel ünlem baloncuğu. */
const SHAPE = ['.###.', '##!##', '##!##', '##!##', '#####', '##!##', '.###.'];

/** Tarihi yaklaşan ürünün üstünde zıplayan uyarı. Hareket azaltma açıksa sabit durur. */
export function AlertMark({ color = colors.tomato }: { color?: string }) {
  const [hop] = useState(() => new Animated.Value(0));

  useEffect(() => {
    let loop: Animated.CompositeAnimation | undefined;
    let alive = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((reduced) => {
      if (reduced || !alive) return;
      const step = (toValue: number) => Animated.timing(hop, { toValue, duration: 420, easing: (t) => Math.floor(t * 2) / 2, useNativeDriver: true });
      loop = Animated.loop(Animated.sequence([step(-P * 2), step(0), Animated.delay(900)]));
      loop.start();
    });
    return () => {
      alive = false;
      loop?.stop();
    };
  }, [hop]);

  return (
    <Animated.View style={{ transform: [{ translateY: hop }], pointerEvents: 'none' }}>
      {SHAPE.map((row, y) => (
        <View key={y} style={{ flexDirection: 'row' }}>
          {[...row].map((ch, x) => (
            <View key={x} style={{ width: P, height: P, backgroundColor: ch === '#' ? color : ch === '!' ? colors.white : 'transparent' }} />
          ))}
        </View>
      ))}
    </Animated.View>
  );
}
