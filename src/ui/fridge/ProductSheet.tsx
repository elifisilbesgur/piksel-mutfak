import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { describeDaysLeft, formatShort } from '../../core/date/formatDate';
import { daysLeft, type Product } from '../../data/models/product';
import { categoryOf } from '../../domain/catalog/ingredientCatalog';
import { PixelBox } from '../pixel/PixelBox';
import { PixelButton } from '../pixel/PixelButton';
import { PixelIcon } from '../pixel/PixelIcon';
import { PixelText } from '../pixel/PixelText';
import { colors } from '../theme';

const SOURCE = { ocr: 'etiketten okundu', shelf_life: 'raf ömrü tahmini', manual: 'elle girildi' } as const;

interface Props {
  product: Product | null;
  now: Date;
  onClose: () => void;
  onConsume: (p: Product) => void;
  onDelete: (p: Product) => void;
  onEdit: (p: Product) => void;
}

export function ProductSheet({ product, now, onClose, onConsume, onDelete, onEdit }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={product !== null} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityRole="button" accessibilityLabel="Kapat" />
        {product && (
          <View style={{ width: '100%', maxWidth: 480, alignSelf: 'center', padding: 12, paddingBottom: 12 + insets.bottom }}>
            <PixelBox raised style={{ padding: 18, gap: 16 }}>
              <View style={{ flexDirection: 'row', gap: 16, alignItems: 'center' }}>
                <PixelIcon iconKey={product.iconKey} scale={6} />
                <View style={{ flex: 1, gap: 2 }}>
                  <PixelText size={24} bold accessibilityRole="header">
                    {product.name}
                  </PixelText>
                  <PixelText color={colors.inkSoft}>
                    {[product.quantity && `${product.quantity} ${product.unit ?? 'adet'}`, categoryOf(product.category).label].filter(Boolean).join(', ')}
                  </PixelText>
                  <PixelText size={18} bold style={{ marginTop: 6 }}>
                    {describeDaysLeft(daysLeft(product, now))}
                  </PixelText>
                  <PixelText size={15} color={colors.inkSoft}>
                    {formatShort(product.expiryDate)}, {SOURCE[product.expirySource]}
                  </PixelText>
                </View>
              </View>
              <PixelButton label="Tüketildi" tone="primary" onPress={() => onConsume(product)} />
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <PixelButton label="Düzenle" onPress={() => onEdit(product)} style={{ flex: 1 }} />
                <PixelButton label="Sil" tone="danger" onPress={() => onDelete(product)} style={{ flex: 1 }} />
              </View>
              <PixelButton label="Kapat" compact onPress={onClose} />
            </PixelBox>
          </View>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({ backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(43,43,58,0.55)' } });
