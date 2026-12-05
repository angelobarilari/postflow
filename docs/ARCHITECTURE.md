# Arquitetura proposta

Monólito modular. CLI/HTTP → casos de uso → regras e portas → adaptadores de banco, IA e mídia. Redes sociais e cron serão adaptadores de fases posteriores.

## Primeiro corte

Implementação inicial local: contexto, drafts, revisões e consumo em arquivos JSON, com exportação Markdown e mídia local conforme entrar no escopo. Os módulos abaixo descrevem responsabilidades progressivas; jobs persistidos em banco e autenticação HTTP não são pré-requisitos do gerador. Adoção de SQLite é posterior e condicional; PostgreSQL fica para avaliação distante, conforme STORAGE e ROADMAP.

- `brands`: contexto e versões; somente fatos confirmados.
- `contents`: solicitações, revisões, validação, aprovação e exportação.
- `jobs`: execução persistida, lease e status consultável. No ambiente local, comando administrativo processa jobs; não precisa cron cloud nesta etapa.
- `provider-usage`: política de consumo, reservas e reconciliação.
- Adaptadores: um provider de texto, templates e storage conforme necessidade.

O domínio não conhece SDK, HTTP ou banco. Não é necessário extrair packages/domain até existir compartilhamento real. A API nunca depende do Studio.

## Geração confiável

Fluxo local implementado em backend: carregar versão/snapshot da marca → validar entrada → obter lock/reservar consumo em JSON → salvar request com IDs de drafts → gerar → validar e salvar resposta → materializar três drafts em um registro completo de histórico. Consulta e listagem não chamam IA. Checkpoint permite recuperação idempotente quando a resposta existe; não há repetição automática de efeito remoto incerto. Edição, aprovação por revisão e exportação dedicada estão implementadas na CLI local; revisões e aprovações são append-only e não reescrevem a geração original. O fluxo de API/jobs abaixo é alvo da etapa assíncrona futura.

Autenticar → autorizar workspace → validar e reservar limite → registrar job com contexto/prompt versionados → gerar → validar → persistir revisão e uso → concluir job. Uma falha não vira draft vazio bem-sucedido.

Mesmo job não cria duas revisões finais. Timeout de IA pode consumir cota sem resposta: manter reserva incerta, limitar tentativas e reconciliar quando possível. Não pressupor idempotência do provider.

## Extensões posteriores

Publicação referencia revisão aprovada imutável e conta autorizada. Persistir container antes do envio final. Estado remoto incerto vira UNKNOWN e exige reconciliação ou revisão operacional.

Cron apenas desperta o dispatcher; estado fica no banco. Usar UTC para instantes e IANA para regras locais. Ao retomar indisponibilidade, expirar ou espaçar posts conforme política, sem rajada automática. Jobs curtos e mídia em adaptador compatível com o runtime.

## Applied responsibility boundaries

The [structural review](./ARCHITECTURE_REVIEW.md) records the implemented boundaries across all workspaces. Public schemas are domain contracts; private validators belong to schemas/ directories. CLI composers wire individual commands; repositories persist data; pure provenance checks have no filesystem work. npm run architecture:check enforces targeted boundaries in the normal delivery gate. See [repository structure](../MONOREPO_STRUCTURE.md) for the concrete layout.

## Adopted implementation pattern

The active implementation follows the [project design pattern](./DESIGN_PATTERN.md): feature-oriented modular monolith with pure rules/mappings, coordinating operations, repositories and external adapters. Proposed HTTP/jobs/social flows above remain future scope. Concrete current code does not require a port/interface for each repository or a separate domain package. Apply the same boundaries to all workspaces and tooling.

## Phase 3 manual complete-post slice

features/posts coordinates manual caption/art revisions, rendering, approval and complete export. Public shapes live in contracts/posts; pure rules and render/export mappings are separate from JSON/native IO. Source is MANUAL, not fake provider output. Rendering and approval share the post write lock; each new revision has no inherited render/approval. The renderer is now owned by backend/features/art and its Sharp adapter; legacy experiments delegate. See [complete-post guide](./COMPLETE_POSTS.md).

## Planner and generated origins

Canonical editorial configuration/result/provenance/report shapes live in contracts/editorial; copy is shared through contracts/post-copy without circular schema ownership. Pure pillar selection, normalized text fingerprints and editorial rules are separate from provider transport, checkpoint persistence and native image inspection. Groq HTTP/status/envelope handling is shared by Threads and Instagram, while prompts/result schemas remain capability-specific.

Instagram holds the existing usage lock through materialization and its brand/channel write lock around duplicate-check + source commit. Threads uses a distinct brand/channel lock for recovery/edit/approval. All comparisons consider historical revisions and exclude only the same content's IDs. Manual edits retain the topic selection but do not claim new generation metadata. Human factual/brand approval remains separate from preflight.
