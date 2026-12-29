import { colors } from '../theme';

export type Urgency = 'expired' | 'urgent' | 'soon' | 'fresh';

export const urgencyOf = (days: number): Urgency => (days < 0 ? 'expired' : days <= 1 ? 'urgent' : days <= 3 ? 'soon' : 'fresh');

/** Rozet renkleri; metin kontrastı 4.5:1 üstünde. */
export const urgencyStyle: Record<Urgency, { fill: string; text: string }> = {
  expired: { fill: colors.ink, text: colors.white },
  urgent: { fill: '#c23d29', text: colors.white },
  soon: { fill: colors.butter, text: colors.ink },
  fresh: { fill: colors.white, text: colors.ink },
};

export const badgeText = (days: number): string => (days < 0 ? 'Geçti' : days === 0 ? 'Bugün' : `${days} gün`);
