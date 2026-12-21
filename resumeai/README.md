# ResumeAI

Upload a PDF or DOCX resume to review its extracted text and compare its skills with a job description. The Django app runs with SQLite and a rule-based analyzer by default. An API key is needed only when switching on the OpenAI provider.

Resumes are stored privately and served to their owners. The upload service checks size and file format. Analysis runs in a background thread, validates provider output with Pydantic and records status, prompt version and token use. The job matcher runs in Python and reports matched, missing and related skills. Treat scores as estimates for reviewing a resume.

| Dashboard | Job comparison |
| --- | --- |
| ![Resume dashboard](screenshots/dashboard.png) | ![Skill matching results](screenshots/job-match.png) |

## Run locally

```sh
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements-dev.txt
cp .env.example .env
python manage.py migrate
python manage.py runserver
```

Open [localhost:8000](http://127.0.0.1:8000/), register, then upload a resume. For Django admin access, run `python manage.py createsuperuser`.

To use PostgreSQL via Docker, copy `.env.example` to `.env` and run `docker compose up --build`. To switch analyzers, set `AI_PROVIDER=openai`, `AI_API_KEY` and `AI_MODEL` in the server environment.

## API

[Swagger UI](http://127.0.0.1:8000/api/docs/) lists the endpoints. For a first request, get a JWT from `POST /api/v1/auth/token/` using your account credentials. Send it as a bearer token.

| Request | What it does |
| --- | --- |
| `POST /api/v1/resumes/` | Upload a resume in the multipart `file` field. |
| `GET /api/v1/resumes/{id}/analysis/` | Read the analysis status and result. |
| `GET /api/v1/resumes/{id}/history/` | List earlier runs. |
| `POST /api/v1/jobs/` | Save a job description with `title` and `description`. |
| `POST /api/v1/matches/create/` | Compare a `resume` ID with a `vacancy` ID. |

Run `pytest` and `ruff check .` after installing the development requirements.
