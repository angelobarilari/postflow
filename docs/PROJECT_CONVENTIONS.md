# Project conventions

Adapted from Spendwise's PROJECT_CONVENTIONS and MONOREPO_STRUCTURE. These rules apply from the first experiment onward.

- Strict TypeScript and ESM. Kebab-case files/directories. English identifiers, prompts, errors and commit messages; current product documentation may remain Portuguese. Content language is explicit: en by default, pt-BR secondary.
- Root npm workspace and lockfile, pinned direct dependencies. Run commands from the root. Do not add nested lockfiles or package managers.
- Canonical public Zod schemas/DTOs belong in `packages/contracts/src/<domain>.ts`; infer types rather than duplicating them in providers or routes. Environment schemas are private and stay in config/schemas. Generate OpenAPI when the production HTTP contract is implemented.
- Organize implemented capabilities in `src/features/<feature>/`. Thin entry points compose them. Separate prompt construction, input parsing, generation transport, output export and usage persistence.
- One HTTP method + path per `features/<feature>/routes/<action>-<resource>.ts`. Feature route files compose only; app.ts installs middleware and mounts routers. Do not put authentication, database schema and all routes in a single worker file.
- Infrastructure adapters own SQL/Drizzle/runtime details. Shared middleware owns authentication, request identity and error boundaries. Private, single-use helpers may stay with their operation; no artificial pass-through layers or generic common.ts dumping ground.
- Create only folders with a real owner and behavior. No frontend scaffolding, microservices, global store or agent framework without a concrete need.
- Put TypeScript tests under `tests/features/<feature>/`, integration scenarios under tests/integration, and test-only runtime setup under tests/support. Tests and fixtures never enter the Worker bundle.
- Use native fetch behind the provider adapter. Normal tests have no real IA calls; runtime tests use local SQLite/D1 and synthetic identities.
- Keep JSON for the current generator and next local increments while sufficient. Defer SQLite to the later persistence gate or a demonstrated file limitation; PostgreSQL is a distant conditional evaluation, not a prerequisite for the interface. Existing database spikes do not approve adoption. See STORAGE and ROADMAP.
- Secrets only in ignored local environment/secret storage. No raw provider payloads or credentials in logs. Generated drafts, budgets and test databases live under ignored .postflow.
- Biome lints, Prettier formats; UTF-8/LF through EditorConfig and Git attributes. Changes must pass applicable lint, formatting, types, tests and build.
- Install with npm ci so prepare activates Husky. Staged lint/format, commit-msg commitlint and pre-push type checks support the Spendwise PR process; CI runs the full gate independently. Use phase/NN-slug for new roadmap phase branches and record N/A checks explicitly in PRs.
- Preserve existing work, distinguish implemented behavior from plans, and record constraints and evidence with each increment. Never treat a mock response or provider self-report as factual verification.
