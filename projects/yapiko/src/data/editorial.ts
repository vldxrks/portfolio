import { localized } from '../i18n/locales'

export const editorial = {
  hero: localized('Японська кухня й піца в Києві', 'Japanese food and pizza in Kyiv', 'Kuchnia japońska i pizza w Kijowie'),
  manifestoLabel: localized('Про Yapiko', 'About Yapiko', 'O Yapiko'),
  manifesto: [
    localized('Роли на двох.', 'Rolls for two.', 'Rolki dla dwojga.'),
    localized('Сети на компанію.', 'Sets to share.', 'Zestawy do podziału.'),
  ],
  manifestoBody: localized(
    'У київському меню Yapiko є роли, сети, вок і піца. Перевірте склад страв і знайдіть зручну точку самовивозу.',
    'Yapiko’s Kyiv menu includes rolls, sushi sets, wok dishes and pizza. Check the ingredients and find a pickup spot that suits you.',
    'W kijowskim menu Yapiko są rolki, zestawy sushi, dania z woka i pizza. Sprawdź skład i wybierz dogodny punkt odbioru.',
  ),
  flagship: localized('Сети на компанію', 'Sets to share', 'Zestawy do podziału'),
  craft: localized('Що в меню', 'What’s on the menu', 'Co jest w menu'),
  drops: localized('Пропозиції Yapiko', 'Yapiko offers', 'Oferty Yapiko'),
  deliveryTime: localized('Час доставки', 'Delivery time', 'Czas dostawy'),
  deliveryCost: localized('Вартість доставки', 'Delivery fee', 'Koszt dostawy'),
  share: localized('Поділитися', 'Share', 'Udostępnij'),
}

export const flagship = ['wakabe', 'omasu']

export const craftStories = [
  { image: 'craft-salmon', title: localized('Лосось', 'Salmon', 'Łosoś'), body: localized('Лосось є в суші, ролах і сеті Омасу.', 'Find salmon in nigiri, rolls and the Omasu set.', 'Łososia znajdziesz w nigiri, rolkach i zestawie Omasu.') },
  { image: 'craft-rice', title: localized('Нігірі', 'Nigiri', 'Nigiri'), body: localized('Рис із скибкою риби або тигровою креветкою.', 'A small portion of rice topped with fish or a tiger prawn.', 'Porcja ryżu z plastrem ryby lub krewetką tygrysią.') },
  { image: 'craft-sauce', title: localized('Соуси', 'Sauces', 'Sosy'), body: localized('Унагі до ролів, горіховий до чуки, спайсі додає гостроти.', 'Unagi for rolls, nut sauce for chuka salad, and spicy sauce for a kick.', 'Unagi do rolek, orzechowy do sałatki chuka, a pikantny dla ostrości.') },
  { image: 'craft-box', title: localized('Пакування', 'Packaging', 'Opakowanie'), body: localized('Для доставки Yapiko додає пакет. Піцу привозять у коробці.', 'Yapiko bags delivery orders. Pizza comes in a box.', 'Yapiko dodaje torbę do zamówienia z dostawą. Pizza przyjeżdża w pudełku.') },
]
