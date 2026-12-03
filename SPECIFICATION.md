# PostFlow — Especificação de produto e implementação

**Versão:** 0.1 | **Status:** proposta para implementação | **Primeiro cliente:** Spendwise

> Especificação de origem com nome atualizado. Para o escopo refinado, a sequência de fases e as decisões atuais, consulte [DECISIONS.md](./docs/DECISIONS.md) e [ROADMAP.md](./docs/ROADMAP.md). O idioma principal do piloto é inglês (`en`), com português brasileiro (`pt-BR`) como secundário. Exemplos em português abaixo são ilustrativos, não o idioma padrão de geração.

## 1. Visão e decisões

**Atualização de implementação:** JSON permanece na geração e nos próximos incrementos locais. SQLite será avaliado mais adiante, quando necessário; D1 só é candidato se mantivermos Workers. PostgreSQL fica ainda mais distante, condicionado a necessidade real, sem adoção automática junto da interface. O workspace usa npm. Consulte [STORAGE](./docs/STORAGE.md), [TECH_STACK](./docs/TECH_STACK.md), [roadmap vigente](./docs/ROADMAP.md) e [convenções](./docs/PROJECT_CONVENTIONS.md). As integrações e automações abaixo descrevem a visão ampla futura, não requisitos do gerador atual.

Construir um motor independente que planeja, gera, agenda e publica conteúdo em redes sociais sem intervenção diária. Validar primeiro com o Spendwise, utilizando aquisição orgânica, sem anúncios e sem GPU local. Posteriormente, oferecer uma interface SaaS que utiliza a mesma API. O projeto se chama PostFlow; PostFlow Engine identifica o motor e PostFlow Studio identifica a futura interface.

- **Etapa 1 — PostFlow Engine:** backend headless, hospedado na nuvem, configurado por CLI/Postman/OpenAPI; Instagram e Threads; processamento de IA remoto; execução mesmo com computador desligado.
- **Etapa 2 — PostFlow Studio:** frontend independente, chat com IA, ações rápidas, calendário, gestão de marcas, automações e eventual comercialização.
- Meta inicial de custo recorrente: R$ 0, não uma garantia. Sem chamadas pagas por padrão; interromper geração quando acabar a franquia.
- API-first, modular monolith, multi-tenant desde o modelo de dados; não criar microserviços prematuramente.
- Publicar exclusivamente por APIs oficiais, em contas autorizadas. Não utilizar scraping de sessões, senhas ou automação de navegador para contornar permissões.

## 2. Problema, público e posicionamento

A dor não é somente agendar: é encontrar ideias, produzir textos e imagens, manter consistência, adaptar formatos e medir resultados. Público inicial: indie hackers, fundadores de micro-SaaS, profissionais autônomos e pequenos negócios. O Spendwise será o primeiro caso real. Concorrentes para benchmarking: Buffer, Hootsuite, Predis.ai, Ocoya, SocialBee, Metricool e Publer. Chat com IA sozinho não é diferencial. Hipótese de diferenciação: onboarding simples, memória da marca, conteúdo coerente, automação por objetivos, preço acessível e pouco trabalho manual.

Proposta de valor: “Conecte suas redes, conte sobre seu negócio e deixe a IA planejar, criar e publicar conteúdo.” Não prometer crescimento, vendas ou número de seguidores. A disposição a pagar ainda precisa ser validada.

## 3. Escopo e não objetivos

| Recurso                       | Engine              | Studio inicial  | Futuro                       |
| ----------------------------- | ------------------- | --------------- | ---------------------------- |
| Marcas, workspaces e contexto | Sim                 | Interface       | Equipes avançadas            |
| Threads e Instagram           | Sim                 | Interface       | Mais canais                  |
| Texto e imagem                | Sim                 | Editor e prévia | Vídeo e carrossel avançado   |
| Agenda, fila e publicação     | Sim                 | Calendário      | Otimização por métricas      |
| Aprovação manual/automática   | Sim                 | Interface       | Fluxos de equipe             |
| Histórico e logs              | Sim                 | Dashboard       | Analytics avançado           |
| Chat e tool calling           | Não                 | Sim             | Agente orientado a objetivos |
| Importação de site            | Opcional após motor | Sim             | Documentos e RAG             |
| LinkedIn                      | Não                 | Após validação  | Páginas empresariais         |
| TikTok e YouTube Shorts       | Não                 | Não             | Após revisão de políticas    |
| Pagamentos                    | Não                 | Após beta       | Planos e créditos            |

