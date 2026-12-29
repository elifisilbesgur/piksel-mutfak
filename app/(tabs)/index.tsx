import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { daysLeft, type Product } from '../../src/data/models/product';
import { useFridge } from '../../src/state/FridgeProvider';
import { FridgeView } from '../../src/ui/fridge/FridgeView';
import { ProductSheet } from '../../src/ui/fridge/ProductSheet';
import { PixelBox } from '../../src/ui/pixel/PixelBox';
import { PixelButton } from '../../src/ui/pixel/PixelButton';
import { PixelText } from '../../src/ui/pixel/PixelText';
import { TileWall } from '../../src/ui/pixel/TileWall';
import { colors } from '../../src/ui/theme';

const UNDO_MS = 6000;

function headline(products: Product[], now: Date): string {
  if (products.length === 0) return 'Dolap boş. İlk ürününü ekle.';
  const days = products.map((p) => daysLeft(p, now));
  const expired = days.filter((d) => d < 0).length;
  const soon = days.filter((d) => d >= 0 && d <= 3).length;
  if (expired && soon) return `${expired} ürünün tarihi geçti, ${soon} ürün 3 gün içinde bitmeli.`;
  if (expired) return `${expired} ürünün tarihi geçti.`;
  if (soon) return `${soon} ürün 3 gün içinde bitmeli.`;
  return 'Her şey taze, acelen yok.';
}

export default function FridgeScreen() {
  const { status, products, now, setStatus, reload } = useFridge();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [undo, setUndo] = useState<{ product: Product; text: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!undo) return;
    const t = setTimeout(() => setUndo(null), UNDO_MS);
    return () => clearTimeout(t);
  }, [undo]);

  const finish = async (product: Product, next: 'consumed' | 'deleted' | 'active') => {
    setSelectedId(null);
    setError(null);
    try {
      await setStatus(product.id, next);
      setUndo(next === 'active' ? null : { product, text: `${product.name} ${next === 'consumed' ? 'tüketildi' : 'silindi'}.` });
    } catch (e) {
      console.error(e);
      setError(`${product.name} güncellenemedi. Tekrar dene.`);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <TileWall />
      <ScrollView
        contentContainerStyle={{ padding: 14, paddingTop: insets.top + 14, paddingBottom: 110, gap: 14, width: '100%', maxWidth: 720, alignSelf: 'center' }}
      >
        <View style={{ gap: 2 }}>
          <PixelText size={32} bold accessibilityRole="header">
            Piksel Mutfak
          </PixelText>
          {status === 'ready' && <PixelText size={17}>{headline(products, now)}</PixelText>}
        </View>
        {error && (
          <PixelBox fill="#fbe0da">
            <PixelText accessibilityRole="alert">{error}</PixelText>
          </PixelBox>
        )}
        {status === 'loading' && <ActivityIndicator size="large" color={colors.ink} style={{ marginTop: 80 }} />}
        {status === 'error' && (
          <PixelBox style={{ gap: 12, padding: 18 }}>
            <PixelText accessibilityRole="alert">Buzdolabı açılamadı. Ürünlerin telefonda duruyor, yeniden dene.</PixelText>
            <PixelButton label="Yeniden dene" tone="primary" onPress={() => void reload()} />
          </PixelBox>
        )}
        {status === 'ready' && (
          <FridgeView products={products} now={now} columns={Math.min(7, Math.max(3, Math.floor((Math.min(width, 720) - 64) / 78)))} onSelect={(p) => setSelectedId(p.id)} />
        )}
      </ScrollView>

      <View style={{ position: 'absolute', left: 14, right: 14, bottom: 14, gap: 10, alignItems: 'flex-end', pointerEvents: 'box-none' }}>
        {undo && (
          <PixelBox fill={colors.ink} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, alignSelf: 'stretch' }}>
            <PixelText color={colors.white} style={{ flex: 1 }} accessibilityLiveRegion="polite">
              {undo.text}
            </PixelText>
            <PixelButton label="Geri al" compact tone="primary" onPress={() => void finish(undo.product, 'active')} />
          </PixelBox>
        )}
        <PixelButton label="+ Ürün ekle" tone="primary" onPress={() => router.push('/add-product')} />
      </View>

      <ProductSheet
        product={products.find((p) => p.id === selectedId) ?? null}
        now={now}
        onClose={() => setSelectedId(null)}
        onConsume={(p) => void finish(p, 'consumed')}
        onDelete={(p) => void finish(p, 'deleted')}
        onEdit={(p) => {
          setSelectedId(null);
          router.push({ pathname: '/add-product', params: { id: p.id } });
        }}
      />
    </View>
  );
}
