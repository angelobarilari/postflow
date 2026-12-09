# Retired components and supported replacements

Maintenance on 2026-12-08 removes unused implementation paths rather than leaving parallel prototypes in the repository. Earlier experiment results in research/quality documents remain historical evidence, not executable instructions.

| Removed                                                                                             | Reason                                                                | Supported replacement                                                      |
| --------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| `.env.cloudflare` and its example                                                                   | No active consumer; user explicitly requested removal                 | None required for current local operation                                  |
| SQLite/D1 infrastructure experiment, migrations and exclusive dependencies                          | Isolated prototype never used by the backend                          | Existing guarded JSON repositories                                         |
| Text-generation experiment and `spike:text` command                                                 | Core generation, provider and budget behavior already live in backend | `npm run generate` and draft review commands                               |
| Media-template experiment and standalone `art` command                                              | Renderer and tests already live in backend                            | `posts:create`, `posts:render`, `posts:approve`, `posts:export`            |
| 58 root `.postflow` documentation-edit helpers, old logs, PR-body files and import-spacing fixtures | Temporary delivery/debug artifacts with no active runtime consumer    | Maintained documentation, quality scripts and current maintenance evidence |

The npm workspace now contains only `backend` and `packages/contracts`. Root commands, architecture scanning and the lockfile were updated to remove experiment requirements. Do not recreate the deleted packages to follow an old research command.

Preserved: the JSON content library and usage ledger, publication records and current manual publishing scripts, media/branding assets, Groq/Instagram/LinkedIn/Threads credentials, canonical contracts, backend tests and tooling tests. Spendwise fixtures are inputs used by current tests and documented CLI examples; they are not another application's database.

Removing local Cloudflare files does not revoke credentials in the Cloudflare account or erase editor history outside this repository. No cloud account, deployment, social post or database was changed during this cleanup.

Use [environment setup](./ENVIRONMENT.md), the [backend CLI](../backend/README.md), [complete-post commands](./COMPLETE_POSTS.md) and [editorial workflow](./EDITORIAL_WORKFLOW.md) for current operation. Validation evidence is recorded in [QUALITY](./QUALITY.md).

The documentation was reconciled across the maintained repository guides after this cleanup. [CURRENT_STATE](./CURRENT_STATE.md) is the operative status; the original source remains explicitly historical. No implementation, credentials or remote service was changed during the documentation-only follow-up.

## Subsequent media integration — 2026-12-08

After the cleanup above, a separate generic local-media feature was added to the backend. It is not the retired media-template experiment: `media:scan` groups local images, `media:mark-published` stores operator-declared status per network, and `media:upload` sends one selected group to Cloudinary. A real batch verified 15 assets in six folders; no social post was made and local originals were retained. See [current state](./CURRENT_STATE.md) and [quality evidence](./QUALITY.md).
