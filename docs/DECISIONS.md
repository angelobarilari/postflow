# Decisões e perguntas abertas

## Direção solicitada pelo usuário

Em 2026-12-03: criar uma pasta independente e refinar o projeto com documentação no modelo do Spendwise; começar pela criação de posts e deixar interfaces para outro momento. Nenhuma aprovação anterior do Spendwise vale automaticamente para este produto.

O usuário definiu inglês (`en`) como idioma principal do piloto e português brasileiro (`pt-BR`) como secundário. Esta é uma decisão confirmada, não uma proposta pendente.

O usuário escolheu **PostFlow** como nome do projeto. Pasta e identificador técnico: `postflow`. O motor é **PostFlow Engine** e a interface futura é **PostFlow Studio**. A escolha do nome não representa verificação de marca ou domínio.

**Sequência de persistência confirmada:** continuar com JSON nos incrementos atuais. Adiar SQLite para quando arquivos deixarem de atender ou for necessário preparar operação contínua na nuvem. PostgreSQL fica ainda mais distante, como avaliação condicional na expansão/SaaS, somente com necessidade real demonstrada. Interface não é motivo automático para migrar. O spike SQLite/D1 existente não autoriza antecipar sua adoção.

## Defaults propostos para implementação

### Primeiro experimento confirmado

Começar com um gerador genérico para testes, usando Spendwise como contexto de exemplo e posts inicialmente em inglês. Fatos promocionais, URL e assets definitivos não bloqueiam esse experimento: usar conteúdo educativo e não alegar funcionalidades ou disponibilidade pública não confirmadas.

O tom será um parâmetro de geração, preparado para um seletor na interface futura. Presets iniciais propostos: `playful` (divertido), `serious` (sério), `gentle` (suave), `educational` (educativo) e `bold` (direto/provocativo). O usuário definiu a direção; os nomes e limites dos presets são propostas de implementação. Tom não altera fatos nem permite promessas financeiras.

O experimento recebe contexto, tema, idioma e tom e devolve um draft exportável. Não exige banco, OAuth, deploy, interface ou jobs persistentes. A fundação local também começa com arquivos; jobs e banco entram apenas na fase em que forem necessários. Ver [exemplos e contrato do experimento](./GENERATOR_EXPERIMENT.md).

| Tema                  | Proposta                                                                                 | Validação necessária                                                  |
| --------------------- | ---------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Primeiro corte        | Texto Threads + legenda e arte Instagram, revisáveis e exportáveis                       | Validar amostra com o usuário                                         |
| Interface operacional | CLI/API administrativa                                                                   | Spike de contrato e runtime                                           |
| Publicação            | Fase posterior à criação, sob comando antes de recorrência                               | Acesso oficial às contas próprias                                     |
| Arquitetura           | Monólito modular API-first, workspace em dados de negócio                                | Spikes de persistência e isolamento                                   |
| Stack                 | TypeScript, Hono, Zod, JSON no gerador; SQLite/Drizzle/D1 no experimento de persistência | Ver TECH_STACK, STORAGE e RESEARCH                                    |
| Imagem                | Template determinístico primeiro; fundo gerado opcional                                  | Rasterização e qualidade reais                                        |
| IA                    | Um provider de texto primeiro; adaptador substituível                                    | Disponibilidade, licença, qualidade e cota                            |
| Custo                 | Chamadas pagas desligadas; sem fallback pago automático                                  | Cotas e controle técnico comprovados                                  |
| Aprovação             | Humana, por revisão imutável                                                             | Regras e testes antes de publicação                                   |
| Idioma piloto         | Inglês (`en`) principal; português brasileiro (`pt-BR`) secundário                       | Confirmado pelo usuário; validar qualidade editorial nos dois idiomas |

Estas propostas não são decisões técnicas aprovadas ou spikes concluídos. Mudanças devem registrar motivo, impacto e evidência aqui.

## Pendências de produto e operação

Baseline de engenharia implementada conforme a revisão do Spendwise: template/processo de PR, branches por fase para novas entregas, Husky/lint-staged/commitlint, Biome/Prettier, scripts tipados, links locais e CI com 28 testes. Entrega consolidada no PR #1; CI verde em 26f7f50 não implica merge nem aprovação de funcionalidades ainda pendentes. Não substituir essa baseline nem adicionar Firebase/frontend/banco sem necessidade da fase.

PostgreSQL foi antecipado sem necessidade comprovada. JSON permanece na etapa atual e nos próximos incrementos locais enquanto suficiente; SQLite é uma opção posterior, não a próxima tarefa obrigatória. D1 só é candidato se mantivermos Workers. PostgreSQL será reavaliado ainda mais adiante, se necessário. Npm workspaces e lockfile único adotados, junto das convenções de organização do Spendwise, inclusive nos experimentos.

O usuário avaliou os primeiros textos como bons e autorizou continuar o desenvolvimento em paralelo ao refinamento dos prompts. Isso não aprova automaticamente todo texto futuro nem autoriza publicação nas redes.

Primeira entrega da Fase 2: backend local e CLI com importação de marca versionada e fluxo gerar/salvar/listar/consultar em JSON. Provider/prompt/consumo foram promovidos do spike; exemplos antigos ficam preservados, sem migração silenciosa. Um operador local, sem credenciais de API para ler arquivos e sem servidor HTTP; naquele incremento, edição/aprovação/exportação ainda estavam pendentes; a conclusão da Fase 2 abaixo registra sua implementação. Autenticação entre usuários continua futura. Reservas e pausa existentes não foram reiniciadas.

