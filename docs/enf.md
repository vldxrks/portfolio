# ENF

ENF is a Django storefront for a clothing catalog. Shoppers can filter products by category, color, price and size, check stock, and add a size to their cart. Registered customers can open checkout and review their orders.

[Source code](https://github.com/vldxrks/enf) · [Storefront screenshots](../README.md#enf)

## Architecture

| Django app | Responsibility |
| --- | --- |
| `main` | Catalog, search and filters, product photos, sizes and stock |
| `cart` | Session and account carts, quantities and totals |
| `users` | Registration, sign-in, profile and order history |
| `orders` | Checkout form and order records |
| `payment` | Stripe and Heleket payment sessions, callbacks and webhooks |

Django renders the storefront. HTMX loads catalog and cart fragments, Alpine.js handles client-side interactions, and Tailwind styles the pages. The repository uses PostgreSQL and includes a Docker Compose configuration with Gunicorn and Nginx.

## Run locally

Create a local PostgreSQL database and a user with access to it. Clone the source and create a virtual environment.

```sh
git clone https://github.com/vldxrks/enf.git
cd enf
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
```

Create an `.env` file in the source directory. Use a local secret key and the connection details for your PostgreSQL database.

```dotenv
SECRET_KEY=<local-django-secret>
POSTGRES_DB=enf
POSTGRES_USER=enf
POSTGRES_PASSWORD=<local-database-password>
POSTGRES_HOST=127.0.0.1
POSTGRES_PORT=5432
```

```sh
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

Open [Django admin](http://127.0.0.1:8000/admin/) and add a category, a product with a photo, and a product size with stock. In a fresh browser session, open the [customer sign-in page](http://127.0.0.1:8000/users/login/) first so Django sets the cookie the cart uses for CSRF protection. Then open the [storefront](http://127.0.0.1:8000/), select the category, open the product, choose an available size and add it to the cart.

Stripe uses `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET`. Heleket uses `HELEKET_API_KEY` and `HELEKET_SECRET_KEY`. Use the providers' test credentials for payment integration testing. Browsing the catalog and adding an item to the cart work without payment credentials.

## Screenshot walkthrough

The screenshots were captured from ENF running locally with sample products and stock. The walkthrough covers browsing, size selection and adding a product to the cart.

1. [Catalog](screenshots/enf-catalog.jpg) shows product photos, prices and the filter control.
2. [Product details](screenshots/enf-product.jpg) shows the selected size and how an out-of-stock size appears.
3. [Cart](screenshots/enf-cart.jpg) shows the selected item and its quantity and subtotal.
