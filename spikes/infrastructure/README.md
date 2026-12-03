# Infrastructure experiment — Hono and SQLite/D1

This is an isolated local feasibility experiment, not the production backend. It follows the Spendwise feature/route/infrastructure organization from the start. The generator does not depend on this database.

SQLite adoption is deferred. Keep JSON for the next local generator features; this experiment is retained as evidence for a later persistence decision, not a requirement to promote it now. PostgreSQL is a still later, conditional evaluation; adding an interface does not mandate a database migration.

## Run from repository root

```powershell
npm ci --ignore-scripts
npm run typecheck
npm run test:infrastructure
```

Build bundles src/index.ts for workerd. Miniflare starts local Workers and SQLite/D1 bindings with synthetic workspaces/tokens; no account, secrets or cloud billing required. Tests outside src use local bindings. Persistence fixtures stay in ignored .postflow/infrastructure.

## Ownership

- src/app.ts: middleware and route composition only.
- src/features/brands/routes: one HTTP operation per file.
- src/features/brands/brand-repository.ts: Drizzle/D1 CRUD.
- src/features/jobs/job-repository.ts: atomic claim and fenced completion.
- src/infrastructure/database: SQL mapping; migrations contain authoritative constraints.
- packages/contracts: shared public schemas. Runtime credential validation stays private in config/schemas.
- tests/features: brand authorization and job invariants. tests/integration: atomic rollback and restart persistence. tests/support: test runtime lifecycle.

## Results and limits

Three runtime suites pass: brand API validation/authorization, SQLite job coordination, and rollback plus persistence after Worker restart. They cover foreign keys and unique dedupe identity, overlapping claims and an expired lease replaced by another worker. No real external effect is executed by a job.

Production gaps: brand update/version history, idempotent HTTP writes, pagination, generation jobs, budget database persistence, OpenAPI, credentials lifecycle, deployment/backup and cloud-account validation. Do not expose the experimental routes publicly.

Compatibility date 2026-08-01 is deliberate: the installed Miniflare/workerd supports through 2026-08-06, so using the current calendar date caused the initial runtime startup check to fail. The configuration was corrected and the SQLite/D1 suites then passed. Hosted Workers runtime compatibility remains a separate gate.

The earlier PostgreSQL prototype was removed from active source. Database transactions and durable jobs do not themselves require PostgreSQL; see docs/STORAGE.md for the decision.
