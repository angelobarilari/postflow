# Environment configuration

All service environment files live in the repository root. Runtime files are private and ignored by Git; only blank `.example` templates are versioned. Do not put credentials in source, publication JSON, prompts or documentation.

Use double quotes for every value in both private files and templates, including empty placeholders (`KEY=""`). The Threads example matches the existing three variables exactly: `THREADS_ACCESS_TOKEN`, `THREADS_ID` and `THREADS_SECRET_KEY`. The unused `THREADS_USER_ID` placeholder was removed; no verified account ID was inferred from the legacy ID.

Cloudflare configuration was removed on 2026-12-08 at the user's request: neither the private file nor its template remains. No current capability requires Cloudflare; its credentials were not revoked remotely and editor history outside the repository was not changed.

| Service    | Private file      | Template                                              | Current consumer                                                        |
| ---------- | ----------------- | ----------------------------------------------------- | ----------------------------------------------------------------------- |
| Groq       | `.env.groq`       | [.env.groq.example](../.env.groq.example)             | Backend generation                                                      |
| Instagram  | `.env.instagram`  | [.env.instagram.example](../.env.instagram.example)   | Local manual publication scripts                                        |
| LinkedIn   | `.env.linkedin`   | [.env.linkedin.example](../.env.linkedin.example)     | Local manual publication scripts                                        |
| Threads    | `.env.threads`    | [.env.threads.example](../.env.threads.example)       | Integrated publisher; token validated, account ID discovered by `/me`   |
| Cloudinary | `.env.cloudinary` | [.env.cloudinary.example](../.env.cloudinary.example) | Local media upload adapter, configured and tested; no social publishing |

Copy a template to its private filename and fill it locally. Templates contain no credentials. `LINKEDIN_MEMBER_ID` identifies the authorized personal profile; it is not the OAuth client ID. Instagram and Threads tokens are separate credentials. Cloudinary's signed server-side upload uses a Cloud Name, API Key and API Secret; no OAuth token is used. Do not paste these values into chat or source code.

The Cloudinary variables are loaded only by `media:upload`. Scanning and recording prior publication status do not require them. The generic media intake does not publish to Instagram, Threads or LinkedIn.

On 2026-12-08, the local configuration was used to upload and verify 15 media assets in six groups. No credential values are recorded here. The private file remains ignored by Git.

On 2026-12-09, the configured LinkedIn token was accepted by the user-info endpoint and used for one three-image post; LinkedIn returned HTTP 201 for creation and HTTP 204 for a commentary correction. This validates only that operation and token at that time, not future validity, other permissions or an integrated publisher. No token was refreshed.

The root `.env` is optional global configuration. The backend reads `.env.groq` first, then `.env` as a compatibility fallback. Existing process environment variables have priority over both files. Social scripts must read their own service file explicitly: creating a template does not implement a publisher.

## Audit on 2026-12-08

- Instagram and LinkedIn credentials were moved from `.env.instagram.local` and `.env.linkedin.local` to their canonical names, preserving their bytes and updating all local consumers. Old filenames were removed.
- The first audit found no variables in the root `.env` and no Groq/Threads credentials in the current project files. Blank service files were initially created. That search was incomplete: a subsequent review of VS Code local history recovered this repository's earlier Groq, Threads and Cloudflare credentials. Groq and Threads remain restored in `.env.groq` and `.env.threads`; the unused Cloudflare configuration was subsequently deleted at the user's request. Recovery was checked by reading back the retained values without printing secrets. They must not be described as missing or requiring replacement solely because the first audit did not find them.
- `.gitignore` ignores `.env` and `.env.*`, with exceptions only for `.env.example` and `.env.*.example`. Examples must stay credential-free.
- The current PostFlow application persists JSON under `.postflow`; no Supabase adapter or live database configuration was found. Spendwise's Supabase project is independent and its credentials must not be copied here automatically.

The user confirmed on 2026-12-08 that Supabase belongs to Spendwise and no JSON-to-Supabase migration is requested. Keep active PostFlow JSON records. SQLite/D1 was an independent retired experiment, not the storage being replaced.

On 2026-12-13, the retained Threads access token was accepted by `GET /me` and resolved the authorized profile `29356253977371924` for `from.minhanh`. The configured `THREADS_ID` is not that profile ID and is not used as the account ID by the publisher. No new Threads post was published during this check. `THREADS_SECRET_KEY` remains retained app configuration and is not used by the current publishing flow.

Recovery used older nonempty versions of this project's `.env` from VS Code history. The same history includes an empty version before this environment-file reorganization; it does not establish who removed the earlier values. The separate LinkedIn operation on 2026-12-09 is recorded above. `THREADS_ID` and `THREADS_SECRET_KEY` retain their original names; the ID is not the account ID. No new token was issued. Evidence without secrets: `.postflow/credential-recovery-audit.json`.

During the 2026-12-08 environment audit, no token was refreshed, API key retrieved or social post published. The later LinkedIn publication was a separate, explicitly authorized operation.

Validation history: the initial environment reorganization passed the then-current gate of 58 tests and backend build and audited four retained service files. The later Cloudinary implementation passed the full local gate with 63 tests (54 backend, 9 tooling), and a separate real upload test verified 15 assets. See [QUALITY](./QUALITY.md) for the distinction between automated checks and remote effects.
