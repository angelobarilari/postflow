# Roadmap

Status em 2026-12-05: Fases 0–3 concluídas para o escopo local educativo. O usuário revisou e considerou bons os dez posts manuais da amostra; as aprovações foram registradas por revisão, sem chamadas de IA. O tempo humano não foi medido. A próxima fase é contas/publicação sob comando, com seus próprios gates. A aceitação não confirma identidade oficial, fatos promocionais, conteúdo futuro ou autorização para publicar.

## Situação consolidada e próxima entrega

| Frente                 | Situação                                | Evidência / limite                                                                                              |
| ---------------------- | --------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Fase 0                 | Concluída para o gerador educativo      | Escopo, idioma, tons, provider e sequência de persistência definidos                                            |
| Fase 1                 | Concluída para viabilidade local        | Texto real, template EN/pt-BR e runtime local; sem deploy/publicação                                            |
| Fase 2                 | Concluída localmente                    | Gerar/salvar/listar/consultar, histórico, edição com conflito, aprovação por revisão e exportação JSON/Markdown |
| Baseline de engenharia | Implementada e validada                 | Hooks, CI, arquitetura, lint/format, tipos e 60 testes; ver QUALITY                                             |
| Fase 3                 | Concluída para o piloto local educativo | Engine validado, amostra de dez revisões aceita pelo usuário e aprovações registradas; tempo humano não medido  |
| Fases 4–7              | Pendentes                               | Contas, publicação, automação e Studio seguem futuros                                                           |
| Entrega Git            | Fase 2 integrada em develop             | Primeira fatia da Fase 3 em phase/03-complete-posts, via PR própria; sem merge automático                       |

**Próxima etapa:** Fase 4, com verificação das APIs/permissões e desenho de contas/publicação sob comando. Qualquer publicação real exige autorização própria. Fatos/assets oficiais são pré-condições para conteúdo promocional, sem reabrir a amostra educativa já aceita.

## Fase 0 — Refinamento e exemplos

- [x] Preservar especificação, criar brief, contratos propostos e documentação por responsabilidade.
- [x] Separar criação, publicação, automação e Studio.
- [x] Registrar gerador genérico para testes, Spendwise como exemplo, inglês inicial e tom por geração.
- [x] Preparar amostras editoriais dos tons; usuário avaliou os textos iniciais como bons e autorizou continuidade.
- [x] Delimitar Spendwise como contexto educativo de teste, sem alegações promocionais não confirmadas. URL, assets e funcionalidades divulgáveis permanecem pendentes antes do primeiro lote promocional, sem bloquear esta fase.
- [x] Registrar o escopo acordado: exemplos iniciais considerados bons pelo usuário, inglês principal, tons selecionáveis, revisão humana, JSON atual e bancos adiados conforme DECISIONS. Escolhas técnicas ainda propostas não se tornam aprovadas por esta marcação.
- [x] Selecionar Groq Free para experimento e limites locais iniciais de uso; ver README do spike.

**Saída:** contexto de teste delimitado, exemplos de conteúdo aceitável/inaceitável e escopo do primeiro corte registrados. O usuário autorizou começar com gerador genérico e Spendwise de exemplo; confirmação de fatos promocionais e assets é necessária antes de conteúdo promocional real, sem bloquear o spike educativo. Não exige contas Meta ou frontend.

**Conclusão:** esse critério foi atendido para o escopo genérico educativo. Não restam decisões do usuário que impeçam o avanço técnico; a confirmação da marca para divulgação real fica no gate editorial correspondente.

## Fase 1 — Spikes de viabilidade

Depende do escopo da fase 0; usar contexto sintético se a marca ainda não estiver confirmada.

- [x] Gerar texto com provider remoto, validar resposta estruturada e uso observado; testar erro de cota 429 com transporte simulado. Cota real não foi esgotada intencionalmente e a falha real posterior não teve causa identificada.
- [x] Comparar um tema em inglês nos cinco presets do [experimento](./GENERATOR_EXPERIMENT.md), sem banco ou interface; usuário avaliou os textos iniciais como bons. Novos prompts e lotes continuam sujeitos a revisão.
- [x] Executar a comparação estrutural: cinco tons, 15 rascunhos e 3.333 tokens reais na Groq. Prompt v2 também testado em uma chamada (3 rascunhos, 798 tokens); revisão de futuras versões continua necessária.
- [x] Testar Workers/Hono + SQLite/D1/Drizzle e isolamento por workspace com dados sintéticos. PostgreSQL deixou de ser requisito; serviços cloud não foram provisionados.
- [x] Separar contratos, features, providers, rotas, infraestrutura e testes conforme convenções do Spendwise.
- [x] Testar template → PNG/JPEG exportável em 1080×1350, com texto exato, EN/pt-BR, metadados JSON e inspeção visual; ver spike media-template.
- [x] Validar composição local Node/Sharp e registrar o limite de runtime: não presumir compatibilidade com Workers. Para nuvem, host Node compatível ou renderer portátil precisa de validação posterior.
- [x] Conferir limites, cobrança, uso/dados da Groq e requisitos do renderer local; registrar fontes e limites da revisão em SERVICE_VALIDATION e RESEARCH. Serviços cloud adiados serão conferidos quando necessários.

