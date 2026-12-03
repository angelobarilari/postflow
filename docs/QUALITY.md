# Qualidade e cenários de teste

O backend local usa node:test e TypeScript estrito; comandos e limites no [README do backend](../backend/README.md). Arte e infraestrutura têm experimentos separados. Verificações documentais não contam como validação de runtime ou provider.

## Checks por incremento de código

The quality baseline follows Spendwise: Husky installs via npm prepare, lint-staged checks staged files, commitlint validates commit messages and PR titles, Biome lints, and Prettier checks formatting. `npm run docs:check` validates local Markdown links without an external service; `npm run check:ci` is the CI entry point. Scripts and tests for this tooling are typechecked. Hooks provide local feedback; CI independently runs the full gate with HUSKY=0.

The PR template uses Spendwise's phase/implementation/security/verification sections, adapted to the JSON CLI. Firebase, frontend testing and OpenAPI drift gates are N/A until corresponding features exist. This does not authorize adding those technologies ahead of the roadmap.

Tooling validation: the repository-local hooks path is .husky/\_, all current implementation commits pass commitlint, and an invalid subject was rejected in a direct validator check. The aggregate check passed with 28 tests (18 backend, 3 art, 3 infrastructure, 4 documentation-tooling), typechecked scripts and 30 Markdown files checked for local links. Original reference documentation was excluded from formatting. Actual commit/push hooks and the final remote CI are also verified as part of this delivery; the PR carries their current results.

Encerramento da viabilidade local: `npm run check` passou com lint, formatação, tipos, build e 15 testes (9 geração/consumo, 3 arte e 3 integração de infraestrutura). Arte EN/pt-BR inspecionada visualmente em PNG/JPEG; testes de metadados não substituem essa inspeção. Nova integração texto/arte, mídia cloud e publicação continuam sem implementação.

Primeira fatia da Fase 2 acrescenta testes de versão de marca, gravação imutável concorrente, preservação de registros após serialização interrompida, corrupção explícita, metadados obrigatórios, histórico por marca, recuperação idempotente sem nova chamada e bloqueio quando nem a pausa pode ser persistida. A CLI foi usada para importar/listar Spendwise; o build também executou brands:list. O fluxo de geração/histórico foi validado com provider sintético, sem nova chamada real nem reset do consumo existente.

Resultado desta entrega: `npm run check` passou com 24 testes (18 backend, 3 arte e 3 infraestrutura), lint, formatação, tipos e builds. Links locais verificados sem erros. Edição, aprovação, exportação dedicada e segurança HTTP continuam fora dessa evidência.

Instalação reproduzível por lockfile, lint, formatação, typecheck, testes relevantes e build do pacote alterado. Configurar comandos reais na fundação; não documentar scripts inexistentes como executados. Testes comuns determinísticos, com rede externa bloqueada e dados sintéticos.

| Fronteira    | Cenário e resultado esperado                                                                                                                                                   |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Contexto     | Marca sem fato confirmado não produz alegação de disponibilidade                                                                                                               |
| Provider     | Saída inválida, timeout ou cota gera falha explícita, sem conteúdo de sucesso                                                                                                  |
| Orçamento    | Chamadas concorrentes não gastam a mesma reserva; uso desconhecido não libera saldo automaticamente                                                                            |
| Idempotência | Mesmo key/payload retorna mesmo job; payload diferente retorna conflito                                                                                                        |
| Revisão      | Edição concorrente rejeitada; revisão nova não herda aprovação                                                                                                                 |
| Isolamento   | Workspace B não lê, edita, aprova, consulta job ou exporta mídia de A, inclusive por troca direta de IDs                                                                       |
| Persistência | Reinício não perde draft ou job; lease vencido não duplica revisão final                                                                                                       |
| Editorial    | Texto vazio, duplicado, idioma/formato inválido e alegação sem suporte são sinalizados/bloqueados; validar inglês (`en`) principal e português brasileiro (`pt-BR`) secundário |
| Imagem       | Arquivo exportado abre, corresponde à revisão e preserva legibilidade e logo                                                                                                   |
| Exportação   | Texto, arte e metadados pertencem à mesma revisão autorizada                                                                                                                   |

Integração usa SQLite/D1 local no runtime workerd; o gerador usa arquivos JSON com testes de lock, pausa após falha e ledger inválido. Mocks HTTP não provam qualidade editorial nem quotas reais. Checks centrais: `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test`, `npm run test:infrastructure`. Spikes reais registram ambiente, comando, data, modelo/versão, consumo e limitações sem secrets.

Na fase social, adicionar state replay, token expirado, 429/Retry-After, timeout após publish, UNKNOWN, pausa, concorrência, mídia expirada e reconciliação. Publicações reais ficam em execução separada, explicitamente autorizada para conta/conteúdo; teste padrão nunca publica.

Na automação, testar timezone, horário ambíguo/inexistente, retomada após falha, prevenção de rajada e computador desligado. Não prometer exactly-once remoto. Não há meta arbitrária global de coverage; priorizar invariantes e efeitos externos.
