# Stack atual e limites

Estado em 2026-12-09, conferido contra `package.json`, lockfile e estrutura do backend. A baseline de engenharia aproveita convenções do Spendwise; não copia seu banco, credenciais, regras financeiras ou frontend.

| Área         | Implementação atual                             | Limite                                                              |
| ------------ | ----------------------------------------------- | ------------------------------------------------------------------- |
| Runtime      | Node 22, TypeScript estrito e ESM               | CLI local, não serviço hospedado                                    |
| Workspace    | npm, um lockfile; backend e contracts           | Nenhum pacote de experimento mantido                                |
| Contratos    | Zod 4 em `packages/contracts`                   | Sem OpenAPI de produção                                             |
| Texto        | Groq, modelo configurado no provider            | Sem fallback pago ou retry automático                               |
| Persistência | JSON e mídia local em `.postflow`               | Locks locais, não coordenação distribuída                           |
| Arte         | Sharp 0.35.6 no backend                         | Caminho validado em Windows/Arial; portabilidade futura exige teste |
| Mídia        | SDK Cloudinary 2.11.0 para upload assinado      | Armazenamento de assets; sem publicação social                      |
| Qualidade    | Biome, Prettier, TypeScript e node:test         | Último gate: 63 testes e build                                      |
| Entrega      | Husky, lint-staged, commitlint e CI configurada | Não prova CI remota do working tree, merge ou proteção de branches  |
| Publicação   | Scripts manuais e IDs reais registrados         | Sem publishers integrados ao motor ou scheduler                     |

Sharp fica externo ao bundle Node. O renderer é único e já pertence ao backend. Não há runtime Worker, Hono/Drizzle/D1, Supabase, Cloudflare ou frontend instalado para a operação atual. Os experimentos que utilizavam essas escolhas foram removidos, inclusive suas dependências exclusivas.

O adapter Cloudinary está integrado para upload de arquivos locais em pastas por conjunto. Um teste operacional confirmou 15 imagens em seis pastas. O catálogo de mídia local registra publicação por rede, mas não é um catálogo editorial completo nem sincroniza status com APIs sociais. Hosting da aplicação, sincronização social e agenda continuam gates futuros.

Os cinco arquivos de serviço e seus exemplos estão em [ENVIRONMENT](./ENVIRONMENT.md). Hospedagem, persistência distribuída, autenticação e UI exigem requisitos próprios antes de adicionar dependências. Na Parte 2 do roadmap público, a direção é publicar vídeos no TikTok e depois construir a interface web. Geração de vídeos não está no escopo atual; ainda não há integração TikTok nem frontend escolhidos. Ver [roadmap](./ROADMAP.md), [estrutura](../MONOREPO_STRUCTURE.md) e [qualidade](./QUALITY.md).
