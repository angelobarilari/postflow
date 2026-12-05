# Local PostFlow backend — Phase 2

Local CLI for versioned context, generation, draft history, editing, approval and JSON/Markdown export. One trusted operator; filesystem permissions are the access boundary. HTTP, databases, UI, cloud and social publishing remain future scope.

## Generate and inspect

```powershell
npm ci
npm run postflow -- help
npm run postflow -- brands:import --brand spendwise --file backend/fixtures/spendwise.json
npm run postflow -- brands:list
npm run postflow -- brands:show --brand spendwise
npm run generate -- --brand spendwise --topic "Your balance is not your spending plan" --tone playful
npm run postflow -- drafts:list --brand spendwise
npm run postflow -- drafts:show --brand spendwise --id <draft-uuid>
```

The fixture is educational test context, not verified product availability. Change name/audience/context/confirmedProductClaims for another brand. Identical current context reuses its version; a changed context creates the next immutable version. Drafts retain the original context/hash after later brand updates.

Generation defaults to en and educational tone. Languages: en or pt-BR. Tones: playful, serious, gentle, educational, bold. A successful request commits three identified drafts in one immutable generation JSON, initially revision 1/DRAFT, with provider/model/prompt, source context, topic, language, tone and usage.

Only generate reads .env and requires GROQ_API_KEY plus GROQ_PLAN=free. All review/import/recovery commands need no key and make no IA calls. Reservations and pauses remain unchanged. Standard tests inject synthetic providers and isolated state; they do not approve actual promotional text.

## Edit and approve

Read the current revision first. Supply a full post JSON containing body, claims and warnings, without IDs, metadata or expectedRevision. See [edit-post.json](./fixtures/edit-post.json). Empty arrays mean no claims/warnings are declared, not factual verification.

```powershell
npm run postflow -- drafts:edit --brand spendwise --id <draft-uuid> --expected-revision 1 --file backend/fixtures/edit-post.json
npm run postflow -- drafts:history --brand spendwise --id <draft-uuid>
npm run postflow -- drafts:show --brand spendwise --id <draft-uuid> --revision 1
npm run postflow -- drafts:approve --brand spendwise --id <draft-uuid> --revision 2
```

Editing creates revision 2, 3, etc., without rewriting the generation or older revisions. expectedRevision is mandatory: stale edits or approval of an older revision fail with LOCAL_CONFLICT. Concurrent edit/approve share draft.lock; LOCAL_LOCKED means another operation holds it. Read the current state after that operation finishes before deciding to retry.

Approval accepts the explicitly selected **current** revision and records its IDs, content hash and timestamp. Repeating it is idempotent. A later edit is DRAFT with no inherited approval. Earlier approvals stay bound to their own revisions and remain inspectable/exportable. This is a local operator decision, without authenticated actor, digital signature or automatic factual check.

show without --revision and list show the latest state; history returns all revisions with their individual approval state. Missing selected revision: REVISION_NOT_FOUND. Identity/hash/sequence corruption: LOCAL_DATA_INVALID. UUIDs and positive safe-integer selectors are validated.

## Export a selected revision

```powershell
npm run postflow -- drafts:export --brand spendwise --id <draft-uuid> --revision 2
npm run postflow -- drafts:export --brand spendwise --id <draft-uuid> --revision 1 --output .postflow/review-exports
```

--revision is required. Optional --output selects a local directory, relative to the repository or absolute; default .postflow/exports. Every call produces a new UUID-named bundle with draft.json and draft.md. Its complete directory becomes visible after both files are written; interrupted .tmp-\* staging directories may remain and are not completed exports. Repeating export never overwrites an existing bundle.

JSON contains the selected content, original brand/input/provider metadata, revision timestamp and approval when present, plus export ID/date and requiresHumanReview. Markdown contains text, provenance, approval, claims and warnings. Original provider metadata describes the initial generation, including its initial review requirement; top-level requiresHumanReview describes the selected revision's local approval state.

DRAFT export is allowed for human review and labeled accordingly. An approved historical export never approves a newer DRAFT, validates factual claims or publishes anything. Protect private destinations using filesystem permissions.

