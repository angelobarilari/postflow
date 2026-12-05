# Qualidade e cenários de teste

## Current editorial-engine evidence

Current suite: **60 tests** (48 backend, 3 infrastructure, 9 tooling). Ten additional integration tests cover pillar/history selection and exhaustion, generated metadata/manual edits, duplicate races/history in both channels, saved-response recovery after storage failure, paused ledger invariance, structured Groq request/schema/language, unsupported claims, link/media/approval/export preflight and the isolated ten-post manual sample. Shared transport retains existing Threads failure/wire-shape coverage.

The sample has 8 EN and 2 pt-BR manual educational proposals, all structurally valid and initially unapproved; the later user acceptance is recorded below. Contact sheet visually inspected without clipping/accent issues. Observed automated render/export durations: 179–584 ms, sample median 219 ms on this host; not human review time or a benchmark guarantee. Provider requests/tokens for that sample are zero; human decisions were initially PENDING and are now accepted for this sample; review duration remains null.

One separate real Groq generation reported 579 input + 219 completion = 798 total tokens, with local reservation 6665 under the existing daily UTC rollover. Its v1 outcome promise was an editorial defect: original retained, explicit preflight rule added, prompt tightened to v2 without another call, and a separate local MANUAL revision rendered/exported for review. No auto-approval or publication. New v2 output quality is not claimed from synthetic tests. Source details, policy references and remaining gates: [editorial workflow](./EDITORIAL_WORKFLOW.md).

## Phase 3 first-increment evidence (historical)

Current suite: **50 tests** (38 backend, including the three promoted renderer tests and eight new complete-post integration tests; 3 infrastructure; 9 tooling). Source DTOs, revision/parent hashes, exact image bytes/checksums, render-bound approval, stale/concurrent operations, historical exports, malformed source/media/approval, overflow and EN/pt-BR CLI composition are covered. Existing Phase 2 tests still pass.

The compiled CLI was separately exercised in isolated state through posts:create/render/approve/export/edit/show/history/list with credentials removed. A caption-only edit produced a new DRAFT while revision 1 stayed APPROVED. Operator usage fingerprint was unchanged; no provider was called. The exported English PNG was visually inspected for legibility, wrapping and clipping; the provisional identity disclaimer remains visible.

Renderer/template/native adapter and three tests now belong to backend; the media spike delegates. Sharp remains 0.35.6, moved to the backend dependency declaration with a matching lockfile. Complete-post input is manual JSON. Official channel validation, planner/duplicates, structured AI generation and the reviewed 10-post sample remain open Phase 3 gates. Full gate and current remote-head evidence are recorded in the delivery PR.

## Phase 2 completion evidence (historical)

The local text workflow is complete: immutable revisions, optimistic concurrency, revision-bound approval and selected JSON/Markdown export. Current suite: **42 tests** (27 backend, 3 media, 3 infrastructure, 9 tooling). Eight integration tests add review/restart/provenance, concurrent edit and edit/approval races, historical approval/export, brand scoping, invalid selectors/content, corrupt chains/approvals, failed export and CLI command composition. Recovery after an edit preserves later revisions.

The compiled CLI was separately exercised in isolated state: edit, selected show, approve, history, export and list, with provider credentials removed. No IA call was made; the operator's usage file fingerprint was unchanged. Clean npm ci and the full check:ci gate passed in an isolated worktree matching all 35 feature-commit files: architecture scan, links, lint/import spacing/formatting, strict types, both builds and 42 tests. Current remote-head status is recorded in [PR #2](https://github.com/angelobarilari/postflow/pull/2).

Approval is an explicit local operator decision, not verified HTTP identity or automatic factual validation. Earlier test totals and PR states below are historical milestones; they do not supersede this completion state.

O backend local usa node:test e TypeScript estrito; comandos e limites no [README do backend](../backend/README.md). Arte e infraestrutura têm experimentos separados. Verificações documentais não contam como validação de runtime ou provider.

## Checks por incremento de código

A baseline segue o Spendwise: Husky instalado via prepare, lint-staged nos arquivos staged, commitlint nas mensagens/títulos, Biome para lint e Prettier para formatação. `npm run docs:check` verifica links locais; `npm run check:ci` executa o gate remoto. Scripts também passam pelo TypeScript. Hooks dão feedback local; a CI roda independentemente com HUSKY=0.

O template de PR usa fase/escopo, implementação, segurança/privacidade e verificação, adaptados à CLI JSON. Firebase, frontend e drift de OpenAPI são N/A até existir necessidade dessas funcionalidades; não fazem parte da baseline entregue.

