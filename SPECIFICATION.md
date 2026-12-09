# PostFlow — especificação mantida

Atualizada em 2026-12-09. Esta especificação substitui a proposta de stack e a sequência antigas. A [fonte original](./docs/references/marketing-ai.original.md) permanece como histórico; seus preços, serviços e cronogramas não são decisões atuais.

## Objetivo

Organizar criação, revisão e publicação de conteúdo por marca. Mídia e texto podem ser preparados pelo operador ou com auxílio de IA. O fluxo futuro reúne conteúdo, mídia acessível ao serviço de publicação, escolha de redes e horários e registro dos resultados. Não prometer crescimento, vendas ou engajamento.

## Escopo implementado

| Capacidade              | Implementação                                                                            |
| ----------------------- | ---------------------------------------------------------------------------------------- |
| Operação                | CLI local, Node 22 e TypeScript estrito                                                  |
| Marca                   | Importação, versões imutáveis e snapshot de contexto                                     |
| Texto                   | Groq, limites, checkpoints, drafts, revisões e recuperação sem nova chamada              |
| Posts completos         | Origem manual/gerada, planner, histórico, antirrepetição e preflight                     |
| Arte                    | Renderer Sharp no backend; arquivos e manifesto vinculados à revisão                     |
| Revisão                 | Aprovação explícita da revisão atual, sem herança após edição                            |
| Exportação              | Bundles de conteúdo, mídia, validação e proveniência                                     |
| Importação de mídia     | Scan local, agrupamento determinístico, catálogo por rede e upload Cloudinary            |
| Persistência            | JSON e arquivos locais, protegidos por locks e verificações de integridade               |
| Publicação experimental | Scripts manuais e provas reais para LinkedIn, Instagram e Threads; fora da CLI integrada |

Detalhes de comandos e limites: [backend](./backend/README.md), [posts](./docs/COMPLETE_POSTS.md), [editorial](./docs/EDITORIAL_WORKFLOW.md). O [estado atual](./docs/CURRENT_STATE.md) registra evidência de publicação sem tratá-la como automação pronta.

## Arquitetura e configuração

Monólito modular orientado a features, com regras puras, operações, repositórios e adaptadores nativos/externos. Há somente dois workspaces: `backend` e `packages/contracts`. Schemas públicos são canônicos; schemas persistidos e envelopes de provider ficam privados.

Arquivos `.env.<serviço>` ficam na raiz, com exemplos vazios e aspas duplas. Geração lê credenciais Groq; `media:upload` lê credenciais Cloudinary; scripts sociais leem suas configurações próprias. Cloudinary armazena mídia, mas não publica nas redes. Não há Cloudflare, banco SQLite/D1 ou Supabase ativo. O Supabase do Spendwise é independente. Não reintroduzir pacotes removidos a partir de instruções históricas.

## Regras operacionais

- Revisar conteúdo, mídia, conta e revisão antes de autorizar publicação.
- Não enviar credenciais, dados financeiros pessoais ou contexto privado desnecessário ao provider.
- Reservar consumo antes de chamar IA; preservar pausas e resultado incerto. Sem retry cego ou fallback pago automático.
- Não repetir publicação após timeout sem investigar o efeito remoto.
- Preservar versões, aprovações, ledger e registros reais. Dados de teste descartáveis são separados do estado do operador.
- Aprovação local não é verificação factual automática nem autenticação multiusuário.

## Próximas entregas

Direção pública definida em 2026-12-09: o roadmap do produto tem duas partes. A Parte 1 permanece local/API-first e sem interface; a Parte 2 inclui publicar vídeos no TikTok e, depois, construir a interface web. Não há escopo atual para gerar vídeos. Essa divisão pública é diferente das fases técnicas numeradas abaixo. A intenção é manter o Postflow gratuito e open source, mas o repositório público ainda não tem arquivo `LICENSE` nem metadados de licença; direitos explícitos de reutilização e redistribuição dependem de uma decisão de licença.

Antes de apresentar a geração/publicação no TikTok como funcionalidade, validar acesso e regras da API oficial, implementar autorização explícita, publicação verificável, IDs remotos e tratamento de resultados incertos. Os scripts locais existentes para LinkedIn, Instagram e Threads não são publishers integrados. O catálogo de mídia por conjunto/rede já existe, mas o catálogo editorial completo de posts, legendas, destinos e status de publicação não. Agenda, retomada e operação contínua também permanecem futuras.

Banco e hospedagem serão escolhidos apenas se a operação futura exigir; não há migração solicitada. Studio, billing, times, métricas avançadas e novas integrações seguem condicionais no [roadmap](./docs/ROADMAP.md).

## Validação e referências

A última validação local passou com 63 testes, lint, formatação, tipos, links, arquitetura e build. Um teste operacional separado confirmou 15 assets no Cloudinary; nenhuma publicação social ou chamada de IA foi feita durante essa verificação. [QUALITY](./docs/QUALITY.md) registra evidências e limites; CI remota e situação de merge não foram verificadas.

Documentação normativa: [decisões](./docs/DECISIONS.md), [padrão](./docs/DESIGN_PATTERN.md), [estrutura](./MONOREPO_STRUCTURE.md), [segurança](./docs/SECURITY.md), [ambiente](./docs/ENVIRONMENT.md), [manutenção](./docs/MAINTENANCE.md).