**Saída:** stack revisada com evidência e um caminho viável para texto e arte; limitações registradas. Bloqueio de mídia pode permitir fundação/texto enquanto a alternativa é resolvida, mas não encerra o primeiro corte completo.

**Conclusão:** caminho local comprovado: Groq para texto, Sharp/Node para arte determinística e arquivos JSON/Markdown/PNG/JPEG. Testes, exportação real e inspeção das amostras registrados. Isso encerra viabilidade, não as funcionalidades integradas da Fase 3. A pausa de IA existente foi preservada e sua falha original continua sem causa identificada.

## Fase 2 — Fundação e primeira fatia de texto

**Persistência:** arquivos JSON, um operador local e escritas protegidas. SQLite/D1/PostgreSQL continuam adiados; autenticação HTTP só entra quando esse transporte for exposto.

- [x] Workspace npm, lockfile único, TypeScript estrito, padrão de projeto, hooks e CI.
- [x] Importar/versionar contexto e preservar snapshots/hash nos drafts.
- [x] Promover provider, prompts e consumo para backend sem depender dos spikes.
- [x] Gerar, salvar três drafts identificados, listar por marca e consultar origem/metadados.
- [x] Recuperar resposta salva sem outra chamada, sem duplicar drafts ou alterar reserva.
- [x] Editar com expectedRevision obrigatório, nova revisão imutável e conflito explícito para versão desatualizada; lock por draft coordena edição/aprovação.
- [x] Aprovar a revisão atual explicitamente, com hash e data; repetição é idempotente. Nova edição não herda aprovação; aprovações históricas ficam vinculadas à revisão original.
- [x] Consultar/listar estado atual, selecionar revisão e consultar histórico completo.
- [x] Exportar uma revisão explícita para um bundle JSON/Markdown completo, com origem e aprovação. Draft sem aprovação pode ser exportado para revisão e continua sinalizado como DRAFT.
- [x] Preservar geração original, exportações antigas do spike, contexto, metadados e orçamento/pausa; nenhuma migração implícita.
- [x] Validar conflitos, concorrência edição/aprovação, corrupção e integridade dos hashes, separação por marca, recuperação após edição e exportação selecionada sem gasto adicional.

**Saída atendida:** fluxo local gerar → guardar → revisar → aprovar → exportar por CLI. Provider real foi validado na viabilidade; os novos fluxos usam provider sintético e a CLI compilada em estado isolado, sem chave ou chamada real adicional. Isso comprova o comportamento, não aprova conteúdo promocional real ou publicação.

**Conclusão:** não restam itens funcionais da Fase 2 nesse escopo. A suíte tem 42 testes (27 backend, 3 arte, 3 infraestrutura, 9 tooling). Estado HTTP/SaaS, integração texto/arte, planner, cloud e publicação pertencem às próximas fases. O merge da nova entrega exige autorização e checks verdes do head atual.

## Fase 3 — Posts completos e qualidade editorial

- [x] Planner por pilares com histórico, rotação por menor uso e esgotamento explícito de tópicos.
- [x] Bloquear texto exato normalizado por marca/canal em Instagram e Threads, incluindo revisões anteriores e proteção contra concorrência.
- [x] Geração estruturada de legenda/arte, origem GENERATED e metadados reais, orçamento compartilhado, request/checkpoint e recuperação sem outra chamada.
- [x] Arquivos locais de mídia/metadados, exportação completa, revisão e nenhuma herança de mídia/aprovação após editar.
- [x] Preflight de limites oficiais estáticos, links/allowlist, claims declarados, promessas explícitas e JPEG decodificado; aprovação/exportação bloqueiam erros e mantêm revisão factual humana obrigatória.
- [x] Preparar/exportar dez propostas manuais educativas EN/pt-BR, com prancha, relatórios e tempos automatizados; zero chamadas nessa amostra.
- [x] Medir uma chamada real: 798 tokens reportados, reserva local de 6665; sem retry. Guardar saída original, achado editorial e revisão local, ainda sem aprovação.
- [x] Usuário revisou e considerou bons os dez posts educativos da amostra (8 EN/2 pt-BR). Aprovar as dez revisões 1 e gerar exports aprovados, preservando os exports originais. Tempo humano: não medido/não informado; nenhum valor foi inventado.
- [x] Registrar a fronteira do aceite: amostra educativa local com assets provisórios, sem autorização de publicação. Identidade/fatos promocionais e revisão de cada nova saída de IA continuam gates condicionais para o uso correspondente.

