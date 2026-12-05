# Modelo de dados proposto

Modelo alvo para a API futura. O gerador atual guarda JSON; o experimento de infraestrutura implementa somente workspaces, brands e jobs em SQLite/D1, com migration própria, sem representar o modelo completo. IDs UUID em TEXT; instantes UTC ISO para registros e epoch em milissegundos para leases. Garantir referências no mesmo workspace por constraints compostas e autorização server-side, não apenas por filtros convencionais.

## Modelo local já implementado

Contratos públicos em packages/contracts/src/brands.ts, generation.ts e drafts.ts. Schemas privados de checkpoints e revisões em backend/src/features/contents/schemas. Marca por slug, versões numéricas imutáveis e contexto/hash/data. Requests e gerações usam UUID, com três drafts por geração e metadados originais preservados.

A geração JSON original conserva revisão 1/status DRAFT. Revisões 2+ são arquivos append-only por draft: corpo, claims, warnings, IDs de origem, número, data, hash do conteúdo e hash da revisão anterior. A revisão 1 é derivada da geração original, sem migração. Leitura valida sequência, identidade e hashes; JSON corrompido não vira histórico vazio.

Aprovações são arquivos separados por revisão, com IDs, hash e approvedAt. Só a revisão atual pode receber uma nova aprovação; repetição retorna a aprovação existente. Uma edição cria novo DRAFT sem herdar aprovação. Aprovações de versões anteriores continuam consultáveis e exportáveis, sem autorizar publicação ou tornar a revisão atual aprovada.

Edição exige expectedRevision e compartilha lock por draft com aprovação. Leitores observam snapshots append-only, lendo a lista de aprovações antes da lista de revisões. Exportações publicam um diretório completo com draft.json e draft.md, incluindo revisão explícita, snapshot original, metadados e aprovação; requiresHumanReview é verdadeiro para DRAFT.

Este modelo não implementa as tabelas SaaS abaixo, atores HTTP ou migração dos arquivos antigos. Um operador local confiável; hashes detectam inconsistências acidentais, não constituem assinatura contra quem pode reescrever os arquivos.

## Primeiro corte

| Entidade            | Dados e invariantes                                                                                                                    |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| workspaces          | id, name, timezone, status; contexto derivado da credencial                                                                            |
| brands              | id, workspace_id, name, current_version; entidade estável                                                                              |
| brand_versions      | brand_id, version, fatos/fontes, tom, público, idiomas, pilares, assets, created_at; snapshot imutável                                 |
| contents            | brand_id, platform, format, current_revision_id, archived_at                                                                           |
| content_revisions   | content_id, revision, body, claims, brand_version_id, prompt_version, provider/model, validation, status; unique(content_id, revision) |
| approvals           | revision_id, actor_id, approved_at; aprovação não migra entre revisões                                                                 |
| media_assets        | revision_id, object_key, mime, size, checksum, expires_at; mídia ligada à revisão                                                      |
| jobs                | type, payload mínimo, status, attempts, run_at, lease_until, dedupe_key, last_error                                                    |
| provider_usage      | request/job, provider/model, reserved_units, actual_units, estimated_cost, actual_cost, status; desconhecido não significa zero        |
| idempotency_records | workspace, operation, key, payload_hash, resultado/job; constraint única por escopo                                                    |
| audit_logs          | actor, ação, entidade, horário, metadados mínimos sem secrets                                                                          |

Índices por workspace/marca/data e jobs(status, run_at). Chaves de dedupe e idempotência incluem operação e workspace. Mesmo key/payload retorna resultado original; payload diferente dá conflito. Alterações usam expectedRevision para evitar sobrescrita concorrente.

## Fases sociais e SaaS

Adicionar social_accounts (tokens cifrados e versão da chave), oauth_states (hash, validade, uso único), publications (revision_id, conta, estados, container_id, external_id, idempotency_key), automations (regras, timezone, next_run_at), analytics_snapshots. Aprovações e publicação apontam para a mesma revisão.

users/memberships e RBAC completo entram quando houver múltiplos operadores. No piloto administrativo, a credencial tem identidade e workspace explícitos; não aceitar workspace arbitrário do cliente. RLS pode ser defesa adicional, sem substituir autorização da aplicação.

## Phase 3 local complete posts

Manual Instagram posts live separately under library/brands/<slug>/posts/<uuid>. Immutable revisions contain full original brand snapshot, caption/art copy, source MANUAL, revision/parent hashes and timestamp. One immutable render directory per revision holds PNG/JPEG and a manifest with source revision hash, exact input, template/runtime/font, bytes and checksums. Approval binds both source and render-manifest hashes. Views derive DRAFT, RENDERED or APPROVED from that selected revision's files; new revisions inherit neither media nor approval. Existing Threads draft schema/data remain unchanged.

## Generated editorial origins

Post revisions now accept MANUAL or GENERATED, keeping old manual records/hash serialization unchanged. A generated origin requires request/model/prompt/usage/language/tone/claims/warnings metadata and editorial selection (pillar, topic, config SHA, language/tone, exact allowed URLs). Manual edits drop generation metadata from the new revision and retain the original selection for topic accounting. Original generation metadata remains in immutable revision 1.

Saved request/result pairs live in library/brands/<slug>/post-requests/<uuid>.\*.json, with preassigned post ID, brand snapshot and selection. Materialization checks provenance and current editorial rules before a new commit; already committed identical origins recover idempotently. No fabricated provider metadata is attached to manual samples. Validation reports are exported artifacts, not factual approval records.