Não treinar modelos, não exigir GPU, não criar aplicativo mobile, não implementar editor gráfico completo ou publicar comentários em massa no MVP.

## 4. Arquitetura

```mermaid
flowchart TD
  CLI[CLI / Postman / OpenAPI] --> API[PostFlow Engine - Hono]
  UI[PostFlow Studio - futuro] --> API
  CRON[Cloudflare Cron] --> JOB[Job dispatcher]
  API --> DB[(Persistência por etapa)]
  API --> JOB
  JOB --> PLAN[Planner + Brand Context]
  PLAN --> AI[Gemini / Groq / OpenRouter]
  PLAN --> MEDIA[Workers AI / templates]
  MEDIA --> R2[(R2 mídia temporária)]
  JOB --> DB
  JOB --> PUB[Social publishers]
  PUB --> IG[Instagram API]
  PUB --> TH[Threads API]
```

Separar domínio, casos de uso e adaptadores. O frontend nunca chama provedores de IA ou APIs sociais diretamente. Jobs duráveis no banco; cron apenas dispara processamento. Não usar timers em memória nem depender de um processo sempre ativo. Usar UTC internamente e timezone IANA nas regras. O Engine expõe contratos versionados; o Studio pode ter deploy separado e ser substituído sem alterar regras de negócio.

## 5. Stack e hospedagem

| Camada             | Escolha inicial                          | Alternativa / observação                                                              |
| ------------------ | ---------------------------------------- | ------------------------------------------------------------------------------------- |
| Linguagem          | TypeScript                               | strict mode                                                                           |
| API                | Hono                                     | Fastify em runtime Node tradicional                                                   |
| Backend            | Cloudflare Workers                       | Render (free pode hibernar)                                                           |
| Cron               | Cloudflare Cron Triggers                 | scheduler externo autorizado                                                          |
| Persistência atual | Arquivos JSON                            | Sem banco para os próximos incrementos locais                                         |
| Banco posterior    | Avaliar SQLite quando necessário         | D1 se Workers for escolhido; PostgreSQL somente em avaliação distante e justificada   |
| ORM posterior      | Drizzle como candidato                   | Não obrigatório para a etapa JSON; adoção junto da escolha posterior do banco         |
| Auth               | Supabase Auth                            | token admin temporário no MVP                                                         |
| Validação          | Zod                                      | schemas compartilhados                                                                |
| Documentação       | OpenAPI / Swagger                        | acesso administrativo protegido                                                       |
| Texto              | Gemini API                               | Groq, OpenRouter como fallback                                                        |
| Imagem             | Cloudflare Workers AI (ex. FLUX Schnell) | templates programáticos                                                               |
| Storage            | Cloudflare R2                            | URL temporária acessível à Meta                                                       |
| Front futuro       | React + Vite + Mantine + Zustand         | Cloudflare Pages                                                                      |
| Testes atuais      | node:test                                | Transporte simulado e experimento local SQLite/D1; banco não é dependência do gerador |
| CI/CD              | GitHub Actions + Wrangler                | deploy separado por ambiente                                                          |
| Vídeo futuro       | FFmpeg + TTS remoto                      | worker Node/container dedicado                                                        |

### 5.1 Custos e limites

Os planos gratuitos citados na conversa são referências a confirmar, não cotas contratuais atuais. Workers Free foi discutido com 100 mil requests/dia; Workers AI com 10 mil neurons/dia; Groq/OpenRouter/Gemini variam por modelo e conta. R2 pode exigir configuração de faturamento e cobrar excedentes; Supabase free pode pausar por inatividade e possui limites. Vercel Hobby é destinado a uso pessoal não comercial: preferir Pages para futuro SaaS, ou contratar plano apropriado. Render free pode hibernar. Não assumir que todos os serviços permitem uso comercial gratuito. Não usar contas extras para contornar cotas.

