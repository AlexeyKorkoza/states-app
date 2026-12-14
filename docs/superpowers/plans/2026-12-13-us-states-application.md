# U.S. States Application Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the approved React, Express, and PostgreSQL application for browsing, highlighting, filtering, and inspecting U.S. state and county population data.

**Architecture:** Use a pnpm monorepo with separately deployable `web` and `api` applications. The web uses feature-oriented React modules and TanStack Query; the plain Express API uses NestJS-style modules, controllers, services, repositories, and TypeORM-owned database infrastructure.

**Tech Stack:** TypeScript, React, Vite, TanStack Query, Tailwind CSS, shadcn/ui, Express, TypeORM, PostgreSQL, Zod, OpenAPI/Swagger, Vitest, React Testing Library, Mock Service Worker, pnpm, Docker Compose, ESLint, Prettier, Husky, and lint-staged.

## Global Constraints

- Treat `docs/superpowers/specs/2026-12-13-us-states-application-design.md` as the source of truth.
- Use the latest stable package releases compatible with the active Node.js LTS release and pin them in `pnpm-lock.yaml`.
- Use strict TypeScript and never use `any`.
- In NodeNext code, write relative imports with a `.ts` extension. `rewriteRelativeImportExtensions` rewrites those specifiers to `.js` in emitted JavaScript. Do not put a `.js` suffix on a TypeScript relative import. Package imports stay extensionless. Vite application imports stay extensionless.
- Use one export per source file.
- Use kebab-case file and directory names.
- Keep functions focused, use explicit parameter and return types, and avoid blank lines inside functions.
- Use functional React components and hooks.
- Keep state and county populations independent.
- Keep highlights in frontend memory only.
- Do not add county editing, authentication, persistent highlights, API code generation, integration tests, or browser end-to-end tests.
- Remind the user before writing the first web or API unit test that PostgreSQL integration tests remain deferred.
- Do not stage or commit generated documentation unless the user explicitly approves it.
- Run ESLint and Prettier through the pre-commit hook.

---

### Task 1: Establish the pnpm Workspace and Quality Gates

**Files:**

- Create: `package.json`
- Create: `pnpm-workspace.yaml`
- Create: `tsconfig.base.json`
- Create: `eslint.config.mjs`
- Create: `prettier.config.mjs`
- Create: `.prettierignore`
- Create: `.editorconfig`
- Create: `lint-staged.config.mjs`
- Create: `.husky/pre-commit`
- Modify: `.gitignore`
- Generate: `pnpm-lock.yaml`

**Interfaces:**

- Produces root commands: `format`, `format:check`, `lint`, `typecheck`, `test`, and `build`.
- Produces the strict TypeScript baseline inherited by both applications.
- Produces a pre-commit command that runs `pnpm exec lint-staged`.

- [ ] **Step 1: Add a failing workspace validation command**

Add root scripts that call missing `web` and `api` workspace scripts, then run:

```bash
pnpm lint
```

Expected: FAIL because workspace packages and lint configuration are not complete.

- [ ] **Step 2: Configure the workspace**

Define `apps/*` as workspace packages. Add shared TypeScript options including `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride`, and `useUnknownInCatchVariables`.

- [ ] **Step 3: Configure formatting and linting**

Configure TypeScript, React Hooks, import ordering, and Prettier compatibility. Configure lint-staged to run ESLint with zero warnings and Prettier on staged TypeScript, JavaScript, JSON, CSS, and Markdown files.

- [ ] **Step 4: Install and initialize tooling**

Run:

```bash
pnpm install
pnpm exec husky init
```

Replace the generated hook body with:

```bash
pnpm exec lint-staged
```

- [ ] **Step 5: Verify root configuration**

Run:

```bash
pnpm exec prettier --check package.json pnpm-workspace.yaml tsconfig.base.json eslint.config.mjs prettier.config.mjs lint-staged.config.mjs
```

Expected: PASS.

- [ ] **Step 6: Commit the workspace foundation**

```bash
git add package.json pnpm-workspace.yaml pnpm-lock.yaml tsconfig.base.json eslint.config.mjs prettier.config.mjs .prettierignore .editorconfig lint-staged.config.mjs .husky/pre-commit .gitignore
git commit -m "chore: establish monorepo quality tooling"
```

Do not add files under `docs/`.

### Task 2: Bootstrap the Express API Platform

**Files:**

- Create: `apps/api/package.json`
- Create: `apps/api/tsconfig.json`
- Create: `apps/api/vitest.config.ts`
- Create: `apps/api/src/main.ts`
- Create: `apps/api/src/app.ts`
- Create: `apps/api/src/core/config/environment.ts`
- Create: `apps/api/src/core/config/environment.schema.ts`
- Create: `apps/api/src/core/errors/app-error.ts`
- Create: `apps/api/src/core/errors/error-handler.ts`
- Create: `apps/api/src/core/http/request-id.middleware.ts`
- Create: `apps/api/src/core/logging/logger.ts`
- Create: `apps/api/src/core/health/health.router.ts`
- Test: `apps/api/src/core/config/environment.test.ts`
- Test: `apps/api/src/core/errors/error-handler.test.ts`

