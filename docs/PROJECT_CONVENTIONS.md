# Project conventions

Adapted from Spendwise's PROJECT_CONVENTIONS and MONOREPO_STRUCTURE. These rules apply from the first experiment onward.

- Strict TypeScript and ESM. Kebab-case files/directories. English identifiers, prompts, errors and commit messages; current product documentation may remain Portuguese. Content language is explicit: en by default, pt-BR secondary.
- Root npm workspace and lockfile, pinned direct dependencies. Run commands from the root. Do not add nested lockfiles or package managers.
- Canonical public Zod schemas/DTOs belong in `packages/contracts/src/<domain>.ts`; infer types rather than duplicating them in providers or routes. Environment schemas are private and stay in config/schemas. Generate OpenAPI when the production HTTP contract is implemented.
- Organize implemented capabilities in `src/features/<feature>/`. Thin entry points compose them. Separate prompt construction, input parsing, generation transport, output export and usage persistence.
- One HTTP method + path per `features/<feature>/routes/<action>-<resource>.ts`. Feature route files compose only; app.ts installs middleware and mounts routers. Do not put authentication, database schema and all routes in a single worker file.
- Infrastructure adapters own filesystem/native runtime details. Shared middleware owns authentication, request identity and error boundaries. Private, single-use helpers may stay with their operation; no artificial pass-through layers or generic common.ts dumping ground.
- Create only folders with a real owner and behavior. No frontend scaffolding, microservices, global store or agent framework without a concrete need.
- Put TypeScript tests under `tests/features/<feature>/`, integration scenarios under tests/integration, and test-only runtime setup under tests/support. Tests and fixtures never enter the Worker bundle.
- Use native fetch behind the provider adapter. Normal tests have no real IA calls; tests use synthetic identities; the retired SQLite/D1 runtime suite is no longer part of the gate.
- Keep JSON for the current generator and next local increments while sufficient. Any future database needs an explicit persistence decision; no migration is currently requested. The database spike was removed in 2026-12-08 maintenance; it does not require a replacement database. See STORAGE and ROADMAP.
- Secrets only in ignored local environment/secret storage. No raw provider payloads or credentials in logs. Generated drafts, budgets, media plans/catalog/upload receipts and test state live under ignored .postflow.
- External media effects belong in a provider adapter and must be explicitly selected by a CLI operation. Standard tests inject a fake uploader; they never upload or delete user media. Verify source hashes and retain originals unless the user separately confirms a safe cleanup after remote verification.
- Biome lints, Prettier formats; UTF-8/LF through EditorConfig and Git attributes. Changes must pass applicable lint, formatting, types, tests and build.
- Install with npm ci so prepare activates Husky. Staged lint/format, commit-msg commitlint and pre-push type checks support the Spendwise PR process; CI runs the full gate independently. Use phase/NN-slug for new roadmap phase branches and record N/A checks explicitly in PRs.
- Preserve existing work, distinguish implemented behavior from plans, and record constraints and evidence with each increment. Never treat a mock response or provider self-report as factual verification.

## Enforced schema and operation boundaries

Public schemas belong to their domain contracts module. Private feature schemas belong to features/<feature>/schemas; provider wire validators to providers/<provider>/schemas; environment validators to config/schemas. Schema modules contain schemas and inferred types, with private schema factories where useful. They do not export operational functions. Operations may call imported parse/safeParse, but must not import runtime Zod to construct validators inline.

Use commands/<action>-<resource>.ts for CLI operations and feature command composers for wiring, following the same responsibility boundary as Spendwise's HTTP routes. Keep shared CLI types/catalog separate from parsing and required-option validation. Separate nontrivial provenance validation from file repositories; leave small private helpers with their operation when cohesive.

Run npm run architecture:check. It is part of check/check:ci and scans production TypeScript in all workspaces. The AST rules reject runtime Zod imports outside schema owners, exported operations in schema modules, platform dependencies in contracts and backend imports from spikes. This is a targeted guard, not a complete dependency graph analyzer or a substitute for review. See [architecture review](./ARCHITECTURE_REVIEW.md).

Require one blank line between the import block and the following declaration or comment. npm run format applies this spacing; npm run lint and the staged hook reject missing separation. The check uses the TypeScript parser and covers tracked/non-ignored TypeScript and MJS files, including multiline and type-only imports.

## Cohesive functions and traversal

Keep traversal/orchestration at one level of abstraction. When a loop or operation mixes distinct responsibilities (AST navigation, import rules, export rules; or transport, HTTP status policy and output parsing), extract named helpers for those responsibilities. The loop should dispatch or coordinate; helpers own their rule groups. Keep independent checks as independent if statements so diagnostics accumulate. Use type guards for AST node narrowing; do not introduce a switch solely to replace unrelated conditions. Use early returns for inapplicable cases.

Small single-use helpers stay private in the same module. Create a separate module only when it has a distinct owner or reuse requirement. A cohesive option parser, repository traversal or lock lifecycle may retain its local checks; multiple if statements or nesting alone do not justify splitting it. Preserve diagnostic paths/order, exception boundaries, locking, side effects and public behavior when extracting helpers.

This is a required code-review criterion across backend, contracts and tooling. Reviewers should request corrections when traversal mixes unrelated rule families or pure analysis with file/network effects. The PR checklist records the review; architecture:check enforces its specific schema/import rules and does not automatically prove function cohesion. Avoid arbitrary line/branch limits as a substitute for this review.

## Project-wide pattern

The adopted [design pattern](./DESIGN_PATTERN.md) is mandatory across the repository: feature-oriented modules, functional core/imperative shell, repositories for persistence and adapters for external effects. New code and changes to existing code must use these responsibility boundaries. Apply the cohesive-function rules above to all features, experiments, tooling and test support; use the concrete examples in the design guide rather than adding speculative layers.

## Local revision integrity

Original generation records and committed revisions are immutable. Edits require expectedRevision under the same per-draft lock used for approval. Approval must bind the current revision number and content hash; new edits never inherit approval. Explicitly selected historical exports preserve their own review state. Keep pure revision/provenance rules separate from JSON coordination and artifact writes; retain source context/provider metadata and the existing generation budget. Review/export operations must not invoke the provider or silently migrate old experiment files.

## Composite content review

Caption and art copy form one complete-post revision. Never attach previous revision media/approval to a new revision, even for caption-only changes. Bind approval to source and media manifest/checksums; export the exact verified buffers. Keep render/export mapping pure, native IO in adapters and each CLI command separate. When promoting an experiment, move its implementation/dependency/tests to the definitive owner and update wrappers instead of retaining a second core copy.

## Editorial provenance and automated review

Generated source must carry matching request/model/prompt/usage and selection metadata; manual revisions/samples must not inherit a claim of generation. Keep planning/normalization/editorial rules pure and transport/checkpoint/budget/native inspection in their owners. Prevent duplicates across historical revisions under a brand/channel lock, not with an unlocked read-before-write. Use checkpoints for recovery without retries or budget resets. Preflight reports must distinguish structural checks from human factual/identity decisions; never invent human review time or approval.
