import { useState } from 'react';
import { View } from 'react-native';

import { describeDaysLeft, formatNumeric } from '../../core/date/formatDate';
import { addDays, diffDays, today, type LocalDate } from '../../core/date/localDate';
import { parseTypedDate } from '../../services/vision/expiryDateParser';
import { PixelButton } from '../pixel/PixelButton';
import { PixelInput } from '../pixel/PixelInput';
import { PixelText } from '../pixel/PixelText';
import { colors } from '../theme';

interface Props {
  value: LocalDate | null;
  /** Yazılan metin geçersizse null gelir. */
  onChange: (d: LocalDate | null) => void;
}

export function DateField({ value, onChange }: Props) {
  // Kullanıcı yazarken ham metin; dışarıdan yeni değer gelince (öneri, OCR) metin ona döner.
  const [draft, setDraft] = useState<string | null>(null);
  const [lastValue, setLastValue] = useState(value);
  if (value !== lastValue) {
    setLastValue(value);
    if (value && (draft === null || parseTypedDate(draft) !== value)) setDraft(null);
  }
  const text = draft ?? (value ? formatNumeric(value) : '');
  const invalid = text !== '' && !value;

  const step = (n: number) => {
    setDraft(null);
    onChange(addDays(value ?? today(), n));
  };

  return (
    <View style={{ gap: 6 }}>
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
        <PixelButton label="-1" compact accessibilityLabel="Bir gün geri" onPress={() => step(-1)} />
        <View style={{ flex: 1 }}>
          <PixelInput
            value={text}
            onChangeText={(t) => {
              setDraft(t);
              onChange(parseTypedDate(t));
            }}
            onBlur={() => value && setDraft(null)}
            placeholder="GG.AA.YYYY"
            keyboardType="numbers-and-punctuation"
            maxLength={10}
            invalid={invalid}
            accessibilityLabel="Son kullanma tarihi, gün nokta ay nokta yıl"
            style={{ textAlign: 'center' }}
          />
        </View>
        <PixelButton label="+1" compact accessibilityLabel="Bir gün ileri" onPress={() => step(1)} />
      </View>
      <PixelText size={15} color={invalid ? '#b3331f' : colors.inkSoft} style={{ textAlign: 'center' }} accessibilityLiveRegion="polite">
        {invalid ? 'Tarihi 05.03.2027 gibi yaz.' : value ? describeDaysLeft(diffDays(today(), value)) : 'Tarih seçilmedi'}
      </PixelText>
    </View>
  );
}