**Interfaces:**

- Produces `createApp(dependencies): Express`.
- Produces `parseEnvironment(input: NodeJS.ProcessEnv): Environment`.
- Produces `AppError` carrying `statusCode`, `code`, and safe `message`.
- Produces `/health` independently of PostgreSQL.

- [ ] **Step 1: Confirm the deferred integration-test boundary**

Before creating API unit tests, remind the user that migrations, TypeORM queries, transactions, and endpoint/database behavior will remain unverified until PostgreSQL integration tests are approved.

- [ ] **Step 2: Write failing environment tests**

Cover valid configuration and rejection of missing database URL, invalid public API URL, invalid CORS origins, invalid port, and unsupported log level.

Run:

```bash
pnpm --filter api test -- environment.test.ts
```

Expected: FAIL because `parseEnvironment` does not exist.

- [ ] **Step 3: Implement typed environment parsing**

Use Zod to produce:

```ts
type Environment = Readonly<{
  allowedOrigins: readonly string[];
  apiPort: number;
  databaseUrl: string;
  logLevel: string;
  nodeEnvironment: "development" | "test" | "production";
  publicApiUrl: URL;
}>;
```

Run the environment test and expect PASS.

- [ ] **Step 4: Write failing error-handler tests**

Verify stable JSON envelopes for validation, not-found, service-unavailable, and unexpected errors. Verify responses include a request identifier and never expose stack traces.

Run:

```bash
pnpm --filter api test -- error-handler.test.ts
```

Expected: FAIL because the middleware is missing.

- [ ] **Step 5: Implement the Express platform**

Create the app factory with JSON limits, request IDs, Helmet, configured CORS, rate limiting, structured logging, `/health`, a not-found handler, and final error middleware. Keep startup and signal handling in `main.ts`.

- [ ] **Step 6: Verify the API platform**

Run:

```bash
pnpm --filter api lint
pnpm --filter api typecheck
pnpm --filter api test
```

Expected: all commands PASS.

- [ ] **Step 7: Commit the API platform**

```bash
git add apps/api package.json pnpm-lock.yaml
git commit -m "feat(api): bootstrap express platform"
```

### Task 3: Add TypeORM Entities and the Initial Migration

**Files:**

- Create: `apps/api/src/database/data-source.ts`
- Create: `apps/api/src/database/entities/state.entity.ts`
- Create: `apps/api/src/database/entities/county.entity.ts`
- Create: `apps/api/src/database/migrations/1765656000000-create-state-tables.ts`
- Create: `apps/api/src/database/commands/run-migrations.ts`
- Modify: `apps/api/package.json`
- Test: `apps/api/src/database/entities/state.entity.test.ts`
- Test: `apps/api/src/database/entities/county.entity.test.ts`

**Interfaces:**

- Produces `StateEntity` with `id`, `name`, `population`, and `counties`.
- Produces `CountyEntity` with `id`, `stateId`, `name`, `population`, and `state`.
- Produces a TypeORM `DataSource` configured only from validated environment values.
- Produces `db:migrate` and `db:revert` commands.

- [ ] **Step 1: Write failing entity metadata tests**

Use TypeORM metadata without connecting to a database. Assert integer identity primary keys, required text names, integer populations, state/county relation, cascade delete, restricted update, and unique `(state_id, name)`.

Run:

```bash
pnpm --filter api test -- state.entity.test.ts county.entity.test.ts
```

Expected: FAIL because the entities are missing.

- [ ] **Step 2: Implement the entities**

Map only the approved columns. Do not add timestamps, abbreviations, stored aggregates, or highlight fields.

- [ ] **Step 3: Implement the migration**

Create `states` and `counties` with:

```text
states(id identity primary key, name text unique, population integer)
counties(id identity primary key, state_id foreign key, name text, population integer)
unique counties(state_id, name)
check trimmed names are non-empty
check populations are non-negative
```

- [ ] **Step 4: Add migration commands**

Ensure TypeORM never uses schema synchronization. `db:migrate` initializes the data source, runs pending migrations, reports the result, and closes the connection.

- [ ] **Step 5: Verify entity and migration compilation**

Run:

```bash
pnpm --filter api test -- state.entity.test.ts county.entity.test.ts
pnpm --filter api typecheck
```

Expected: PASS.

- [ ] **Step 6: Commit database structure**

```bash
git add apps/api/src/database apps/api/package.json pnpm-lock.yaml
git commit -m "feat(api): add state and county schema"
```

### Task 4: Build the Transactional JSON Importer

**Files:**

- Create: `apps/api/data/usa-states/USA-states.json`
- Create: `apps/api/data/states/*.json`
- Create: `apps/api/src/database/import/state-source.schema.ts`
- Create: `apps/api/src/database/import/county-source.schema.ts`
- Create: `apps/api/src/database/import/import-record.ts`
- Create: `apps/api/src/database/import/read-import-data.ts`
- Create: `apps/api/src/database/import/validate-import-data.ts`
- Create: `apps/api/src/database/import/import-state-data.ts`
- Create: `apps/api/src/database/commands/import-data.ts`
- Modify: `apps/api/package.json`
- Test: `apps/api/src/database/import/read-import-data.test.ts`
- Test: `apps/api/src/database/import/validate-import-data.test.ts`
- Test: `apps/api/src/database/import/import-state-data.test.ts`