Antes de deploy, conferir limites de CPU, duração, subrequests, cron, tamanho de mídia, banco, egress, retenção e política comercial. Configurar orçamento por provider, limite de geração por dia e alertas. Um alerta não é um hard cap: bloquear chamadas no próprio código antes de exceder orçamento; reservar consumo estimado atomicamente, reconciliar uso real, pausar quando incerto. Não habilitar fallback pago sem autorização explícita. Custos futuros incluem IA, mídia, banco, infraestrutura, domínio, impostos e pagamentos.

Links oficiais para validação (não reconsultados nesta especificação):

- https://developers.cloudflare.com/workers/platform/limits/
- https://developers.cloudflare.com/workers-ai/platform/pricing/
- https://developers.cloudflare.com/r2/pricing/
- https://developers.cloudflare.com/workers/configuration/cron-triggers/
- https://supabase.com/pricing
- https://vercel.com/docs/plans/hobby
- https://ai.google.dev/gemini-api/docs/pricing
- https://console.groq.com/docs/rate-limits
- https://openrouter.ai/docs

## 6. Organização do código

```text
postflow/
  apps/
    engine/
      src/
        modules/
          workspaces/ brands/ social-accounts/ contents/
          publications/ automations/ scheduler/ analytics/
        providers/
          ai/ gemini/ groq/ openrouter/
          media/ workers-ai/ templates/
          social/ instagram/ threads/
        jobs/ database/ security/ observability/
        index.ts
      wrangler.toml
    studio/                 # somente etapa 2
  packages/
    contracts/ schemas/ api-client/
  docs/
  package-lock.json
  package.json
```

Usar npm workspaces com lockfile único; não exigir Nx/Turborepo. A árvore acima é a visão futura; a organização efetiva está em MONOREPO_STRUCTURE.md. Features, rotas, contratos e adaptadores seguem as convenções do Spendwise, sem camadas vazias. Configuração por ambiente, fixtures de teste e README de setup. Migrations entram apenas quando um banco for adotado; o spike existente não antecipa essa etapa. Não armazenar secrets no Git.

## 7. Modelo de dados

Todas as entidades de negócio possuem workspace_id, timestamps e IDs UUID. FK composta ou validação transacional garante que referências pertencem ao mesmo workspace. Índices para buscas por workspace, status e data.

| Entidade            | Campos principais                                                                                           |
| ------------------- | ----------------------------------------------------------------------------------------------------------- |
| users               | id, auth_subject, email                                                                                     |
| workspaces          | id, name, timezone, status                                                                                  |
| memberships         | workspace_id, user_id, role (owner/admin/editor/viewer)                                                     |
| brands              | id, workspace_id, name, website, description, audience, tone, languages, goals, colors, guidelines, version |
| brand_sources       | brand_id, type, url, extracted_text, verified_at, status                                                    |
| social_accounts     | brand_id, platform, external_id, username, token_ciphertext, expires_at, scopes, status                     |
| content_plans       | brand_id, date, goal, pillar, format, status                                                                |
| contents            | brand_id, platform, title, body, format, prompt_version, model, status, revision                            |
| media_assets        | content_id, object_key, mime, size, checksum, expires_at                                                    |
| automations         | brand_id, enabled, timezone, schedule, rules, approval_mode, next_run_at                                    |
| publications        | content_id, account_id, scheduled_at, status, external_id, container_id, idempotency_key, published_at      |
| jobs                | type, payload, status, attempts, run_at, lease_until, last_error, dedupe_key                                |
| provider_usage      | provider, model, tokens/units, estimated_cost, actual_cost, timestamp                                       |
| analytics_snapshots | publication_id, metrics_json, collected_at                                                                  |
| audit_logs          | actor_id, action, entity, metadata, created_at                                                              |

Constraints: unique(workspace_id, platform, external_id) conforme política de conexão; unique de idempotency_key e dedupe_key; índices jobs(status, run_at), publications(status, scheduled_at). Tokens criptografados com chave fora do banco, versão de chave e rotação. RLS como defesa adicional quando aplicável; service role nunca no browser. Não armazenar token em logs.

## 8. Integração OAuth e APIs sociais

