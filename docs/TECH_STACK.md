# Stack e justificativas

Direção derivada da especificação, ainda sem versões fixadas ou compatibilidade testada. Não é recomendação baseada em consulta atual de preços/serviços.

| Área | Proposta | Motivo / condição |
| --- | --- | --- |
| Linguagem | TypeScript estrito, ESM | Contratos tipados e consistência com os projetos existentes |
| Workspace | pnpm | Organização original; lockfile e versão fixados na fundação |
| HTTP | Hono | Direção para Workers; confirmar runtime e geração OpenAPI |
| Contratos | Zod + OpenAPI gerado | Uma fonte de schemas; checar drift em CI |
| Runtime cloud | Cloudflare Workers | Cron e execução sem computador; validar limites reais |
| Dados | PostgreSQL/Supabase + Drizzle | Transações, constraints e reivindicação de jobs; testar driver/pool |
| Texto | Gemini como primeiro candidato | Validar conta, modelo, termos e saída estruturada; Groq/OpenRouter posteriores |
| Mídia | Templates; Workers AI opcional | Arte legível sem depender de geração de letras por IA |
| Storage | R2 como candidato | Adicionar quando houver mídia; confirmar cobrança e acesso temporário |
| Qualidade | Vitest, Biome lint, Prettier | Reaproveitar baseline de engenharia do Spendwise |
| CI/deploy | GitHub Actions, Wrangler | Somente após repositório/remoto e ambiente definidos |

Não escolher D1 como troca transparente: muda semântica de transações e locks e exige revisão do modelo. Runtime Node é alternativa se mídia ou banco não forem viáveis em Workers; registrar a decisão antes de implementar adaptadores.

Não adicionar React, Mantine, Zustand, TanStack, Lingui de interface, Playwright de navegador, microserviços ou frameworks de agentes ao primeiro corte. O Studio terá sua stack reavaliada quando houver requisito concreto.