**Interfaces:**

- Produces `readImportData(rootPath: string): Promise<readonly ImportRecord[]>`.
- Produces `validateImportData(records): readonly ImportRecord[]`.
- Produces `importStateData(input): Promise<ImportSummary>`.
- Produces `db:import`.

- [ ] **Step 1: Copy the supplied source data**

Copy `/Users/alekseikorkoza/Downloads/states_data/usa-states/USA-states.json` and all files under `/Users/alekseikorkoza/Downloads/states_data/states/` into `apps/api/data/`, preserving directory names.

- [ ] **Step 2: Write failing parser tests**

Test valid records, malformed JSON, absent detail files, extra detail files, invalid populations, surrounding whitespace, case-insensitive duplicate states, case-insensitive duplicate counties per state, and declared/actual county-count mismatch.

Run:

```bash
pnpm --filter api test -- read-import-data.test.ts validate-import-data.test.ts
```

Expected: FAIL because parsing and validation are missing.

- [ ] **Step 3: Implement parsing and validation**

Resolve each supplied detail URL to its canonical state filename without making network requests. Return immutable import records containing one state and its counties.

- [ ] **Step 4: Write failing importer orchestration tests**

Use a transaction-port test double. Assert one transaction, state upsert, county replacement, rollback propagation, complete summary counts, and preservation of population mismatches.

Run:

```bash
pnpm --filter api test -- import-state-data.test.ts
```

Expected: FAIL because import orchestration is missing.

- [ ] **Step 5: Implement transactional import**

Use a TypeORM transaction to upsert states by canonical name and replace each state's counties. Do not recalculate or overwrite state population from county values.

- [ ] **Step 6: Add the import command**

The command reads the packaged data, validates all records before writing, imports them, logs a concise summary, closes the data source, and exits non-zero on failure.

- [ ] **Step 7: Verify importer units**

Run:

```bash
pnpm --filter api test -- read-import-data.test.ts validate-import-data.test.ts import-state-data.test.ts
pnpm --filter api typecheck
```

Expected: PASS. Do not claim that PostgreSQL transaction behavior is verified.

- [ ] **Step 8: Commit the importer and source data**

```bash
git add apps/api/data apps/api/src/database/import apps/api/src/database/commands/import-data.ts apps/api/package.json pnpm-lock.yaml
git commit -m "feat(api): add deterministic state data importer"
```

### Task 5: Implement Pagination and State Domain Services

**Files:**

- Create: `apps/api/src/modules/states/models/pagination-input.ts`
- Create: `apps/api/src/modules/states/models/pagination-metadata.ts`
- Create: `apps/api/src/modules/states/models/state-list-item.ts`
- Create: `apps/api/src/modules/states/models/county-list-item.ts`
- Create: `apps/api/src/modules/states/models/state-detail.ts`
- Create: `apps/api/src/modules/states/repositories/states.repository.ts`
- Create: `apps/api/src/modules/states/repositories/typeorm-states.repository.ts`
- Create: `apps/api/src/modules/states/services/calculate-pagination.ts`
- Create: `apps/api/src/modules/states/services/normalize-state-name.ts`
- Create: `apps/api/src/modules/states/services/states.service.ts`
- Test: `apps/api/src/modules/states/services/calculate-pagination.test.ts`
- Test: `apps/api/src/modules/states/services/normalize-state-name.test.ts`
- Test: `apps/api/src/modules/states/services/states.service.test.ts`

**Interfaces:**

- Produces `calculatePagination(input): PaginationMetadata`.
- Produces `normalizeStateName(pathValue: string): string`.
- Produces `StatesRepository.listStates(input)`.
- Produces `StatesRepository.getStateDetail(input)`.
- Produces `StatesService.listStates(input)`.
- Produces `StatesService.getStateDetail(input)`.

- [ ] **Step 1: Write failing pagination tests**

Cover defaults, maximum page size, empty results, out-of-range pages, total-page calculation, and next/previous flags.

Run:

```bash
pnpm --filter api test -- calculate-pagination.test.ts
```

Expected: FAIL.

- [ ] **Step 2: Implement pagination calculation**

Keep page arithmetic pure and independent of Express or TypeORM.

- [ ] **Step 3: Write failing state-name normalization tests**

Cover canonical names, `+` spaces, percent-encoded spaces, malformed percent encoding, empty values, and trimming.

- [ ] **Step 4: Implement name normalization**

Return a validated normalized lookup value or throw a typed `400` application error.

- [ ] **Step 5: Write failing service tests**

Mock `StatesRepository` and verify:

- Stable page DTO mapping.
- Absolute detail URLs from `PUBLIC_API_URL`.
- Case-insensitive detail lookup.
- Safe conversion of aggregate values.
- Whole-state aggregate values independent of county page size.
- Exact population-match calculation.
- `404` mapping for unknown states.

