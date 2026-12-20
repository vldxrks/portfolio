import { productUrlPath } from '../site-paths'
import { localized, type Localized } from '../i18n/locales'

export const categories = [
  { id: 'sushi', label: localized('Суші', 'Sushi', 'Sushi') },
  { id: 'rolls', label: localized('Роли', 'Rolls', 'Rolki') },
  { id: 'premium', label: localized('Premium', 'Premium rolls', 'Rolki premium') },
  { id: 'classic', label: localized('Традиційні роли', 'Traditional rolls', 'Rolki tradycyjne') },
  { id: 'sets', label: localized('Сети', 'Sushi sets', 'Zestawy sushi') },
  { id: 'pizza', label: localized('Піца', 'All pizza', 'Wszystkie pizze') },
  { id: 'round-pizza', label: localized('Кругла піца', 'Pizza', 'Pizza') },
  { id: 'party', label: localized('Party Combo', 'Party combos', 'Zestawy Party') },
  { id: 'burgers', label: localized('Бургери', 'Burgers', 'Burgery') },
  { id: 'hot', label: localized('Гаряче', 'Hot dishes', 'Dania na ciepło') },
  { id: 'wok', label: localized('WOK', 'Wok', 'Wok') },
  { id: 'soups', label: localized('Супи', 'Soups', 'Zupy') },
  { id: 'salads', label: localized('Салати', 'Salads', 'Sałatki') },
  { id: 'snacks', label: localized('Закуски', 'Sides and snacks', 'Przekąski') },
  { id: 'desserts', label: localized('Десерти', 'Desserts', 'Desery') },
  { id: 'drinks', label: localized('Напої', 'Drinks', 'Napoje') },
  { id: 'soft-drinks', label: localized('Безалкогольні напої', 'Soft drinks', 'Napoje bezalkoholowe') },
  { id: 'sauces', label: localized('Соуси', 'Sauces', 'Sosy') },
  { id: 'merch', label: localized('Мерч і сертифікати', 'Merch and gift vouchers', 'Gadżety i bony podarunkowe') },
  { id: 'new', label: localized('Новинки', 'New on the menu', 'Nowości') },
] as const

export type CategoryId = typeof categories[number]['id']

export const menuLabels = {
  'Хіт': localized('Хіт', 'Popular', 'Hit'),
  'Новинка': localized('Новинка', 'New', 'Nowość'),
  Premium: localized('Premium', 'Premium', 'Premium'),
  'Традиційний': localized('Традиційний', 'Traditional', 'Tradycyjny'),
} as const

export type Product = {
  id: string
  slug: string
  categories: CategoryId[]
  name: Localized
  ingredients: Localized
  description?: Localized
  allergens?: Localized
  weightGrams?: number
  volumeMl?: number
  pieces?: number
  portionText?: Localized
  price: number
  referencePrice?: number
  priceFrom?: boolean
  tags: (keyof typeof menuLabels)[]
  image?: string
  imageVariants?: [width: number, url: string][]
}

const sourceFiles = import.meta.glob<Product[]>('./menu/*.json', { eager: true, import: 'default' })
const featuredOrder = ['nigiri', 'weekly-47', 'salmon-chuka-roll', 'pepperoni-cotto', 'spicy-tuna-kimchi', 'omasu']
const order = new Map(featuredOrder.map((id, index) => [id, index]))
const rank = (product: Product) => order.get(product.id) ?? featuredOrder.length
export const products = Object.values(sourceFiles).flat().sort((a, b) => rank(a) - rank(b))

const bySlug = new Map(products.map(product => [product.slug, product]))

export function findProduct(slug: string) {
  return bySlug.get(slug)
}

export function productPath(product: Product) {
  return productUrlPath(product.slug)
}

export function categoryPath(category: CategoryId) {
  return `/?category=${category}#menu`
}

export const catalogueCheckedOn = '2026-12-19'
