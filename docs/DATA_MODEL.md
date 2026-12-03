# Modelo de dados proposto

Modelo alvo para a API futura. O gerador atual guarda JSON; o experimento de infraestrutura implementa somente workspaces, brands e jobs em SQLite/D1, com migration própria, sem representar o modelo completo. IDs UUID em TEXT; instantes UTC ISO para registros e epoch em milissegundos para leases. Garantir referências no mesmo workspace por constraints compostas e autorização server-side, não apenas por filtros convencionais.

## Modelo local já implementado

O backend local usa `packages/contracts/src/library.ts`: marca identificada por slug validado, versões numéricas imutáveis com contexto/hash/data; request UUID com input/snapshot e IDs pré-atribuídos dos três drafts; checkpoint da resposta; geração UUID com três drafts UUID em revisão 1/status DRAFT e metadados do provider. Timestamps UTC ISO. Snapshot preserva o contexto original mesmo após atualizar a marca.

Esse modelo não implementa as tabelas SaaS abaixo, autenticação entre usuários, edição/aprovação ou migração dos arquivos antigos. O agrupamento de três drafts em um JSON permite publicar um registro completo por gravação, sem banco. Arquivos inválidos falham explicitamente, sem histórico vazio fictício.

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
