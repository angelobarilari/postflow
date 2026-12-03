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
