# Guia de implementação

Leia brief → decisões → regras editoriais → roadmap → arquitetura e contratos → qualidade. Os spikes de texto/arte e a primeira fatia do backend local já existem. Retome pelo roadmap e pelo README do backend, sem reconstruir a fase de viabilidade nem iniciar banco/interface antecipadamente.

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

Próxima fatia: edição com nova revisão, conflito de edição, aprovação vinculada à revisão e exportação dedicada. Autenticação administrativa HTTP só entra se a API for exposta. Não ativar o banco do spike para essas melhorias locais; manter o orçamento e as pausas existentes.

SQLite é avaliado mais adiante, no gate de persistência do roadmap ou quando houver limitação comprovada dos arquivos. PostgreSQL é uma alternativa distante, somente com necessidade demonstrada; criar interface não exige sua adoção. Schema completo, jobs duráveis, OpenAPI e idempotência HTTP entram conforme a fase que os exigir, não como pré-requisito de toda melhoria do gerador.

## Retomada e entrega

A baseline de ferramentas do Spendwise foi aplicada: prepare/Husky, lint-staged, commitlint, Biome/Prettier, scripts tipados, links Markdown e CI. Instalar com npm ci, manter Conventional Commits e preencher o template de PR com itens aplicáveis/N/A. `npm run check` é o gate local; `npm run check:ci` é o equivalente remoto.

O [PR #1](https://github.com/angelobarilari/postflow/pull/1) continua aberto para develop, com [CI aprovada no commit 26f7f50](https://github.com/angelobarilari/postflow/actions/runs/47097137282). Isso registra a entrega e não significa merge. Nova revisão deve ter seu próprio check verde. A próxima fatia é revisão/aprovação/exportação dos drafts, não outra migração de estrutura ou stack.

## Como adaptar Spendwise

Reutilizar a separação entre contratos, domínio e infraestrutura, organização por feature, documentação junto do código e critérios por fase. Não importar regras financeiras, contas, banco ou stack de frontend. Este produto consome somente fatos públicos confirmados da marca.
