# SlotFlow

SlotFlow is a Flask app for booking meeting rooms. Search by room or filter by floor, capacity and equipment. Pick a time from today through the day after tomorrow. The app holds the slot for 15 minutes while you confirm it.

SQLite allows one active booking per room, date and time slot. The partial unique index covers pending holds and confirmed bookings. Requests that read or change bookings release expired holds. Customers can cancel a confirmed booking up to 30 minutes before it starts.

The admin dashboard shows occupancy, active holds and a booking feed. Only admins can use its API. The app calculates booking prices from the hourly rate. Payments and email notifications are outside this prototype.

## Run locally

Use Python 3.10 or later. Run these commands from `slotflow/`.

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
cp .env.example .env
```

Set `SECRET_KEY`, `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env`. Use a random session key and a password of your choice. Load the variables into your shell, then initialize the database and start Flask.

```sh
set -a
. ./.env
set +a
flask --app app init-db
PORT=5001 python app.py
```

Open [localhost:5001](http://127.0.0.1:5001/). Port 5001 avoids a conflict with AirPlay Receiver on macOS. On Windows, activate the environment with `.venv\Scripts\Activate.ps1` and set the configuration with PowerShell's `$env:` variables before running Flask.

`init-db` seeds four rooms and creates an admin if both admin variables are present. To add an admin or reset an admin password, use `flask --app app create-admin --email you@example.com --password 'your-password'`. Sign in and open `/admin`.

| Variable | Purpose |
| --- | --- |
| `DATABASE_PATH` | SQLite location. Defaults to `slotflow.db`, relative to the current folder. |
| `HOLD_MINUTES` | Hold duration. Defaults to 15. |
| `PORT` | Local server port. Defaults to 5000. |
| `SECRET_KEY` | Flask session signing key. |

## API

The API returns JSON. Signed-in requests use the Flask session cookie.

| Method and path | Purpose |
| --- | --- |
| `POST /api/register`, `POST /api/login`, `POST /api/logout` | Create an account, sign in or sign out. |
| `GET /api/me` | Read the current session. |
| `GET /api/rooms` | List rooms and available slots across three days. |
| `POST /api/bookings` | Hold a slot. Send `room_id`, `day` (0 to 2) and `slot`. |
| `GET /api/bookings/mine` | List your active bookings. |
| `POST /api/bookings/<id>/confirm`, `POST /api/bookings/<id>/cancel` | Confirm or cancel your booking. |
| `GET /api/admin/overview?status=&q=` | Read the admin dashboard with optional status and search filters. |

Run `python smoke_test.py` to check the booking flow, expiry, duplicate holds and admin access against a temporary database.

## Credits

The storefront layout follows a SlotFlow design preview. The Flask app, database and booking logic were written for this project. The room photos in `static/img/` come from outside the project. Use your own photos or check their licensing before reusing them.
