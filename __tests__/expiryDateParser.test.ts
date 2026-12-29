import type { LocalDate } from '../src/core/date/localDate';
import { parseExpiryDates, parseTypedDate } from '../src/services/vision/expiryDateParser';
import { datesFromLabel } from '../src/services/vision/labelReader';
import { toProduceGuess } from '../src/services/vision/produceIdentifier';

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

test('telefonda okunan etiketten tarih çıkar', () => {
  expect(datesFromLabel('PINAR SÜT\nÜT 01.12.2026\nSKT 05.06.2027', now)).toEqual(['2027-06-05']);
  // Etiketler ve tarihler ayrı sütunda okunursa geç olan tarih önce gelir.
  expect(datesFromLabel('ÜT:\nSKT:\n01.12.2026\n05.06.2027', now)[0]).toBe('2027-06-05');
  expect(datesFromLabel('TETT I2.O5.2027 L:4l7', now)).toEqual(['2027-05-12']);
  expect(datesFromLabel('Serin yerde saklayın', now)).toEqual([]);
});

test('sunucu yanıtı doğrulanır', () => {
  expect(toProduceGuess({ names: ['Nane', 'Nane', 3, ' '] })).toEqual({ names: ['Nane'] });
  expect(() => toProduceGuess({})).toThrow();
});