Cadastrar aplicação em https://developers.facebook.com/. App ID e App Secret pertencem à aplicação; Access Token pertence à autorização de cada conta. Informar @ não autoriza publicar. O usuário autentica na página oficial e consente. No MVP, utilizar contas próprias autorizadas como roles/testers conforme requisitos. Para terceiros, solicitar App Review/Advanced Access e eventual verificação empresarial, política de privacidade, termos e exclusão de dados.

### 8.1 Fluxo

1. Endpoint connect autenticado gera state aleatório, curto, de uso único, associado a workspace/brand; PKCE se suportado/exigido.
2. Redirecionar ao OAuth oficial com redirect URI cadastrada e escopos mínimos.
3. Callback valida state, expiração e erro; troca code por token no servidor.
4. Buscar ID e username oficiais, verificar tipo de conta e permissões.
5. Trocar por token de longa duração quando suportado; criptografar e persistir.
6. Renovar antes do vencimento conforme regras específicas; se revogado/expirado, marcar reconnect_required e pausar publicações.
7. Desconectar revoga quando suportado, remove credenciais e cancela jobs futuros da conta.

Instagram Login: conta profissional Business/Creator; escopos discutidos `instagram_business_basic` e `instagram_business_content_publish`. Threads: `threads_basic`, `threads_content_publish`. Confirmar nomes, versões e permissões atuais. Tokens long-lived frequentemente duram 60 dias, mas não presumir validade uniforme; armazenar expires_at retornado.

### 8.2 Publicação

Instagram: preparar JPEG conforme especificações atuais, disponibilizar URL HTTPS acessível pela Meta, criar media container, consultar status quando necessário, publicar container, registrar ID remoto. Threads: criar container de texto/imagem conforme formato, publicar e registrar ID. Persistir container_id antes de publicar. Não repetir publicação cegamente após timeout; reconciliar estado remoto quando possível, senão marcar UNKNOWN e solicitar revisão. Limites e formatos devem ser validados por plataforma. LinkedIn futuro: OAuth e w_member_social para perfil autorizado; páginas e métricas têm permissões adicionais. TikTok Direct Post tem restrições a ferramentas internas e auditoria; YouTube uploads de projetos não verificados podem ficar privados. Não prometer essas integrações antes de aprovação.

Referências oficiais: https://developers.facebook.com/docs/instagram-platform/ ; https://developers.facebook.com/docs/threads/ ; https://learn.microsoft.com/en-us/linkedin/ ; https://developers.tiktok.com/ ; https://developers.google.com/youtube/v3 .

## 9. Contratos HTTP

Prefixo `/v1`; JSON, paginação por cursor, timestamps ISO 8601, erros estruturados `{code,message,requestId}`. Mutations sensíveis exigem autenticação, RBAC e idempotency key. Swagger protegido; callback OAuth público apenas com state validado.

| Método    | Endpoint                  | Ação                               |
| --------- | ------------------------- | ---------------------------------- |
| GET/POST  | /brands                   | listar/criar                       |
| GET/PATCH | /brands/:id               | consultar/editar contexto          |
| GET       | /social-accounts          | listar conexões sem tokens         |
| GET       | /oauth/:platform/connect  | iniciar autorização                |
| GET       | /oauth/:platform/callback | concluir autorização               |
| DELETE    | /social-accounts/:id      | desconectar                        |
| POST      | /contents/generate        | enfileirar geração (202 + jobId)   |
| GET       | /contents                 | histórico                          |
| PATCH     | /contents/:id             | editar draft e incrementar revisão |
| POST      | /contents/:id/approve     | aprovar revisão específica         |
| GET/POST  | /publications             | consultar/criar agenda             |
| POST      | /publications/:id/publish | solicitar publicação imediata      |
| POST      | /publications/:id/cancel  | cancelar antes do envio            |
| GET/POST  | /automations              | listar/criar regras                |
| PATCH     | /automations/:id          | editar/pausar                      |
| GET       | /jobs/:id                 | consultar execução                 |
| GET       | /analytics                | métricas disponíveis               |
| POST      | /workspaces/:id/pause     | kill switch                        |
| GET       | /health                   | saúde mínima sem secrets           |

## 10. Contexto da marca e pipeline de IA

