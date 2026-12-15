# U.S. States

A web application for browsing U.S. state and county populations. It imports the supplied dataset into PostgreSQL and serves it through a React interface and an Express API.

## Stack

- pnpm workspace with separate `apps/web` and `apps/api` packages
- React 19, Vite, TanStack Query, Tailwind CSS, and Zod
- Node.js 24, Express, TypeORM, Zod, and Swagger UI
- PostgreSQL 17
- ESLint, Prettier, Vitest, and Docker Compose

Node.js 24 or newer and pnpm 10.15.0 are required.

## Endpoints

| Method | Path                    | Purpose                                                   |
| ------ | ----------------------- | --------------------------------------------------------- |
| `GET`  | `/health`               | Process liveness. Does not check PostgreSQL.              |
| `GET`  | `/ready`                | Ready when PostgreSQL is reachable and state data exists. |
| `GET`  | `/api/states`           | One page of states.                                       |
| `GET`  | `/api/state/:stateName` | One state, whole-state totals, and one page of counties.  |
| `GET`  | `/api/swagger`          | Swagger UI.                                               |
| `GET`  | `/docs`                 | Swagger UI at the original documentation path.            |
| `GET`  | `/docs/openapi.json`    | OpenAPI 3.1 document generated from the runtime schemas.  |

`GET /api/states` accepts `page` (default `1`) and `pageSize` (default `20`, maximum `100`). Each item has `state`, `population`, and `counties`.

`GET /api/state/:stateName` accepts the same paging query. `pageSize` defaults to `50` and is also limited to `100`. The state name is matched without case sensitivity and may contain spaces. The response includes the stored state name, recorded population, county count, county population total, `populationMatch`, the requested county page, and pagination.

Pagination contains:

- `hasNextPage`
- `page`
- `pageSize`
- `totalItems`
- `totalPages`

`hasNextPage` is true when `page` is less than `totalPages`.

Errors use `code`, `message`, and `requestId`. Invalid input is `400`, an unknown state is `404`, an unavailable database is `503`, and an unexpected failure is `500`.

## Run with Docker

Create the env files from the examples and set the Compose database name, user, and password in the root `.env`:

```bash
cp .env.example .env
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
```

Compose publishes the API on port `3001` and the web app on port `5173`. Set these values before building:

```bash
# apps/api/.env
API_PORT=3001
CORS_ORIGINS=http://localhost:5173

# apps/web/.env
VITE_API_BASE_URL=http://localhost:3001/api
```

`VITE_API_BASE_URL` is baked into the web image at build time. Compose overrides `DATABASE_URL` so the API container uses the `postgres` service while `apps/api/.env` can still point at localhost for a host process.

```bash
docker compose up --build
```

- Web: http://localhost:5173
- Swagger: http://localhost:3001/api/swagger
- PostgreSQL on the host: `localhost:5434`

`docker compose down` stops the containers and keeps the database volume.

## Run without Docker

Start PostgreSQL 17 and create the database named in `apps/api/.env`. Point `DATABASE_URL` at that server. The example files use API port `3000`:

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
pnpm install
pnpm --filter api build
pnpm --filter api db:migrate
pnpm --filter api db:import
pnpm start
```

`pnpm start` runs the API and the Vite dev server together.

- Web: http://localhost:5173
- API: http://localhost:3000
- Swagger: http://localhost:3000/api/swagger

`CORS_ORIGINS` must include the web origin, which is `http://localhost:5173` in the example.