## Files and responsibilities

```text
.postflow/
  usage.json                         # Existing budget, retained
  library/brands/<slug>/
    versions/<version>.json          # Immutable brand contexts
    requests/<generation>.request.json
    requests/<generation>.result.json
    generations/<generation>.json   # Immutable original three drafts
    drafts/<draft-uuid>/
      draft.lock                     # Shared by edit and approve
      revisions/<number>.json       # Revisions 2+; revision 1 comes from generation
      approvals/<number>.json       # Bound to revision/content hash
  exports/<draft>-r<number>-<uuid>/
    draft.json
    draft.md
  outputs/                           # Original spike exports, preserved
```

Public contracts: packages/contracts/src/brands.ts, generation.ts and drafts.ts. Private schemas: features/contents/schemas. Pure review rules: draft-review.ts; JSON coordination: draft-review-repository.ts; export IO/mapping: draft-export.ts and draft-export-mapping.ts. Each commands/ file owns one CLI operation. The original draft-repository remains the immutable generation adapter; the review repository overlays revisions/approvals for current CLI reads.

No silent migration of old spike exports. npm run spike:text keeps the original experiment and delegates provider/prompt/budget to backend; npm run generate uses the active library. SQLite/PostgreSQL remain deferred.

## Failures and recovery

Immutable JSON writes use same-directory staging, fsync and exclusive hard-link commit; usage replacement uses rename under the generation lock. This requires a supporting local filesystem, validated on Windows. Export directory staging provides normal-operation completeness. None guarantees recovery from every power-loss/filesystem failure or coordinates distributed writers.

Temporary files are ignored; committed corruption fails visibly. Reads verify revision sequence, identities, content/parent hashes and approval binding. Approvals are enumerated before revisions so a concurrently appended approval cannot be observed without its revision. Hashes detect accidental inconsistency, not an operator able to rewrite every file.

A crash may leave a lock. Check for a running operation and investigate uncertain writes before removing it; never reset usage to bypass uncertainty. A failed provider-pause write retains the generation lock. Review/export do not touch that budget or call IA.

Generation saves the request/preassigned IDs, then the validated response before history. If final materialization fails after the response was saved:

```powershell
npm run postflow -- drafts:recover --brand spendwise --generation <generation-uuid>
```

Recovery is idempotent, preserves later revisions/approvals and makes no new IA call. A request without a saved response cannot be replayed safely; recovery refuses and reservations remain. No automatic network retry or paid fallback.

## Validation and next phase

Tests cover generation/recovery, stale edits, concurrent edit/approval, revision/approval integrity, historical exports, brand scoping, restart persistence and failed export without state/usage changes. The compiled CLI was exercised in isolated state without credentials. See [quality evidence](../docs/QUALITY.md).

Phase 2 is complete locally. Phase 3 owns planner, duplicate prevention and integrated text/art posts. Authenticated HTTP/SaaS, cloud and social publication are later scope.

## Phase 3: complete Instagram posts

Use the separate posts:_ CLI commands for manual caption/art JSON, immutable revisions, native rendering, revision-bound image approval and complete export. See [complete-post guide](../docs/COMPLETE_POSTS.md) and fixtures/instagram-post.json. Phase 2 drafts:_ commands remain the Threads workflow; no existing record is migrated. Renderer/template/Sharp ownership is now backend, with the legacy media spike delegating through the explicit backend art export.

## Editorial generation and preflight

posts:plan previews the least-used eligible pillar/topic from backend/fixtures/editorial-plan.json. posts:generate uses that planner, the configured Groq Free declaration and the existing shared budget, saves a checkpoint and creates a GENERATED origin with metadata. posts:recover materializes a saved response without another call. posts:validate and drafts:validate report policy/media/link/claim issues; approval/export reject hard errors. Exports include validation.json. Exact normalized duplicates are blocked per brand/channel across history under shared locks. See [editorial workflow](../docs/EDITORIAL_WORKFLOW.md).

npm run sample:posts produces an isolated ten-post MANUAL educational review set (8 EN/2 pt-BR) with images, reports and timings, never a provider call or approval. Human review decisions/time remain pending.
