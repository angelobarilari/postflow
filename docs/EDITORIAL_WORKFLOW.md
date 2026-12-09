# Structured generation, planning and editorial review

This completes the technical implementation Phase 3 workflow around the complete-post CLI. Instagram copy can be produced through the existing Groq Free adapter, planned by pillars and checked against normalized history. Local preflight and a reproducible ten-post manual sample support review. Each new revision still requires explicit factual/brand review; this editorial flow does not publish or deploy. Generic Cloudinary media intake is a separate capability documented in the [backend guide](../backend/README.md#local-media-intake). This technical phase numbering is distinct from the public product Phase 2 in the [roadmap](./ROADMAP.md).

## Plan and generate

```powershell
npm run postflow -- posts:plan --brand spendwise --file backend/fixtures/editorial-plan.json
npm run postflow -- posts:generate --brand spendwise --file backend/fixtures/editorial-plan.json --language en --tone educational
npm run postflow -- posts:render --brand spendwise --id <post-id> --revision 1
npm run postflow -- posts:validate --brand spendwise --id <post-id> --revision 1
npm run postflow -- posts:approve --brand spendwise --id <post-id> --revision 1
npm run postflow -- posts:export --brand spendwise --id <post-id> --revision 1
```

Only posts:generate loads root .env.groq (with legacy .env fallback) and requires the already-declared GROQ_PLAN=free plus the key. en and educational are defaults; pt-BR and the existing five tone presets are supported. The planner JSON provides pillar IDs/names/topics and an exact HTTPS allowedUrls list. The example has twelve topics across three pillars. No URL is allowed by default.

posts:plan is a read-only preview, not a reservation or schedule. It chooses an unused normalized topic from the least-used eligible pillar; configuration order breaks ties. Each post counts once, regardless of edits. Manual edits keep the original editorial selection for historical topic accounting. Topics are not repeated across languages in the same brand/Instagram pool; semantic similarity is not detected. PLAN_EXHAUSTED means add topics, not silently recycle them.

Generation reserves the existing conservative token estimate before one provider call. It uses the same fixed model, timeout, daily caps and no-retry/no-paid-fallback policy as Threads. The budget lock remains held through materialization so another generated plan observes the committed history. Provider output must match the requested language/tone and canonical copy/claims/warnings shape. Runtime JSON Schema is derived from canonical contracts; transport/status/envelope handling is shared with the existing Threads adapter.

Generated source revisions store real provider/model/prompt version, usage, request ID, source context and editorial selection with its configuration hash. Model-declared claims/warnings are retained, not treated as proof. Source is GENERATED only for actual generated origin data. A later manual edit is MANUAL and drops generation metadata from that new revision; the immutable original preserves it.

## Recovery and cost uncertainty

Before the call, save the request and preassigned post ID. Save the validated response before creating the source revision. If editorial or storage materialization fails, the response remains recoverable and the current reservation is retained/paused conservatively. Failure to persist a pause retains the existing generation lock, as before.

```powershell
npm run postflow -- posts:recover --brand spendwise --id <saved-request-id>
```

Recovery never calls the provider, resets usage or replaces a committed revision. Repeating a successful recovery returns the same origin, even after later manual edits. A request without a result cannot be replayed safely. A saved duplicate or editorially blocked response does not become a successful post through recovery. Inspect it before deciding on a new explicit generation; there is no automatic retry or paid fallback.

The daily ledger counts reserved tokens, not refunds based on reported actual use. Daily UTC rollover follows the existing policy; do not remove pauses or rewrite dates to force a call. Keep uncertain prior-day evidence when investigating failures.

## Duplicate prevention

Captions are NFKC-normalized, lowercased and whitespace-collapsed before hashing. Compare every persisted revision, not only the current one, within brand/Instagram. Creation and editing share a brand/channel lock; edits exclude only their own post's history. Identical text in another brand is independent. Duplicate manual input fails with DUPLICATE_CONTENT rather than creating another post.

Threads uses the same normalization over draft bodies and its own brand/channel lock. Generation recovery checks a whole batch before committing; review edits and approvals check other drafts' histories. Repeating recovery excludes the already assigned IDs, preserving idempotency. Rejected provider responses still retain their consumption/checkpoint; duplicates do not trigger another call. This is exact normalized text prevention, not semantic similarity or a claim that different artwork makes repeated captions unique.

## Editorial preflight

```powershell
npm run postflow -- posts:validate --brand spendwise --id <post-id> --revision <number>
npm run postflow -- drafts:validate --brand spendwise --id <draft-id> --revision <number>
```

Reports contain policy version/date, passed, issues and humanFactReviewRequired=true. Approval/export reject hard errors. A passing report is structural/policy clearance, never automatic factual approval. Exports now include validation.json in addition to their previous files.

Checks include caption/tag/mention bounds, explicitly allowed HTTPS URLs, blocked schemes, exact confirmed sources for model-declared product claims, a denylist of obvious outcome promises, rendered source identity/checksums and decoded JPEG size/dimensions/color space. Financial numbers or possible guarantees also produce review warnings. Models can omit unsupported statements from their claim list; heuristics cannot detect every false claim. Review the entire caption and image copy, including the takeaway.

The channel snapshot was checked against Meta's primary documentation on 2026-12-05:

| Check               | Static rule / implementation                                                                                                                                      |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Instagram caption   | API reference allows 2200 characters, 30 hashtags, 20 mentions; the local copy contract remains stricter at 2000 UTF-16 code units                                |
| Instagram API image | JPEG, at most 8 MB, width 320–1440 and aspect 4:5–1.91:1; the local byte guard uses the conservative 8,000,000 bound                                              |
| Local media         | Decode JPEG, require sRGB and match manifest dimensions/checksums; PNG remains a preview/export artifact                                                          |
| Threads             | API text ceiling is 500; docs describe emoji byte counting. Local preflight conservatively caps total UTF-8 bytes at 500, which may reject non-ASCII text earlier |

Sources: [Meta Instagram media reference](https://developers.facebook.com/documentation/instagram-platform/instagram-graph-api/reference/ig-user/media), [Meta image publishing guide](https://developers.facebook.com/documentation/instagram-platform/content-publishing), [Meta Threads posts](https://developers.facebook.com/documentation/threads/posts). These are API preflight checks, not a guarantee of account permissions or remote acceptance. This is a dated static snapshot, not a fresh API validation; recheck for an actual publishing integration.

## Ten-post review sample

```powershell
npm run sample:posts
```

This intentionally uses [manual educational proposals](../backend/fixtures/editorial-sample.json), eight EN and two pt-BR, in a new isolated .postflow/editorial-samples/<uuid> library. It never loads credentials, calls a provider or approves a post. It renders and exports all ten, then produces review/index.md, report.json and a contact sheet. CLI output gives the exact paths.

The report records automated render/export timings, structural checks, zero provider requests/tokens and humanReviewStatus=PENDING with humanReviewMinutes=null. Automated timings are not human review time. These manual examples are not evidence of AI output quality or provider cost. They retain the visibly provisional wordmark/colors/disclaimer, without confirmed official brand identity.

## Observed live smoke on 2026-12-05

One real Instagram generation used the configured Groq Free declaration and ordinary UTC budget rollover, without manual ledger reset or retry. Groq reported 579 input + 219 completion = 798 total tokens; the conservative local reservation was 6665 tokens. The previous 2026-12-03 paused ledger was copied to ignored local evidence before the attempt. No additional provider call was made.

The v1 result parsed and rendered, but its takeaway promised fewer missed payments and its caption implied avoiding overdrafts. That is an editorial finding, not a successful factual review. The explicit outcome-promise preflight now blocks it; prompt instagram-educational-v2 was tightened without another live request. A separate MANUAL revision corrected the language, rendered/exported successfully and remains unapproved. Original source/usage/checkpoint are immutable and inspectable. v2 prompt behavior is covered with synthetic transport, not claimed as another observed live result.

## Final release gates

The user has now reviewed and accepted these ten educational proposals. Their revision-1 approvals and new exports were registered locally; original artifacts remain. Human review duration was not measured and remains null. This acceptance closes Phase 3 for the local educational scope. Confirmed public facts/assets remain required before promotional use, and future model outputs/revisions require their own review. The separate live example was not included in this ten-post approval. Phase 4 integrated publication remains unfinished; manual authorized proofs are recorded in [current state](./CURRENT_STATE.md). Historical sample acceptance is not blanket authorization.
