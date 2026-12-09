# Contratos e transportes

## Implementado: CLI local

Os contratos públicos ficam em `packages/contracts/src`: marcas, geração, drafts, posts, copy, arte e planejamento editorial. Os comandos do [backend](../backend/README.md) validam entradas e retornam resultados ou erros sanitizados. Este projeto não expõe uma API HTTP nem mantém OpenAPI gerado.

| Operação    | Contrato atual                                                                                         |
| ----------- | ------------------------------------------------------------------------------------------------------ |
| Marcas      | Importar/listar/consultar contexto versionado por slug                                                 |
| Drafts      | Gerar três sugestões, consultar, editar com `expectedRevision`, validar, aprovar e exportar revisão    |
| Posts       | Criar/gerar, planejar, editar, consultar, renderizar, validar, aprovar e exportar                      |
| Mídia       | Escanear e agrupar arquivos locais, registrar status por rede e enviar grupo selecionado ao Cloudinary |
| Recuperação | Materializar resposta já salva sem nova chamada ao provider                                            |
| Publicação  | Scripts manuais separados; nenhum comando de publicação integrado ao catálogo da CLI                   |

Edição stale retorna conflito; locks, ausência de revisão e corrupção de dados têm erros explícitos. A importação de mídia é uma operação CLI local, sem contrato HTTP público; upload não publica em rede social. Aprovação liga revisão e hash, mas não envia conteúdo nem autentica um usuário remoto. Detalhes: [dados](./DATA_MODEL.md), [posts completos](./COMPLETE_POSTS.md) e [CLI](../backend/README.md#local-media-intake).

## Proposta futura: HTTP e publicação integrada

Se um transporte HTTP for implementado, reutilizar operações e schemas canônicos. Definir autenticação e autorização por recurso, paginação, erro sanitizado, conflito de revisão e idempotência antes de expor rotas. Workspace não pode ser concedido livremente pelo body.

Rotas de marcas, conteúdos, aprovação, exportação, contas e publicação são escopo a projetar conforme o [roadmap](./ROADMAP.md). Não existem endpoints `/health`, `/brands`, `/jobs` ou OAuth ativos apenas porque apareceram em desenhos anteriores. O antigo experimento HTTP/SQLite foi removido.

Publicação integrada deve registrar conta, revisão autorizada, container/ID remoto e estado incerto. Timeouts não podem causar retry cego. Não criar respostas ou stubs que afirmem publicação sem evidência.
