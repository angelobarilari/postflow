# Decisões e perguntas abertas

## Direção solicitada pelo usuário

Em 2026-12-03: criar uma pasta independente e refinar o projeto com documentação no modelo do Spendwise; começar pela criação de posts e deixar interfaces para outro momento. Nenhuma aprovação anterior do Spendwise vale automaticamente para este produto.

O usuário definiu inglês (`en`) como idioma principal do piloto e português brasileiro (`pt-BR`) como secundário. Esta é uma decisão confirmada, não uma proposta pendente.

O usuário escolheu **PostFlow** como nome do projeto. Pasta e identificador técnico: `postflow`. O motor é **PostFlow Engine** e a interface futura é **PostFlow Studio**. A escolha do nome não representa verificação de marca ou domínio.

## Defaults propostos para implementação

| Tema | Proposta | Validação necessária |
| --- | --- | --- |
| Primeiro corte | Texto Threads + legenda e arte Instagram, revisáveis e exportáveis | Validar amostra com o usuário |
| Interface operacional | CLI/API administrativa | Spike de contrato e runtime |
| Publicação | Fase posterior à criação, sob comando antes de recorrência | Acesso oficial às contas próprias |
| Arquitetura | Monólito modular API-first, workspace em dados de negócio | Spikes de persistência e isolamento |
| Stack | TypeScript, Hono, Zod, Drizzle/PostgreSQL, Workers | Ver TECH_STACK e RESEARCH |
| Imagem | Template determinístico primeiro; fundo gerado opcional | Rasterização e qualidade reais |
| IA | Um provider de texto primeiro; adaptador substituível | Disponibilidade, licença, qualidade e cota |
| Custo | Chamadas pagas desligadas; sem fallback pago automático | Cotas e controle técnico comprovados |
| Aprovação | Humana, por revisão imutável | Regras e testes antes de publicação |
| Idioma piloto | Inglês (`en`) principal; português brasileiro (`pt-BR`) secundário | Confirmado pelo usuário; validar qualidade editorial nos dois idiomas |

Estas propostas não são decisões técnicas aprovadas ou spikes concluídos. Mudanças devem registrar motivo, impacto e evidência aqui.

## Pendências de produto e operação

- Confirmar fatos, URL pública, funcionalidades divulgáveis e assets oficiais do Spendwise antes do primeiro lote promocional.
- Escolher conta/provider disponível para o spike e verificar condições atuais; não assumir gratuidade.
- Confirmar se o objetivo de R$ 0 admite serviços que exigem cartão. Até lá, não provisionar recurso faturável.
- Definir retenção de conteúdo/mídia antes do piloto na nuvem e responsáveis pela operação.
- Confirmar canais/contas próprias quando iniciar a fase social; não bloquear criação offline de drafts por falta de OAuth.

Não é necessário resolver preços SaaS, frontend, equipes ou novos canais para começar a fatia de texto.
