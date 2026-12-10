# Engineering baseline — Spendwise adoption

Updated scope on 2026-12-08: the two retained workspaces are backend and contracts; the retired prototypes are no longer required. This review concerns repository quality and delivery, not product scope or a database migration. Sources inspected: Spendwise's package.json, Husky hook, CI, Markdown link checker, project conventions, development workflow and PR template.

| Capability                                 | PostFlow decision                                            | Reason and boundary                                                                                               |
| ------------------------------------------ | ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------- |
| Biome lint + Prettier                      | Keep and extend to tooling/docs/config                       | Already installed; no second linter or formatter needed                                                           |
| Strict TypeScript/ESM                      | Keep across application and quality scripts                  | Existing workspaces and local runtime are validated                                                               |
| npm workspace/one lockfile                 | Keep                                                         | Matches Spendwise's active package-manager model                                                                  |
| Husky prepare/hooks                        | Adopt Husky 9.1.7                                            | Install on npm ci; staged checks, commit messages and pre-push types                                              |
| lint-staged                                | Add 17.6.3                                                   | Check the actual staged paths without rewriting unrelated files                                                   |
| Conventional Commits                       | Enforce with commitlint 21.3.0                               | Hook plus CI range/title validation; do not rewrite published history                                             |
| Spendwise PR template/workflow             | Adapt sections and branch model                              | Local JSON boundaries replace Firebase-specific requirements; future UI/API checks are explicitly conditional     |
| Markdown local links                       | Port behavior to dependency-free Node tooling                | No Python runtime added just for documentation; test code examples, paths with spaces and invalid targets         |
| CI installation/checks                     | npm ci + prepare lifecycle, HUSKY=0 in CI, explicit check:ci | Hooks belong to local Git operations; remote checks must run even if hooks were unavailable                       |
| Exact dependency saves / Node hint         | save-exact in .npmrc; Node 22 in .nvmrc                      | Keep dependency changes and runtime expectations reviewable                                                       |
| Vitest/Testing Library/Playwright          | Defer                                                        | node:test already covers the headless flow; no browser UI yet                                                     |
| Firebase/Java emulators                    | Do not copy                                                  | PostFlow does not use Firebase; JSON is active; the database experiment is retired and no migration was requested |
| Generated OpenAPI drift                    | Enable when the real HTTP contract exists                    | No placeholder artifact/check that implies the API is implemented                                                 |
| Linux media matrix and coverage thresholds | Defer pending measured need                                  | Windows/Arial is the validated image path; no arbitrary coverage percentage or unverified platform claim          |

New tooling supports the installed Node 22.23.5. Direct versions are fixed in package.json and package-lock.json. Source documentation consulted for hook/CI behavior: [Husky setup](https://typicode.github.io/husky/get-started.html), [Husky CI](https://typicode.github.io/husky/how-to.html), [lint-staged](https://github.com/lint-staged/lint-staged), [commitlint CI](https://commitlint.js.org/guides/ci-setup.html).

Server branch protection and remote account settings are not implied by these files. Local hooks and CI check code/configuration; they are not security isolation, an audit of every dependency, or authorization to publish/deploy.
