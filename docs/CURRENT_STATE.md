# Estado atual — 2026-12-13

Este registro descreve o código, os artefatos locais e as provas manuais recentes. Planos antigos e resultados históricos não substituem este estado.

| Área         | Estado observado                                                                                                |
| ------------ | --------------------------------------------------------------------------------------------------------------- |
| Aplicação    | CLI local Node 22, TypeScript/ESM; um operador confiável                                                        |
| Workspace    | Somente `backend` e `packages/contracts`, com um lockfile na raiz                                               |
| Texto        | Groq, configuração local e limites de consumo; geração estruturada e recuperação de resposta salva              |
| Conteúdo     | Marcas versionadas, drafts, posts completos, planner, antirrepetição, revisão, aprovação e exportação           |
| Imagem       | Template determinístico no backend com Sharp; PNG/JPEG e manifesto por revisão                                  |
| Mídia        | Scan local, grupos determinísticos, catálogo JSON por rede e upload Cloudinary confirmado; sem publisher social |
| Persistência | JSON e mídia em `.postflow`; sem banco externo integrado                                                        |
| Credenciais  | Cinco arquivos privados na raiz, incluindo `.env.cloudinary`, ignorados pelo Git; exemplos vazios versionáveis  |
| Publicação   | Publisher Threads integrado à CLI; Instagram e LinkedIn permanecem em scripts manuais                           |
| Automação    | Sem agendador, execução recorrente na nuvem ou interface operacional implementados                              |
| Qualidade    | Gate completo: 69 testes (60 backend, 9 tooling), 114 módulos, links, lint, tipos e build                       |

## Publicações já testadas

Há registros locais de publicação Instagram e LinkedIn em `.postflow/manual-instagram` e `.postflow/manual-linkedin`. Exemplos de IDs retornados: Instagram `18131873608845658`; LinkedIn `urn:li:share:7535885174056603648`. Threads tem registro com `postId` `18669248872048388` em `.postflow/manual-threads` e testes relatados pelo usuário.

Esses registros comprovam tentativas anteriores com identificadores retornados, não a existência de um publisher integrado nem a permanência dos posts no ar. Alguns posts anteriores foram apagados pelo usuário.

Em 2026-12-13, o token retido de Threads foi aceito pelo endpoint `/me`, que confirmou o perfil `29356253977371924` para `from.minhanh`. O `THREADS_ID` configurado não é esse perfil; o publisher descobre o perfil pelo token e não usa o ID legado como conta. Nenhuma publicação nova foi enviada nessa validação.

Em 2026-12-09, a pedido do usuário, foi publicado um post público no LinkedIn com três imagens do Postflow. A API confirmou a criação com HTTP 201 e a atualização da legenda com HTTP 204. [Ver publicação](https://www.linkedin.com/feed/update/urn:li:ugcPost:7536314109961859072/). O registro local está em `.postflow/manual-linkedin/postflow-career-opportunity.json`. Uma leitura posterior pela API retornou 403 por falta da permissão de leitura; a confirmação documentada se limita às respostas de criação e atualização. Esta prova manual não implementa um publisher integrado.

As três imagens desse carrossel foram criadas separadamente no chat, não pelo Postflow. O app atualmente compõe arte estática por templates com Sharp; não gera imagens ou vídeos por IA.

## Importação de mídia confirmada

Em 2026-12-08, um scan de Downloads agrupou 15 imagens em seis conjuntos. Treze assets novos foram enviados; os dois `hallway` já enviados foram reconhecidos sem duplicação. A API do Cloudinary confirmou os 15 assets nas pastas distintas `postflow/minh-anh/<group-id>`; os cinco assets dos conjuntos `bedroompic` e `theater` têm tags `posted` e `instagram_posted`, conforme status informado pelo operador. Os outros conjuntos não receberam tag de publicação. Os 15 arquivos originais continuam em Downloads; seis itens não-imagem foram ignorados. Não houve publicação social.

O catálogo JSON local é a fonte de verdade para status por destino. As tags do Cloudinary são um espelho aplicado no upload, não confirmação consultada à rede social.

## O que foi descontinuado

- Pacotes de experimentos de texto, mídia e SQLite/D1, seus wrappers e comandos `spike:text`, `art` e `test:infrastructure`.
- Cloudflare como configuração do projeto: arquivo privado e exemplo removidos, sem revogação remota.
- Treinamento local de identidade, modelos e ferramentas associados: fora do produto.
- Scripts temporários de edição documental e logs antigos sem consumidor ativo.

O código de geração e renderização continua no backend. Os JSON operacionais, o ledger de consumo e os registros de publicação foram preservados. O Supabase pertence ao Spendwise; o usuário confirmou que não quer migrar o PostFlow para ele.

## Limites e próximas etapas

O roadmap público tem duas partes: a primeira é o produto local/API-first, sem interface; a segunda inclui publicar vídeos no TikTok e, depois, construir a interface web. A segunda parte está planejada, não implementada; geração de vídeos não faz parte do escopo atual. O trabalho técnico precisa validar os requisitos oficiais do TikTok, integrar o publisher com autorização explícita e persistir IDs/resultados incertos. Os scripts locais de LinkedIn, Instagram e Threads continuam separados da CLI. A importação de mídia e seu catálogo local não publicam em redes sociais. Agendamento exige implementação e validação próprias; não há decisão de hosting para a aplicação ou de banco futuro.

As credenciais recuperadas do histórico foram preservadas e padronizadas com aspas duplas. O token Threads foi validado remotamente em 2026-12-13, mas nenhum post novo foi publicado. `THREADS_ID` não é o ID da conta; o publisher descobre o perfil por `/me`.

Referências: [ambiente](./ENVIRONMENT.md), [roadmap](./ROADMAP.md), [manutenção](./MAINTENANCE.md), [qualidade](./QUALITY.md), [CLI](../backend/README.md).