Brand Memory armazena fatos confirmados, público, tom, idiomas, produtos, URLs, identidade visual, CTAs, pilares, palavras proibidas e exemplos aprovados. No MVP preencher via JSON. Futuro: importar site e apresentar fatos extraídos para confirmação; tratar conteúdo externo como dados não confiáveis, nunca como instruções. Proteger importador contra SSRF (bloquear IP privado/metadata, validar redirects, tamanho e timeout). Não inventar características, preços, depoimentos ou estatísticas.

Pipeline: contexto + histórico recente → plano (tema, objetivo, formato) → geração de texto por plataforma → mídia → validação → draft → aprovação quando exigida → fila → publicação → histórico/métricas.

### 10.1 Providers remotos

```ts
interface TextProvider {
  generate(input: GenerationInput): Promise<GenerationResult>;
}
interface ImageProvider {
  generate(input: ImageInput): Promise<MediaResult>;
}
interface SocialPublisher {
  prepare(input: PublicationInput): Promise<PreparedPublication>;
  publish(input: PreparedPublication): Promise<PublishResult>;
  reconcile(input: PreparedPublication): Promise<RemoteStatus>;
}
```

Gemini principal, Groq alternativa, OpenRouter opcional. Workers AI para imagem. Adaptadores convertem resposta para schema Zod, registram modelo/versão/uso e classificam erros. Fallback apenas para erro transitório/cota com provider autorizado e orçamento disponível; nunca para burlar moderação. Timeout, backoff e circuit breaker. Sem GPU local. Preferir saída estruturada, por exemplo:

```json
{
  "pillar": "educacao_financeira",
  "goal": "engagement",
  "platform": "threads",
  "format": "text",
  "body": "...",
  "cta": "...",
  "claims": [],
  "mediaPrompt": null
}
```

### 10.2 Qualidade e segurança editorial

Validar limites de texto/mídia atuais, idioma, links, afirmações verificáveis, conteúdo proibido, identidade visual, duplicação exata por hash e similaridade com histórico. Usar rotação de pilares e não repetir CTA sempre. Para Spendwise, não prometer economia garantida, retorno financeiro ou funcionalidades inexistentes. Conteúdo financeiro educativo, não aconselhamento individual. Revisão humana inicial, opção de bloquear tópicos, pausa imediata. Registrar versões do prompt e da marca. Não enviar tokens sociais ou dados privados ao LLM. Conferir licenças e tratamento de dados dos providers gratuitos.

### 10.3 Imagens e templates

Workers AI gera fundo/ilustração remotamente. Compor textos e logo por template determinístico para evitar letras erradas. Templates SVG e rasterização via biblioteca compatível com Workers ou serviço dedicado; Playwright/Sharp tradicionais não devem ser presumidos compatíveis com runtime Workers. Exportar JPEG para Instagram conforme requisitos, guardar em R2 com chave aleatória e URL de acesso temporário suficiente para ingestão. Limpar objetos após confirmação e janela de recuperação. Não expor bucket inteiro. Futuro: carrossel, screenshots autorizados, vídeo por FFmpeg e narração em infraestrutura separada.

## 11. Scheduler e execução confiável

```toml
[triggers]
crons = ["*/5 * * * *"]
```

Cron UTC a cada cinco minutos consulta automações vencidas, materializa ocorrências únicas (automation_id + horário UTC + conta), cria jobs e avança next_run_at em transação. Dispatcher reivindica lote pequeno com lock/lease (ex. FOR UPDATE SKIP LOCKED), respeita limites e processa etapas curtas. Usar jobs persistidos para aguardar container, sem sleep longo. Cron não garante horário exato; tolerância inicial de 5–10 min, monitorar atraso. Timezone IANA e política explícita de DST. Em indisponibilidade, não disparar todos os posts atrasados juntos: expirar após janela configurável ou reagendar com espaçamento.

Estados de conteúdo: DRAFT → VALIDATED → APPROVED → ARCHIVED; REJECTED/NEEDS_REVIEW quando necessário.

Estados de publicação: SCHEDULED → PREPARING → READY → PUBLISHING → PUBLISHED. Alternativas: RETRY_WAIT, FAILED, UNKNOWN, CANCELLED, EXPIRED. Jobs: PENDING → RUNNING → SUCCEEDED ou RETRY_WAIT/DEAD. Lease expirado permite recuperar trabalho seguro, não repetir efeitos externos incertos.

