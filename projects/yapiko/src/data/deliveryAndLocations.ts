import { localized, type Localized } from '../i18n/locales'

export const deliverySources = {
  home: 'https://yapiko.ua/ua/kyiv/',
  delivery: 'https://yapiko.ua/ua/kyiv/shipping-and-payment/',
  restaurant: 'https://yapiko.ua/ua/restaurants/prospekt-berestejs-kij-45/',
  addresses: 'https://yapiko.ua/ua/yak-nas-znayti-3/',
  faq: 'https://yapiko.ua/ua/chasto-zadavaemye-voprosy/',
  districts: 'https://yapiko.ua/ua/kyiv/sushi/rolly/',
  obolon: 'https://yapiko.ua/ua/kyiv/obolon/pizza-italiani/',
  berezniaky: 'https://yapiko.ua/ua/kyiv/levyj-bereg/pizza-italiani/',
  irpin: 'https://yapiko.ua/ua/irpin-and-bucha/',
} as const

export const clarification = localized('Потребує уточнення', 'Check with Yapiko', 'Do potwierdzenia')
export const city = { id: 'kyiv', name: localized('Київ', 'Kyiv', 'Kijów') }
export const callCenter = '2200'
export const deliveryPolicy = {
  hours: '11:00–22:00',
  fromMinutes: 30,
  pickupDiscountPercent: 10,
  payments: [
    localized('Готівкою при отриманні', 'Cash on receipt', 'Gotówką przy odbiorze'),
    localized('QR-кодом при отриманні', 'By QR code on receipt', 'Kodem QR przy odbiorze'),
    localized('Карткою на сайті Yapiko', 'Online by card', 'Kartą na stronie Yapiko'),
  ],
  beforeClosing: localized(
    'Якщо кур’єр не встигає до 23:00, Yapiko може не прийняти замовлення.',
    'Yapiko may decline orders that would arrive after 11 pm.',
    'Yapiko może nie przyjąć zamówienia, jeśli kurier nie zdąży przed 23:00.',
  ),
  addressNote: localized(
    'Час і ціна залежать від адреси. Доставку за межі зони можна уточнити за номером 2200.',
    'Timing and price depend on your address. For delivery outside the listed areas, call 2200.',
    'Czas i cena zależą od adresu. O dostawę poza podane strefy zapytaj pod numerem 2200.',
  ),
}

type Location = {
  id: string
  address: Localized
  area: Localized | null
  hours: string | null
  phone: string | null
  pickup: boolean | null
  restaurant?: boolean
  suburb?: boolean
  source: string
}

export const locations: Location[] = [
  { id: 'beresteyskyi', address: localized('просп. Берестейський, 45', '45 Beresteiskyi Avenue', 'al. Berestejski 45'), area: localized('м. Шулявська', 'Shuliavska metro', 'metro Szulawska'), hours: '11:00–22:00', phone: '+380666202200', pickup: null, restaurant: true, source: deliverySources.restaurant },
  { id: 'mykolaichuka', address: localized('вул. Івана Миколайчука, 15А', '15A Ivana Mykolaichuka Street', 'ul. Iwana Mykołajczuka 15A'), area: localized('Березняки', 'Berezniaky', 'Berezniaki'), hours: null, phone: null, pickup: true, source: deliverySources.addresses },
  { id: 'makiivska', address: localized('вул. Макіївська, 7', '7 Makiivska Street', 'ul. Makiwska 7'), area: localized('Оболонь', 'Obolon', 'Obołoń'), hours: null, phone: null, pickup: true, source: deliverySources.obolon },
  { id: 'fedorova', address: localized('вул. Івана Федорова, 29А', '29A Ivana Fedorova Street', 'ul. Iwana Fedorowa 29A'), area: null, hours: null, phone: null, pickup: null, source: deliverySources.addresses },
  { id: 'raiduzhna', address: localized('вул. Райдужна, 49', '49 Raiduzhna Street', 'ul. Rajdużna 49'), area: null, hours: null, phone: null, pickup: null, source: deliverySources.addresses },
  { id: 'sofiivska', address: localized('Софіївська Борщагівка, вул. Миколи Вінграновського, 40/1', '40/1 Mykoly Vinhranovskoho Street, Sofiivska Borshchahivka', 'ul. Mykoły Winhranowskiego 40/1, Sofijiwska Borszczahiwka'), area: localized('Передмістя Києва', 'Kyiv suburbs', 'Przedmieścia Kijowa'), hours: null, phone: null, pickup: null, suburb: true, source: deliverySources.addresses },
  { id: 'irpin', address: localized('Ірпінь, вул. Мечникова, 32', '32 Mechnykova Street, Irpin', 'ul. Mecznykowa 32, Irpień'), area: localized('Ірпінь та Буча', 'Irpin and Bucha', 'Irpień i Bucza'), hours: '12:00–22:00', phone: null, pickup: true, suburb: true, source: deliverySources.irpin },
]

