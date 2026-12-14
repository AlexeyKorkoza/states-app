# U.S. States Application Specification

## 1. Document Status

- Status: Draft for review
- Date: 2026-12-13
- Method: Specification-Driven Development
- Scope: React web application, Express API, PostgreSQL database, and containerized local deployment

This specification is the source of truth for the initial implementation. Implementation planning and coding begin only after this document is approved.

## 2. Purpose

Build a shippable web application that imports the supplied U.S. state and county population data into PostgreSQL and exposes it through a React user interface and a Node.js/Express API.

The application must let users:

- Browse a scrollable, paginated list of U.S. states.
- Select a state and inspect its state and county population details.
- Highlight and unhighlight states.
- Browse only highlighted states in a second list.
- Filter the second list by state name.
- See whether the sum of county populations matches the independently recorded state population.

The dataset contains 51 state-level records: the 50 states and the District of Columbia.

## 3. Goals

- Meet all functional requirements of the assignment.
- Preserve the supplied API route contract.
- Use clear, testable frontend and backend boundaries.
- Provide deterministic database migration and data import.
- Support one-command startup through Docker Compose.
- Provide strict typing, linting, formatting, unit tests, and CI-ready quality commands.
- Document the live API through Swagger UI and OpenAPI.

## 4. Non-Goals

The initial version does not include:

- Editing state or county populations.
- A county-editing modal or mutation API.
- Persistent highlighted-state selections.
- Authentication or authorization.
- Browser end-to-end tests.
- PostgreSQL or API/database integration tests.
- OpenAPI client/server code generation.
- A shared DTO workspace package.
- State abbreviations or other metadata absent from the source data.

State and county populations remain independently stored so a future county-editing feature can update a county without overwriting the recorded state population.

## 5. Technology Decisions

### 5.1 Workspace

- pnpm workspaces
- TypeScript with strict compiler settings
- Separate deployable applications in one monorepo

### 5.2 Web

- React with functional components and hooks
- Vite
- TanStack Query
- Tailwind CSS
- shadcn/ui
- Zod at external data boundaries
- Vitest
- React Testing Library
- user-event

### 5.3 API

- Node.js
- Express
- TypeScript
- TypeORM
- PostgreSQL
- Zod
- Zod-to-OpenAPI integration
- Swagger UI
- Vitest

The API uses plain Express organized with NestJS-style modules, controllers, services, repositories, DTOs, and dependency injection. It does not use the NestJS runtime or decorator container.

### 5.4 Tooling

- ESLint flat configuration
- Prettier
- Husky
- lint-staged
- Docker and Docker Compose

## 6. Repository Architecture

The repository will contain:

- `apps/web`: React application.
- `apps/api`: Express application and all database-owned artifacts.
- Root workspace configuration and cross-application quality commands.
- Docker Compose configuration for the web app, API, database, migrations, and import.

Database entities, migrations, repositories, importer code, and source JSON belong to `apps/api`. PostgreSQL runs as a separate service and stores data in a named persistent volume.

No shared workspace package is required for the initial two-endpoint contract. The web application treats the HTTP API as an external boundary and validates responses.

## 7. Web Architecture

The web application uses feature-oriented modules.

### 7.1 Application Layer

The application layer owns:

- Root providers.
- TanStack Query client configuration.
- Error boundaries.
- Global styles and responsive page shell.

### 7.2 States Feature

The states feature owns:

- State List #1.
- Highlighted State List #2.
- Search input and filtering.
- State detail panel.
- State and county query hooks.
- Selected-state state.
- Highlighted-state state.
- API response mapping.
- Feature-specific types and tests.

### 7.3 Shared Layer

The shared layer owns:

- Configured API client utilities.
- Generic formatting utilities.
- Reusable shadcn/ui primitives.
- Generic query and error presentation utilities.

Generic UI components must not contain state-domain behavior.

### 7.4 State Ownership

- TanStack Query owns remote server state, pagination, caching, retries, and request cancellation.
- A focused React provider and reducer own selected-state and highlighted-state UI state.
- Highlight selections exist only in memory and reset on page refresh.
- List #2 is derived from highlighted states and then filtered locally.

## 8. API Architecture

The API follows NestJS-style organization while using plain Express.

### 8.1 State Module

The state module contains:

- Route registration.
- State controller.
- State service.
- Repository contract.
- TypeORM repository implementation.
- Request and response schemas.
- DTOs inferred from Zod schemas.
- Entity-to-DTO mappers.

### 8.2 Responsibilities

- Routes connect HTTP paths and middleware to controller methods.
- Controllers translate HTTP requests and responses only.
- Services implement state-list and state-detail use cases.
- Repositories isolate TypeORM and PostgreSQL queries.
- Mappers create explicit public DTOs.
- TypeORM entities must never be serialized directly as API responses.