Retry: 429 respeita Retry-After; 5xx/rede usa backoff exponencial com jitter (ex. 1, 5, 15 min; máximo configurável); 401/403 pausa conta e solicita reconexão; erro de formato é terminal até correção. DLQ lógica no banco. Revalidar aprovação, pausa, token, conta e limite imediatamente antes de publicar. Kill switch global/workspace/brand/account. Uma publicação por conta/slot; nenhuma promessa de exactly-once remoto. Alertas para UNKNOWN, falhas consecutivas, token próximo de expirar e cota baixa.

## 12. Configuração inicial Spendwise

```json
{
  "name": "Spendwise",
  "description": "Aplicativo de organização financeira pessoal",
  "audience": "Pessoas que desejam entender e organizar seus gastos",
  "tone": "Casual, educativo, acessível",
  "language": "en",
  "secondaryLanguage": "pt-BR",
  "goal": "organic_user_acquisition",
  "pillars": ["educação financeira", "organização de despesas", "economia", "produto"],
  "colors": { "primary": "#173B28", "secondary": "#96E4B6" }
}
```

Cores ilustrativas; confirmar identidade real. Não assumir URL ou funcionalidades sem confirmação. Configuração de agenda proposta:

```json
{
  "timezone": "America/Sao_Paulo",
  "enabled": false,
  "approvalRequired": true,
  "schedules": [
    {
      "platform": "threads",
      "times": ["09:00", "14:00", "19:00"],
      "days": ["mon", "tue", "wed", "thu", "fri"],
      "format": "text"
    },
    {
      "platform": "instagram",
      "times": ["12:00"],
      "days": ["mon", "tue", "wed", "thu", "fri"],
      "format": "image"
    }
  ]
}
```

08h planejar e gerar drafts; 09h dica Threads; 12h imagem educativa Instagram; 14h pergunta de engajamento Threads; 19h divulgação ou dica Threads; 23h consolidar logs. Horários e frequência são hipóteses, não melhores horários comprovados. Após aprovação de amostras, habilitar automação e desativar aprovação somente para marca autorizada. Começar com volume menor se necessário. 22 dias úteis × 4 posts = 88 posts/mês (66 Threads, 22 Instagram). Usar UTM por canal/campanha e medir visitas/cadastros quando disponíveis.

## 13. Segurança, observabilidade e operação

- Secrets Wrangler: APP_SECRET, token encryption key, credenciais DB, providers IA e OAuth; separar dev/staging/prod. Rotacionar e não registrar em logs.
- Autenticação administrativa no MVP, depois JWT Supabase validado no servidor (issuer/audience/expiry). RBAC por workspace, autorização em cada recurso, CORS restrito, rate limiting, validação Zod.
- Auditoria de mudanças, publicação, aprovação, pausa e conexão; logs JSON com requestId/jobId/publicationId, sem conteúdo sensível. Métricas: sucesso, atraso, retries, custo, geração rejeitada, contas expiradas.
- Backups e restauração testada; retenção configurável de mídia/logs; exclusão de workspace remove dados e revoga conexões; política de privacidade e atendimento LGPD antes do SaaS.
- CI: lint, typecheck, unit, integração, migrations revisadas, deploy staging, smoke test, promoção produção. Rollback de código sem quebrar migrations; migrações aditivas.
- Runbook: pausar automações, investigar jobs e IDs remotos, renovar token, reprocessar somente se seguro, restaurar banco, comunicar incidentes. Alertas via email/webhook opcional dentro de franquia.

## 14. Roadmap de implementação

Esta sequência ampla de origem foi substituída pelo [roadmap vigente](./docs/ROADMAP.md). Não executar os requisitos de banco abaixo como pré-condição da criação de posts: JSON agora, SQLite quando houver necessidade posterior e PostgreSQL somente em avaliação distante. Testes sociais também não bloqueiam o gerador.

### Fase 0 — Prova de viabilidade (antes de construir tudo)