export const pickupPoints = locations.filter(location => location.pickup === true)

export type Zone = {
  id: string
  name: Localized
  eta: number | null
  minimum: number | null
  fee: number | null
  freeFrom: number | null
  hours: string | null
  locationId: string | null
}

const standardTariff = { eta: 45, minimum: null, fee: 9900, freeFrom: 49900 }
const cityTariff = { ...standardTariff, hours: deliveryPolicy.hours }

// These are dispatch areas labelled by kitchen on the official delivery map.
export const zones: Zone[] = [
  { ...cityTariff, id: 'beresteyskyi', name: localized('Берестейський проспект', 'Beresteiskyi Avenue', 'Aleja Berestejska'), locationId: 'beresteyskyi' },
  { ...cityTariff, id: 'mykolaichuka', name: localized('Миколайчука · Березняки', 'Mykolaichuka · Berezniaky', 'Mykołajczuka · Berezniaki'), locationId: 'mykolaichuka' },
  { ...cityTariff, id: 'makiivska', name: localized('Макіївська · Оболонь', 'Makiivska · Obolon', 'Makiwska · Obołoń'), locationId: 'makiivska' },
  { ...cityTariff, id: 'fedorova', name: localized('Івана Федорова', 'Ivana Fedorova', 'Iwana Fedorowa'), locationId: 'fedorova' },
  { ...cityTariff, id: 'raiduzhna', name: localized('Райдужна', 'Raiduzhna', 'Rajdużna'), locationId: 'raiduzhna' },
  { ...cityTariff, id: 'sofiivska', name: localized('Софіївська Борщагівка', 'Sofiivska Borshchahivka', 'Sofijiwska Borszczahiwka'), locationId: 'sofiivska' },
  { ...standardTariff, id: 'irpin', name: localized('Ірпінь та Буча', 'Irpin and Bucha', 'Irpień i Bucza'), hours: '12:00–22:00', locationId: 'irpin' },
  { id: 'other-suburbs', name: localized('Інші передмістя', 'Other suburbs', 'Pozostałe przedmieścia'), eta: null, minimum: null, fee: null, freeFrom: null, hours: null, locationId: null },
]

export const namedDistricts = [
  localized('Оболонь', 'Obolon', 'Obołoń'), localized('Позняки', 'Pozniaky', 'Pozniaki'), localized('Осокорки', 'Osokorky', 'Osokorki'),
  localized('Поділ', 'Podil', 'Padół'), localized('Печерськ', 'Pechersk', 'Peczersk'), localized('Нивки', 'Nyvky', 'Nywky'),
  localized('Шулявка', 'Shuliavka', 'Szulawka'), localized('Дніпровський район', 'Dniprovskyi District', 'Rejon dnieprowski'),
  localized('Дарницький район', 'Darnytskyi District', 'Rejon darnycki'), localized('Солом’янський район', 'Solomianskyi District', 'Rejon sołomiański'),
  localized('Святошинський район', 'Sviatoshynskyi District', 'Rejon światoszyński'), localized('Шевченківський район', 'Shevchenkivskyi District', 'Rejon szewczenkowski'),
]
