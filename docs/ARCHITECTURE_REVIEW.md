# Revisão estrutural

Atualizada em 2026-12-08 para o código remanescente. A revisão original comparou responsabilidades com o Spendwise; não importou sua stack, dados ou credenciais. Os três pacotes de experimentos daquela época foram removidos. Ver [CURRENT_STATE](./CURRENT_STATE.md).

| Dono                                                     | Responsabilidade atual                                       |
| -------------------------------------------------------- | ------------------------------------------------------------ |
| `packages/contracts`                                     | Schemas públicos por domínio e tipos inferidos               |
| `config/schemas` e schemas privados por feature/provider | Configuração, registros internos e envelopes                 |
| Regras e mappings                                        | Transformações determinísticas e invariantes sem IO          |
| Operações                                                | Coordenação do caso de uso e obtenção de relógio/IDs/efeitos |
| Repositórios e adaptadores                               | Persistência, locks, transporte e raster nativo              |
| CLI                                                      | Parsing, composição e saída sanitizada                       |
| Tooling                                                  | Análise separada de leitura/escrita e diagnóstico            |

## Function responsibility follow-up

Traversal de AST e famílias de regra têm responsabilidades separadas. Proveniência e hashes de contexto não fazem IO; repositórios coordenam arquivos e operações mantêm o ciclo de locks/pausa. Pequenos helpers privados permanecem no módulo quando coesos. Não criar uma interface, classe ou serviço por função.

## Project-wide pattern adoption

O [padrão adotado](./DESIGN_PATTERN.md) vale para backend, contratos e tooling. Não há dependência do backend em experimentos. Renderer e provider têm uma única implementação ativa. O bundle Node mantém Sharp externo; nenhum Worker é mantido.

O scanner cobre 114 módulos no último gate. A feature `media` coordena varredura, planos, catálogo por destino e upload; o adapter Cloudinary contém o efeito externo. O scanner rejeita algumas dependências e exports indevidos, mas não prova coesão de todas as funções, ausência de qualquer dependência dinâmica ou correção de negócio. Revisão humana continua necessária.

## Compatibilidade e validação

Revisões/approvals/ledger e schemas ativos foram preservados. A retirada dos wrappers remove comandos antigos sem migrar ou apagar estado operacional. As capacidades atuais incluem geração, revisão de posts e `media:scan`, `media:mark-published` e `media:upload`. O gate passou com 63 testes e build; um teste remoto separado confirmou os assets Cloudinary. [QUALITY](./QUALITY.md) registra evidências e limitações. A revisão documental não implica consulta à CI ou ao status remoto dos PRs.