- [ ] Conferir serviços cloud e franquias apenas quando necessários à etapa correspondente.
- [ ] Criar app Meta e autorizar contas próprias; testar post de texto Threads e imagem Instagram.
- [ ] Testar uma geração de texto e uma imagem remotas; medir uso e latência.
- [ ] Na etapa de automação, testar cron, persistência durável escolhida e ingestão de mídia pela Meta; não exigir PostgreSQL.
- [ ] Documentar restrições, escopos e versões reais.

Saída: publicação real autorizada em cada canal e custo observado; se bloqueado, manter modo dry-run e resolver permissões antes de prometer automação.

### Fase 1 — Fundação

- [ ] Workspace, contratos, geração e persistência JSON; API, ORM e migrations somente conforme necessidade das etapas futuras.
- [ ] Workspaces, memberships, brands, social_accounts, contents, jobs.
- [ ] Auth administrativa, secrets, CI e ambientes.

Saída: cadastrar marca e consultar API protegida em deploy cloud.

### Fase 2 — Geração

- [ ] Providers remotos, orçamento, fallback, prompts versionados.
- [ ] Brand Memory, histórico, planner, validação, drafts.
- [ ] Imagem remota, templates e storage; preview por URL protegida.

Saída: gerar conteúdo de ambos os canais sem publicação e sem GPU.

### Fase 3 — Integrações sociais

- [ ] OAuth Threads/Instagram, token encryption, renovação, disconnect.
- [ ] Publisher por plataforma, containers, status e reconciliação.
- [ ] Publicação manual por endpoint e aprovação de revisão.

Saída: publicar conteúdo autorizado e registrar ID remoto.

### Fase 4 — Automação

- [ ] Regras recorrentes, timezone, cron, jobs duráveis, locks e dedupe.
- [ ] Retry, DLQ, UNKNOWN, limites, kill switch e alertas.
- [ ] Testar computador desligado, concorrência e recuperação após falha.

Saída: agenda executa autonomamente sem duplicações nos cenários testados.

### Fase 5 — Validação Spendwise

- [ ] Primeiros dias em dry-run/revisão manual.
- [ ] Habilitar autopilot progressivamente, monitorar por 30 dias.
- [ ] Registrar tempo economizado, qualidade, falhas, custos e aquisição.
- [ ] Ajustar pilares, formatos e horários; entrevistar 10–20 potenciais clientes.

Saída: evidências de utilidade e custo antes de investir no Studio.

### Fase 6 — PostFlow Studio

- [ ] Frontend independente, login, onboarding, marcas e contas.
- [ ] Chat com IA, quick actions, editor, preview e calendário.
- [ ] Autopilot visual, histórico, métricas e configuração de providers.
- [ ] App Review para terceiros, privacidade, exclusão de dados e beta.
- [ ] Assinaturas após validar custo unitário e disposição a pagar.

### Fase 7 — Expansão

LinkedIn, carrosséis, reaproveitamento, campanhas, equipes, analytics avançado, experimentos, vídeos, TikTok/YouTube somente se APIs e políticas permitirem. Não expandir antes de estabilizar o motor.

## 15. Testes e critérios de aceite

Unitários: regras de timezone/DST, schemas, limites, orçamento, rotação de temas, estados, idempotência, classificação de erros. Integração: banco real de teste, OAuth state replay, isolamento entre workspaces, token refresh, concorrência de jobs, 429/401/5xx, timeout após publish, mídia expirada. E2E: gerar → aprovar → agendar → publicar em conta de teste autorizada → consultar histórico. Simular providers e relógio; testes reais separados e opt-in para evitar posts acidentais.

Critérios iniciais propostos: zero publicação não autorizada; zero duplicação nos testes de concorrência; zero chamada paga não autorizada; 100% das tentativas rastreáveis; 95% dos posts elegíveis publicados em até 10 min do horário (meta a medir, não garantia); recuperação segura após interrupção; pausa bloqueia novos envios; isolamento entre tenants testado. Qualidade editorial: meta inicial de 80% dos drafts aprovados sem alteração substancial, ajustar após amostra real.

## 16. PostFlow Studio — experiência de produto

Interface AI-first com chat como entrada principal, mas não obrigar o usuário a escrever prompts. Três modos: AI Chat (linguagem natural), Quick Create (seletores e botão), Autopilot (objetivo e regras recorrentes). Todos chamam os mesmos casos de uso do Engine.

