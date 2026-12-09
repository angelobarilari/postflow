# Guia do projeto PostFlow

Confira primeiro o [estado atual](./docs/CURRENT_STATE.md). Leia o [brief](./PROJECT_BRIEF.md), as [decisões](./docs/DECISIONS.md), o [roadmap](./docs/ROADMAP.md) e o [workflow](./docs/DEVELOPMENT_WORKFLOW.md) antes de implementar.

Follow [DESIGN_PATTERN](./docs/DESIGN_PATTERN.md), [PROJECT_CONVENTIONS](./docs/PROJECT_CONVENTIONS.md) and [MONOREPO_STRUCTURE](./MONOREPO_STRUCTURE.md). Actual persistence is local JSON; the SQLite/D1 experiment was retired. Supabase in Spendwise is not PostFlow storage. Follow [STORAGE](./docs/STORAGE.md) and root service setup in [ENVIRONMENT](./docs/ENVIRONMENT.md).

Local media intake is implemented under `features/media`: scan/group files deterministically, record publication status per destination, and upload only selected groups through the Cloudinary adapter. It is generic and separate from any brand/persona context. A Cloudinary upload is not a social post; never delete source files as part of upload unless the user explicitly authorizes a safe, post-verification cleanup.

- O roadmap registra status; decisões registram regras e perguntas abertas. A especificação original é referência histórica.
- O roadmap público tem duas partes: primeiro, engine local sem frontend; depois, publicação de vídeos no TikTok e, em seguida, Studio web. Não implementar geração de vídeos sem novo escopo explícito. Não antecipar billing, chat ou outras redes, nem tratar itens planejados como implementados.
- Não copiar a stack Firebase/React do Spendwise automaticamente. Reutilizar organização, contratos, isolamento, critérios de saída e evidência.
- TypeScript estrito, schemas compartilhados, regras puras e adaptadores externos isolados seguem o design pattern adotado; detalhes atuais e futuros estão separados nas docs de arquitetura e stack.
- Não criar pastas vazias nem microserviços. Adicionar módulos quando houver comportamento.
- Preservar alterações do usuário. Nunca registrar secrets ou dados financeiros do Spendwise.
- Testes comuns usam fixtures e providers simulados; chamadas reais ficam explícitas e separadas.
- Atualizar docs junto da implementação e informar exatamente quais checks foram executados.
- Usar o padrão de PR do Spendwise adaptado ao PostFlow; seguir branches phase/NN-slug para novas fases, Conventional Commits e os hooks locais. Executar npm run check e aguardar CI antes de declarar PR pronto; não fazer merge sem autorização.
- Não marcar hipótese, teste planejado, aprovação ou deploy como concluído sem evidência.
