import { Pressable, View } from 'react-native';

import { describeDaysLeft } from '../../core/date/formatDate';
import { daysLeft, type Product } from '../../data/models/product';
import { PixelIcon } from '../pixel/PixelIcon';
import { PixelText } from '../pixel/PixelText';
import { AlertMark } from './AlertMark';
import { badgeText, urgencyOf, urgencyStyle } from './urgency';

export function FridgeItem({ product, now, onPress }: { product: Product; now: Date; onPress: () => void }) {
  const days = daysLeft(product, now);
  const urgency = urgencyOf(days);
  const badge = urgencyStyle[urgency];
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${product.name}, ${describeDaysLeft(days)}`}
      style={({ pressed }) => ({ flex: 1, alignItems: 'center', justifyContent: 'flex-end', paddingTop: 12, transform: [{ translateY: pressed ? 3 : 0 }] })}
    >
      <PixelText size={13} numberOfLines={2} style={{ textAlign: 'center', paddingHorizontal: 2, marginBottom: 6 }}>
        {product.name}
      </PixelText>
      <View>
        <PixelIcon iconKey={product.iconKey} scale={3} style={{ opacity: urgency === 'expired' ? 0.5 : 1 }} />
        {urgency !== 'fresh' && (
          <View style={{ position: 'absolute', top: -6, right: -9 }}>
            <AlertMark color={urgency === 'soon' ? '#b5651d' : badge.fill} />
          </View>
        )}
      </View>
      <View style={{ backgroundColor: badge.fill, paddingHorizontal: 6, paddingVertical: 1, marginTop: 3, minWidth: 48 }}>
        <PixelText size={13} bold color={badge.text} style={{ textAlign: 'center' }}>
          {badgeText(days)}
        </PixelText>
      </View>
    </Pressable>
  );
}
