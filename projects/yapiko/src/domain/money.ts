import type { Locale } from '../i18n/locales'

export function money(amount: number, locale: Locale) {
  return new Intl.NumberFormat(locale, {
    style: 'currency', currency: 'UAH', minimumFractionDigits: amount % 100 === 0 ? 0 : 2,
  }).format(amount / 100)
}
