# Project design pattern

PostFlow adopts a feature-oriented modular monolith with a functional core and an imperative shell. Apply it to backend, contracts, all experiments, scripts and future capabilities from the start. The responsibility boundaries follow Spendwise; frameworks and storage choices remain PostFlow decisions.

## Responsibilities

| Responsibility                                   | Owner                                                             | Current examples                                                                                 |
| ------------------------------------------------ | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Public data shape and inferred types             | Domain module in packages/contracts                               | brands.ts, generation.ts, drafts.ts, art.ts                                                      |
| Private runtime data shape                       | Owning schemas/ directory                                         | usage ledger, checkpoint, environment and provider envelope                                      |
| Business rules and deterministic transformations | Named feature module, or private helper for a single cohesive use | reserve-usage.ts, brand-version.ts, draft-validation.ts, draft-mapping.ts, checkpoint-mapping.ts |
| Use-case coordination                            | Feature operation                                                 | generate-drafts.ts coordinates budget, provider and recovery                                     |
| Input/output boundary                            | Individual CLI command or HTTP endpoint                           | commands/show-brand.ts                                                                           |
| Storage                                          | Repository and filesystem/database adapters                       | brand-repository.ts, draft-repository.ts, infrastructure/files                                   |
| External services and native runtime             | Provider/native adapter                                           | providers/groq, infrastructure/raster                                                            |
| Composition                                      | Thin entry point or feature composer                              | cli.ts, brand-commands.ts                                                                        |
| Tooling                                          | Analysis/rules separate from scanning, writes and reporting       | architecture-rules.ts; check-import-spacing.ts private analyzer                                  |

Public contracts contain data schemas and inferred types. They may group related schemas of the same domain; one file per schema is not required. Operational functions belong to their feature or adapter. Private schema factories can remain with their schemas.

For media, `features/media` owns deterministic grouping, source verification, per-destination status and upload orchestration; `providers/cloudinary` owns the signed Cloudinary effect. The local JSON catalog is authoritative. Cloudinary tags mirror operator-recorded state at upload time and are not a social-platform status lookup.

## Dependency and function rules

Rules and mappings receive data, return results or controlled failures, and do not read files, call providers, access environment variables or obtain the clock/random IDs. The operation or adapter obtains runtime values and passes them in. Deterministic hashing is allowed; platform details must not enter public contracts.

Operations coordinate existing responsibilities. Repositories own persistence and invoke imported validation/mapping rather than embedding nontrivial business transformations. JSON implementation details remain behind repositories. Current use cases may compose the concrete local repositories directly: a repository interface, dependency-injection container or separate domain package is not required until another implementation or consumer makes it useful. The text provider already has an injected function boundary.

Keep functions at a clear level of abstraction. Separate traversal from rule families, transport from response policy/parsing, and artifact construction from writes. Independent validation rules remain independent if statements. Use type guards and early returns where they clarify applicability. Single-use helpers stay private in the same module unless a separate module has a distinct responsibility.

Preserve the lock lifecycle and exception boundaries when extracting helpers. Reservation must be persisted before provider effects; a failed pause must retain the generation lock. Helpers called under a lock must remain under it. Public errors, diagnostic order, IDs, JSON formats and recovery semantics are compatibility requirements.

Small cohesive parsers, CRUD adapters and simple guards may remain inline. Do not create pass-through layers, generic common/services modules, classes or an interface per function merely to match a diagram. A future HTTP, database or UI implementation follows these same boundaries when its roadmap gate is reached.

## Review and verification

Every implementation PR must identify the owner of new behavior and check function cohesion, dependency direction and effect boundaries using PROJECT_CONVENTIONS and the PR checklist. This also applies to prototypes, test helpers and tooling; test setup may use IO deliberately while assertions remain focused on observable behavior.

architecture:check enforces targeted schema/import boundaries. Lint, import spacing, formatting, strict types, behavior tests and builds complement it. No check currently proves all function responsibilities or every possible runtime dependency; code review must assess these explicitly. Prefer tests of observable behavior and boundary failures over tests that copy private helper implementation.

See [conventions](./PROJECT_CONVENTIONS.md), [concrete structure](../MONOREPO_STRUCTURE.md) and [applied review](./ARCHITECTURE_REVIEW.md). JSON remains the active storage; this pattern does not authorize a database migration, frontend, deployment or new product phase.