**Evidência consolidada:** [CI aprovada em 26f7f50](https://github.com/angelobarilari/postflow/actions/runs/47097137282), com instalação limpa, commitlint do range/título, lint, formatação, tipos, builds e **28 testes**: 18 backend, 3 arte, 3 infraestrutura e 4 tooling. Foram verificados links de 30 Markdown; a referência original foi preservada fora da formatação. Hooks reais executaram no commit/push, com caminho local `.husky/_`. Uma mensagem inválida foi rejeitada pelo validador em teste direto.

As contagens anteriores de 15 testes (viabilidade) e 24 testes (primeira fatia funcional) são marcos históricos, não o total atual. Arte EN/pt-BR foi inspecionada visualmente em PNG/JPEG; testes de metadados não substituem essa inspeção.

Primeira fatia da Fase 2 acrescenta testes de versão de marca, gravação imutável concorrente, preservação de registros após serialização interrompida, corrupção explícita, metadados obrigatórios, histórico por marca, recuperação idempotente sem nova chamada e bloqueio quando nem a pausa pode ser persistida. A CLI foi usada para importar/listar Spendwise; o build também executou brands:list. O fluxo de geração/histórico foi validado com provider sintético, sem nova chamada real nem reset do consumo existente.

Naquele marco, edição/aprovação/exportação ainda não existiam; a conclusão da Fase 2 acima registra os testes atuais. Segurança HTTP, integração texto/arte, Linux/cloud e publicação continuam futuras. O [PR #1](https://github.com/angelobarilari/postflow/pull/1) foi posteriormente integrado em develop; cada novo head precisa de sua própria CI aprovada. Checks verdes não comprovam proteção de branches configurada no servidor.

Instalação reproduzível por lockfile, lint, formatação, typecheck, testes relevantes e build do pacote alterado. Configurar comandos reais na fundação; não documentar scripts inexistentes como executados. Testes comuns determinísticos, com rede externa bloqueada e dados sintéticos.

## Matriz alvo por fase

A matriz abaixo inclui requisitos futuros. Estado implementado é determinado pelos testes/evidências acima e pelo roadmap; não interpretar aprovação, isolamento HTTP ou publicação como disponíveis apenas por constarem como cenário esperado.

| Fronteira    | Cenário e resultado esperado                                                                                                                                                   |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Contexto     | Marca sem fato confirmado não produz alegação de disponibilidade                                                                                                               |
| Provider     | Saída inválida, timeout ou cota gera falha explícita, sem conteúdo de sucesso                                                                                                  |
| Orçamento    | Chamadas concorrentes não gastam a mesma reserva; uso desconhecido não libera saldo automaticamente                                                                            |
| Idempotência | Mesmo key/payload retorna mesmo job; payload diferente retorna conflito                                                                                                        |
| Revisão      | Edição concorrente rejeitada; revisão nova não herda aprovação                                                                                                                 |
| Isolamento   | Workspace B não lê, edita, aprova, consulta job ou exporta mídia de A, inclusive por troca direta de IDs                                                                       |
| Persistência | Reinício não perde draft ou job; lease vencido não duplica revisão final                                                                                                       |
| Editorial    | Texto vazio, duplicado, idioma/formato inválido e alegação sem suporte são sinalizados/bloqueados; validar inglês (`en`) principal e português brasileiro (`pt-BR`) secundário |
| Imagem       | Arquivo exportado abre, corresponde à revisão e preserva legibilidade e logo                                                                                                   |
| Exportação   | Texto, arte e metadados pertencem à mesma revisão autorizada                                                                                                                   |

Integração usa SQLite/D1 local no runtime workerd; o gerador usa arquivos JSON com testes de lock, pausa após falha e ledger inválido. Mocks HTTP não provam qualidade editorial nem quotas reais. Checks centrais: `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test`, `npm run test:infrastructure`. Spikes reais registram ambiente, comando, data, modelo/versão, consumo e limitações sem secrets.

Na fase social, adicionar state replay, token expirado, 429/Retry-After, timeout após publish, UNKNOWN, pausa, concorrência, mídia expirada e reconciliação. Publicações reais ficam em execução separada, explicitamente autorizada para conta/conteúdo; teste padrão nunca publica.

Na automação, testar timezone, horário ambíguo/inexistente, retomada após falha, prevenção de rajada e computador desligado. Não prometer exactly-once remoto. Não há meta arbitrária global de coverage; priorizar invariantes e efeitos externos.

## Structural refactor verification

The [Spendwise architecture review](./ARCHITECTURE_REVIEW.md) supersedes the test total above: 32 passing tests (19 backend, 3 media, 3 infrastructure and 7 tooling). npm run architecture:check scans 64 production modules using the installed TypeScript AST. Three regression tests cover rejected schema/operation and package boundary violations; one backend test verifies that the derived provider schema preserves the previous request shape. check:ci includes this gate. The earlier 28-test CI is historical evidence; each new head still requires its own remote check.

## Function responsibility follow-up

Current suite: 34 tests (19 backend, 3 media, 3 infrastructure, 9 tooling). Two new architecture tests verify exact ordered diagnostics with normalized file names, multiple exported function values and allowed private/type declarations. Existing provider, Markdown and recovery tests cover the extracted responsibilities. See [review follow-up](./ARCHITECTURE_REVIEW.md#function-responsibility-follow-up). Function cohesion is a code-review criterion, not a property claimed by the AST gate.

## Project-wide pattern adoption verification

The full check:ci gate passed after applying the adopted design pattern: 67 production modules scanned, 32 Markdown files checked, lint/import spacing/formatting/types, both builds and the existing 34 behavior tests. An additional synthetic export smoke verified exact Markdown/JSON content and PNG/JPEG file paths, byte counts, SHA-256 hashes, elapsed time and runtime/review metadata. No provider call or existing operator-state change was needed. See [pattern](./DESIGN_PATTERN.md) and [review](./ARCHITECTURE_REVIEW.md#project-wide-pattern-adoption).

## User acceptance of the educational sample

The user reviewed and accepted the ten manual educational sample posts on 2026-12-05. Their exact revision-1 hashes were approved through the existing approval/preflight flow; ten new approved exports were created while preserving the initial review exports/report. Source sample ID: 60cdac4c-1df5-4a3a-b706-d9b9be24c3c8. Local report/index now record APPROVED and retain humanReviewMinutes=null because duration was not measured. A separate decision record captures scope and the user's statement. No provider call or usage change occurred.

This closes local educational sample acceptance, not approval of the separate live-generation example, future revisions, official identity/promotional facts or publication. Earlier PENDING statuses above describe evidence before this user decision. Code remains covered by the existing 60-test gate; this increment changes documentation and ignored local approval/export artifacts only.
