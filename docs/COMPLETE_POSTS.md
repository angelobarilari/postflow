# Complete posts — first Phase 3 increment

The local CLI now composes an Instagram caption and deterministic art as one revisioned post. The initial manual JSON path remains available; structured generation and planning now feed the same copy contract through the [editorial workflow](./EDITORIAL_WORKFLOW.md). Manual/review/sample commands make no provider calls. Only posts:generate uses the configured provider; scheduling, UI and post-revision-linked remote storage/publication remain future scope. Generic local-file uploads to Cloudinary are a separate media workflow, not part of post revision/export. Separate manual publishing tests exist; see [current state](./CURRENT_STATE.md). The earlier technical Phase 2 `drafts:` commands remain available for Threads; they are distinct from the public product Phase 2 in the [roadmap](./ROADMAP.md).

## Run

```powershell
npm ci
npm run postflow -- brands:import --brand spendwise --file backend/fixtures/spendwise.json
npm run postflow -- posts:create --brand spendwise --file backend/fixtures/instagram-post.json
npm run postflow -- posts:show --brand spendwise --id <post-uuid>
npm run postflow -- posts:render --brand spendwise --id <post-uuid> --revision 1
npm run postflow -- posts:approve --brand spendwise --id <post-uuid> --revision 1
npm run postflow -- posts:export --brand spendwise --id <post-uuid> --revision 1
npm run postflow -- posts:list --brand spendwise
npm run postflow -- posts:history --brand spendwise --id <post-uuid>
```

Use [English input](../backend/fixtures/instagram-post.json) or [pt-BR input](../backend/fixtures/instagram-post-pt-br.json). Each JSON contains language (default en), caption, and art with category/headline/body/takeaway. Brand display name comes from the imported context; callers cannot replace the source brand in the art input. The current template accepts at most 40 characters for the display name; use a suitable short brand name rather than silently truncating it.

Caption is preserved separately from image copy. The 2000-character caption cap and template text caps are conservative local policies, not verified current Instagram API limits. Overflow fails instead of truncating or shrinking text. Versioned channel/link/media checks and factual-review warnings are now implemented; full human factual approval remains a gate.

The current template is a visibly labeled test concept with a text wordmark, provisional colors and host-installed Arial. It is not confirmed Spendwise identity. Official logo/assets and promotional claims must be confirmed before promotional output. No customer data, balances or credentials are read from Spendwise.

## Revisions, rendering and approval

```powershell
npm run postflow -- posts:edit --brand spendwise --id <post-uuid> --expected-revision 1 --file backend/fixtures/instagram-post.json
npm run postflow -- posts:show --brand spendwise --id <post-uuid> --revision 1
npm run postflow -- posts:render --brand spendwise --id <post-uuid> --revision 2
npm run postflow -- posts:approve --brand spendwise --id <post-uuid> --revision 2
```

Each edit supplies a full input JSON and creates an immutable new revision with its original brand snapshot. Even a caption-only edit starts in DRAFT: it does not inherit media or approval. Rendering the explicitly selected **current** revision moves its view to RENDERED. Approval requires that render and binds the whole caption/art revision hash and render-manifest hash; its view becomes APPROVED. Stale edit/render/approve selectors fail with LOCAL_CONFLICT. Their shared post.lock prevents competing writes; LOCAL_LOCKED means an operation is active.

Rendering is idempotent per revision: a valid existing render is returned unchanged. Its template version/runtime are preserved, including after a future renderer update. To request new media, create a new revision. No existing render directory or approval is overwritten. Repeating approval returns the existing approval after validating media integrity.

show/list default to the latest revision. Historical show/history/export retain each revision's own media and approval. Reads verify contiguous history, IDs, original context hash, content/parent hashes, media byte counts/SHA-256 and approval binding. Approval is read before media for a coherent append-only snapshot. Corrupt or incomplete committed media fails with LOCAL_DATA_INVALID, not a success with missing art.

These hashes detect accidental inconsistency; they are not signatures against an operator able to rewrite all local files. Approval is a trusted local operator decision, not authenticated HTTP identity or factual verification.

## Export

`posts:export` requires an explicit revision and a valid render. Unapproved RENDERED content is exportable for human review with requiresHumanReview=true; APPROVED content carries its exact approval. DRAFT without media fails with POST_NOT_RENDERED. An approved historical export never approves a later edit.

Each export creates a new directory under .postflow/exports, or a local --output directory, with:

- post.png and post.jpg: exact verified image bytes;
- caption.txt: exact selected caption;
- post.json: source MANUAL, brand context, full copy/revision/hash, render manifest, approval and export metadata;
- post.md: caption, local image reference and provenance/review state;
- validation.json: versioned preflight report, with factual human review still required.

Both render and export bundles use same-parent .tmp-\* staging and a final directory rename. Interrupted staging may remain; it is not a completed artifact. Export copies the same buffered image bytes that passed checksum validation. Normal-operation completeness is not a guarantee against every power-loss/filesystem failure.

## Ownership and storage

```text
backend/src/
  features/art/                  # Promoted renderer/template
  infrastructure/raster/        # Sharp text adapter
  features/posts/
    commands/                   # One CLI operation per file
    post-rules.ts               # Pure revision/render/approval rules
    post-render-mapping.ts      # Pure manifest construction
    post-export-mapping.ts      # Pure export metadata/Markdown
    post-repository.ts          # Source JSON and shared write lock
    post-media-repository.ts    # Verified media and approval reads
    render-post.ts              # Local render orchestration
    approve-post.ts             # Review orchestration
    export-post.ts              # Complete bundle orchestration
.postflow/library/brands/<slug>/posts/<uuid>/
  revisions/<number>.json
  post.lock
  renders/<number>/manifest.json
  renders/<number>/post.png
  renders/<number>/post.jpg
  approvals/<number>.json
```

Canonical public DTOs live in contracts/posts. Sources are explicitly MANUAL or GENERATED. Real generated origins carry provider/request/usage metadata; later manual revisions drop generation metadata while preserving the immutable origin and editorial topic selection. Existing Threads generations, revisions, approvals, exports and usage files are untouched. JSON remains current storage.

Sharp 0.35.6, the renderer and its tests live in the backend. The legacy `art` command and media experiment were removed on 2026-12-08; use `posts:render` for revision-bound art and `posts:export` for bundles. There is one active renderer implementation.

The retired media experiment was a template/export wrapper. The separate current `media:scan`/`media:upload` capability handles user-selected local assets and Cloudinary storage; it does not attach those assets to a post revision or publish them.

## Remaining Phase 3 scope

Structured generation, planner, normalized duplicates and preflight are implemented; ten manual proposals and one real-call finding are recorded in EDITORIAL_WORKFLOW. The user accepted the educational ten-post sample as recorded below. Human duration was not measured. Official assets/facts for promotional use and review of future v2 outputs remain conditional gates for those uses; Phase 3 is complete locally.

## Educational sample accepted

The user accepted the ten manual educational sample posts on 2026-12-05. Their revision-1 approvals and fresh exports were registered without provider calls; initial artifacts remain. Human review duration is unknown, not zero. Phase 3 is complete for this local educational scope. This does not approve the separate live example, future revisions, official branding, promotional claims or publication.
