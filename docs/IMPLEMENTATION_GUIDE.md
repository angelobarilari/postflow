# Guia de implementação

Leia brief → decisões → regras editoriais → roadmap → arquitetura e contratos → qualidade. Os spikes de texto/arte e a Fase 2 local já estão concluídos. Retome pelo roadmap e pelo README do backend, sem reconstruir a fase de viabilidade nem iniciar banco/interface antecipadamente.

## Histórico da primeira fatia de viabilidade

Entrada: contexto sintético ou confirmado, plataforma Threads, tema, objetivo e idioma. Saída: draft estruturado com texto, fatos usados, avisos, provider/modelo e versões de prompt/marca. Persistência e API entram na fase 2.

Começar de forma genérica para testes, com Spendwise como exemplo, inglês padrão e tom por geração. Seguir o [contrato e as amostras por tom](./GENERATOR_EXPERIMENT.md); não bloquear o spike educativo por URL, identidade visual ou fatos promocionais ainda não confirmados.

1. Criar um experimento isolado em `spikes/text-generation/` com credencial apenas no ambiente.
2. Validar saída por schema e classificar indisponibilidade, resposta inválida e limite de uso.
3. Registrar comando, configuração sem secrets, consumo observado e limitações em RESEARCH.
4. Validar mídia/runtime e escolher a stack antes de consolidar versões.
5. Implementar a fatia vertical da fase 2 sem antecipar módulos sociais.

O spike usa uma chamada real somente quando houver provider e credencial configurados para esse fim. Testes normais usam fixtures. Geração não deve ser simulada como real se a credencial estiver ausente.

## Situação após os experimentos

O gerador usa JSON e Groq; o experimento de persistência usa SQLite/D1 com Hono e Drizzle. Ambos seguem as [convenções](./PROJECT_CONVENTIONS.md) e a [estrutura vigente](../MONOREPO_STRUCTURE.md). Não continuar a proposta PostgreSQL/Supabase nem criar outra estrutura de pastas. Comandos/checks são centralizados no workspace npm da raiz.

A primeira fatia funcional foi implementada em backend: importar contexto versionado, gerar/salvar drafts, listar por marca e consultar com metadados/snapshot. Provider, prompts e consumo foram promovidos do spike sem duplicação. Persistência JSON e checkpoints permitem recuperar uma resposta já salva sem chamar IA novamente; isso não equivale a coordenação distribuída.

A Fase 2 está concluída: edição com expectedRevision, novas revisões imutáveis, aprovação vinculada ao número/hash, consulta do histórico e exportação dedicada. Próxima entrega é a Fase 3: planner e texto/arte integrados. Não ativar o banco do spike nem remover o orçamento/pausa existentes.

SQLite é avaliado mais adiante, no gate de persistência do roadmap ou quando houver limitação comprovada dos arquivos. PostgreSQL é uma alternativa distante, somente com necessidade demonstrada; criar interface não exige sua adoção. Schema completo, jobs duráveis, OpenAPI e idempotência HTTP entram conforme a fase que os exigir, não como pré-requisito de toda melhoria do gerador.

## Retomada e entrega

A baseline de ferramentas do Spendwise foi aplicada: prepare/Husky, lint-staged, commitlint, Biome/Prettier, scripts tipados, links Markdown e CI. Instalar com npm ci, manter Conventional Commits e preencher o template de PR com itens aplicáveis/N/A. `npm run check` é o gate local; `npm run check:ci` é o equivalente remoto.

O [PR #1](https://github.com/angelobarilari/postflow/pull/1) foi integrado em develop. A conclusão da Fase 2 está no [PR #2](https://github.com/angelobarilari/postflow/pull/2), branch phase/02-text-revisions, sem merge. Cada novo head exige checks próprios; nenhum merge, deploy ou publicação é automático.

## Como adaptar Spendwise

Reutilizar a separação entre contratos, domínio e infraestrutura, organização por feature, documentação junto do código e critérios por fase. Não importar regras financeiras, contas, banco ou stack de frontend. Este produto consome somente fatos públicos confirmados da marca.

## Fase 3 em andamento

A base de [posts completos](./COMPLETE_POSTS.md) já aceita JSON manual e percorre renderização, revisão/aprovação e exportação. O renderer/testes foram promovidos ao backend. Retomar pelo contrato postCopySchema para geração estruturada e pelos gates de planner/antirrepetição/qualidade no roadmap. Não recriar o renderer nem iniciar UI, banco ou publicação.

## Retomar pelo gate editorial

Geração estruturada, planner, antirrepetição e preflight já estão implementados; comandos e amostra em [EDITORIAL_WORKFLOW](./EDITORIAL_WORKFLOW.md). Revisar as dez propostas e o achado da chamada real, registrar decisões/tempo humanos e confirmar identidade/fatos para promoção. Não repetir chamadas para contornar pausa, nem confundir amostras manuais/testes sintéticos com qualidade de IA comprovada.
