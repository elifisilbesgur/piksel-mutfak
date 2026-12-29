import { router, useIsFocused } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { recipeService } from '../../src/services/container';
import { cookable } from '../../src/services/recipes/recipe';
import { fridgeFingerprint } from '../../src/services/recipes/recipeCache';
import type { RecipeResult } from '../../src/services/recipes/recipeService';
import { useFridge } from '../../src/state/FridgeProvider';
import { PixelBox } from '../../src/ui/pixel/PixelBox';
import { PixelButton } from '../../src/ui/pixel/PixelButton';
import { PixelText } from '../../src/ui/pixel/PixelText';
import { TileWall } from '../../src/ui/pixel/TileWall';
import { RecipeCard } from '../../src/ui/recipes/RecipeCard';
import { colors } from '../../src/ui/theme';

export default function RecipesScreen() {
  const { status, products } = useFridge();
  const insets = useSafeAreaInsets();
  const focused = useIsFocused();
  const [result, setResult] = useState<RecipeResult | null>(null);
  const [loading, setLoading] = useState(false);
  /** Ekrandaki (ya da yolda olan) sonucun ait olduğu buzdolabı. */
  const shownFor = useRef<string | null>(null);
  const requestId = useRef(0);

  const usable = cookable(products);
  const fingerprint = fridgeFingerprint(usable);

  const load = async (force: boolean) => {
    const id = ++requestId.current;
    shownFor.current = fingerprint;
    setLoading(true);
    try {
      const next = await recipeService.getRecipes(products, { force });
      if (id === requestId.current) setResult(next);
    } catch (e) {
      console.error('Tarifler alınamadı:', e);
      if (id === requestId.current) shownFor.current = null;
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  };

  // Sekmeye her girişte: buzdolabı son gösterimden beri değiştiyse yükle.
  useEffect(() => {
    if (focused && status === 'ready' && shownFor.current !== fingerprint) void load(false);
  }, [focused, status, fingerprint]); // eslint-disable-line react-hooks/exhaustive-deps

  const empty = status === 'ready' && usable.length === 0;
  return (
    <View style={{ flex: 1 }}>
      <TileWall />
      <ScrollView contentContainerStyle={{ padding: 14, paddingTop: insets.top + 14, paddingBottom: 32, gap: 14, width: '100%', maxWidth: 720, alignSelf: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <PixelText size={32} bold accessibilityRole="header">
            Tarifler
          </PixelText>
          {!empty && <PixelButton label="Yenile" compact busy={loading} onPress={() => void load(true)} />}
        </View>

        {empty ? (
          <PixelBox style={{ padding: 18, gap: 12 }}>
            <PixelText size={18}>Tarif önermem için dolapta tarihi geçmemiş en az bir ürün olmalı.</PixelText>
            <PixelButton label="+ Ürün ekle" tone="primary" onPress={() => router.push('/add-product')} />
          </PixelBox>
        ) : (
          <>
            {loading && !result && (
              <PixelBox style={{ padding: 24, gap: 12, alignItems: 'center' }}>
                <ActivityIndicator size="large" color={colors.ink} />
                <PixelText style={{ textAlign: 'center' }}>Tarihi yaklaşanlara göre tarif seçiliyor. Bu bir dakikayı bulabilir.</PixelText>
              </PixelBox>
            )}
            {result?.notice && (
              <PixelBox fill="#fdf0c8">
                <PixelText accessibilityLiveRegion="polite">{result.notice} Şimdilik telefondaki tarifleri gösteriyorum.</PixelText>
              </PixelBox>
            )}
            {!loading && !result && status === 'ready' && <PixelText>Tarifler yüklenemedi. Yenile düğmesiyle tekrar dene.</PixelText>}
            {result?.recipes.map((r) => (
              <RecipeCard key={r.id + r.title} recipe={r} />
            ))}
          </>
        )}
      </ScrollView>
    </View>
  );
}
