import type { LocalDate } from '../src/core/date/localDate';
import { toExpiryReading, toProduceGuess } from '../src/services/vision/cloudVisionService';
import { parseExpiryDates, parseTypedDate } from '../src/services/vision/expiryDateParser';

const now = '2026-12-29' as LocalDate;
const first = (s: string) => parseExpiryDates(s, now)[0]?.date;

test.each([
  ['SKT: 12.05.2027', '2027-05-12'],
  ['12/05/27', '2027-05-12'],
  ['TETT 12 05 2027', '2027-05-12'],
  ['2027-05-12', '2027-05-12'],
  ['12 MAYIS 2027', '2027-05-12'],
  ['12 Ağustos 2027', '2027-08-12'],
  ['EXP 12MAY27', '2027-05-12'],
  ['Şubat 2028', '2028-02-29'],
  ['TETT: 02/2027', '2027-02-28'],
  ['SKT 120527', '2027-05-12'],
  ['12/2027', '2027-12-31'],
])('%s → %s', (text, date) => expect(first(text)).toBe(date));

test('üretim tarihi değil son kullanma tarihi seçilir', () => {
  expect(first('ÜT: 01.12.2026 SKT: 01.06.2027')).toBe('2027-06-01');
  expect(first('SKT 01.06.2027\nÜretim 01.12.2026')).toBe('2027-06-01');
  expect(first('01.12.2026 / 01.06.2027')).toBe('2027-06-01');
});

test('geçersiz ve akıl dışı tarihler elenir', () => {
  expect(parseExpiryDates('30.02.2027', now)).toEqual([]);
  expect(parseExpiryDates('SKT 12.05.2077', now)).toEqual([]);
  expect(parseExpiryDates('Parti no 8690504', now)).toEqual([]);
  expect(parseExpiryDates('', now)).toEqual([]);
});

test('elle yazılan tarih', () => {
  expect(parseTypedDate('5.3.2027')).toBe('2027-03-05');
  expect(parseTypedDate('31.02.2027')).toBeNull();
  expect(parseTypedDate('yarın')).toBeNull();
});

test('sunucu yanıtı doğrulanır', () => {
  const y = new Date().getFullYear() + 1;
  expect(toExpiryReading({ rawText: `ÜT 01.01.${y - 1} SKT 05.06.${y}`, expiryDate: `${y}-06-06`, productName: ' Süt ' })).toEqual({
    dates: [`${y}-06-05`, `${y}-06-06`],
    productName: 'Süt',
  });
  expect(toExpiryReading({ rawText: '', expiryDate: 'bozuk', productName: null })).toEqual({ dates: [], productName: null });
  expect(() => toExpiryReading({})).toThrow();
  expect(toProduceGuess({ names: ['Nane', 'Nane', 3, ' '] })).toEqual({ names: ['Nane'] });
});
