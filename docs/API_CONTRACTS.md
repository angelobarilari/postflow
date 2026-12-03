# Contratos HTTP propostos

Contratos alvo da aplicação; ainda sem OpenAPI executável ou API de produção. Um experimento local implementa somente health, criação, listagem e consulta de brands para testar runtime/SQLite e isolamento; não tem paginação, idempotência HTTP ou geração. Prefixo `/v1`; JSON, UTC ISO 8601, cursor nas listagens da aplicação futura. Erros `{code,message,requestId}` sem secrets. Autenticação administrativa obrigatória, exceto health mínimo. Workspace é derivado da credencial, nunca concedido pelo body.

| Método e rota                         | Contrato inicial                                                               |
| ------------------------------------- | ------------------------------------------------------------------------------ |
| GET /health                           | Saúde mínima sem dados privados                                                |
| POST /brands                          | Criar marca e contexto versionado; 201                                         |
| GET /brands/:id                       | Contexto autorizado; 200                                                       |
| PATCH /brands/:id                     | Nova versão com expectedVersion; 200 ou 409                                    |
| POST /contents/generate               | brandId, platform, format, topic, goal, language, tone opcional; 202 com jobId |
| GET /jobs/:id                         | Estado e erro sanitizado; 200                                                  |
| GET /contents                         | Listagem autorizada, filtro por marca/plataforma e cursor                      |
| GET /contents/:id                     | Revisão atual e metadados autorizados                                          |
| PATCH /contents/:id                   | Texto e expectedRevision; cria nova revisão; 200 ou 409                        |
| POST /contents/:id/validate           | revisionId; validação determinística e avisos                                  |
| POST /contents/:id/approve            | revisionId e expectedRevision; rejeita versão divergente                       |
| GET /contents/:id/export?revisionId=… | Revisão específica em JSON/Markdown e referência protegida à mídia             |

Mutations usam `Idempotency-Key`. Repetição com mesmo payload retorna o resultado persistido; payload diferente, 409. `401` sem credencial, `404` para recurso inexistente ou de outro workspace, `422` para entrada inválida, `429` para limite local. Generation retorna erro explícito quando não houver provider/orçamento; jamais draft fictício de sucesso.

Exemplo de resultado do job: `{status:"SUCCEEDED", contentId:"…", revisionId:"…"}`. Estados: PENDING, RUNNING, RETRY_WAIT, SUCCEEDED, DEAD. Contratos finais serão schemas Zod e OpenAPI gerado; exemplos aqui são desenho, não respostas observadas.

## Posteriormente

O parâmetro `tone` usa os presets definidos no [experimento de geração](./GENERATOR_EXPERIMENT.md); quando omitido, usar o padrão da marca. Persistir o tom efetivo junto da revisão para rastreabilidade. O spike local aceita contexto diretamente; isso não transforma o contrato HTTP futuro em API sem autenticação.

OAuth connect/callback, social-accounts/disconnect, publications/create/publish/cancel, automations e pause. Não criar stubs públicos que indiquem publicação disponível antes da fase social. CLI é cliente fino destes contratos, sem duplicar regras.

## Implemented local review contract

The HTTP table remains proposed. Current CLI commands are drafts:edit (full post JSON and expectedRevision), drafts:approve (explicit current revision), drafts:history, drafts:show (optional selected revision) and drafts:export (required revision, optional output directory). Canonical DTOs live in contracts/drafts; see [backend usage](../backend/README.md). Historical approved revisions remain exportable after a newer DRAFT exists. Revision conflicts use LOCAL_CONFLICT, active locks LOCAL_LOCKED, missing revision REVISION_NOT_FOUND and corrupt provenance LOCAL_DATA_INVALID. No HTTP authentication or social publication is implied.