Uso, fontes oficiais, normalização, recuperação e evidências: [fluxo editorial](./EDITORIAL_WORKFLOW.md). **Conclusão local:** a revisão solicitada foi recebida e registrada. A fase está encerrada para o escopo educativo aceito; isso não certifica fatos promocionais, mede tempo não observado ou autoriza publicação.

### Primeiro incremento: post completo por entrada manual

- [x] Promover renderer, template, adapter Sharp e testes para backend; spike delega sem duplicar implementação.
- [x] Contrato canônico postCopySchema, inglês padrão/pt-BR secundário e origem MANUAL sem metadados fictícios de IA.
- [x] CLI posts:create/edit/show/list/history/render/approve/export, JSON imutável e conflito por expectedRevision.
- [x] Aprovação vinculada à revisão completa e ao manifest/hash dos arquivos; nova edição exige nova renderização e aprovação.
- [x] Exportar PNG/JPEG, caption.txt, post.json e post.md num bundle completo; verificar integridade e manter históricos.
- [x] Testes de ciclo completo, corrupção, concorrência, escopo por marca, overflow, EN/pt-BR e CLI compilada sem credenciais/gasto de IA.

Uso e limites: [posts completos](./COMPLETE_POSTS.md). O template continua conceito visual de teste, com wordmark e aviso visível; não é identidade oficial confirmada.

**Saída do primeiro corte:** posts Threads e Instagram exportáveis com revisão humana e rastreabilidade. Implementação e amostra local educativa aceitas pelo usuário; próximos usos mantêm revisão por versão e gates próprios.

## Fase 4 — Contas e publicação sob comando

- [ ] Verificar APIs, permissões e versões atuais; executar prova com contas próprias autorizadas.
- [ ] OAuth state de uso único, criptografia de tokens, expiração/reconexão e disconnect.
- [ ] Publishers, containers persistidos, aprovação da revisão e reconciliação.
- [ ] Publicar um texto Threads e uma imagem Instagram com autorização explícita para o teste real.
- [ ] Cobrir timeout incerto, 401/403, 429, falha de mídia, pausa e revisão alterada.

**Saída:** IDs remotos reais registrados; ausência de retry cego em estado incerto. Se permissões bloquearem, manter exportação disponível e fase aberta.

## Fase 5 — Automação na nuvem

### Gate anterior à operação contínua: avaliar SQLite

- [ ] Medir se arquivos JSON ainda atendem histórico, revisões, consultas e coordenação das escritas. Não migrar por antecipação.
- [ ] Se necessário, adotar SQLite como primeira opção de banco; D1 é candidato somente se Workers continuar sendo o runtime escolhido.
- [ ] Antes de operar na nuvem, selecionar persistência durável compatível com o host; arquivos JSON locais não são armazenamento persistente de Workers.
- [ ] Se a migração for adotada, implementar schema, importação dos JSONs, backup/restauração e testes de integridade, preservando versões e consumo. Validar o caso real além do spike.

Esse gate pode ser antecipado se surgir uma limitação concreta dos arquivos. SQLite não bloqueia o desenvolvimento atual de texto e arte; PostgreSQL não faz parte desta fase por padrão.

- [ ] Cron, agenda IANA/UTC, jobs duráveis, leases, dedupe e retries limitados.
- [ ] Janela de atraso, prevenção de rajada, kill switch e alertas.
- [ ] Verificar execução com computador desligado, concorrência e retomada.
- [ ] Verificar custos, retenção, restauração e runbook antes do piloto contínuo.

**Saída:** agenda autorizada funciona na nuvem e se recupera com segurança nos cenários testados; tolerância proposta de até 10 minutos deve ser medida.

## Fase 6 — Piloto Spendwise

- [ ] Iniciar com revisão humana e volume baixo definido pelo operador.
- [ ] Observar até 30 dias, registrar custos, qualidade, falhas e trabalho manual.
- [ ] Habilitar autonomia somente por autorização persistida, limitada e revogável.
- [ ] Avaliar utilidade e demanda antes de investir no Studio.

