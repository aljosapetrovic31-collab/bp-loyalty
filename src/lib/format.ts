import type { Lang } from './i18n';

const localeFor = (lang: Lang) => (lang === 'sr' ? 'sr-Latn-RS' : 'en-US');

export function formatRsd(amount: number, lang: Lang): string {
  const n = new Intl.NumberFormat(localeFor(lang), { maximumFractionDigits: 0 }).format(amount);
  return `${n} RSD`;
}

export function formatPoints(points: number, lang: Lang): string {
  return new Intl.NumberFormat(localeFor(lang), { maximumFractionDigits: 0 }).format(points);
}

export function formatDateTime(iso: string, lang: Lang): string {
  const d = new Date(iso);
  return new Intl.DateTimeFormat(localeFor(lang), {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(d);
}

export const REWARD_THRESHOLD = 10_000;

export function progressToNextReward(points: number) {
  const remainder = points % REWARD_THRESHOLD;
  const toNext = REWARD_THRESHOLD - remainder;
  const fraction = remainder / REWARD_THRESHOLD;
  return { toNext, fraction };
}
