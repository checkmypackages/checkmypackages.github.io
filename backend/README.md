# Check My Packages backend

FastAPI service backed by PostgreSQL. Package records contain a name, distribution location, optional vendor and optional description. CVE records reference a package and store the CVE ID, first affected version, optional first fixed version and threat level. Versions and threat levels are stored as provided; the API does not compare versions or derive severity.

## Run locally

From this directory, install [uv](https://docs.astral.sh/uv/) and use a running PostgreSQL database:

```sh
uv sync
```

Set `DATABASE_URL` in the environment or a local `.env` file. For example:

```dotenv
DATABASE_URL=postgresql+psycopg://user:password@localhost:5432/checkmypackages
```

Use credentials appropriate for your own database. Create the database separately, then apply the schema and start the API:

```sh
uv run alembic upgrade head
uv run uvicorn backend.app:app --reload
```

The API documentation is available at http://127.0.0.1:8000/docs. The `/packages` and `/cves` endpoints support listing, creating, reading, updating and deleting records. Filter CVEs by package with `GET /cves?package_id=1`. Deleting a package also deletes its CVEs. `/health` reports whether the application is running; it does not check the database.

## Schema changes

The Alembic migration history owns the schema. After changing the SQLAlchemy models, generate and review a migration with `uv run alembic revision --autogenerate -m "describe change"`, then apply it with `uv run alembic upgrade head`. Run migrations as a deployment step before starting a new app version.

Run the API tests with `uv run pytest`. They use SQLite in memory; PostgreSQL is needed to exercise the production database connection and migrations.

## Docker

From the repository root, build the image with:

```sh
docker build -t checkmypackages-backend ./backend
```

Provide a reachable PostgreSQL URL in an environment file named `backend.env`, then apply migrations once as a separate deployment step and start the API:

```sh
docker run --rm --env-file backend.env checkmypackages-backend alembic upgrade head
docker run --rm --env-file backend.env -p 8000:8000 checkmypackages-backend
```

The URL must point to a PostgreSQL host reachable from inside the container; `localhost` inside the container refers to the container itself. The API is available at http://localhost:8000/docs. Migrations are not run automatically at startup.

GitHub Actions runs backend tests and builds the image. Builds on `main` publish `<DOCKERHUB_USERNAME>/checkmypackages-backend:latest` and a commit SHA tag. Pull requests from this repository publish `dev` and `dev-<sha>` tags; fork pull requests build without publishing. Configure the `DOCKERHUB_USERNAME` and `DOCKERHUB_TOKEN` GitHub Actions secrets with access to the backend image repository.
