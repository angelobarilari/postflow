# Persistence: JSON now, SQLite when needed

## Decision and scope

PostgreSQL is not required at this stage. Its original selection anticipated concurrent cloud jobs before those requirements were demonstrated. Transactions alone do not justify it: SQLite also supports atomic database transactions.

| Stage                                                                                          | Storage                                             | Reason                                                                                                                 |
| ---------------------------------------------------------------------------------------------- | --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Current text generator                                                                         | Local JSON/Markdown drafts and JSON usage ledger    | Single-operator experiment, easy to inspect, no database setup                                                         |
| Next local increments: history, brands, revisions and media metadata                           | Continue JSON while sufficient                      | Add organized file persistence, protected writes and revision handling without requiring a database                    |
| Later persistence gate, before continuous cloud operation or on a demonstrated file limitation | Evaluate SQLite first; D1 only if hosted on Workers | Adopt only when structured queries, relations or write coordination justify it; plan import and recovery               |
| Distant SaaS/interface expansion, only on demonstrated need                                    | Evaluate PostgreSQL, without a mandatory migration  | Reassess measured write contention, queries and operational requirements; an interface alone is not a reason to switch |

The generator remains on JSON. SQLite/D1 exists only in an isolated infrastructure experiment; it is not secretly a new requirement to run the CLI.

The first Phase 2 slice stores immutable brand versions, requests/response checkpoints and three drafts per generation under .postflow/library/brands. Native file adapters stage + flush writes, commit immutable files without overwriting them, and replace the budget ledger under its existing lock. A saved response can be materialized again locally without another IA call. If the response was never checkpointed, recovery refuses an automatic retry. See backend/README.md for layout and limits.

The user explicitly asked to defer SQLite and postpone PostgreSQL even further. Do not interpret the successful SQLite spike as approval to introduce a database in the next feature. The roadmap's later persistence gate controls adoption, not the existence of a repository adapter or migration in a spike.

## What a transaction means

A database transaction groups related writes so all commit or none do. For example, storing a draft and its associated revision together. It is unrelated to Spendwise's financial transactions. No Spendwise customer data is imported into PostFlow.

JSON is adequate for generated files and the current guarded budget ledger. It is a poor long-term substitute for relational persistence once independent operations must query/update brands, revisions and jobs concurrently. The local file lock serializes generator requests; it is not a distributed lock or a guarantee against corruption after power loss.

## SQLite and D1 are related, not interchangeable

Plain SQLite uses a local database file and requires a process with durable storage. A Worker does not keep a durable local SQLite file across requests. D1 exposes SQLite semantics through a managed binding and supports local emulation.

D1 batch executes related statements atomically, with rollback on failure. Its binding does not expose interactive BEGIN/COMMIT transactions. Repositories must use supported batch/atomic statement operations instead of porting PostgreSQL FOR UPDATE/SKIP LOCKED SQL unchanged.

The experiment uses atomic UPDATE...RETURNING for a job claim, unique dedupe identities, workspace constraints and a lease token that prevents late completion by a replaced worker. This proves local database coordination only, not safe repetition of external social/IA effects.

## Validated and pending

Validated locally in workerd: SQLite migrations, Drizzle CRUD, cross-workspace authorization, foreign keys, dedupe, batch rollback, overlapping job claims, lease fencing and persistence after runtime restart. No cloud resources provisioned.

Before adopting D1 in production: confirm actual account limits, costs, region/data handling, backup/restore, migrations, pagination, and measured workload. Migrating to PostgreSQL later would require reviewed schema/queries/data migration and tests; no transparent switch is promised.

Sources consulted: [SQLite use cases](https://www.sqlite.org/whentouse.html), [D1 overview](https://developers.cloudflare.com/d1/), [D1 batch API](https://developers.cloudflare.com/d1/worker-api/d1-database/).

## Completed Phase 2 review storage

Original generation JSON remains immutable. Per-draft revisions 2+ are exclusive-created under drafts/<id>/revisions/<number>.json; revision 1 is read from the original generation. Approvals use drafts/<id>/approvals/<number>.json and bind content hashes. Edit/approve share a draft.lock; stale expectedRevision fails rather than overwriting. These operations never touch provider usage.

Historical reads validate contiguous revision numbers, source identities and content/parent hashes. Approvals are enumerated before revisions so observed approvals cannot reference a concurrently unobserved append. Temporary incomplete files are ignored; corrupt committed files fail explicitly. Export builds draft.json/draft.md in a hidden staging directory and renames the complete bundle into exports/. Interrupted staging may remain and must not be treated as a completed export. This preserves normal-operation completeness, not a guarantee against all power-loss/filesystem failures. No silent migration of original spike exports or database adoption.

## Phase 3 manual post artifacts

Post source revisions, per-revision render bundles and approvals remain append-only JSON/local files. Edit/render/approve share post.lock. Reads observe approval before media; committed image files must match manifest sizes/checksums and source revision. Export uses the same verified buffers, writes caption/metadata/Markdown/PNG/JPEG into a staging directory and publishes one complete bundle by rename. Interrupted staging is not a complete artifact. Historical renders stay valid with their recorded template/runtime; a new render requires a new revision. No migration or database was added.

## Editorial locks and recovery

Instagram creation/editing/generated materialization use posts.lock per brand around history duplicate checks and immutable source writes. Thread generation recovery/edit/approval use a separate threads.lock. Lock order is brand/channel → existing content lock for review writes; no operation under a content lock requests the budget lock. Generated Instagram uses generation.lock → checkpoint lock → brand posts lock through commit, so a subsequent generated plan observes the result. Manual writers may cause a safe conflict; they do not trigger a provider retry.

Checkpoint result persistence precedes source commit. A failed source commit or blocked generated content retains its result and conservative reservation/paused state. Recovery never invokes the provider or changes usage; it does not bypass duplicate/editorial rejection for new source records. Original Threads generators retain their existing reservation semantics and saved-response recovery. JSON remains current storage.
