# Repository structure

One independent npm workspace and one root lockfile. PostFlow follows Spendwise's responsibility boundaries, adapted to a headless local product. Do not treat the cloud/database spikes as production requirements.

```text
postflow/
  backend/
    src/
      cli.ts                          # Command composition and sanitized output
      config/                         # Argument validation and operational limits
      features/
        brands/                       # Context import, versioning and file repository
        contents/                     # Prompt, generate/save/list/read/recovery
        usage/                        # Budget policy, reservations and local lock
      providers/groq/                 # External HTTP transport only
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
    generation.ts                     # Brand context and generation schemas/metadata
    library.ts                        # Versioned local brand/request/draft contracts
    brands.ts                         # Existing experimental D1 HTTP contracts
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

Core prompt/provider/usage code and its tests were promoted from the text spike to backend; there is no second copy in experiments. Backend must not depend on spikes. Legacy experiments may consume explicit backend exports. Shared contracts own runtime schemas and inferred types; private parsing stays with its owner.

Features own behavior; infrastructure owns filesystem/native/runtime details. Entry points stay thin. Add controllers/services/packages only when they have a distinct responsibility; no empty frontend or packages/domain scaffolding.

The local backend has no HTTP endpoints yet. When added, follow the existing convention: exactly one method + path per features/<feature>/routes module, a feature composer and cross-cutting middleware in app.ts. The experimental D1 schema is not the local library schema or a mandatory next migration.

Generated drafts, checkpoints, usage, art and test state stay under ignored .postflow. Dependencies and dist are ignored. SQLite/D1 adoption and any distant PostgreSQL evaluation remain governed by STORAGE and ROADMAP; a working spike does not advance that gate.

Repository quality lives in .husky (local hooks), .github (CI and Spendwise-derived PR template), commitlint.config.mjs, lint-staged.config.mjs and scripts/quality (dependency-free documentation checks). Tooling tests stay in scripts/tests and are covered by scripts/tsconfig.json. Generated .husky/\_ installers are ignored, not committed.
