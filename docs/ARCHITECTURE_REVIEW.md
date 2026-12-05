# Structural review against Spendwise

Review date: 2026-12-03. Scope: all 64 production TypeScript modules across backend, contracts and the three spikes, plus their entry points, tests, package exports and delivery checks. This is a structural review, not a penetration test or a claim that future roadmap features exist.

## Reference and findings

Compared Spendwise docs/PROJECT_CONVENTIONS.md and MONOREPO_STRUCTURE.md with actual config/environment.ts, config/schemas/environment-schema.ts and features/wallets/wallet-routes.ts. The applicable pattern is explicit ownership, schemas separate from operations, domain contracts, thin composition and tests outside src. Framework-specific choices do not determine these boundaries.

| Area                 | Finding                                                                                                    | Applied result                                                                                                                                                  |
| -------------------- | ---------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Usage                | reserve-usage.ts mixed persisted schema and reservation rules                                              | features/usage/schemas/usage.ts owns validator/type; reserve-usage.ts owns policy; file-budget.ts owns locking/persistence                                      |
| Public contracts     | library.ts mixed brands, drafts and private recovery records; brands.ts represented only the D1 experiment | brands.ts owns active contexts/versions; drafts.ts owns saved drafts/generations; experimental/brands.ts isolates D1; library.ts removed                        |
| Recovery             | Private request/checkpoint schemas were published as generic shared library contracts                      | features/contents/schemas/generation-checkpoint.ts owns private formats and infers types from canonical public validators                                       |
| Groq                 | Wire schema and response-envelope construction lived inside HTTP generation; output fields were duplicated | providers/groq/schemas/completion.ts owns validators; wire structure derives from outputSchema, with a compatibility test preserving the previous request shape |
| Identifiers          | Repositories constructed UUID schemas inline                                                               | draftIdSchema and generationIdSchema are canonical imported validators                                                                                          |
| Brand provenance     | Draft validation imported hashing from a file repository                                                   | brand-context.ts owns pure hashing; draft-validation.ts owns provenance checks; repositories own filesystem work                                                |
| CLI                  | Multi-operation modules mixed handlers, catalog, shared types and parsing                                  | commands/ contains individual operations; feature composers only wire handlers; shared CLI catalog/types and required-option helper are separate                |
| Environment          | Generation command loaded .env and checked credentials inline                                              | config/generation-environment.ts loads and validates using config/schemas; only generation loads credentials                                                    |
| Prompt               | Tone catalog shared a module with prompt assembly                                                          | tone-catalog.ts uses satisfies Record<GenerationInput['tone'], string>; prompt text/version stay together                                                       |
| Infrastructure spike | Routes, middleware, SQL schema/repositories and test support already had distinct owners                   | Retained; imports updated to experimental contracts; endpoint modules remain separate                                                                           |
| Media/text spikes    | Template, native raster adapter, export and legacy text flow already had explicit owners                   | Retained; no second core generator or forced HTTP/service abstraction                                                                                           |
| Tests/tooling        | Functional tests already lived outside src; architectural boundaries lacked enforcement                    | Added AST architecture gate and three negative/positive rule tests; added provider wire compatibility test                                                      |

## Verification and compatibility

npm run check:ci passed locally: architecture scan, Markdown links, Biome, Prettier, strict TypeScript, both bundles and 32 tests (19 backend, 3 media, 3 infrastructure, 7 tooling). Synthetic-provider integration covers brand versions, generation/history, immutable writes and saved-response recovery. Provider schema compatibility checks the exact prior wire structure.

JSON field names, schemaVersion, filenames, limits, prompt text/version and command names were preserved. No migration, live provider call, budget reset, publication or deployment was performed. Existing ignored operator state is outside the refactor. Package exports changed internally and all workspace consumers were updated.

The architecture guard scans every production module, rejecting the specific boundary regressions above. It does not prove arbitrary computed/dynamic dependencies, all possible schema aliases or business correctness. Human review remains necessary. Hooks/CI run the gate independently of this report.