- [ ] **Step 6: Implement repository contract and service**

Keep TypeORM query details inside `TypeormStatesRepository`. Select only required columns. Sort states and counties by name and ID. Query county count and sum across all county rows.

- [ ] **Step 7: Verify state domain units**

Run:

```bash
pnpm --filter api test -- calculate-pagination.test.ts normalize-state-name.test.ts states.service.test.ts
pnpm --filter api lint
pnpm --filter api typecheck
```

Expected: PASS.

- [ ] **Step 8: Commit state domain behavior**

```bash
git add apps/api/src/modules/states
git commit -m "feat(api): add paginated state services"
```

### Task 6: Use TypeScript Extensions for Relative Imports

**Files:**

- Modify: `tsconfig.base.json`
- Modify: every relative import in `apps/api/src/**/*.ts`

**Interfaces:**

- Consumes the existing NodeNext API, which `tsc` emits and Node runs from `dist`.
- Produces relative imports written with a `.ts` extension. Emitted JavaScript still imports `.js`.
- Later NodeNext tasks must import relative TypeScript files with `.ts`. Package imports stay extensionless.

- [ ] **Step 1: Allow TypeScript extensions in source**

In `tsconfig.base.json`, keep `"module": "NodeNext"` and `"moduleResolution": "NodeNext"`. Add:

```json
"rewriteRelativeImportExtensions": true
```

Do not switch the API build to a bundler. Do not allow extensionless relative imports. Node ESM cannot resolve them, and the database commands run `node` on `dist`.

- [ ] **Step 2: Rewrite API relative imports**

Change relative specifiers that end in `.js` to `.ts`, including `import type` and dynamic `import()`. Leave package imports unchanged, for example `typeorm`, `express`, and `vitest`.

```ts
import { AppError } from "../../../core/errors/app-error.ts";
import type { PaginationInput } from "../models/pagination-input.ts";
```

- [ ] **Step 3: Verify source, emit, and the API checks**

Confirm no relative import under `apps/api/src` still ends in `.js`. Build the API and confirm emitted relative imports end in `.js`.

Run:

```bash
pnpm --filter api typecheck
pnpm --filter api lint
pnpm --filter api test
pnpm --filter api build
```

Expected: PASS. PostgreSQL integration tests remain deferred. Do not claim SQL was executed.

- [ ] **Step 4: Commit the import rewrite**

```bash
git add tsconfig.base.json apps/api/src
git commit -m "refactor(api): import TypeScript files with .ts extensions"
```

Do not add files under `docs/`.

### Task 7: Expose State Routes, Readiness, and Swagger

**Files:**

- Create: `apps/api/src/modules/states/schemas/list-states-query.schema.ts`
- Create: `apps/api/src/modules/states/schemas/state-detail-params.schema.ts`
- Create: `apps/api/src/modules/states/schemas/state-detail-query.schema.ts`
- Create: `apps/api/src/modules/states/schemas/state-response.schema.ts`
- Create: `apps/api/src/modules/states/controllers/states.controller.ts`
- Create: `apps/api/src/modules/states/states.router.ts`
- Create: `apps/api/src/modules/states/states.module.ts`
- Create: `apps/api/src/core/health/readiness.router.ts`
- Create: `apps/api/src/core/openapi/openapi-document.ts`
- Create: `apps/api/src/core/openapi/swagger.router.ts`
- Modify: `apps/api/src/app.ts`
- Test: `apps/api/src/modules/states/controllers/states.controller.test.ts`
- Test: `apps/api/src/core/health/readiness.router.test.ts`
- Test: `apps/api/src/core/openapi/openapi-document.test.ts`

**Interfaces:**

- Produces `GET /states`.
- Produces `GET /state/:stateName`.
- Produces `GET /ready`.
- Produces `GET /docs`.
- Produces `GET /docs/openapi.json`.

- [ ] **Step 1: Write failing controller tests**

Use typed request/response test doubles. Verify parsed pagination, service invocation, `200` DTO output, and propagation to centralized error handling.

- [ ] **Step 2: Implement state schemas and controller**

Infer TypeScript DTO types from Zod schemas. Keep controller methods limited to validation, service calls, and response translation.

- [ ] **Step 3: Write failing readiness tests**

Verify ready only when PostgreSQL is reachable and required state data exists. Verify unavailable dependencies produce a non-ready response.

- [ ] **Step 4: Implement module wiring and readiness**

Construct repository, service, controller, and router in `states.module.ts`. Register state routes and readiness in `app.ts`.

- [ ] **Step 5: Write failing OpenAPI tests**

Assert all five documented paths, pagination parameter defaults and limits, success schemas, shared error schema, and examples.

- [ ] **Step 6: Implement in-memory OpenAPI and Swagger**

Generate OpenAPI from the same Zod schemas used at runtime. Do not write generated OpenAPI files to the repository.

- [ ] **Step 7: Verify API behavior units**

Run:

