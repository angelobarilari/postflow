# Guia de implementação

Leia brief → decisões → regras editoriais → roadmap → arquitetura e contratos → qualidade. A primeira tarefa de código é um spike de texto; não construir o monorepo inteiro antes de validar a dependência externa.

## Primeira fatia concreta

Entrada: contexto sintético ou confirmado, plataforma Threads, tema, objetivo e idioma. Saída: draft estruturado com texto, fatos usados, avisos, provider/modelo e versões de prompt/marca. Persistência e API entram na fase 2.

1. Criar um experimento isolado em `spikes/text-generation/` com credencial apenas no ambiente.
2. Validar saída por schema e classificar indisponibilidade, resposta inválida e limite de uso.
3. Registrar comando, configuração sem secrets, consumo observado e limitações em RESEARCH.
4. Validar mídia/runtime e escolher a stack antes de consolidar versões.
5. Implementar a fatia vertical da fase 2 sem antecipar módulos sociais.

O spike usa uma chamada real somente quando houver provider e credencial configurados para esse fim. Testes normais usam fixtures. Geração não deve ser simulada como real se a credencial estiver ausente.

## Como adaptar Spendwise

Reutilizar a separação entre contratos, domínio e infraestrutura, organização por feature, documentação junto do código e critérios por fase. Não importar regras financeiras, contas, banco ou stack de frontend. Este produto consome somente fatos públicos confirmados da marca.
