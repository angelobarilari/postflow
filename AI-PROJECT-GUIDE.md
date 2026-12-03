# Guia do projeto PostFlow

Leia o [brief](./PROJECT_BRIEF.md), as [decisões](./docs/DECISIONS.md), o [roadmap](./docs/ROADMAP.md) e o [workflow](./docs/DEVELOPMENT_WORKFLOW.md) antes de implementar.

Siga o [design pattern adotado](./docs/DESIGN_PATTERN.md) em todo o projeto, inclusive experimentos e tooling. Siga também as [convenções obrigatórias](./docs/PROJECT_CONVENTIONS.md) e a [estrutura vigente](./MONOREPO_STRUCTURE.md), inclusive nos spikes. A escolha de persistência está em [STORAGE](./docs/STORAGE.md): JSON agora e nos próximos incrementos locais enquanto suficiente; SQLite adiado para necessidade concreta ou operação contínua; PostgreSQL ainda mais distante e apenas se necessário, sem migração automática ao criar interface.

- O roadmap registra status; decisões registram regras e perguntas abertas. A especificação original é referência histórica.
- Primeiro criar posts sem frontend. Não antecipar Studio, billing, chat, novas redes ou dependências de interface.
- Não copiar a stack Firebase/React do Spendwise automaticamente. Reutilizar organização, contratos, isolamento, critérios de saída e evidência.
- TypeScript estrito, schemas compartilhados, regras puras e adaptadores externos isolados seguem o design pattern adotado; detalhes atuais e futuros estão separados nas docs de arquitetura e stack.
- Não criar pastas vazias nem microserviços. Adicionar módulos quando houver comportamento.
- Preservar alterações do usuário. Nunca registrar secrets ou dados financeiros do Spendwise.
- Testes comuns usam fixtures e providers simulados; chamadas reais ficam explícitas e separadas.
- Atualizar docs junto da implementação e informar exatamente quais checks foram executados.
- Usar o padrão de PR do Spendwise adaptado ao PostFlow; seguir branches phase/NN-slug para novas fases, Conventional Commits e os hooks locais. Executar npm run check e aguardar CI antes de declarar PR pronto; não fazer merge sem autorização.
- Não marcar hipótese, teste planejado, aprovação ou deploy como concluído sem evidência.