```bash
pnpm --filter api test
pnpm --filter api lint
pnpm --filter api typecheck
pnpm --filter api build
```

Expected: PASS. This does not replace deferred Supertest/PostgreSQL integration coverage.

- [ ] **Step 8: Commit API endpoints**

```bash
git add apps/api/src package.json pnpm-lock.yaml
git commit -m "feat(api): expose state endpoints and swagger"
```

### Task 8: Bootstrap the React Application and API Boundary

**Files:**

- Create: `apps/web/package.json`
- Create: `apps/web/tsconfig.json`
- Create: `apps/web/vite.config.ts`
- Create: `apps/web/vitest.config.ts`
- Create: `apps/web/index.html`
- Create: `apps/web/src/main.tsx`
- Create: `apps/web/src/app/app.tsx`
- Create: `apps/web/src/app/query-client.ts`
- Create: `apps/web/src/app/query-provider.tsx`
- Create: `apps/web/src/app/app-error-boundary.tsx`
- Create: `apps/web/src/shared/api/api-client.ts`
- Create: `apps/web/src/shared/config/environment.ts`
- Create: `apps/web/src/shared/test/test-server.ts`
- Create: `apps/web/src/shared/test/render-with-providers.tsx`
- Create: `apps/web/src/styles/index.css`
- Test: `apps/web/src/shared/config/environment.test.ts`
- Test: `apps/web/src/shared/api/api-client.test.ts`

**Interfaces:**

- Produces `requestJson(input): Promise<unknown>`.
- Produces validated `WebEnvironment`.
- Produces a root QueryClient with stale-while-revalidate defaults.
- Produces reusable unit-test rendering and Mock Service Worker infrastructure.

- [ ] **Step 1: Confirm the deferred integration-test boundary**

Before creating web unit tests, remind the user that mocked HTTP fixtures do not verify the live Express/PostgreSQL contract.

- [ ] **Step 2: Write failing web environment and API-client tests**

Cover required API base URL, JSON success, non-JSON failure, structured API errors, abort signals, and unknown payloads.

Run:

```bash
pnpm --filter web test -- environment.test.ts api-client.test.ts
```

Expected: FAIL.

- [ ] **Step 3: Implement web configuration and API client**

Keep the API client transport-only. Feature code owns state response validation.

- [ ] **Step 4: Create app providers and error boundary**

Configure TanStack Query stale times, retry policy, cancellation, QueryErrorResetBoundary integration, React error boundary, global styles, and root mounting.

- [ ] **Step 5: Initialize Tailwind and shadcn/ui**

Configure Tailwind for Vite and add only primitives required by the approved UI: input, button, scroll area, alert, badge, separator, and skeleton.

- [ ] **Step 6: Verify the web foundation**

Run:

```bash
pnpm --filter web test
pnpm --filter web lint
pnpm --filter web typecheck
pnpm --filter web build
```

Expected: PASS.

- [ ] **Step 7: Commit the web foundation**

```bash
git add apps/web package.json pnpm-lock.yaml
git commit -m "feat(web): bootstrap react application"
```

### Task 9: Implement State API Schemas and Infinite Queries

**Files:**

- Create: `apps/web/src/features/states/api/state-list-item.schema.ts`
- Create: `apps/web/src/features/states/api/county-list-item.schema.ts`
- Create: `apps/web/src/features/states/api/pagination.schema.ts`
- Create: `apps/web/src/features/states/api/state-page.schema.ts`
- Create: `apps/web/src/features/states/api/state-detail-page.schema.ts`
- Create: `apps/web/src/features/states/api/fetch-state-page.ts`
- Create: `apps/web/src/features/states/api/fetch-state-detail-page.ts`
- Create: `apps/web/src/features/states/queries/use-infinite-states-query.ts`
- Create: `apps/web/src/features/states/queries/use-infinite-state-detail-query.ts`
- Create: `apps/web/src/features/states/queries/prefetch-state-detail.ts`
- Test: `apps/web/src/features/states/api/fetch-state-page.test.ts`
- Test: `apps/web/src/features/states/api/fetch-state-detail-page.test.ts`
- Test: `apps/web/src/features/states/queries/use-infinite-states-query.test.tsx`

**Interfaces:**

- Produces validated state page and detail page types.
- Produces `fetchStatePage(page, signal)`.
- Produces `fetchStateDetailPage(detailUrl, page, signal)`.
- Produces infinite-query hooks with deterministic query keys and next-page selection.

- [ ] **Step 1: Write failing response-validation tests**

Cover valid pages, missing pagination metadata, unsafe aggregate values, malformed detail URLs, and invalid county items.

- [ ] **Step 2: Implement Zod response schemas and fetchers**

Validate every API response before returning it to React. Use the `detail` URL supplied by the state item.

- [ ] **Step 3: Write failing infinite-query tests**

Verify initial page parameters, next-page selection, terminal page behavior, stable query keys, and abort-signal forwarding.

- [ ] **Step 4: Implement query and prefetch hooks**

Prefetch the first detail page by returned detail URL. Preserve previously loaded pages during background refresh.

