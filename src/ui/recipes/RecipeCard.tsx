import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { resolveIngredient } from '../../domain/catalog/iconResolver';
import type { Recipe } from '../../services/recipes/recipe';
import { PixelBox } from '../pixel/PixelBox';
import { PixelIcon } from '../pixel/PixelIcon';
import { PixelText } from '../pixel/PixelText';
import { colors, PX } from '../theme';

function Ingredient({ name, missing }: { name: string; missing?: boolean }) {
  return (
    <View style={[styles.chip, missing && styles.missing]}>
      <PixelIcon iconKey={resolveIngredient(name).iconKey} scale={2} style={{ opacity: missing ? 0.55 : 1 }} />
      <PixelText size={14} style={{ flexShrink: 1 }}>
        {name}
      </PixelText>
    </View>
  );
}

export function RecipeCard({ recipe }: { recipe: Recipe }) {
  const [open, setOpen] = useState(false);
  return (
    <PixelBox raised style={{ padding: 0 }}>
      <Pressable
        onPress={() => setOpen((o) => !o)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={`${recipe.title}, ${recipe.minutes} dakika. ${open ? 'Tarifi kapat' : 'Tarifi aç'}`}
        style={{ padding: 16, gap: 8 }}
      >
        <PixelText size={22} bold>
          {recipe.title}
        </PixelText>
        <Text style={styles.body}>{recipe.summary}</Text>
        <PixelText size={15} color={colors.inkSoft}>
          {recipe.minutes} dakika, {recipe.servings} kişilik
        </PixelText>
        <View style={styles.chips}>
          {recipe.usedIngredients.map((n) => (
            <Ingredient key={n} name={n} />
          ))}
        </View>
        {recipe.missingIngredients.length > 0 && (
          <>
            <PixelText size={15} bold style={{ marginTop: 4 }}>
              Eksik olanlar
            </PixelText>
            <View style={styles.chips}>
              {recipe.missingIngredients.map((n) => (
                <Ingredient key={n} name={n} missing />
              ))}
            </View>
          </>
        )}
        <PixelText size={16} bold color={colors.leaf} style={{ marginTop: 4 }}>
          {open ? 'Tarifi kapat' : 'Tarifi aç'}
        </PixelText>
      </Pressable>
      {open && (
        <View style={styles.steps}>
          {recipe.steps.map((s, i) => (
            <View key={i} style={{ flexDirection: 'row', gap: 12 }}>
              <PixelText size={20} bold style={{ width: 22, textAlign: 'right' }}>
                {i + 1}
              </PixelText>
              <Text style={[styles.body, { flex: 1 }]}>{s}</Text>
            </View>
          ))}
        </View>
      )}
    </PixelBox>
  );
}

const styles = StyleSheet.create({
  body: { fontSize: 16, lineHeight: 23, color: colors.ink },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.crisper, paddingRight: 8, paddingLeft: 4, paddingVertical: 3, maxWidth: '100%' },
  missing: { backgroundColor: '#ece8df' },
  steps: { margin: PX, marginTop: 0, padding: 16, gap: 14, backgroundColor: colors.interior, borderTopWidth: PX, borderTopColor: colors.shelf },
});
