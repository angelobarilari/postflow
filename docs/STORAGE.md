# Persistence: current local JSON storage

## Current state, 2026-12-08

PostFlow uses JSON and media files under `.postflow` for brand versions, generation checkpoints, drafts, revisions, approvals, publication records, media-import plans/catalog/upload receipts and usage accounting. The backend has no active SQLite, D1 or Supabase adapter. Spendwise uses a separate Supabase project; that does not connect PostFlow to it.

The user explicitly confirmed on 2026-12-08 that the Supabase reference was a mix-up with Spendwise. No JSON migration or deletion is requested. These files are the active persistence implementation, not an abandoned database proposal. For example, `.postflow/usage.json` records consumption/pauses and `.postflow/library` stores versioned content and review state; deleting them would lose application state or accounting protections.

| Component                                                | Status                     | Maintenance action                                                         |
| -------------------------------------------------------- | -------------------------- | -------------------------------------------------------------------------- |
| Local JSON library, usage ledger and publication records | Active                     | Preserve; not disposable test data                                         |
| SQLite/D1 infrastructure spike                           | Retired                    | Code, migrations, exclusive dependencies and generated local state removed |
| Supabase                                                 | Separate Spendwise service | No connection or migration in PostFlow                                     |
| Generated budget/backend/editorial test output           | Disposable                 | May be removed; tests can recreate it                                      |

The obsolete `spikes/infrastructure` experiment, its experimental HTTP contracts, migrations, tests, local D1 state and exclusive dependencies were removed. Earlier successful tests are historical evidence, not a runnable component. No replacement database was introduced and no records were sent to Supabase.

Keep the current JSON library and usage ledger: they hold operator state, not disposable test output. Brand-scoped repositories coordinate guarded writes and immutable versions. Saved provider responses can be materialized without another API call; absent responses cannot safely be recreated by assuming a call failed.

## Future persistence gate

Choose a database only when queries, concurrency or continuous cloud scheduling require it. Supabase/PostgreSQL may be evaluated with a dedicated project, schema, access policies, migration, backup/restore and integrity tests. SQLite/D1 is no longer a mandatory first step. A database in another project does not authorize copying credentials or switching storage.

File locks are local, not distributed. Cloud operation requires a durable-storage decision compatible with its host. Existing local records must be imported and verified if migration is authorized.

## Completed Phase 2 review storage

Original generation JSON remains immutable. Per-draft revisions 2+ are exclusive-created under drafts/<id>/revisions/<number>.json; revision 1 is read from the original generation. Approvals use drafts/<id>/approvals/<number>.json and bind content hashes. Edit/approve share a draft.lock; stale expectedRevision fails rather than overwriting. These operations never touch provider usage.

Historical reads validate contiguous revision numbers, source identities and content/parent hashes. Approvals are enumerated before revisions so observed approvals cannot reference a concurrently unobserved append. Temporary incomplete files are ignored; corrupt committed files fail explicitly. Export builds draft.json/draft.md in a hidden staging directory and renames the complete bundle into exports/. Interrupted staging may remain and must not be treated as a completed export. This preserves normal-operation completeness, not a guarantee against all power-loss/filesystem failures. No silent migration of original spike exports or database adoption.

## Phase 3 manual post artifacts

Post source revisions, per-revision render bundles and approvals remain append-only JSON/local files. Edit/render/approve share post.lock. Reads observe approval before media; committed image files must match manifest sizes/checksums and source revision. Export uses the same verified buffers, writes caption/metadata/Markdown/PNG/JPEG into a staging directory and publishes one complete bundle by rename. Interrupted staging is not a complete artifact. Historical renders stay valid with their recorded template/runtime; a new render requires a new revision. No migration or database was added.

## Editorial locks and recovery

Instagram creation/editing/generated materialization use posts.lock per brand around history duplicate checks and immutable source writes. Thread generation recovery/edit/approval use a separate threads.lock. Lock order is brand/channel → existing content lock for review writes; no operation under a content lock requests the budget lock. Generated Instagram uses generation.lock → checkpoint lock → brand posts lock through commit, so a subsequent generated plan observes the result. Manual writers may cause a safe conflict; they do not trigger a provider retry.

Checkpoint result persistence precedes source commit. A failed source commit or blocked generated content retains its result and conservative reservation/paused state. Recovery never invokes the provider or changes usage; it does not bypass duplicate/editorial rejection for new source records. Original Threads generators retain their existing reservation semantics and saved-response recovery. JSON remains current storage.

## Local media intake

Media scans persist under `media/plans`; publication attestations are stored under `media/catalog/<brand-or-unassigned>/<group-id>.json`; upload receipts and per-asset Cloudinary results live under `media/uploads/<brand-or-unassigned>/<group-id>.json`. A group is fingerprinted from its label, relative paths and file hashes. Each destination status is recorded independently. `posted` Cloudinary tags are mirrors of that local operator record, not a remote social-platform lookup. Uploads use a group lock and persist intent/results; uncertain outcomes block automatic retries. These files are operational state and must be preserved with the rest of `.postflow`.

The 2026-12-08 operational test confirmed 15 Cloudinary assets across six group folders. All 15 source files remained local; this workflow does not delete originals. Asset folder IDs are derived from group identity rather than the human label alone.
