# Roadmap

Status em 2026-12-03: Fases 0 e 1 concluídas para viabilidade local; Fase 2 em andamento com o fluxo gerar → salvar → listar → consultar, contexto de marca versionado e recuperação local de resposta salva. Edição, aprovação e exportação dedicada ainda pendentes. Cloud, identidade oficial da marca e publicação permanecem futuras. Esta sequência substitui a ordem operacional da especificação original; a numeração é independente do Spendwise.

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

**Persistência nesta fase:** arquivos JSON para contexto, drafts, revisões e consumo, mantendo operação local com um operador e escritas protegidas. Não introduzir SQLite, D1 ou PostgreSQL como requisito da geração. O spike de banco existente é evidência isolada, não uma dependência desta entrega.

- [x] Criar workspace npm, lockfile único, TypeScript estrito e checks básicos para os experimentos. Fundação da aplicação continua pendente.
- [x] Implementar importação/versionamento de contexto e snapshots preservados nos drafts. Autenticação HTTP/workspace fica pendente para quando esse transporte for necessário; CLI atual é de um operador local.
- [x] Promover contratos, provider, prompts e consumo para backend, com persistência JSON protegida e sem dependência dos spikes ou fila distribuída.
- [x] Entregar gerar → salvar três drafts identificados → listar histórico por marca → consultar draft com origem e metadados. Fluxo integrado validado com provider sintético, sem nova chamada real; CLI de importação/listagem validada localmente.
- [x] Salvar resposta validada antes de materializar histórico; recuperar checkpoint sem nova chamada, sem duplicar drafts e sem alterar reserva de consumo.
- [ ] Editar criando novas revisões, tratar conflito de edição e aprovar revisão específica.
- [ ] Exportar draft/revisão por comando dedicado; manter os JSON/Markdown antigos do spike sem migração implícita. Jobs consultáveis entram apenas se houver necessidade assíncrona.
- [x] Registrar provider/modelo/prompt, versão/hash/contexto da marca, idioma/tom e uso nos novos registros; preservar orçamento/pausa anteriores e diagnósticos controlados.
- [x] Testar separação por marca, criação concorrente sem sobrescrita, serialização com falha, arquivo temporário interrompido, JSON corrompido, erro do provider e recuperação sem gasto adicional. Conflitos de edição e segurança HTTP permanecem gates abertos.

**Saída:** operador gera, guarda, revisa e exporta texto real por CLI com arquivos locais; API administrativa somente conforme necessidade. Testes comuns não dependem de IA real. Nenhuma publicação externa ou migração de banco exigida.

## Fase 3 — Posts completos e qualidade editorial

- [ ] Planner simples por pilares, histórico e prevenção de duplicação exata.
- [ ] Legenda Instagram + template de arte com texto/logo determinísticos; fundo gerado opcional.
- [ ] Arquivos locais de mídia e metadados JSON, exportação, revisão por versão e invalidação após edição; storage cloud somente quando a publicação exigir.
- [ ] Validar limites de canal, links, fatos e arte; coletar amostra proposta de 10 posts.
- [ ] Documentar qualidade, tempo de revisão e consumo observado.

**Saída do primeiro corte:** posts Threads e Instagram exportáveis com revisão humana e rastreabilidade. Sem telas e sem depender de publicação automática.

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
