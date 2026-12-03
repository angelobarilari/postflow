## Roadmap phase and scope

- Phase/issue:
- Summary:

## Implementation

- [ ] Backend/CLI changes reviewed (or N/A explained below)
- [ ] Frontend changes reviewed, only if that phase exists
- [ ] Canonical Zod contracts updated; generated OpenAPI updated together when HTTP/OpenAPI exists
- [ ] Code remains in its owning feature/package; new abstractions are justified
- [ ] Traversal/orchestration and distinct rule groups are separated; cohesive local checks and exception/lock boundaries are preserved
- [ ] Related documentation, decisions and roadmap updated

## Security and privacy

- [ ] Local brand scoping and file/revision integrity are tested when changed
- [ ] Any private HTTP operation authorizes the verified actor/workspace server-side (if applicable)
- [ ] Cross-account ID substitution, expired sessions and stale private state are covered when auth/private API state exists
- [ ] No secrets, tokens, private brand data or generated .postflow files enter source, URLs, logs or shared caches
- [ ] IA usage limits, uncertain outcomes and no paid fallback are preserved when generation changes

## Verification

- [ ] Focused unit/integration/CLI or runtime tests run, using synthetic data
- [ ] `npm run check` passed locally
- [ ] Commit messages and PR title follow Conventional Commits
- [ ] CI passes before merge; local hooks do not replace CI
- [ ] Unrun checks, N/A items and known limitations are stated below

Checks/limitations:
