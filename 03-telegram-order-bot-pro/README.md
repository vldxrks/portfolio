# Telegram Order Bot

The bot collects service requests through an inline-keyboard form. A customer selects a service, enters a budget and deadline, then reviews the request before submitting it. SQLite stores the order and its status.

Admins can filter orders by status, open individual requests, export CSV files and send broadcasts to registered users. The bot tells the customer when an admin changes their order status.

## Run locally

Use Python 3.12. Create a bot with [@BotFather](https://t.me/BotFather) and get the numeric Telegram IDs for the users who will administer it.

```sh
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
cp .env.example .env
```

Set `BOT_TOKEN` and `ADMIN_IDS` in `.env`. Separate multiple admin IDs with commas. `DB_PATH` defaults to `orders.db`, and `THROTTLE_SECONDS` defaults to 0.7 seconds per user.

```sh
python bot.py
```

Run `pytest -q` to test the SQLite data layer without connecting to Telegram.

## Commands

| Command | Action |
| --- | --- |
| `/start` | Register with the bot and see the main actions. |
| `/order` | Open the order form. |
| `/my` | See your orders and cancel a pending request. |
| `/cancel` | Exit the current form. |
| `/whoami` | See your Telegram ID and role. |
| `/admin` | Open the admin panel. Requires an ID listed in `ADMIN_IDS`. |

`bot.py` starts polling and configures logging. The conversation handlers live in `handlers/`, the SQLite code and service list are in `database.py`, and the tests are in `tests/test_database.py`.
