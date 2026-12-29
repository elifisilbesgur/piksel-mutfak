import { router, useLocalSearchParams } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { formatShort } from '../src/core/date/formatDate';
import { addDays, diffDays, today, type LocalDate } from '../src/core/date/localDate';
import type { ExpirySource, Product } from '../src/data/models/product';
import { resolveIngredient, suggestIngredients } from '../src/domain/catalog/iconResolver';
import { categoryOf } from '../src/domain/catalog/ingredientCatalog';
import { suggestExpiry } from '../src/domain/catalog/shelfLife';
import { visionService } from '../src/services/container';
import { useFridge } from '../src/state/FridgeProvider';
import { DateField } from '../src/ui/add/DateField';
import { PhotoReader } from '../src/ui/add/PhotoReader';
import { PixelBox } from '../src/ui/pixel/PixelBox';
import { PixelButton } from '../src/ui/pixel/PixelButton';
import { PixelIcon } from '../src/ui/pixel/PixelIcon';
import { PixelInput } from '../src/ui/pixel/PixelInput';
import { PixelText } from '../src/ui/pixel/PixelText';
import { TileWall } from '../src/ui/pixel/TileWall';
import { colors } from '../src/ui/theme';

type Mode = 'shelf' | 'label' | 'manual';
const MODES: { key: Mode; label: string }[] = [
  { key: 'shelf', label: 'Raf ömrü' },
  { key: 'label', label: 'Etiketi oku' },
  { key: 'manual', label: 'Elle gir' },
];
const UNITS = ['adet', 'g', 'kg', 'ml', 'l', 'demet', 'paket'];
const QUICK_DAYS = [1, 3, 7, 14, 30];

export default function AddProductScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { status, products } = useFridge();
  const editing = id ? products.find((p) => p.id === id) : undefined;
  // Derin bağlantıyla açılınca ürünler yüklenmeden form kurulmasın.
  if (id && status === 'loading') return null;
  return <ProductForm key={editing?.id ?? 'new'} editing={editing} />;
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <PixelBox raised style={{ padding: 16, gap: 12 }}>
      <PixelText size={18} bold accessibilityRole="header">
        {title}
      </PixelText>
      {children}
    </PixelBox>
  );
}