- [ ] **Step 5: Verify feature API units**

Run:

```bash
pnpm --filter web test -- src/features/states/api src/features/states/queries
pnpm --filter web typecheck
```

Expected: PASS.

- [ ] **Step 6: Commit state query infrastructure**

```bash
git add apps/web/src/features/states
git commit -m "feat(web): add state query infrastructure"
```

### Task 10: Implement Selection, Highlighting, and Filtering State

**Files:**

- Create: `apps/web/src/features/states/state/states-ui-state.ts`
- Create: `apps/web/src/features/states/state/states-ui-action.ts`
- Create: `apps/web/src/features/states/state/states-ui-reducer.ts`
- Create: `apps/web/src/features/states/state/states-ui-context.ts`
- Create: `apps/web/src/features/states/state/states-ui-provider.tsx`
- Create: `apps/web/src/features/states/state/use-states-ui.ts`
- Create: `apps/web/src/features/states/utils/filter-highlighted-states.ts`
- Test: `apps/web/src/features/states/state/states-ui-reducer.test.ts`
- Test: `apps/web/src/features/states/utils/filter-highlighted-states.test.ts`

**Interfaces:**

- Produces selected detail URL, highlighted-state map, and List #2 search text.
- Produces actions to select, toggle highlight, and update search.
- Produces `filterHighlightedStates(states, searchText)`.

- [ ] **Step 1: Write failing reducer tests**

Verify selection, highlight toggling from either list, immutable state, unhighlighting without clearing selection, and search updates.

- [ ] **Step 2: Implement UI reducer and provider**

Index highlights by stable detail URL and retain the complete state item needed by List #2. Keep the reducer independent of React for direct unit testing.

- [ ] **Step 3: Write failing filter tests**

Cover empty search, surrounding whitespace, case differences, substring matching in the middle, `ne` matching Maine and Nevada, and no-match output.

- [ ] **Step 4: Implement filtering**

Use trimmed locale-aware lowercase comparison and preserve alphabetical highlighted-state order.

- [ ] **Step 5: Verify UI-state units**

Run:

```bash
pnpm --filter web test -- states-ui-reducer.test.ts filter-highlighted-states.test.ts
pnpm --filter web typecheck
```

Expected: PASS.

- [ ] **Step 6: Commit UI state**

```bash
git add apps/web/src/features/states/state apps/web/src/features/states/utils
git commit -m "feat(web): add state selection and highlighting"
```

### Task 11: Build the Two State Lists and Search

**Files:**

- Create: `apps/web/src/features/states/components/state-row.tsx`
- Create: `apps/web/src/features/states/components/state-list.tsx`
- Create: `apps/web/src/features/states/components/state-list-content.tsx`
- Create: `apps/web/src/features/states/components/state-list-rows.tsx`
- Create: `apps/web/src/features/states/components/state-list-skeleton.tsx`
- Create: `apps/web/src/features/states/components/state-list-empty.tsx`
- Create: `apps/web/src/features/states/components/state-list-load-error.tsx`
- Create: `apps/web/src/features/states/components/state-list-next-page-status.tsx`
- Create: `apps/web/src/features/states/components/highlighted-state-list.tsx`
- Create: `apps/web/src/features/states/components/state-search.tsx`
- Create: `apps/web/src/features/states/hooks/use-exclusive-click.ts`
- Create: `apps/web/src/features/states/services/state-list.service.ts`
- Create: `apps/web/src/shared/hooks/use-infinite-scroll-trigger.ts`
- Test: `apps/web/src/features/states/hooks/use-exclusive-click.test.ts`
- Test: `apps/web/src/features/states/services/state-list.service.test.ts`
- Test: `apps/web/src/features/states/components/state-list.test.tsx`
- Test: `apps/web/src/features/states/components/highlighted-state-list.test.tsx`

**Interfaces:**

- Consumes `GET /states?page={page}&pageSize=20` through `useInfiniteStatesQuery` and `fetchStatePage`.
- Consumes the absolute `detail` URL from each list item for `prefetchStateDetail`.
- Produces `StateListService.flattenPages(pages)`, `readErrorMessage(error)`, and `canLoadNextPage(input)`.
- Produces a reusable state row with click, double-click, Enter, Space, focus, and hover behavior.
- Produces paginated List #1 from API pages, flattened by `detail` URL.
- Produces filtered highlighted-only List #2 with no extra API search requests.
- Produces a reusable intersection-based next-page trigger.

- [ ] **Step 1: Write failing exclusive-click tests**

Use fake timers to prove one click selects after the configured delay and a second click inside that delay cancels selection and toggles highlight once.

- [ ] **Step 2: Implement exclusive click handling**

Clean up timers on unmount and avoid stale callbacks. Keyboard actions execute immediately and do not depend on click timing.

- [ ] **Step 3: Write failing List #1 service tests**

Cover unique flattening by `detail` URL, empty pages, query error messages, and when the next page must not load.

- [ ] **Step 4: Implement the list service**

Keep page flattening, error-message mapping, and next-page eligibility out of React components.