Dependencies use lightweight constructor injection. The design must not reproduce a general-purpose dependency-injection framework.

### 8.3 Core Infrastructure

Core API infrastructure contains:

- Environment configuration and validation.
- Express application bootstrap.
- Structured logging.
- Request identifiers.
- Security middleware.
- Error classes and centralized error handling.
- Health and readiness checks.
- Graceful shutdown.
- OpenAPI generation and Swagger UI.

## 9. PostgreSQL Data Model

Application tables use PostgreSQL's `public` schema.

### 9.1 `states`

| Column       | Type      | Constraints                                | Meaning                                 |
| ------------ | --------- | ------------------------------------------ | --------------------------------------- |
| `id`         | `integer` | Generated identity, primary key            | Internal relational identity            |
| `name`       | `text`    | Required, unique, non-empty after trimming | Canonical source state name             |
| `population` | `integer` | Required, non-negative                     | Independently recorded state population |

`states.population` is imported from `USA-states.json`. It must never be derived from counties or automatically synchronized with county rows.

### 9.2 `counties`

| Column       | Type      | Constraints                         | Meaning                                  |
| ------------ | --------- | ----------------------------------- | ---------------------------------------- |
| `id`         | `integer` | Generated identity, primary key     | Internal relational identity             |
| `state_id`   | `integer` | Required foreign key to `states.id` | Owning state                             |
| `name`       | `text`    | Required, non-empty after trimming  | Canonical source county name             |
| `population` | `integer` | Required, non-negative              | Independently recorded county population |

Additional constraints:

- `(state_id, name)` is unique.
- `state_id` uses `ON UPDATE RESTRICT`.
- `state_id` uses `ON DELETE CASCADE`.
- The composite unique index supports county lookups by state; no redundant standalone `state_id` index is required for this dataset.

### 9.3 Derived Values

The following values are computed and are not stored:

- County count: number of county rows for a state.
- County population total: sum of county population values for a state.
- Population match: exact comparison of the county population total with `states.population`.

PostgreSQL returns a sum of `integer` values as `bigint`. The API must convert the result only after verifying that it is a safe JavaScript integer.

### 9.4 Intentionally Omitted Columns

- Stored county count.
- Stored county population total.
- Population match flag.
- State abbreviation.
- Highlight status.
- Generic creation and update timestamps.

## 10. Data Import

The supplied JSON is included as immutable API seed input.

The importer must:

- Run as an explicit API-owned command.
- Use one database transaction.
- Be idempotent.
- Validate the top-level state-list JSON.
- Require exactly one county-detail file for every state.
- Reject missing or unexpected state-to-file relationships.
- Reject malformed or negative population values.
- Reject leading or trailing whitespace in names.
- Reject state-name duplicates case-insensitively.
- Reject county-name duplicates within a state case-insensitively.
- Verify that the source-declared county count equals the number of county rows in the corresponding detail file.
- Upsert state records and replace each state's county set atomically.
- Roll back all changes when validation or persistence fails.

A county population sum that differs from its state population is valid source data. The importer must preserve the difference because reporting it is an application requirement.

## 11. API Contract

All responses use JSON. The public data routes preserve the supplied paths:

- `GET /states`
- `GET /state/:stateName`

### 11.1 Pagination

Both collections use page-number pagination.

Pagination metadata contains:

- Current page.
- Page size.
- Total items.
- Total pages.
- Whether a next page exists.
- Whether a previous page exists.

Rules:

- Page and page size must be positive integers.
- Invalid values return `400`.
- A valid page beyond the available data returns an empty collection with accurate metadata.
- Stable ordering uses the display name and then internal ID.

### 11.2 List States

`GET /states?page=1&pageSize=20`

- Default page: 1.
- Default page size: 20.
- Maximum page size: 100.
- Sort order: state name ascending, then ID.

Each item contains:

- `state`
- `population`
- Derived numeric `counties`
- Absolute `detail` URL

The `detail` URL is generated from validated public API configuration. The web application must use this returned URL instead of constructing a state-detail route.

### 11.3 State Detail

`GET /state/:stateName?page=1&pageSize=50`

- Default page: 1.
- Default county page size: 50.
- Maximum page size: 100.
- County sort order: county name ascending, then ID.
- The route accepts names emitted by detail URLs, including spaces represented by `+` or percent encoding.
- Lookup is case-insensitive and returns the canonical stored name.

The response contains:

- State name.
- Recorded state population.
- Derived county count across all county rows.
- County population total across all county rows.
- Exact population-match boolean.
- Requested page of counties.
- County pagination metadata.

Each county item contains:

- County name.
- County population.

