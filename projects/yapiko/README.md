# Yapiko Kyiv

Демонстраційний проєкт для портфоліо з київським меню Yapiko. Замовлення залишаються в браузері. Щоб замовити їжу, відкрийте офіційний сайт Yapiko.

https://vldxrks.github.io/portfolio/yapiko/

## Запуск

Потрібен Node.js 20.19+ або 22.12+.

```sh
npm ci
npm run dev
```

Команди `npm run build` і `npm run preview` збирають і відкривають статичну версію сайту. Змінні середовища для демо не потрібні.

## Каталог

Знімок [київського каталогу Yapiko](https://yapiko.ua/ua/kyiv/) від **19.12.2026** містить 230 унікальних позицій, зібраних зі сторінок розділів та їхньої пагінації. Дані розділено між JSON-файлами у `src/data/menu/`. Повторювані позиції мають один запис і можуть бути доступні в кількох розділах.

Назви, ціни, позначки й порції звірено з київським каталогом. Склад узято з карток страв, а рекламні формулювання замінено переліком інгредієнтів. У 16 товарів, для яких склад мав би значення, джерело його не публікує. Склад шопера не вказано. Для змінних порцій показано базову ціну. Остаточні ціни, наявність і параметри замовлення перевіряйте на сайті Yapiko. Фото завантажуються з офіційного каталогу. Якщо файл недоступний, картка показує заглушку.

Мови сайту: українська, англійська й польська. Українська відкривається за замовчуванням. Вибрана мова зберігається в браузері.

## Доставка

У зонах зі стандартним тарифом доставка коштує 99 грн для замовлень до 499 грн. Від 499 грн вона безплатна. Орієнтир на карті складає 45 хвилин, на загальній сторінці доставки вказано від 30 хвилин. [Доставка й оплата Yapiko](https://yapiko.ua/ua/kyiv/shipping-and-payment/)

Самовивіз звичайних позицій розраховується зі знижкою 10%. Мінімальна сума для конкретної адреси та умови поза підтвердженими зонами потребують уточнення. [Адреси Yapiko](https://yapiko.ua/ua/yak-nas-znayti-3/)

Для тестового оформлення можна ввести номер `+380501234567`. Після підтвердження демо кошик очищається.

## Шрифти

Clash Display і General Sans підключено локально. Для кирилиці використовується Manrope. [Clash Display](https://www.fontshare.com/fonts/clash-display) · [General Sans](https://www.fontshare.com/fonts/general-sans) · [Ліцензія Fontshare](https://www.fontshare.com/licenses/itf-ffl)

## Логотип і прев’ю

Повний логотип і компактний знак узято з [офіційної шапки Yapiko](https://yapiko.ua/ua/kyiv/).
Вихідні SVG збережено у `public/brand/`. Компонент `BrandLogo` змінює колір
без змін векторних контурів. Favicon, Apple Touch Icon та Open Graph зображення
створено з цих самих SVG.

Під час публікації задайте `YAPIKO_PUBLIC_URL` як повну адресу проєкту з підпапкою.
Збірка використає її для абсолютної адреси Open Graph зображення.

## Безпека

`npm test` перевіряє валідацію демоформи. Production-збірка створює
`dist/_headers` для Netlify, а `npm run preview` віддає такі самі HTTP-заголовки.
Деталі наведено у [звіті аудиту](docs/security-audit.md).

## Публікація в наявному портфоліо на GitHub Pages

Використовуйте Node.js 22. Збережіть вихідний код проєкту в окремій папці,
наприклад `projects/yapiko/`. Скопіюйте файли цього проєкту без його каталогу
`.git/`, `node_modules/` і попередньої збірки `dist/`.

Збирайте з повною адресою, за якою демо буде доступне. Для репозиторію
`portfolio` і підпапки `yapiko` це `https://USERNAME.github.io/portfolio/yapiko/`.
Для власного домену приклад адреси має вигляд `https://example.com/yapiko/`.
Збірка використовує цю адресу для шляхів до файлів, маршрутів і SEO.

Виконайте з кореня репозиторію портфоліо. Замініть `USERNAME` і `dist-portfolio`
своїм іменем користувача та папкою, яку вже публікує портфоліо.

```sh
npm ci --prefix projects/yapiko
YAPIKO_PUBLIC_URL=https://USERNAME.github.io/portfolio/yapiko/ npm run build --prefix projects/yapiko
mkdir -p dist-portfolio/yapiko
cp -R projects/yapiko/dist/. dist-portfolio/yapiko/
```

- **GitHub Actions.** Додайте ці кроки до наявного процесу після збірки портфоліо
  та перед `actions/upload-pages-artifact`. Завантажуйте весь артефакт портфоліо
  з новою підпапкою `yapiko/`. Якщо workflow вже налаштований, використовуйте
  його джерело публікації. [Налаштування джерела GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- **Публікація з гілки.** Якщо Pages уже читає корінь гілки або папку `docs/`,
  додайте `yapiko/` саме туди. Наприклад, для джерела `docs/` замініть
  `dist-portfolio` у командах на `docs`. Комітьте лише файли підпапки проєкту.
- **Посилання з портфоліо.** Додайте посилання на `./yapiko/` з головної або
  використовуйте повну адресу проєкту з будь-якої вкладеної сторінки.

Локально можна перевірити підпапку до вибору публічної адреси:

```sh
YAPIKO_BASE_PATH=/portfolio/yapiko/ npm run build
YAPIKO_BASE_PATH=/portfolio/yapiko/ npm run preview
```

Відкрийте `/portfolio/yapiko/menu/sushi-losos/`. Публічна збірка містить
окремий `index.html` для кожної позиції, тому пряме посилання працює без
SPA-редиректів. Під час локального тесту з одним `YAPIKO_BASE_PATH` сторінки
мають `noindex`.

## Публікація на Netlify

Підключіть репозиторій до Netlify. Якщо проєкт лежить у монорепозиторії,
виберіть його папку як Base directory. `netlify.toml` задає Node.js 22,
команду `npm run build` і папку публікації `dist`. Додайте
`YAPIKO_PUBLIC_URL` із повною адресою застосунку. Для окремого сайту це
адреса домену з кінцевим `/`. Netlify використовує `dist/_headers` та
`dist/404.html`. [Документація Netlify про заголовки](https://docs.netlify.com/manage/routing/headers/) · [Документація Netlify про 404](https://docs.netlify.com/manage/routing/redirects/redirect-options/#custom-404-page-handling)

## SEO та 404

- Збірка додає українські title, description та Open Graph до HTML кожної
  позиції. Сторінка оновлює ці поля під час перемикання мови. З
  `YAPIKO_PUBLIC_URL` збірка також додає canonical і `sitemap.xml`.
- Google читає `robots.txt` лише в корені хоста. Для підпапки у портфоліо
  залиште наявний кореневий файл та за потреби додайте до нього рядок
  `Sitemap:` з абсолютною адресою карти Yapiko або подайте карту окремо.
  [Документація Google про robots.txt](https://developers.google.com/crawling/docs/robots-txt/create-robots-txt)
- Якщо Yapiko публікується окремим сайтом, хостинг може використовувати
  згенерований `404.html` із кореня артефакту. При вбудовуванні в підпапку
  прямі запити до відсутніх URL обробляє коренева сторінка 404 портфоліо.
  Можна додати на неї посилання на `yapiko/#menu`. [Документація GitHub Pages про 404](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-custom-404-page-for-your-github-pages-site)
- На GitHub Pages збірка застосовує сумісну частину CSP і політику
  реферера через HTML. HTTP-заголовки з `_headers` застосовує Netlify.