**Saída:** decisão baseada em evidências sobre continuar, ajustar ou suspender.

## Fase 7 — Studio e expansão

Frontend, onboarding SaaS, chat, calendário, times, billing, novas redes, vídeos e métricas avançadas. Cada incremento depende de validação própria; não instalar a stack de interface antecipadamente. Publicar para terceiros exige requisitos e permissões verificados antes de liberar acesso.

### Avaliação distante e condicional de PostgreSQL

- [ ] Somente se houver necessidade medida, comparar PostgreSQL com a persistência em uso: concorrência de escrita, consultas, volume e requisitos operacionais.
- [ ] Documentar evidência, benefício, custo e plano de migração antes de adotá-lo. Manter SQLite se continuar suficiente.

Criar interface, adicionar usuários ou chegar a esta fase não obriga trocar de banco. PostgreSQL é uma alternativa futura, sem implementação ou migração já autorizada pelo roadmap.

## Regra transversal

Atualizar checklist com evidência reproduzível, sem confundir documento criado com comportamento implementado. Não há estimativa de prazo aprovada.

Cada incremento precisa de commits, checks e PR para develop conforme DEVELOPMENT_WORKFLOW. O acúmulo anterior das fases iniciais está registrado no [PR #1](https://github.com/angelobarilari/postflow/pull/1), para develop, com os commits `5081893` (implementação consolidada) e `719bb34` (CI/workflow). Abertura do PR não implica merge nem altera os critérios técnicos de conclusão. Não iniciar nova entrega mantendo trabalho anterior sem registro no Git.

Baseline de qualidade refinada no mesmo PR: template/processo do Spendwise adaptados, Husky/lint-staged/commitlint, verificação de links, scripts tipados e checks locais/remotos. Esse refinamento não conclui as pendências funcionais de edição/aprovação da Fase 2 nem antecipa banco, interface ou publicação.

### Baseline de engenharia entregue

- [x] Template de PR com fase/escopo, implementação, segurança/privacidade e verificação, com N/A explícito quando aplicável.
- [x] Husky instalado via prepare: pre-commit com lint-staged, commit-msg com commitlint e pre-push com tipos; hooks executados na entrega real.
- [x] Biome, Prettier e TypeScript cobrindo código, configurações, scripts e docs conforme seus escopos.
- [x] Verificador local de links Markdown, com quatro testes e sem consulta externa.
- [x] CI com instalação limpa, mensagens de commits, título do PR e gate completo; 28 testes aprovados no head 26f7f50.
- [x] PR #1 de consolidação integrado em develop pelo usuário. Novas entregas seguem PR própria e checks do head atual; esse merge não autoriza outros merges.

Proteção de branches no servidor, matriz Linux, autenticação HTTP e OpenAPI permanecem fora da baseline já comprovada; não tratá-los como habilitados.

### Structural review following Spendwise

- [x] Review production modules in backend, contracts and all spikes; separate schemas from operations and contracts by domain.
- [x] Isolate experimental D1 contracts and private recovery schemas; organize CLI operations under feature commands/.
- [x] Add architecture:check to the full CI gate, regression tests and a provider wire compatibility test.
- [x] Validate the refactor locally with 32 tests and both builds; preserve JSON formats and existing operator state.

Evidence and scope: [architecture review](./ARCHITECTURE_REVIEW.md). This does not complete editing/approval/export or authorize merge of PR #1.

### Function responsibility review

- [x] Separate AST traversal from import/export rules and review analogous cases across all production workspaces/tooling.
- [x] Separate spacing analysis, Markdown destination validation and Groq transport/status/output responsibilities with private helpers.
- [x] Add diagnostic-preservation regression coverage and require cohesive-function review in conventions and PR template.

This refactor preserves the functional Phase 2 scope. Details: [review follow-up](./ARCHITECTURE_REVIEW.md#function-responsibility-follow-up).

### Project-wide pattern adoption

- [x] Adopt and document the feature-oriented modular monolith with functional core/imperative shell for every workspace and tooling.
- [x] Separate remaining brand/draft/checkpoint transformations, ledger reading, legacy parsing and export content construction from coordinating IO.
- [x] Reference the pattern from architecture, conventions, concrete structure and the AI project guide; preserve current storage and Phase 2 scope.

Details: [design pattern](./DESIGN_PATTERN.md) and [review](./ARCHITECTURE_REVIEW.md#project-wide-pattern-adoption).
