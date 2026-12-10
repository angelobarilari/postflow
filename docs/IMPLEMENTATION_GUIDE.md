# Implementation guide

Confirm [current state](./CURRENT_STATE.md), then start with the [brief](../PROJECT_BRIEF.md), [decisions](./DECISIONS.md), [roadmap](./ROADMAP.md), [design pattern](./DESIGN_PATTERN.md) and [quality gate](./QUALITY.md). Work in the existing backend and canonical contracts; do not recreate retired prototypes.

## Current local workflow

1. Install from the repository root with `npm ci`.
2. Configure the root service files using [ENVIRONMENT](./ENVIRONMENT.md). Groq is required only for actual generation; review, rendering and synthetic tests need no provider key.
3. Import brand context and use [backend commands](../backend/README.md) for generation, drafts, history and review.
4. Use [complete posts](./COMPLETE_POSTS.md) for manual creation, revision-bound rendering, approval and export; use the [editorial workflow](./EDITORIAL_WORKFLOW.md) for planning and structured generation.
5. For media intake, scan and review local groups, record already-published status per destination, then upload only the selected group with `media:upload`. This stores assets in Cloudinary; it does not publish socially. The command preserves local source files.
6. Run `npm run check` for architecture, links, lint, formatting, types, synthetic tests and build. Do not make real provider calls, upload assets or publish as part of standard checks.

The active persistence is guarded JSON with immutable versions, checkpoints, approvals and usage accounting. Supabase belongs to the separate Spendwise project. No migration or replacement database was requested. Preserve operator state and existing pause/recovery rules.

## Retired paths

The SQLite/D1 infrastructure spike and standalone text/media-template wrappers were removed. `spike:text`, the old `art` command and experiment-specific input/export layouts are no longer maintained. Their actual generation and rendering capabilities remain in the backend. A separate generic `features/media` intake was later implemented; do not confuse it with the retired media-template wrapper. Cloudflare credentials and the unused template were also removed. See the [maintenance record](./MAINTENANCE.md).

## Delivery boundaries

Follow [development workflow](./DEVELOPMENT_WORKFLOW.md), [conventions](./PROJECT_CONVENTIONS.md) and [repository structure](../MONOREPO_STRUCTURE.md). Keep strict TypeScript, feature ownership, public schemas in contracts and native/provider effects in adapters. Preserve user changes. Do not import Spendwise code, credentials, financial data or frontend assumptions into this project.

Future HTTP, scheduling, hosting and SaaS work follows its own roadmap gates. Historical research is not authorization to add infrastructure. Approval of local content does not authorize publication; tests do not approve factual claims or validate remote account permissions.