Provider escolhido para o primeiro spike: Groq, plano Free confirmado pelo usuário, modelo `openai/gpt-oss-120b`. Gemini permanece alternativa. Limites locais: 10 chamadas e 50 mil tokens reservados/dia UTC, sem retry/fallback. Política não verifica plano remotamente nem garante ausência de cobrança se ele mudar. Chave somente em `.env`.

Viabilidade de arte: template determinístico com Sharp 0.35.6 no Node local, sem IA de imagem, GPU ou banco. PNG/JPEG EN e pt-BR validados e inspecionados. Fonte do host e cores de teste não são assets oficiais da marca. Não levar Sharp ao Worker por suposição; hospedagem de composição é decisão posterior. Fontes de limites/uso/dados dos serviços estão em SERVICE_VALIDATION. Fases 0 e 1 encerradas para esse escopo local; fundação integrada permanece na Fase 2.

- Confirmar fatos, URL pública, funcionalidades divulgáveis e assets oficiais do Spendwise antes do primeiro lote promocional.
- [x] Escolher Groq Free para o spike; condições e limites consultados, geração real validada. Billing não auditado no painel.
- Confirmar se o objetivo de R$ 0 admite serviços que exigem cartão. Até lá, não provisionar recurso faturável.
- Definir retenção de conteúdo/mídia antes do piloto na nuvem e responsáveis pela operação.
- Confirmar canais/contas próprias quando iniciar a fase social; não bloquear criação offline de drafts por falta de OAuth.

Não é necessário resolver preços SaaS, frontend, equipes ou novos canais para começar a fatia de texto.

## Structural ownership correction (2026-12-03)

Apply Spendwise's schema/operation boundary to every workspace, including experiments. Public contracts are organized by domain; private feature/provider/environment validators stay in schemas/ owned by their capability. CLI actions follow the same single-operation module pattern as HTTP routes. Automated AST checks enforce targeted boundaries; no additional architecture dependency or speculative layer is required. Details and validation: [review](./ARCHITECTURE_REVIEW.md).

## Adopt a project-wide implementation pattern

Adopt the feature-oriented modular monolith with functional core/imperative shell described in [DESIGN_PATTERN](./DESIGN_PATTERN.md). Apply it consistently to production features, experiments, scripts and test support. Rules, transformations, coordination and external effects have explicit owners; existing small cohesive operations need no speculative service/interface layers. Preserve current JSON storage, locks, provider limits and roadmap scope.

## Conclusão da Fase 2 local

Revisões e aprovações ficam em arquivos JSON separados da geração original, sem migração. Edição usa expectedRevision obrigatório; aprovação só aceita a revisão atual, explicitamente selecionada, e vincula número/hash/data. Uma edição nova é DRAFT; aprovações antigas não são transferidas. Exportação seleciona um número de revisão e permite DRAFT para revisão humana, com sinalização explícita. Aprovação é ato do operador local e não equivale a identidade HTTP, verificação factual ou autorização de publicação.

O PR #1 já foi integrado em develop. A nova entrega usa phase/02-text-revisions. Validação sintética e CLI compilada sem credenciais preservam a pausa/consumo reais; nenhuma nova chamada de IA é necessária para encerrar a fase. Próximo escopo é a Fase 3.

## Fase 3: primeira fatia manual (2026-12-04)

Implementar primeiro entrada JSON de legenda/texto da arte para testar o ciclo completo sem consumo de IA. Posts Instagram são registros MANUAL separados dos drafts Threads, sem inventar metadados de geração. Promover renderer/testes/Sharp ao backend e manter o spike como wrapper. Uma renderização imutável por revisão; aprovação cobre texto e hashes dos arquivos. Até mudança só na legenda exige nova renderização/aprovação. Identidade visual segue conceito de teste. Geração estruturada, planner, duplicação e gates editoriais permanecem próximos incrementos, não requisitos já cumpridos.

## Editorial engine and evidence (2026-12-05)

Implement balanced pillar/topic planning and exact normalized text prevention per brand/channel, with no scheduler, semantic similarity service or DB. Reuse the Groq transport and budget; store request/result before a generated source commit so recovery never spends again. Generated origins have real metadata; manual edits/samples never claim provider output. Approval/export require versioned structural preflight and explicit operator action, without pretending that checks prove truth.

Ten manual educational proposals were rendered/exported for review with zero calls for that sample. One separate live v1 request used 798 actual tokens; its outcome promise was found, blocked and corrected in a local unapproved revision. Prompt v2 was refined without another request. Human sample decisions/time and confirmed promotional identity/facts remain pending; do not mark the full Phase 3 gate complete without them.

## Aceite da amostra educativa (2026-12-05)

O usuário informou que revisou os posts e que parecem bons. Esse aceite se aplica às dez propostas manuais educativas anteriormente entregues (8 EN/2 pt-BR), revisão 1, na amostra identificada por 60cdac4c-1df5-4a3a-b706-d9b9be24c3c8. Foram registradas dez aprovações locais vinculadas aos hashes e gerados novos exports aprovados; os exports originais e o relatório anterior foram preservados. Nenhuma chamada de IA ou mudança no consumo foi necessária.

Tempo humano não medido/não informado, mantido como null. O timestamp registra a decisão, não o início/duração da leitura. Não estender o aceite ao post real separado, futuras revisões/saídas, identidade oficial ou fatos promocionais. Nenhuma publicação, deploy ou merge foi autorizado. A revisão fecha a Fase 3 para o piloto local educativo originalmente delimitado; requisitos promocionais continuam condicionais antes desse uso.