Whole-state aggregates must cover every county, not only the requested page.

### 11.4 Health Endpoints

- `GET /health`: process liveness without a database dependency.
- `GET /ready`: database connectivity and required domain-data readiness.

### 11.5 Errors

The stable error envelope contains:

- Machine-readable error code.
- Safe human-readable message.
- Request identifier.

Status mapping:

- Invalid input: `400`.
- Unknown state: `404`.
- Temporarily unavailable database: `503`.
- Unexpected error: `500`.

Production responses must not expose stack traces, SQL, or internal exception details.

## 12. Swagger and OpenAPI

Zod schemas are the single source for:

- Query validation.
- Route parameter validation.
- Response DTO types.
- Error response types.
- OpenAPI schemas.

The API exposes:

- Swagger UI at `/docs`.
- OpenAPI JSON at `/docs/openapi.json`.

Swagger must document:

- Every data and health route.
- Pagination defaults and limits.
- Request validation.
- Successful response examples.
- Error responses.

The OpenAPI document is generated in memory. Generated documentation artifacts must not be committed.

## 13. User Interface

### 13.1 Desktop Layout

The main desktop view uses three columns:

1. Compact State List #1.
2. Search input above compact State List #2.
3. Wider state detail panel.

Both list areas use bounded heights so scrolling is required. The detail summary remains visible while county rows scroll independently.

### 13.2 Responsive Layout

On tablet and mobile, areas stack in this order:

1. State List #1.
2. Search input.
3. State List #2.
4. Detail panel.

State-list areas remain height-bounded on smaller screens.

The UI design is provisional and may be refined after implementation review without changing the approved functional behavior.

## 14. Interaction Requirements

### 14.1 Selection

- Single-clicking a state selects it and loads its first detail/county page.
- Pressing `Enter` on a focused state performs the same action.
- Selection and highlighting are independent.
- Selecting a different state cancels or safely ignores stale in-flight detail results.

### 14.2 Highlighting

- Double-clicking a state toggles its highlighted status.
- Pressing `Space` on a focused state performs the same action.
- A double-click must not also execute the single-click selection behavior.
- State List #1 displays highlighted status with a non-color-only indicator.
- State List #2 contains highlighted states only.
- Highlight changes from either list are reflected in both lists.
- Unhighlighting an item in List #2 removes it from that list immediately.
- Unhighlighting the currently selected state does not clear its displayed details.

The implementation must distinguish single and double clicks with cancellable timing and cover that behavior with fake-timer unit tests.

### 14.3 Search

The search input applies only to State List #2.

Filtering must:

- Update on every keystroke.
- Run locally without a network request.
- Trim surrounding search whitespace.
- Be locale-safe and case-insensitive.
- Match a substring anywhere in the state name.
- Show all highlighted states when empty.

The UI must distinguish:

- No highlighted states.
- Highlighted states exist but none match the filter.

### 14.4 Pagination Experience

- State List #1 uses an infinite query.
- The detail county list uses an infinite query.
- Approaching the end of a scroll area loads the next page.
- Incremental-page failures preserve existing rows and expose retry.
- Loading indicators distinguish initial loading from next-page loading.

### 14.5 Accessibility and Formatting

- Interactive rows expose selected and highlighted state through accessible semantics.
- Keyboard focus is visible.
- Status does not rely on color alone.
- Match/mismatch uses text, iconography, and color.
- Populations use locale-aware number formatting.

## 15. Query and Cache Behavior

- State pages use stable query keys based on page parameters.
- State detail pages use the returned detail URL and county page parameters.
- State details are prefetched on state-row focus or hover.
- The UI displays local skeletons, empty states, retryable query errors, and incremental loading status.
- A top-level React error boundary handles unexpected rendering failures.
- TanStack Query error reset integration allows failed views to recover.
- The application follows stale-while-revalidate behavior for previously loaded state data.

## 16. Error Handling

### 16.1 API

- Zod validation failures map to stable `400` responses.
- Domain not-found errors map to `404`.
- Database availability errors map to `503`.
- A final Express error handler maps unknown failures to `500`.
- Every request receives or propagates a request identifier.
- Structured logs include safe diagnostic context.

### 16.2 Web

- Initial list failure displays a retryable list error.
- Detail failure displays a retryable detail error without breaking the state lists.
- Next-page failure preserves already loaded records.
- Unexpected rendering failures are isolated by an error boundary.
- Stale request completion must not replace the currently selected state's content.

## 17. Security and Configuration

The API must include:

- Helmet security headers.
- Explicit CORS origin allowlist.
- JSON body-size limits.
- Conservative rate limiting.
- Validated runtime configuration.
- Non-root production container execution.
- Graceful shutdown.

