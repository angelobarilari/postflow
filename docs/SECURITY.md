# Segurança e operação

## Primeiro corte

- Credenciais no ambiente/secret manager; ignorar `.env` e fornecer apenas exemplos sem valores reais.
- Autenticar no servidor e vincular credencial administrativa a ator/workspace. Validar autorização em toda leitura, escrita e exportação.
- Limitar volume, tamanho, tempo e concorrência de geração. Não enviar secrets ou dados pessoais ao modelo.
- Reservar consumo atomicamente antes de chamar provider; bloquear quando cota ou custo forem incertos. Sem fallback pago implícito.
- Logs com requestId/jobId, provider e resultado sanitizado; sem tokens, prompts privados completos ou dados financeiros.
- Storage privado; exportação por acesso autenticado ou URL temporária com validade adequada.
- Definir retenção e exclusão antes de uso contínuo; backups e restauração antes de depender de persistência cloud.

## Antes de publicar

OAuth state aleatório de uso único vinculado a ator/marca/workspace, expiração e redirect controlado. Tokens cifrados com chave fora do banco e rotação. Verificar scopes e expiração atuais. Revogação/desconexão pausa envios e cancela jobs futuros pertinentes.

Antes do envio, revalidar conta, revisão aprovada, contexto, autorização, orçamento e pausa. Timeout com efeito remoto incerto bloqueia retry cego. Kill switch deve impedir novos envios; requisição já transmitida pode concluir e precisa de reconciliação.

## Futuro

Importador de URLs exige proteção SSRF e limites, mas não faz parte do primeiro corte. SaaS exige identidade de usuários, RBAC, revisão de privacidade/exclusão e requisitos oficiais para terceiros. Não antecipar essas integrações para gerar drafts.

## Local Phase 2 review boundary

The CLI trusts one local operator and filesystem permissions. New revision/approval/export operations enforce brand scoping and bind approval to IDs, revision and content hash; edits require an optimistic concurrency token under a per-draft lock. The approval records no independently authenticated actor and is not a digital signature or factual verification. Anyone with write access to all local files could alter content and recompute hashes. HTTP identity/authorization remains a later gate.

DRAFT export is allowed for human review and labeled accordingly. An approved historical export never approves a later edit or publishes anything. Review commands do not load .env, call IA, reset usage or bypass a pause. Custom output directories are operator-selected local destinations; keep private exports out of public repositories and shared folders.

## Complete-post media integrity

Approval binds caption/art revision and render-manifest hashes. Export validates origin, sizes and media checksums and copies the same verified buffers; altered/missing media or approval fails explicitly. Local operator trust and filesystem permissions still apply; these hashes are not signatures against an operator rewriting all files. No source JSON is injected into the template SVG; supplied text uses the promoted escaping/raster adapter. No API credentials, remote resources or provider budget are used by posts commands.

## Editorial automation limits

Source claims are model self-reports; exact confirmed-source matching and obvious-outcome denylist checks are limited guardrails. Passing preflight always retains humanFactReviewRequired=true. URL validation is an exact recorded credential-free HTTPS allowlist and performs no network fetch. No policy rule proves all factual claims, language quality, brand availability or account permissions. Only the explicit generation command loads provider credentials. Generation shares the existing no-paid-fallback budget; provider errors/uncertainty do not cause automatic retries. The daily ledger's ordinary UTC rollover is distinct from manually clearing a pause.
