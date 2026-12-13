# Decisões e perguntas abertas

## Direção solicitada pelo usuário

Em 2026-12-09, o usuário reafirmou a estrutura pública em duas partes: Parte 1 é o Postflow local/API-first, operado sem interface; Parte 2 concentra a expansão, com publicação de vídeos no TikTok e, depois, a interface web. Geração de vídeos não faz parte da direção definida. Isso é roadmap, não funcionalidade atual nem prazo, e não renumera as fases técnicas registradas abaixo. A intenção é manter o Postflow gratuito e open source, mas o repositório é público e não contém `LICENSE` nem metadados de licença; a escolha permanece pendente e não se deve presumir direitos de reutilização/redistribuição.

Em 2026-12-08, o usuário autorizou remover as credenciais Cloudflare sem uso e os componentes obsoletos. Os wrappers antigos de geração de texto e template foram removidos porque as funcionalidades já pertencem ao backend; os comandos `spike:text` e `art` deixaram de existir. O registro e os substitutos atuais estão em [MAINTENANCE](./MAINTENANCE.md). Não restaurar as credenciais Cloudflare do histórico sem uma nova necessidade explícita.

Em 2026-12-08, o usuário esclareceu que a referência ao Supabase era uma confusão com o Spendwise: não é necessário migrar o PostFlow de JSON para Supabase. JSON continua sendo a persistência ativa. O experimento SQLite/D1 removido é independente desses dados. As credenciais antigas de Groq, Threads e Cloudflare foram recuperadas do histórico local do VS Code, após a busca inicial limitada aos arquivos atuais; configuração e limites dessa recuperação estão em [ENVIRONMENT](./ENVIRONMENT.md).

Em 2026-12-07, o usuário determinou que as publicações feitas pelo PostFlow não enviem automaticamente a declaração `is_ai_generated=true`. Os scripts manuais Instagram passaram a omitir o parâmetro. Essa preferência não equivale a declarar que os assets são fotografias reais: a origem de IA continua registrada internamente. Não remover sinais de procedência dos arquivos nem prometer ausência de rótulos aplicados pela Meta. A exigência de divulgação da plataforma para conteúdo realista de IA e seus possíveis efeitos sobre recomendações devem ser informados com precisão, sem alegar que omitir o parâmetro torna a publicação isenta dessas regras. Novas implementações não devem reintroduzir a declaração automática silenciosamente.

Os experimentos de treinamento de identidade não fazem parte do produto. Seus ambientes, diagnósticos e handoff foram removidos da árvore de trabalho em 2026-12-07. Manter o motor de conteúdo e publicação independente de personagens, modelos locais e ferramentas de treinamento. Amostras geradas por testes podem ser descartadas; fixtures de código e exemplos documentados continuam necessários enquanto forem usados pelos testes e comandos do projeto.

Em 2026-12-03: criar uma pasta independente e refinar o projeto com documentação no modelo do Spendwise; começar pela criação de posts e deixar interfaces para outro momento. Nenhuma aprovação anterior do Spendwise vale automaticamente para este produto.

O usuário definiu inglês (`en`) como idioma principal do piloto e português brasileiro (`pt-BR`) como secundário. Esta é uma decisão confirmada, não uma proposta pendente.

O usuário escolheu **PostFlow** como nome do projeto. Pasta e identificador técnico: `postflow`. O motor é **PostFlow Engine** e a interface futura é **PostFlow Studio**. A escolha do nome não representa verificação de marca ou domínio.

**Maintenance decision, 2026-12-08:** JSON remains the actual PostFlow storage. Remove the obsolete SQLite/D1 experiment and its exclusive dependencies. Supabase is not integrated here; Spendwise has an independent database. Future persistence requires its own decision and migration, without a mandatory SQLite step. Root service files and missing credentials are recorded in [ENVIRONMENT](./ENVIRONMENT.md).

**Media intake decision, 2026-12-08:** Keep media handling generic inside PostFlow, separate from brand/persona prompts. Scan and group local files without AI; store plans, upload receipts and per-network publication declarations in local JSON; upload only an explicitly selected group to Cloudinary. Use a unique content/path-derived group ID for its asset folder, never a human label alone. `posted` plus network tags are metadata mirrors applied on upload; local catalog remains authoritative. This is media storage, not a social publisher, scheduler or full editorial post catalog. Keep local originals by default.

## Decisões vigentes de implementação

- Backend local Node 22/TypeScript, dois workspaces e um lockfile.
- JSON preservado como persistência ativa; nenhum banco externo ou migração solicitados.
- Groq para geração, Sharp para arte determinística; sem GPU/modelos locais no produto.
- CLI para criação/revisão/exportação, upload genérico de mídia e publisher Threads; Instagram/LinkedIn continuam em scripts manuais.
- Credenciais de até cinco serviços na raiz (Groq, Instagram, LinkedIn, Threads e Cloudinary), exemplos sem segredos, valores entre aspas duplas e arquivos privados ignorados pelo Git.
- Revisão humana por versão; sem autorização automática de publicação, retry cego ou fallback pago.
- Inglês/pt-BR e cinco tons já implementados; fixtures Spendwise são exemplos educativos, sem acoplamento ao produto financeiro.
- Agenda, menu, hosting e Studio continuam planos condicionais; não há stack de nuvem aprovada.

As propostas iniciais de banco/Workers e os comandos de experimentos não são instruções vigentes. Cloudinary é a exceção limitada para armazenamento de mídia; não há hosting da aplicação, agenda ou banco escolhido. Estado, próximos gates e histórico da limpeza: [CURRENT_STATE](./CURRENT_STATE.md), [ROADMAP](./ROADMAP.md) e [MAINTENANCE](./MAINTENANCE.md).