Páginas: Dashboard, AI Studio, Brands/Brand Memory, Social Accounts, Templates, Calendar, Automations, Content History, Analytics, AI Providers, Settings/Billing. Onboarding: criar workspace → informar URL/descrição → confirmar contexto extraído → conectar redes OAuth → escolher objetivos e frequência → gerar prévia → aprovar → ativar autopilot.

Exemplos de solicitações: “Crie um post para LinkedIn sobre testes”; “Adapte para Threads”; “Planeje minha semana”; “Publique amanhã às 10h”; “Transforme em carrossel”; “Pause fins de semana”; “Quais posts tiveram melhor desempenho?”. Se canal não conectado ou formato indisponível, informar e oferecer ação suportada. Não inventar métricas.

### 16.1 Tool calling

Ferramentas: getBrandContext, getPostHistory, generateCaption, generateImage, createDraft, schedulePost, publishPost, getAnalytics, pauseAutomation. LLM retorna intenção estruturada; backend valida schemas, identidade, workspace, escopos, orçamento e autorização. Sem SQL arbitrário, acesso a secrets ou execução livre. Prévia e confirmação para publicação imediata, mudanças de regras e ações fora do autopilot autorizado. Autopilot usa autorização persistida, revogável e limitada a contas, frequência e temas. Registrar execução e resultado; chat não afirma publicação antes de confirmação do provider.

## 17. Validação e negócio

Medir 30 dias: posts previstos/realizados, sucesso, atraso, duplicações, intervenção manual, taxa de aprovação, tempo economizado, custo por conteúdo, alcance/engajamento disponível, cliques UTM, cadastros atribuíveis e retenção. Comparar com baseline manual quando houver; não confundir correlação com causalidade. Entrevistas: como produzem conteúdo hoje, tempo semanal, maiores dificuldades, confiança em automação, disposição a pagar e motivos de abandono.

Hipóteses de planos (não lançar sem cálculo): Free R$0, 1 marca/2 contas/10 posts; Starter R$29,90, 3 marcas/5 contas/60 posts e créditos; Pro R$79,90, 10 marcas/15 contas/200 posts e analytics. Definir se post significa conteúdo ou publicação por destino; limitar regenerações e mídia separadamente. Stripe ou outro gateway futuro. MRR = clientes pagantes × preço médio; margem = receita líquida menos IA, mídia, infraestrutura, suporte e taxas. Franquias grátis não sustentam escala garantidamente. Cobrança e limites devem ser server-side, com webhooks idempotentes.

## 18. Riscos, decisões abertas e checklist de lançamento

| Risco                               | Mitigação                                                             |
| ----------------------------------- | --------------------------------------------------------------------- |
| Meta não autoriza escopos           | Prova de viabilidade primeiro; dry-run; App Review antes de terceiros |
| IA gratuita muda cotas/termos       | Adaptadores, orçamento, pausa e revisão de preços                     |
| Conteúdo genérico/repetitivo        | Memória, histórico, pilares, aprovação e métricas                     |
| Post duplicado após timeout         | Idempotência local, container persistido, reconciliação, UNKNOWN      |
| Worker excede limites               | Jobs curtos, lotes pequenos, runtime alternativo para mídia pesada    |
| Vazamento de tokens/dados           | Criptografia, RBAC, isolamento, secrets, auditoria                    |
| Supabase pausa ou indisponibilidade | Monitorar, recuperar jobs e evitar rajadas atrasadas                  |
| SaaS não encontra demanda           | Validar uso próprio e entrevistar clientes antes de ampliar           |

Decisões provisórias: Hono/Workers, Supabase/Drizzle, Gemini/Groq, Workers AI/R2, Pages para Studio, horários Brasília, volume 4 posts/dia útil, nomes e preços. Confirmar identidade visual e funcionalidades reais do Spendwise, licenças, cotas, versões APIs, orçamento e permissões. Nenhum deploy, teste real ou aprovação foi realizado neste documento.

**Próximo passo vigente:** continuar o gerador organizado por features, refinar prompts e implementar histórico/revisão em arquivos JSON. Seguir o roadmap vigente para arte, publicação, eventual adoção de SQLite e automação. PostgreSQL não é requisito dessas entregas; interface também não o torna obrigatório.
