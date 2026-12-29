import { addDays, today, type LocalDate } from '../../core/date/localDate';
import type { ResolvedIngredient } from './iconResolver';

/** Raf ömrü tablosuna göre önerilen son tüketim tarihi. */
export const suggestExpiry = (r: Pick<ResolvedIngredient, 'shelfLifeDays'>, from: LocalDate = today()): LocalDate =>
  addDays(from, r.shelfLifeDays);
