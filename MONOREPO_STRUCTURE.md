# Repository structure

One independent npm workspace and one root lockfile. PostFlow follows Spendwise's responsibility boundaries, adapted to a headless local product. Do not treat the cloud/database spikes as production requirements.

```text
postflow/
  backend/
    src/
      cli.ts                          # Command composition and sanitized output
      config/                         # CLI catalog/parser, environment loader and limits
      config/schemas/                 # Private environment validators
      features/
        brands/                       # Context import, versioning and file repository
        contents/                     # Prompt, generate/save/list/read/recovery
        usage/                        # Budget policy, reservations and local lock
      providers/groq/                 # HTTP transport and validated output mapping
      providers/groq/schemas/         # Wire envelope and derived response JSON Schema
      infrastructure/files/           # Atomic JSON, directory reads and file lock
      lib/operation-error.ts          # Controlled diagnostic codes
    fixtures/                         # Example public/test context, no credentials
    tests/
      features/                       # Brand, generation and usage behavior
      infrastructure/                 # File conflicts and interrupted writes
      integration/                    # End-to-end local draft lifecycle/recovery
      support/                        # Synthetic provider and isolated state
    build.mjs
  packages/contracts/src/
    generation.ts                     # Generation input/output and metadata
    brands.ts                         # Active brand context/key/version contracts
    drafts.ts                         # Active draft IDs and saved generation records
    experimental/brands.ts            # Isolated D1 HTTP contracts
    art.ts                            # Art template input
  spikes/
    text-generation/
      src/cli.ts                      # Legacy experiment, delegates core to backend
      src/features/contents/          # Legacy input parsing/export only
      fixtures/
    media-template/
      src/cli.ts
      src/features/art/               # Versioned template, composition and export
      src/infrastructure/raster/      # Native text adapter
      tests/features/art/
      fixtures/
    infrastructure/
      src/index.ts                    # Worker experiment export
      src/app.ts                      # Middleware + router mounting only
      src/config/schemas/             # Private runtime validators
      src/middleware/
      src/features/brands/routes/     # One method + path per module
      src/features/brands/            # Route composition and D1 repository
      src/features/jobs/              # Experimental atomic claim/lease fencing
      src/features/system/routes/
      src/infrastructure/database/
      migrations/
      tests/features/
      tests/integration/
      tests/support/
  docs/
  package.json
  package-lock.json
```

Core prompt/provider/usage code and its tests were promoted from the text spike to backend; there is no second copy in experiments. Backend must not depend on spikes. Legacy experiments may consume explicit backend exports. Shared contracts own public runtime schemas and inferred types. Private schemas live under the owning schemas/ directory; operations import validators instead of constructing them. Usage ledgers live in features/usage/schemas; generation checkpoints in features/contents/schemas.

Feature commands/ directories contain one CLI operation per module; brand-commands.ts and draft-commands.ts compose them. Shared CLI types, command catalog and required-option helper have separate owners. Tone descriptions use a typed catalog. Pure context hashing and draft provenance validation do not perform filesystem operations.

Features own behavior; infrastructure owns filesystem/native/runtime details. Entry points stay thin. Add controllers/services/packages only when they have a distinct responsibility; no empty frontend or packages/domain scaffolding.

The local backend has no HTTP endpoints yet. When added, follow the existing convention: exactly one method + path per features/<feature>/routes module, a feature composer and cross-cutting middleware in app.ts. The experimental D1 schema is not the local library schema or a mandatory next migration.

Generated drafts, checkpoints, usage, art and test state stay under ignored .postflow. Dependencies and dist are ignored. SQLite/D1 adoption and any distant PostgreSQL evaluation remain governed by STORAGE and ROADMAP; a working spike does not advance that gate.

Repository quality lives in .husky (local hooks), .github (CI and Spendwise-derived PR template), commitlint.config.mjs, lint-staged.config.mjs and scripts/quality (documentation links and TypeScript AST architecture checks). Tooling tests stay in scripts/tests and are covered by scripts/tsconfig.json. Generated .husky/\_ installers are ignored, not committed.

The project-wide [design pattern](./docs/DESIGN_PATTERN.md) governs these owners. Pure brand snapshot creation/validation lives in features/brands/brand-version.ts. Draft query projections and checkpoint materialization live in contents/draft-mapping.ts and checkpoint-mapping.ts; repository/recovery modules coordinate their IO. Single-use ledger readers, legacy argument parsing and export-content builders remain private helpers beside their adapter.

Phase 2 review adds contents/draft-review.ts (pure revision/approval rules), draft-review-repository.ts (append-only JSON coordination), schemas/draft-review.ts (private persisted format), draft-export-mapping.ts and draft-export.ts (selected bundle construction/IO). Individual edit/approve/history/export commands consume these owners. contracts/drafts.ts retains immutable generation schemas and adds review/export DTOs without migrating original records.

Phase 3 adds features/posts (manual Instagram source revisions, pure rules/render/export mapping, verified media repository and one CLI command per operation). Renderer/template and raster adapter were promoted to backend/features/art and infrastructure/raster, along with their tests; the media spike imports the explicit backend/art export. Canonical post DTOs live in contracts/posts. The shared infrastructure/files/write-bundle adapter stages complete render/export directories. Sharp remains external to the Node CLI bundle and absent from the Worker experiment.

Editorial additions: contracts/editorial owns config/selection/result/provenance/report DTOs; contracts/post-copy owns the shared copy shape re-exported from posts. features/posts owns pure editorial-planner/validation, generate-post coordination, private generation checkpoint schemas/repository, validate-post native inspection, and sample-posts isolated proposals. lib/content-fingerprint is shared with Threads. providers/groq/request-completion owns common transport/status/envelope handling; Instagram and Threads retain separate prompts/result validation. config/channel-policy records dated primary-source checks. The sample CLI is thin; contact-sheet composition stays in infrastructure/raster.
