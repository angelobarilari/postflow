# Service review — dated sources and current scope

> Updated scope, 2026-12-08: source checks below were performed on 2026-12-03 and were not repeated in this documentation maintenance. Treat quotas, pricing, licensing and retention summaries as dated findings to recheck before relying on them. Current implementation: [CURRENT_STATE](./CURRENT_STATE.md).

Checked on 2026-12-03 against the primary sources linked below. This is a historical source-review record, not approval of production provisioning or third-party publication. The account's Free status was confirmed by the user, not independently read from billing.

## Groq limits and cost boundary

The Free table checked on that date listed gpt-oss-120b at 30 requests/minute, 1,000/day, 8,000 tokens/minute and 200,000/day. Limits apply per organization; the account dashboard is authoritative and 429 signals a limit. Local PostFlow caps are deliberately lower: 10 calls and 50,000 conservatively reserved tokens/day UTC, with no automatic retry or paid fallback. See [Groq rate limits](https://console.groq.com/docs/rate-limits).

Developer is a paid usage tier requiring a payment method. Keep the current account on Free; the local GROQ_PLAN declaration neither changes nor verifies billing. No upgrade, credits purchase or billing audit was performed. See [billing FAQ](https://console.groq.com/docs/billing-faqs).

## Use and output review

The services agreement permits application/API integration subject to service and model terms. The customer must have rights to inputs and evaluate output suitability; output accuracy and uniqueness are not guaranteed. The model services should not provide professional financial advice. PostFlow's pilot therefore stays on generic educational drafts with human review. See [services agreement, sections 3–4](https://console.groq.com/docs/legal/services-agreement).

The AUP forbids bypassing limits, deception, privacy/IP violations and unsolicited mass promotions. Generating drafts is not authorization for mass outreach or automated publication. See [Groq AUP](https://console.groq.com/docs/legal/ai-policy).

The publisher identifies gpt-oss under Apache 2.0; hosted usage still depends on Groq's service/model terms and applicable usage policies. No model weights are downloaded or redistributed. See [publisher repository](https://github.com/openai/gpt-oss) and [model license](https://huggingface.co/openai/gpt-oss-120b/blob/main/LICENSE).

## Data boundary

Groq documents no default inference-content retention, with exceptions for reliability/abuse and persistence-dependent features. Its data page describes potential reliability/abuse retention up to 30 days and account-controlled ZDR. Do not describe this as unconditional zero retention; account settings were not changed or audited. The pilot sends only test/public brand context, never Spendwise financial records or credentials. See [data handling](https://console.groq.com/docs/your-data).

## Media and deferred services

Sharp runs locally, without an external quota or per-image API fee; host compute/storage still has a cost outside the local test. Its documentation lists compatible Node-API runtimes and Windows x64 binaries, and requires font discovery from the host. The validated local path used Sharp 0.35.6, Node 22.23.5 and installed Arial; fonts are not redistributed. See [Sharp installation](https://sharp.pixelplumbing.com/install/).

Cloudflare configuration and the infrastructure experiments were removed; Supabase belongs to Spendwise. Social API proofs now exist through manual scripts, but account eligibility and token validity were not rechecked here. No integrated hosting, billing or scheduler is implemented. Recheck sources and permissions for each actual integration; old local runtime tests do not validate a cloud plan.

Later change, 2026-12-08: PostFlow adopted Cloudinary as a media-storage adapter only. A real batch operation uploaded and remotely verified 15 image assets in six per-group folders. This confirms those upload responses and asset-folder assignments; it is not a review of Cloudinary retention/privacy policy, a social publish test, or a fresh validation of pricing/quotas.

## Phase decision

The current text-plus-template feasibility gate has a usable local path with reviewed sources and measured output. No new provider call or paid service was needed to close it. The prior text-generation pause remains intact; its original failure cause is unresolved and is not retroactively classified as a quota error. Production, official brand approval and autonomous publishing remain separate gates.
