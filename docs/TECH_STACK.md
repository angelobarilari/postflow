# Stack and rationale

Current engineering baseline follows Spendwise where applicable; it does not copy Firebase or frontend dependencies. Runtime/cloud selections remain subject to operational validation.

| Area                         | Current direction                             | Evidence / boundary                                                                                               |
| ---------------------------- | --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Language                     | Strict TypeScript, ESM, Node 22               | Backend, experiments and quality scripts typechecked                                                              |
| Workspace                    | npm workspaces, one root lockfile             | Same package-manager model as Spendwise; replaces the initial pnpm proposal                                       |
| Contracts                    | Zod 4 in packages/contracts                   | Shared input/output schemas; production OpenAPI still pending                                                     |
| Text                         | Groq Free, fixed gpt-oss-120b                 | Real draft generation tested; no paid fallback                                                                    |
| Current persistence          | JSON/Markdown                                 | Used by the generator; no database required                                                                       |
| Later structured persistence | Evaluate SQLite; D1 only if Workers is chosen | Spike tested locally; adoption deferred until a concrete need or the continuous-cloud gate                        |
| HTTP                         | Hono                                          | Feature-owned brand routes tested in workerd; not a production API                                                |
| Runtime                      | Workers candidate; Node runs the CLI          | Local Worker compatibility date pinned to 2026-08-01, supported by installed Miniflare                            |
| Quality                      | Biome, Prettier, TypeScript, node:test        | Central root commands; no Vitest dependency needed for these experiments                                          |
| Local Git feedback           | Husky, lint-staged, commitlint                | Staged lint/format, Conventional Commits and pre-push types; no replacement for CI                                |
| Documentation gate           | Dependency-free Node Markdown checker         | Local links/images checked in the aggregate gate; external URLs/anchors are not tested                            |
| Media                        | Deterministic template with local Node/Sharp  | PNG/JPEG EN/pt-BR validated; cloud renderer, remote storage and optional generative image provider remain pending |

Continue JSON for the next local increments while sufficient. PostgreSQL/Supabase/Hyperdrive are not current requirements and are not the planned next migration: reassess only in distant expansion with demonstrated need. An interface alone does not justify changing databases. Runtime Node with local SQLite remains a later alternative to D1 if hosting direction changes. The difference between JSON, SQLite and D1 is recorded in STORAGE.

CI is implemented and validated: clean installation, commit/title checks and the 60-test aggregate gate. Husky is active for local commits/pushes; CI sets HUSKY=0 and runs the checks independently. See DEVELOPMENT_WORKFLOW and QUALITY for evidence and remaining server-side protection limits.

No React, Mantine, Zustand, interface localization framework, browser E2E framework or microservices are installed. HTTP/API authentication, generated OpenAPI, production provisioning, cloud limits and billing validation remain future work. The local CLI foundation exists; it is not a deployed service.

## Phase 3 ownership update

Sharp 0.35.6, the deterministic renderer/template and raster adapter now belong to backend, with their three tests. The Node bundle leaves Sharp external; the Worker experiment does not import it. The media spike consumes @postflow/backend/art, retaining only its legacy CLI/export wrapper. Posts use a separate canonical manual-copy contract, append-only JSON, revision-bound media approval and staged complete export. No new dependency version, DB, UI or cloud renderer was added.
