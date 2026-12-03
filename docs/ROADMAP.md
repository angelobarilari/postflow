# Roadmap

Status em 2026-12-03: documentação inicial criada; nenhuma fase de implementação concluída. Esta sequência substitui a ordem operacional da especificação original para permitir validar criação antes de integrações sociais. As fases têm numeração própria, independente do Spendwise.

## Fase 0 — Refinamento e exemplos

- [x] Preservar especificação, criar brief, contratos propostos e documentação por responsabilidade.
- [x] Separar criação, publicação, automação e Studio.
- [ ] Confirmar fatos e materiais divulgáveis do Spendwise.
- [ ] Revisar exemplos editoriais e defaults propostos em DECISIONS.
- [ ] Selecionar um provider disponível para experimento e limites iniciais de uso.

**Saída:** contexto piloto confirmado, exemplos de conteúdo aceitável/inaceitável e escopo do primeiro corte registrados. Não exige contas Meta ou frontend.

## Fase 1 — Spikes de viabilidade

Depende do escopo da fase 0; usar contexto sintético se a marca ainda não estiver confirmada.

- [ ] Gerar um texto com provider remoto, validar resposta estruturada, erro de cota e uso observado.
- [ ] Testar Workers/Hono, conexão PostgreSQL/Drizzle e isolamento por workspace com dados sintéticos.
- [ ] Testar template → imagem exportável, sem presumir compatibilidade de Sharp/Playwright com Workers.
- [ ] Comparar execução de mídia no runtime escolhido; registrar alternativa se inviável.
- [ ] Verificar condições e limites atuais dos serviços necessários e registrar evidências em RESEARCH.

**Saída:** stack revisada com evidência e um caminho viável para texto e arte; limitações registradas. Bloqueio de mídia pode permitir fundação/texto enquanto a alternativa é resolvida, mas não encerra o primeiro corte completo.

## Fase 2 — Fundação e primeira fatia de texto

- [ ] Criar workspace pnpm, versões verificadas, TypeScript estrito e checks básicos.
- [ ] Implementar contexto de marca versionado, autenticação administrativa e workspace derivado da credencial.
- [ ] Implementar contratos, persistência, jobs e um adaptador de texto.
- [ ] Entregar solicitar geração → consultar job → ler draft → editar/revisar → exportar JSON/Markdown.
- [ ] Registrar provider, prompt, revisão da marca, uso e erro; bloquear consumo fora da política.
- [ ] Testar isolamento, idempotência, erro de provider e recuperação de job.

**Saída:** operador gera e exporta texto real revisável por CLI/API; testes comuns não dependem de IA real. Nenhuma publicação externa.

## Fase 3 — Posts completos e qualidade editorial

- [ ] Planner simples por pilares, histórico e prevenção de duplicação exata.
- [ ] Legenda Instagram + template de arte com texto/logo determinísticos; fundo gerado opcional.
- [ ] Storage e exportação do arquivo, revisão por versão e invalidação após edição.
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

## Regra transversal

Atualizar checklist com evidência reproduzível, sem confundir documento criado com comportamento implementado. Não há estimativa de prazo aprovada.
