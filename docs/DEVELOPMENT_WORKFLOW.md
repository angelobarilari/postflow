# Development workflow

Adapted from Spendwise's development workflow and PR template. Commits, push and PR are part of an authorized implementation delivery; merge, release, deploy and social publication require their own authorization.

## Branch model

- main contains reviewed, release-ready work; develop is the integration branch.
- Each roadmap phase starts from the latest develop in `phase/<two-digit-number>-<short-slug>`, for example `phase/02-local-drafts`.
- If a phase is delivered in smaller increments, keep each PR independently reviewable and identify its slice. Do not combine unrelated phases.
- Outside roadmap phases use `feature/<slug>` or `fix/<slug>`. Synchronization uses `sync/<slug>`; urgent production corrections use `hotfix/<slug>` from main.
- Existing `feat/phase-02-local-drafts` and PR #1 are the documented consolidation exception, not the naming rule for new phases.

## Required flow

1. Inspect Git state and preserve user changes. Fetch and update develop without overwriting local work.
2. Create the phase/feature/fix branch from develop; keep code, canonical contracts, docs and tests consistent.
3. Run focused checks while working and `npm run check` before delivery. Create Conventional Commits for coherent, reviewable increments instead of accumulating uncommitted phases.
4. Push the branch and open a PR into develop using the repository template. Report behavior, phase/scope, contract/data changes, validation and limitations. PR titles also follow Conventional Commits.
5. Wait for CI and fix failures before declaring the PR ready. Do not bypass failed hooks/checks or claim unrun validation passed.
6. After explicit merge authorization, use a separate develop → main PR to promote release-ready work. CI must pass again; do not promote a feature branch directly to main.
7. Hotfixes use a checked PR into main. After promotion/hotfix, if main is ahead, create sync/main-to-develop from develop, merge main into it and submit a checked PR to develop.

Never commit/push directly to main/develop during normal delivery, force-push protected branches or silently merge. Do not start another unrelated increment while the current delivery is still unregistered. A partial phase may have a PR without claiming its entire exit gate is met.

## Pull request quality and security gate

Use the sections copied/adapted from Spendwise: **Roadmap phase and scope**, **Implementation**, **Security and privacy**, **Verification**, and **Checks/limitations**. Mark irrelevant items N/A with a reason instead of implying a feature exists.

- Describe the trigger and resulting behavior; identify the phase or incremental slice.
- Keep public runtime schemas in packages/contracts and derive types from them. HTTP/OpenAPI generation is not implemented yet; update schemas and generated OpenAPI together when that feature exists.
- Keep code in its owning feature/package; explain new layers rather than adding controllers/services by convention.
- Current private state is local JSON for one trusted operator. Test brand scoping, immutable snapshots, file conflicts, interrupted writes and recovery when those boundaries change.
- Once an authenticated API exists, test verified actor/workspace authorization with at least two identities, including ID substitution, expired/revoked sessions and stale responses. Do not copy Spendwise's Firebase-specific tests into a project that does not use Firebase.
- Use synthetic test inputs; never call live IA or publish social content in standard tests. Preserve limits and uncertain-consumption handling.
- No credentials, generated files or private payloads in commits/logs. Record dependency and runtime limitations, including the media host/font.

## Local hooks and setup

Use Node 22 satisfying package.json's minimum version, and run `npm ci` from the root. Its prepare script installs Husky for this repository. If dependencies were installed with --ignore-scripts, run `npm run prepare` explicitly.

- pre-commit: lint-staged checks staged TypeScript/JavaScript with Biome and formatting with Prettier; it does not silently rewrite files.
- commit-msg: commitlint enforces Conventional Commits.
- pre-push: strict type checks run for the workspaces and tooling scripts.
- Full local gate: `npm run check`, including local Markdown links, lint, formatting, types, tests and builds.

Husky is local developer feedback. CI deliberately sets HUSKY=0 and executes equivalent full gates directly, as Husky recommends for CI. Hooks are not technically unbypassable and are not evidence that remote CI ran. Do not bypass them to conceal an actual failure.

## CI status

The PostFlow workflow runs on PRs targeting develop/main, pushes to those branches and manual dispatch. It installs locked dependencies and runs `npm run check:ci`. It also checks PR commit messages, PR titles and the latest push commit with commitlint. Full checkout history is needed for the PR commit range.

The runner remains Windows with Node 22, matching the proven Sharp/Arial and workerd environment. It has no IA key and performs no deploy/publication. Linux media/fonts and hosted cloud operation remain separate gates.

The dependency-free Node Markdown checker follows Spendwise's scope: local inline links/images, excluding code examples and non-repository generated/ignored directories. It does not fetch external links or verify heading anchors. CI remains authoritative if hooks are unavailable or bypassed.

Requiring green checks is a project rule. Repository-side protection/rulesets were not configured by this work; do not claim that server-side merge blocking is enabled without checking settings.

## Consolidation record

The initial experiments and first Phase 2 slice accumulated locally without commits. Recovery is recorded in [PR #1](https://github.com/angelobarilari/postflow/pull/1), feat/phase-02-local-drafts → develop, with initial commits 5081893, 719bb34 and a1d4da0. This is not a fabricated series of historical phase PRs.

The user's follow-up adds Spendwise's PR structure and local/remote quality gates to this same initial foundation PR before merge. Future deliveries follow the branch/commit/CI/PR process above. Questions that only request explanation do not authorize changes.
