# Local PostFlow backend — first Phase 2 slice

Local CLI, versioned brand contexts and JSON draft history. No HTTP server, database, UI, social publishing or background queue is required. One trusted local operator; file permissions are the access boundary. Brand scoping is not SaaS authentication.

## Commands from the repository root

```powershell
npm ci --ignore-scripts
npm run postflow -- help
npm run postflow -- brands:import --brand spendwise --file backend/fixtures/spendwise.json
npm run postflow -- brands:list
npm run postflow -- brands:show --brand spendwise
npm run generate -- --brand spendwise --topic "Your balance is not your spending plan" --tone playful
npm run postflow -- drafts:list --brand spendwise
npm run postflow -- drafts:show --brand spendwise --id <draft-uuid>
```

The sample is educational test context, not verified product availability. Change its name/audience/context/confirmedProductClaims for another brand and import under a new slug. Identical current context reuses its version; changed context creates the next immutable version. Drafts retain their original brand snapshot and hash after later imports.

Generation defaults to English and educational tone. Optional language: en or pt-BR; tones: playful, serious, gentle, educational, bold. Every successful request saves three individually identified drafts in one committed generation record, all revision 1 and DRAFT, with topic, tone, language, provider/model/prompt version and usage.

Only generate reads .env and requires GROQ_API_KEY plus the operator declaration GROQ_PLAN=free. List/show/import/recover need no key and make no IA calls. No key appears in the records. The existing usage pause and reservations are preserved; no live call was made to validate this increment. Tests inject synthetic transport/providers under isolated test state.

## Files and boundaries

```text
.postflow/
  usage.json                         # Existing shared budget ledger, retained
  library/brands/<slug>/
    versions/<version>.json          # Immutable context snapshots
    requests/<generation>.request.json
    requests/<generation>.result.json # Validated response checkpoint
    generations/<generation>.json   # Three drafts committed together
  outputs/                           # Original spike exports, preserved as-is
```

Read the implementation by responsibility: config/cli-arguments, features/brands, features/contents, features/usage, providers/groq, infrastructure/files. Public schemas live in packages/contracts. CLI entry point only composes commands. Native file adapters do not know brands/prompts.

Old spike exports are not silently imported as new draft records. `npm run spike:text -- ...` retains the original JSON/Markdown experiment but delegates the provider, prompt and shared budget to this backend. Normal `npm run generate` uses the new versioned history. A dedicated draft export command and migration of old exports are not part of this slice.

## Failure handling and recovery

JSON is staged in the destination directory, flushed, then committed. Immutable files use an exclusive hard-link commit so an existing record cannot be overwritten; mutable usage uses rename under its existing exclusive lock. This requires a local filesystem supporting those operations, validated here on Windows. It is not a guarantee against all power-loss/filesystem failures and is not a distributed transaction.

Temporary interrupted files do not appear as complete drafts. Corrupt committed JSON fails visibly instead of returning an empty success. A crash can leave a lock; check for a running operation before manually removing it. Do not reset usage to bypass uncertainty.

If persisting a provider-failure pause also fails, keep the generation lock rather than allowing another request with unknown state. Investigate storage and preserve the prior reservation before removing that lock; list/show remain local reads.

Before calling the provider, save the request with the brand snapshot and preassigned draft IDs. Save the validated response before committing history. If committing history fails after that checkpoint, the error includes its generation ID:

```powershell
npm run postflow -- drafts:recover --brand spendwise --generation <generation-uuid>
```

Recovery only materializes an already saved response, is idempotent and does not call IA or change the budget. If there is only a request and no response checkpoint, recovery refuses: a remote timeout or local failure before response persistence cannot be safely replayed automatically. Reservations remain consumed/paused according to the failure; no paid fallback or automatic network retry.

## Validation and remaining Phase 2 work

`npm run check` covers lint, formatting, strict types, backend build, local storage/provider tests, media tests and Workers/D1 experiments. Tests cover immutable brands, retained provenance, brand-scoped reads, conflicting writes, failed serialization, interrupted staging, corrupt state, checkpoint recovery without extra provider calls and no retry after uncertain generation.

Still pending: editing/version-conflict workflow, approval by revision, dedicated export, authenticated HTTP/workspaces and any cloud execution. No pending feature is implied by the backend folder name. SQLite/PostgreSQL remain deferred.
