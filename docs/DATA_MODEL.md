# Modelo local de dados

Estado em 2026-12-08. A persistência ativa é JSON e mídia no sistema de arquivos; não há tabelas SQL, migrações ou banco externo conectado. O antigo esquema SQLite/D1 foi retirado. O Supabase do Spendwise não é parte deste modelo.

## Registros ativos

| Registro          | Dados e invariantes                                                                     |
| ----------------- | --------------------------------------------------------------------------------------- |
| Marca             | Slug, contexto versionado, snapshot, hash e data                                        |
| Geração de drafts | Request, IDs pré-alocados, resposta validada e três drafts com metadados reais          |
| Revisão de draft  | Conteúdo, claims, warnings, número, identidade e hashes de encadeamento                 |
| Post completo     | Caption/art, snapshot da marca, origem MANUAL/GENERATED e revisão                       |
| Origem gerada     | Request/provider/modelo/prompt/uso e seleção editorial com hash da configuração         |
| Render            | Diretório por revisão com PNG/JPEG e manifesto de input, dimensões, runtime e checksums |
| Aprovação         | Revisão e hashes selecionados com data; decisão local, não ator HTTP autenticado        |
| Consumo           | Reservas, limites, datas, pausa e evidência de incerteza no ledger                      |
| Export            | Bundle completo de conteúdo, revisão, validação, mídia e metadados                      |
| Publicação manual | Arquivos próprios dos scripts, com tentativa, conta e IDs quando retornados             |
| Plano de mídia    | Scan local com grupos, ordem, caminhos relativos, tamanhos e SHA-256                    |
| Catálogo de mídia | Conjunto por marca com estado operador/rede independente e IDs/URLs sociais opcionais   |
| Upload de mídia   | Resultado por asset, `asset_folder`, URL segura, public ID e falha/estado incerto       |

Schemas públicos ficam em `packages/contracts/src`; formatos privados pertencem à feature ou ao provider. Registros manuais de publicação não são um schema de publisher integrado nem autorização reutilizável para novas publicações.

O teste de importação de 2026-12-08 confirmou 15 assets no Cloudinary; suas `secure_url` são publicamente acessíveis. Os dois conjuntos declarados como publicados estão marcados localmente para Instagram e têm tags espelhadas nos assets enviados. Nenhuma plataforma social foi consultada sobre o estado das publicações.

## Versionamento e recuperação

A geração original é imutável e conserva a revisão inicial. Revisões posteriores são append-only, exigem `expectedRevision` e validam sequência/identidade/hashes. JSON comprometido não deve virar histórico vazio. Ler uma revisão antiga não a transforma em atual.

Só a revisão atual pode receber nova aprovação. Uma edição cria DRAFT e não herda mídia/aprovação. Aprovações históricas continuam ligadas à revisão original. Posts derivam DRAFT/RENDERED/APPROVED conforme os registros daquela revisão.

Requests/resultados persistidos permitem recuperar materialização sem nova chamada de IA. Sem resposta salva, a operação remota não pode ser repetida por suposição. Locks locais coordenam escritas, não múltiplas máquinas. Hashes não são assinaturas contra quem controla todos os arquivos.

## Planejamento editorial

Posts guardam pilar/tópico/idioma/tom/URLs permitidas e hash de configuração. Uma edição manual deixa a nova origem como MANUAL, preserva a seleção para contabilidade do histórico e não inventa metadados de geração. Antirrepetição considera o histórico da marca/canal, não apenas a última revisão.

## Evolução ainda não implementada

Contas conectadas, OAuth states, catálogo editorial completo de publicações, jobs de agenda, atores remotos, memberships e analytics dependem das próximas entregas. O catálogo de mídia apenas registra status por conjunto/rede; ele não contém legendas, destino agendado, nem integração com publishers sociais. Não existem tabelas SaaS ou RLS aplicados ao PostFlow por estarem descritos numa proposta antiga. Qualquer schema novo deverá preservar versões, consumo, aprovações e IDs reais.

Estrutura de arquivos e recuperação: [backend](../backend/README.md), [persistência](./STORAGE.md), [posts completos](./COMPLETE_POSTS.md), [estado atual](./CURRENT_STATE.md).