- [ ] **Step 5: Write failing List #1 tests against the live API client**

Register Mock Service Worker handlers for `GET http://localhost:3000/api/states`. Do not mock `fetchStatePage`, `useInfiniteStatesQuery`, or `prefetchStateDetail`.

Verify:

- The first request is `GET /states?page=1&pageSize=20`.
- Loaded rows, bounded scroll semantics, loading skeleton, empty `items`, retryable initial `500` envelope, next-page `GET /states?page=2&pageSize=20`, incremental error preservation, selected state, highlight indicator, keyboard behavior, and prefetch on focus/hover.
- Prefetch uses the item `detail` URL as the request URL, not a client-constructed path.

- [ ] **Step 6: Implement List #1**

Keep `StateList` as the query, scroll, and sentinel container. Split skeleton, empty, initial error, rows, and next-page status into their own components. Flatten unique infinite-query pages through `StateListService`. Retain all previously loaded rows when a later page fails.

- [ ] **Step 7: Write failing List #2 tests**

Keep List #1 on the MSW-backed `/states` contract. Verify highlighted-only content, immediate synchronization, search isolation from List #1, no extra search request after typing, no-highlight empty state, no-match empty state, selection, and unhighlight removal.

- [ ] **Step 8: Implement List #2 and search**

Render the locally filtered highlight collection. Do not issue search requests to the API.

- [ ] **Step 9: Verify list behavior**

Run:

```bash
pnpm --filter web test -- use-exclusive-click.test.ts state-list.service.test.ts state-list.test.tsx highlighted-state-list.test.tsx
pnpm --filter web lint
pnpm --filter web typecheck
```

Expected: PASS.

- [ ] **Step 10: Commit state lists**

```bash
git add apps/web/src/features/states apps/web/src/shared/hooks
git commit -m "feat(web): add interactive state lists"
```

### Task 12: Build the State Detail Panel

**Files:**

- Create: `apps/web/src/features/states/components/state-summary.tsx`
- Create: `apps/web/src/features/states/components/population-match-status.tsx`
- Create: `apps/web/src/features/states/components/county-row.tsx`
- Create: `apps/web/src/features/states/components/county-list.tsx`
- Create: `apps/web/src/features/states/components/state-detail-panel.tsx`
- Create: `apps/web/src/shared/utils/format-population.ts`
- Test: `apps/web/src/shared/utils/format-population.test.ts`
- Test: `apps/web/src/features/states/components/state-detail-panel.test.tsx`

**Interfaces:**

- Consumes the selected state's absolute `detail` URL through `useInfiniteStateDetailQuery` and `fetchStateDetailPage`.
- Consumes `GET {detail}?page={page}&pageSize=50` against Mock Service Worker. Do not mock the fetcher or query hook.
- Produces locale-aware population formatting.
- Produces a sticky state summary and independently scrolling county list.
- Produces accessible match/mismatch status.

- [ ] **Step 1: Write failing formatting tests**

Verify locale-aware grouping and zero values without hard-coding a single browser locale.

- [ ] **Step 2: Implement population formatting**

Use `Intl.NumberFormat` through one shared utility.

- [ ] **Step 3: Write failing detail-panel tests**

Register MSW handlers for the selected item's `detail` URL. Verify unselected prompt, initial skeleton, state name, state population, county count, whole-state county total, matching status, mismatching status, county rows, next-page loading, incremental retry, initial retry, and stale-selection protection. The first county request must be `GET {detail}?page=1&pageSize=50`.

- [ ] **Step 4: Implement summary and match status**

Use text, icon, and color. Keep aggregate summary visible while counties scroll.

- [ ] **Step 5: Implement paginated county list**

Flatten county pages without duplicates. Keep loaded rows visible when a later page fails.

- [ ] **Step 6: Verify detail behavior**

Run:

```bash
pnpm --filter web test -- format-population.test.ts state-detail-panel.test.tsx
pnpm --filter web lint
pnpm --filter web typecheck
```

Expected: PASS.

- [ ] **Step 7: Commit detail panel**

```bash
git add apps/web/src/features/states/components apps/web/src/shared/utils
git commit -m "feat(web): add state population details"
```

### Task 13: Assemble the Responsive Page and Accessibility Semantics

**Files:**

- Create: `apps/web/src/pages/states-page.tsx`
- Modify: `apps/web/src/app/app.tsx`
- Modify: `apps/web/src/styles/index.css`
- Test: `apps/web/src/pages/states-page.test.tsx`

**Interfaces:**

- Produces the complete four-area page.
- Produces desktop three-column and mobile/tablet stacked layouts.

- [ ] **Step 1: Write failing page tests**

Verify all four named areas, search association with List #2, List #1 independence, provider integration, keyboard reachability, selected semantics, highlighted semantics, visible status text, and responsive class contract.

- [ ] **Step 2: Assemble the feature page**

Desktop order:

```text
List #1 | Search + List #2 | Detail panel
```

Mobile/tablet order:

```text
List #1
Search
List #2
Detail panel
```

- [ ] **Step 3: Apply bounded scrolling and responsive styling**