## Scope after review

No empty domain/service/controller layers were added. Firebase, frontend, OpenAPI generation and browser tests remain conditional on future scope. JSON remains current storage; SQLite and PostgreSQL retain their later evidence-based gates. Editing, approval and dedicated export remain Phase 2 work. PR #1 consolidates this change; merge requires separate authorization.

## Function responsibility follow-up

Reviewed branching/traversal in production backend, contracts, all three spikes and quality scripts. Applied the following corrections without changing public behavior:

- architecture-rules.ts: traversal dispatches to private checkImport/checkSchemaExport; independent rules still accumulate diagnostics, with normalized file prefixes preserved.
- check-import-spacing.ts: missingImportSpacing handles pure AST analysis; the runner owns file reads, fixes and diagnostics.
- local-markdown-links.ts: document/code-fence traversal delegates destination resolution and validation to checkLocalLink.
- providers/groq/generate.ts: orchestration delegates HTTP transport, HTTP failure policy and completion parsing to private helpers, preserving error sanitization and no-retry behavior.

Other option parsers, repository traversals, middleware guards and media composition retain cohesive local checks. Usage reservation/pause/lock release remains one lifecycle so extraction cannot move effects outside the lock. No helpers were extracted solely to reduce if counts, and no extra layers/dependencies were added.

Two additional architecture regression tests cover exact diagnostic ordering/path normalization and multiple exported function values versus private declarations/types. Current verification is recorded in QUALITY. The new convention and PR checklist require review of function cohesion; the AST gate remains a targeted architecture check.

## Project-wide pattern adoption

The [design pattern](./DESIGN_PATTERN.md) is now an explicit repository-wide implementation rule, referenced from conventions, architecture and the AI project guide. Reviewed the remaining source responsibilities against it and applied these corrections:

- Brand repositories delegate snapshot creation and provenance validation to brand-version.ts; time is obtained by the caller.
- Draft repositories delegate query projections to draft-mapping.ts; checkpoint recovery delegates identity checks and materialization to checkpoint-mapping.ts.
- Budget coordination delegates ledger loading/validation to a private reader called inside the original lock; pause failure/lock-retention semantics remain together.
- The legacy text input adapter delegates argument parsing to a private parser. Text and image export adapters delegate Markdown/metadata construction to private builders; file writes remain in the adapter.
- Existing infrastructure middleware/routes, SQL CRUD, native raster adapter, schema modules, CLI composition and quality tooling retain their explicit owners. Small cohesive checks remain with their operation.

Production-module count is now 67 (three responsibility modules added). No new dependencies, public CLI commands, schema format, storage migration or live provider calls were introduced. Existing behavior tests and artifact export smoke checks validate compatibility; details in QUALITY.

## Phase 2 completion

Editing/revision conflicts, approval by revision, history and dedicated text export are now implemented. Earlier "pending Phase 2" notes above describe the scope at those historical commits. The new implementation follows the adopted pattern: public DTOs in contracts/drafts, private persisted schema under contents/schemas, pure rules/mappings, append-only repository and one CLI operation per module. No schema construction was added to operational code. Scope and verification: [roadmap](./ROADMAP.md#fase-2--fundação-e-primeira-fatia-de-texto), [backend](../backend/README.md), [quality](./QUALITY.md).

## Phase 3 first increment

The complete-post source follows feature ownership: public schemas in contracts/posts; pure source/approval rules and render/export mapping; JSON source/media repositories; native renderer under backend/features/art and infrastructure/raster; one CLI operation per module. Source is explicitly MANUAL and independent of provider-generated Threads draft history. The renderer/dependency/tests were moved rather than duplicated; the spike imports the backend export. The shared file-bundle adapter has two real consumers (render and export). No backend import points into spikes.

The import-spacing scanner now skips missing cached files during automatic working-tree enumeration, so moves/deletions can be checked before staging; explicitly supplied missing paths still fail. Remaining phase gates are tracked in ROADMAP and COMPLETE_POSTS.