Validated configuration includes:

- Database connection URL.
- Public API URL.
- Allowed web origins.
- API port.
- Runtime mode.
- Log level.

Local overrides and secrets must remain untracked. An example environment file contains placeholders only.

## 18. Docker and Startup

Production-oriented Docker Compose contains:

- PostgreSQL service with health check and named persistent volume.
- One-shot TypeORM migration job using the API image.
- One-shot data-import job using the API image.
- API service.
- Static web service.

Startup sequence:

1. PostgreSQL becomes healthy.
2. Migrations complete successfully.
3. Data import completes successfully.
4. API starts.
5. Web serves the built application.

`docker compose up --build` is the complete local startup command.

The API and web use separate public host ports. The API generates absolute detail URLs from its configured public URL. CORS allows only configured web origins.

PostgreSQL data survives container recreation. Removing the named volume is an explicit destructive reset.

## 19. Logging and Observability

- API logs are structured.
- Import and startup failures produce concise diagnostic summaries and non-zero exits.
- Liveness does not fail solely because PostgreSQL is unavailable.
- Readiness verifies PostgreSQL and the existence of required state data.
- Request logs correlate with error responses through request identifiers.

## 20. Quality Gates

### 20.1 Local Commit Gate

Husky and lint-staged run on every commit.

Staged relevant files must pass:

- ESLint with zero warnings.
- Prettier formatting.

Full-project tests and builds are not run in the commit hook to keep commits responsive.

### 20.2 CI Gate

CI-ready root commands must run:

- Dependency lockfile validation.
- Prettier validation.
- ESLint with zero warnings.
- Strict TypeScript checking.
- Web and API unit tests.
- OpenAPI generation validation.
- Production builds.

## 21. Unit Testing

### 21.1 Web Unit Tests

Web tests cover:

- Case-insensitive substring filtering.
- Whitespace normalization.
- Highlighted-only List #2.
- Highlight synchronization across lists.
- Selection behavior.
- Exclusive single-click and double-click timing.
- Keyboard equivalents.
- Infinite-page loading triggers.
- Initial, incremental, empty, and error states.
- Match and mismatch rendering.
- Query cancellation or stale-result protection.

Tests use React Testing Library, user-event, and fake timers where needed.

### 21.2 API Unit Tests

API tests cover:

- Controllers.
- Services.
- DTO mappers.
- Zod validation.
- Pagination calculations.
- Error mapping.
- Detail URL generation and state-name normalization.
- Aggregate and safe-integer conversion logic.
- Import parsing and validation.
- Runtime configuration validation.
- OpenAPI generation.

Repository contracts are mocked. Tests must not attempt to mock TypeORM internals in detail.

### 21.3 Deferred Verification

The following are explicitly deferred:

- Real PostgreSQL integration tests.
- Migration tests.
- Import transaction tests.
- TypeORM query tests.
- Supertest endpoint/database tests.
- Browser end-to-end tests.

This leaves database constraints, SQL behavior, migrations, transactionality, and live endpoint/database integration unverified. Before web and API unit-test implementation begins, this deferral must be raised again for confirmation. The preferred future integration-test implementation uses ephemeral PostgreSQL through Testcontainers.

## 22. Acceptance Criteria

The initial implementation is accepted when:

1. State List #1 progressively exposes all 51 records in a bounded scroll area.
2. Single click or `Enter` displays the selected state's recorded population and county details.
3. The detail panel displays derived county count, all county rows through pagination, whole-state county population total, and exact match/mismatch status.
4. Double click or `Space` toggles highlight without triggering selection.
5. State List #2 contains highlighted states only and mirrors highlight changes from either list.
6. List #2 search updates in real time, ignores case, and matches partial text anywhere in the state name.
7. List #2 search does not alter List #1.
8. State and county API collections support validated page-number pagination and stable ordering.
9. The frontend follows each API-provided detail URL.
10. Swagger UI and OpenAPI JSON accurately describe the running API.
11. The approved PostgreSQL schema is created through migrations.
12. The supplied data imports reproducibly and transactionally.
13. `docker compose up --build` starts the complete application from a clean environment.
14. Health, readiness, import, and configuration failures are actionable.
15. Formatting, linting, strict type checking, unit tests, OpenAPI validation, and production builds pass.

## 23. Future Extension Notes

Potential future work, requiring separate approval and specification, includes:

- County population editing in an accessible modal.
- A mutation endpoint with validation and cache invalidation.
- Optimistic county updates with rollback.
- Persistent highlighted-state storage.
- PostgreSQL integration tests with Testcontainers.
- Browser end-to-end tests.

If county editing is introduced, it updates only `counties.population`. It must not update `states.population`. The derived county total and match indicator change on the next detail query.
