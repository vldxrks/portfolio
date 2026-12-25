# Vlad's Portfolio

I'm Vlad Rukasov, a software engineering student in Kyiv. I work mainly in Python. This repository contains my web apps and Telegram bot, with setup instructions in each project folder.

[Portfolio website](https://vldxrks.github.io/my-website/)

## Featured project

**ENF** is a Django clothing storefront with a searchable catalog, stock by size, a shopping cart and an account area with order history. HTMX updates the catalog and cart in place. The checkout code integrates Stripe and Heleket.

[Source repository](https://github.com/vldxrks/enf) · [Architecture and local setup](docs/enf.md) · [Screenshots](#enf)

## Projects

| Project | What it does |
| --- | --- |
| [ENF](https://github.com/vldxrks/enf) | Browse and filter a clothing catalog, select a size and add items to a cart. |
| [Yapiko storefront](projects/yapiko/) | Search a Kyiv restaurant menu, open any of its 230 product pages and try the demo checkout. [Open the live demo](https://vldxrks.github.io/portfolio/yapiko/). |
| [SlotFlow](slotflow/) | Book a meeting room. A 15-minute hold reserves the slot while you confirm. The Flask app also has an admin dashboard. |
| [ResumeAI](resumeai/) | Upload a PDF or DOCX resume, review the analysis and compare its skills with a job description. Built with Django and Django REST Framework. |
| [Telegram Order Bot](03-telegram-order-bot-pro/) | Collect service requests in Telegram. Admins can change order status, notify customers and export orders to CSV. |

Questions about a project? [Find me on GitHub](https://github.com/vldxrks).

## Project screenshots

### ENF

Catalog, product details and cart from a local run of the Django app with sample data. [Architecture and local setup](docs/enf.md)

| Catalog | Product details |
| --- | --- |
| ![ENF clothing catalog with filters and a product grid](docs/screenshots/enf-catalog.jpg) | ![ENF product page with size selection and stock availability](docs/screenshots/enf-product.jpg) |

![ENF shopping cart with a selected clothing item](docs/screenshots/enf-cart.jpg)

### Yapiko storefront

A product page with ingredients, price, quantity selector and the add-to-cart action. [Live demo](https://vldxrks.github.io/portfolio/yapiko/)

![Yapiko demo storefront showing a sushi product](docs/screenshots/yapiko-product.jpg)

### SlotFlow

Room booking with date, available time slots and reservation details. [Project documentation](slotflow/)

![SlotFlow meeting room and booking form](docs/screenshots/slotflow-booking.jpg)

### ResumeAI

The upload entry point and the analysis report for a sample resume. [Project documentation](resumeai/)

| Landing page | Resume analysis |
| --- | --- |
| ![ResumeAI landing page](resumeai/screenshots/landing.png) | ![Analysis of an uploaded resume](resumeai/screenshots/resume-analysis.png) |

### Telegram Order Bot

Customer confirmation and admin notification produced by the real bot handlers for a sample request. The image shows the messages in a local test view. [Project documentation](03-telegram-order-bot-pro/)

![Order confirmation and admin notification from a local bot run](docs/screenshots/telegram-order-bot-local.jpg)

### Portfolio website

The projects section of the personal site, with ENF featured first. [Open the portfolio website](https://vldxrks.github.io/my-website/#projects)

![Vlad's portfolio showing the featured ENF project above the project grid](docs/screenshots/portfolio-website.jpg)
