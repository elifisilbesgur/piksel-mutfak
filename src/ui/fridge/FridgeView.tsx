import { View } from 'react-native';

import type { Product } from '../../data/models/product';
import { PixelBox } from '../pixel/PixelBox';
import { PixelText } from '../pixel/PixelText';
import { colors, PX } from '../theme';
import { FridgeItem } from './FridgeItem';

const CRISPER = new Set(['vegetable', 'fruit', 'herb']);

/** Bölmeler; ilk eşleşen kazanır. */
const COMPARTMENTS: { key: string; label: string; fill: string; minShelves: number; has: (p: Product) => boolean }[] = [
  { key: 'freezer', label: 'Buzluk', fill: colors.freezer, minShelves: 1, has: (p) => p.category === 'frozen' },
  { key: 'crisper', label: 'Sebzelik', fill: colors.crisper, minShelves: 1, has: (p) => CRISPER.has(p.category) },
  { key: 'shelves', label: 'Raflar', fill: colors.interior, minShelves: 2, has: () => true },
];
const ORDER = ['freezer', 'shelves', 'crisper'];

function Shelf({ items, columns, now, onSelect }: { items: Product[]; columns: number; now: Date; onSelect: (p: Product) => void }) {
  return (
    <View>
      <View style={{ flexDirection: 'row', minHeight: items.length ? 116 : 56, paddingHorizontal: 4 }}>
        {Array.from({ length: columns }, (_, i) => {
          const p = items[i];
          return p ? <FridgeItem key={p.id} product={p} now={now} onPress={() => onSelect(p)} /> : <View key={i} style={{ flex: 1 }} />;
        })}
      </View>
      <View style={{ height: PX, backgroundColor: colors.white }} />
      <View style={{ height: PX * 2, backgroundColor: colors.shelf }} />
      <View style={{ height: PX, backgroundColor: colors.mintDark, opacity: 0.45 }} />
    </View>
  );
}

export function FridgeView({ products, now, columns, onSelect }: { products: Product[]; now: Date; columns: number; onSelect: (p: Product) => void }) {
  const groups = new Map<string, Product[]>(COMPARTMENTS.map((c) => [c.key, []]));
  for (const p of products) groups.get(COMPARTMENTS.find((c) => c.has(p))!.key)!.push(p);

  return (
    <View>
      <PixelBox fill={colors.mint} raised style={{ padding: PX * 5, gap: PX * 4 }}>
        {ORDER.map((key) => {
          const c = COMPARTMENTS.find((x) => x.key === key)!;
          const items = groups.get(key)!;
          const shelves = Math.max(c.minShelves, Math.ceil(items.length / columns));
          return (
            <PixelBox key={key} fill={c.fill} style={{ padding: PX }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 10, paddingTop: 6 }}>
                <PixelText size={15} bold accessibilityRole="header">
                  {c.label}
                </PixelText>
                <PixelText size={15} color={colors.inkSoft}>
                  {items.length ? `${items.length} ürün` : 'boş'}
                </PixelText>
              </View>
              {Array.from({ length: shelves }, (_, i) => (
                <Shelf key={i} items={items.slice(i * columns, (i + 1) * columns)} columns={columns} now={now} onSelect={onSelect} />
              ))}
            </PixelBox>
          );
        })}
      </PixelBox>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 28 }}>
        <View style={{ width: 36, height: 12, backgroundColor: colors.ink }} />
        <View style={{ width: 36, height: 12, backgroundColor: colors.ink }} />
      </View>
    </View>
  );
}
