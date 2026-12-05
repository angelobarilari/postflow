# PostFlow

Motor independente para planejar, criar, revisar e, em fases posteriores, publicar posts. Spendwise é o primeiro caso de uso. Nome do projeto: **PostFlow**; pasta e futuro identificador técnico: `postflow`.

**Status em 2026-12-05:** Fases 0–3 concluídas para o piloto local educativo. Geração estruturada, planner, antirrepetição, preflight e exportação estão implementados; o usuário aceitou os dez posts da amostra e suas revisões foram aprovadas localmente. Próxima fase: contas/publicação sob comando, com autorização própria. Sem UI, deploy ou banco novo.

Baseline do Spendwise aplicada: padrão de projeto, hooks, lint/format, Conventional Commits, arquitetura, links, tipos e CI. O [PR #1](https://github.com/angelobarilari/postflow/pull/1) foi integrado em develop; a Fase 2 foi integrada pelo [PR #2](https://github.com/angelobarilari/postflow/pull/2). A suíte atual tem 60 testes; evidências em [QUALITY](./docs/QUALITY.md). A Fase 3 está na branch phase/03-complete-posts e na [PR #4](https://github.com/angelobarilari/postflow/pull/4). Veja [posts completos](./docs/COMPLETE_POSTS.md).

## Executar na raiz

```powershell
npm ci
npm run postflow -- brands:import --brand spendwise --file backend/fixtures/spendwise.json
npm run generate -- --brand spendwise --topic "Your balance is not your spending plan" --tone playful
npm run postflow -- drafts:list --brand spendwise
npm run postflow -- drafts:show --brand spendwise --id <draft-uuid>
npm run postflow -- drafts:edit --brand spendwise --id <draft-uuid> --expected-revision 1 --file backend/fixtures/edit-post.json
npm run postflow -- drafts:approve --brand spendwise --id <draft-uuid> --revision 2
npm run postflow -- drafts:export --brand spendwise --id <draft-uuid> --revision 2
npm run art
npm run check
```

`npm ci` activates Husky locally. Pre-commit checks staged files, commit-msg validates Conventional Commits and pre-push checks types. CI independently runs the full gate plus PR commit/title validation. See [development workflow](./docs/DEVELOPMENT_WORKFLOW.md) and [Spendwise tooling adoption](./docs/TECHNOLOGY_DECISIONS.md).

Geração exige `.env` conforme [.env.example](./.env.example), chave local e conta Groq Free confirmada. Testes usam dados sintéticos e não chamam IA real. Exportações e consumo continuam em JSON dentro de `.postflow/`; SQLite/D1 pertence somente ao [experimento de infraestrutura](./spikes/infrastructure/README.md).

Importação, consulta, edição, aprovação, histórico e exportação não exigem chave nem chamam IA. Uso da CLI, layout de arquivos e recuperação de resposta salva estão no [README do backend](./backend/README.md). O consumo e a pausa anteriores foram preservados; a nova fatia foi validada sem chamadas reais adicionais. O experimento antigo permanece em `npm run spike:text -- ...`, separado do histórico novo.

Os próximos incrementos locais continuam com JSON. SQLite fica para uma necessidade posterior de persistência estruturada; PostgreSQL é uma possibilidade ainda mais distante, somente se necessário. Interface não obriga migração. A sequência e os critérios estão no [roadmap](./docs/ROADMAP.md) e em [STORAGE](./docs/STORAGE.md).

Fases 0 e 1 encerradas para o escopo local: o [experimento de arte](./spikes/media-template/README.md) exporta PNG/JPEG em inglês e pt-BR sem IA, GPU ou banco. A renderização usa Node/Sharp local; compatibilidade cloud e aprovação da identidade oficial continuam futuras. Condições dos serviços estão em [SERVICE_VALIDATION](./docs/SERVICE_VALIDATION.md).

O primeiro incremento entrega posts revisáveis por CLI/API, sem frontend. Integrações sociais e automação vêm depois; PostFlow Studio só após validar o motor.

Uso de geração/planner/validação e amostra: [fluxo editorial](./docs/EDITORIAL_WORKFLOW.md).

## Comece aqui

1. [Brief do produto](./PROJECT_BRIEF.md).
2. [Decisões e pendências](./docs/DECISIONS.md).
3. [Roadmap e critérios de saída](./docs/ROADMAP.md).
4. [Guia de implementação](./docs/IMPLEMENTATION_GUIDE.md).
5. [Índice completo](./docs/README.md).

A [especificação original](./docs/references/marketing-ai.original.md) preserva sem alterações o antigo `marketing-ai.md`. A [especificação atualizada](./SPECIFICATION.md) usa o nome PostFlow. Comandos do experimento estão em seu [README](./spikes/text-generation/README.md); planos das demais fases não representam funcionalidades implementadas.