const parseQuantity = (s: string): number | null | undefined => {
  if (!s.trim()) return null;
  const n = Number(s.replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? n : undefined;
};

function ProductForm({ editing }: { editing: Product | undefined }) {
  const { add, update } = useFridge();
  const insets = useSafeAreaInsets();
  const [name, setName] = useState(editing?.name ?? '');
  const [mode, setMode] = useState<Mode>(editing ? 'manual' : 'shelf');
  const [date, setDate] = useState<LocalDate | null>(editing?.expiryDate ?? null);
  const [source, setSource] = useState<ExpirySource>(editing?.expirySource ?? 'shelf_life');
  const [quantity, setQuantity] = useState(editing?.quantity ? String(editing.quantity).replace('.', ',') : '');
  const [unit, setUnit] = useState(editing?.unit ?? 'adet');
  const [guesses, setGuesses] = useState<string[]>([]);
  const [readDates, setReadDates] = useState<LocalDate[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const trimmed = name.trim();
  const resolved = resolveIngredient(trimmed);
  const suggestions = trimmed && resolved.label !== trimmed ? suggestIngredients(trimmed, 6) : [];
  const amount = parseQuantity(quantity);

  const chooseDate = (d: LocalDate | null, from: ExpirySource) => {
    setDate(d);
    setSource(from);
    setError(null);
  };
  /** Tarih hâlâ tahminse yeni ada göre yenilenir; okunan/elle girilen tarihe dokunulmaz. */
  const changeName = (next: string) => {
    setName(next);
    setError(null);
    if (source === 'shelf_life' && !editing) setDate(next.trim() ? suggestExpiry(resolveIngredient(next)) : null);
  };

  const save = async () => {
    if (!trimmed) return setError('Ürünün adını yaz.');
    if (!date) return setError('Son kullanma tarihini seç.');
    if (amount === undefined) return setError('Miktarı sayı olarak yaz ya da boş bırak.');
    setSaving(true);
    try {
      // Adı değişmeyen üründe ekleme anında sabitlenen ikon korunur.
      const identity = editing && editing.name === trimmed ? editing : resolved;
      const input = {
        name: trimmed,
        normalizedName: identity.normalizedName,
        catalogId: identity.catalogId,
        category: identity.category,
        iconKey: identity.iconKey,
        quantity: amount,
        unit: amount === null ? null : unit,
        expiryDate: date,
        expirySource: source,
        note: editing?.note ?? null,
      };
      await (editing ? update(editing.id, input) : add(input));
      if (router.canGoBack()) router.back();
      else router.replace('/');
    } catch (e) {
      console.error(e);
      setError('Kaydedilemedi. Tekrar dene.');
      setSaving(false);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <TileWall />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ padding: 14, paddingTop: (Platform.OS === 'ios' ? 0 : insets.top) + 14, paddingBottom: 24, gap: 14, width: '100%', maxWidth: 560, alignSelf: 'center' }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <PixelText size={28} bold accessibilityRole="header">
              {editing ? 'Ürünü düzenle' : 'Ürün ekle'}
            </PixelText>
            <PixelButton label="Vazgeç" compact onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
          </View>

          <Section title="Ne ekliyorsun?">
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <PixelIcon iconKey={resolved.iconKey} scale={4} style={{ opacity: trimmed ? 1 : 0.4 }} />
              <View style={{ flex: 1, gap: 4 }}>
                <PixelInput value={name} onChangeText={changeName} placeholder="Örneğin maydanoz" accessibilityLabel="Ürün adı" maxLength={60} autoCorrect={false} />
                {trimmed !== '' && (
                  <PixelText size={14} color={colors.inkSoft}>
                    {categoryOf(resolved.category).label}
                  </PixelText>
                )}
              </View>
            </View>
            {suggestions.length > 0 && (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                {suggestions.map((i) => (
                  <Pressable
                    key={i.id}
                    onPress={() => changeName(i.label)}
                    accessibilityRole="button"
                    style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, paddingHorizontal: 8, backgroundColor: colors.interior }}
                  >
                    <PixelIcon iconKey={i.icon} scale={2} />
                    <PixelText size={15}>{i.label}</PixelText>
                  </Pressable>
                ))}
              </View>
            )}
            <PixelText size={15}>Adını bilmiyorsan fotoğrafından tanıyayım:</PixelText>
            <PhotoReader
              busyText="Ürüne bakıyorum..."
              onImage={async (image) => {
                const { names } = await visionService.identifyProduce(image);
                setGuesses(names);
                return names.length ? null : 'Ürünü tanıyamadım. Adını yazabilirsin.';
              }}
            />
            {guesses.length > 0 && (
              <View style={{ gap: 6 }}>
                <PixelText size={15} bold>
                  Hangisi?
                </PixelText>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {guesses.map((g) => (
                    <PixelButton
                      key={g}
                      label={g}
                      compact
                      tone="primary"
                      onPress={() => {
                        changeName(g);
                        setGuesses([]);
                      }}
                    />
                  ))}
                </View>
              </View>
            )}
          </Section>

          <Section title="Son kullanma tarihi">
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {MODES.map((m) => (
                <PixelButton key={m.key} label={m.label} compact selected={mode === m.key} onPress={() => setMode(m.key)} style={{ flexGrow: 1 }} />
              ))}
            </View>

            {mode === 'shelf' &&
              (trimmed ? (
                <View style={{ gap: 8 }}>
                  <PixelText>
                    {resolved.label ?? categoryOf(resolved.category).label} dolapta yaklaşık {resolved.shelfLifeDays} gün dayanır.
                  </PixelText>
                  {date !== suggestExpiry(resolved) && (
                    <PixelButton label={`${formatShort(suggestExpiry(resolved))} tarihini kullan`} compact tone="primary" onPress={() => chooseDate(suggestExpiry(resolved), 'shelf_life')} />
                  )}
                </View>
              ) : (
                <PixelText>Ürünün adını yazınca tahmini tarihi ben önereceğim.</PixelText>
              ))}

            {mode === 'label' && (
              <View style={{ gap: 10 }}>
                {visionService.canReadLabels ? (
                  <>
                    <PixelText>Paketin tarih yazan yerini yakından çek.</PixelText>
                    <PhotoReader
                      busyText="Tarihi okuyorum..."
                      onImage={async (image) => {
                        setReadDates([]);
                        const dates = await visionService.readExpiry(image);
                        setReadDates(dates);
                        return dates.length ? null : 'Tarihi okuyamadım. Daha yakından ve ışıkta çek ya da elle gir.';
                      }}
                    />
                  </>
                ) : (
                  <PixelText>Etiket okuma bu önizlemede yok, telefona kurulan sürümde çalışır. Tarihi aşağıya yazabilirsin.</PixelText>
                )}
                {readDates.length > 0 && (
                  <View style={{ gap: 8 }}>
                    <PixelText bold>Okuduğum tarih doğru mu?</PixelText>
                    {readDates.map((d, i) => (
                      <PixelButton
                        key={d}
                        label={source === 'ocr' && date === d ? `${formatShort(d)} seçildi` : `Evet, ${formatShort(d)}`}
                        tone={i === 0 ? 'primary' : 'plain'}
                        selected={source === 'ocr' && date === d}
                        onPress={() => chooseDate(d, 'ocr')}
                      />
                    ))}
                    <PixelText size={14} color={colors.inkSoft}>
                      Yanlışsa aşağıdaki alandan düzelt.
                    </PixelText>
                  </View>
                )}
              </View>
            )}

            {mode === 'manual' && (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {QUICK_DAYS.map((n) => (
                  <PixelButton key={n} label={`${n} gün`} compact selected={date !== null && diffDays(today(), date) === n} onPress={() => chooseDate(addDays(today(), n), 'manual')} />
                ))}
              </View>
            )}

            <DateField value={date} onChange={(d) => chooseDate(d, 'manual')} />
          </Section>

          <Section title="Miktar (istersen)">
            <PixelInput value={quantity} onChangeText={setQuantity} placeholder="Örneğin 2" keyboardType="decimal-pad" maxLength={7} accessibilityLabel="Miktar" invalid={amount === undefined} />
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {UNITS.map((u) => (
                <PixelButton key={u} label={u} compact selected={unit === u} onPress={() => setUnit(u)} />
              ))}
            </View>
          </Section>
        </ScrollView>

        <View style={{ padding: 14, paddingBottom: 14 + insets.bottom, gap: 8, backgroundColor: colors.paper, borderTopWidth: 3, borderTopColor: colors.ink }}>
          {error && (
            <PixelText color="#b3331f" accessibilityRole="alert">
              {error}
            </PixelText>
          )}
          <PixelButton label={editing ? 'Değişiklikleri kaydet' : 'Dolaba koy'} tone="primary" busy={saving} onPress={() => void save()} style={{ width: '100%', maxWidth: 532, alignSelf: 'center' }} />
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