Keep both state-list viewports physically small enough to require scrolling. Prevent the full county collection from expanding the page.

- [ ] **Step 4: Verify complete web units**

Run:

```bash
pnpm --filter web test
pnpm --filter web lint
pnpm --filter web typecheck
pnpm --filter web build
```

Expected: PASS.

- [ ] **Step 5: Commit the assembled UI**

```bash
git add apps/web/src
git commit -m "feat(web): assemble responsive states page"
```

### Task 14: Containerize the Application and Startup Jobs

**Files:**

- Create: `apps/api/Dockerfile`
- Create: `apps/api/.dockerignore`
- Create: `apps/web/Dockerfile`
- Create: `apps/web/.dockerignore`
- Create: `apps/web/nginx.conf`
- Create: `compose.yaml`
- Create: `.env.example`
- Modify: `package.json`

**Interfaces:**

- Produces `docker compose up --build`.
- Produces PostgreSQL, migration, import, API, and web services.
- Produces persistent PostgreSQL storage and health-aware startup ordering.

- [ ] **Step 1: Build production images locally**

Create multi-stage images. Run final web and API processes as non-root users and copy only production artifacts into final stages.

Run:

```bash
docker compose build
```

Expected before Compose completion: FAIL because services are not fully defined.

- [ ] **Step 2: Define PostgreSQL and one-shot jobs**

Add:

- Healthy PostgreSQL service with named volume.
- Migration service using the API image.
- Import service using the API image.
- API dependency on successful migration and import jobs.
- Web service with separate public port.

- [ ] **Step 3: Add safe example configuration**

Document placeholders for database URL, public API URL, web origin, ports, runtime mode, and log level. Keep real local values and secrets untracked.

- [ ] **Step 4: Verify container startup**

Run:

```bash
docker compose up --build
```

Expected:

- PostgreSQL becomes healthy.
- Migration exits successfully.
- Import reports 51 states and exits successfully.
- API becomes ready.
- Web serves the application.

- [ ] **Step 5: Verify public endpoints manually**

Run:

```bash
curl --fail http://localhost:${API_PORT}/health
curl --fail http://localhost:${API_PORT}/ready
curl --fail "http://localhost:${API_PORT}/states?page=1&pageSize=20"
curl --fail http://localhost:${API_PORT}/docs/openapi.json
```

Expected: all commands return successful responses. This is a startup smoke check, not an automated integration-test suite.

- [ ] **Step 6: Stop without deleting data**

```bash
docker compose down
```

Restart and verify the named volume remains usable and the idempotent importer succeeds.

- [ ] **Step 7: Commit containerization**

```bash
git add apps/api/Dockerfile apps/api/.dockerignore apps/web/Dockerfile apps/web/.dockerignore apps/web/nginx.conf compose.yaml .env.example package.json
git commit -m "build: add containerized application startup"
```

### Task 15: Run Final Quality and Acceptance Verification

**Files:**

- Modify only files that fail an approved check.
- Do not modify or stage files under `docs/` without explicit permission.

**Interfaces:**

- Produces a clean, reproducible implementation that satisfies the approved specification.

- [ ] **Step 1: Run formatting validation**

```bash
pnpm format:check
```

Expected: PASS.

- [ ] **Step 2: Run linting**

```bash
pnpm lint
```

Expected: PASS with zero warnings.

- [ ] **Step 3: Run strict type checking**

```bash
pnpm typecheck
```

Expected: PASS.

- [ ] **Step 4: Run all approved unit tests**

```bash
pnpm test
```

Expected: PASS. Report that PostgreSQL integration and browser end-to-end tests remain deferred.

- [ ] **Step 5: Run production builds**

```bash
pnpm build
```

Expected: PASS.

- [ ] **Step 6: Validate OpenAPI generation**

Run the API OpenAPI unit test and confirm `/docs/openapi.json` contains the state, detail, health, and readiness paths with pagination and error schemas.

- [ ] **Step 7: Run the Docker smoke check**

Start Compose from a clean application state, verify health, readiness, the first state page, one encoded multi-word state detail page, Swagger JSON, and the web page, then stop Compose without deleting the database volume.

- [ ] **Step 8: Review acceptance criteria**

Manually verify:

- List #1 scrolls and loads all pages.
- Single click selects without toggling highlight.
- Double click toggles highlight without selecting.
- Enter selects and Space toggles highlight.
- List #2 contains highlighted states only.
- Search `ne` matches highlighted Maine and Nevada.
- Search affects only List #2.
- County pages load incrementally.
- Whole-state aggregate and match status remain stable across county pages.
- Mobile/tablet layout stacks in the approved order.

- [ ] **Step 9: Inspect repository status**

```bash
git status --short
```

Expected: only intentionally uncommitted documentation remains. Do not stage or commit it without explicit approval.

- [ ] **Step 10: Prepare the implementation handoff**

Report:

- Implemented capabilities.
- Commands and outcomes.
- Deferred integration and end-to-end coverage.
- Any UI feedback requested after implementation.
- Documentation files intentionally left uncommitted.
