# Pesquisa e histórico de viabilidade

Este documento registra observações passadas. O estado operacional vigente está em [CURRENT_STATE](./CURRENT_STATE.md), não na stack inicialmente considerada.

| Observação histórica   | Resultado e situação atual                                                                                                                 |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Texto remoto           | Cinco chamadas iniciais produziram 15 drafts e 3333 tokens; prompt posterior teve chamada de 798 tokens. Geração atual pertence ao backend |
| Template de mídia      | PNG/JPEG e composição EN/pt-BR validados localmente; renderer e testes ficam no backend                                                    |
| Workers/Hono/SQLite/D1 | Experimento validado localmente e depois retirado; sem runtime cloud ou banco ativo                                                        |
| Publicação             | Provas manuais com IDs de Instagram, Threads e LinkedIn; sem integração geral à CLI ou agenda                                              |
| Importação de mídia    | Cloudinary implementado e teste real de 15 imagens em seis pastas; não equivale a publisher social                                         |
| Qualidade              | Gate atual de código com 63 testes (54 backend, 9 tooling) e 114 módulos; contagens anteriores são históricas                              |

Falhas antigas de provider não foram retrospectivamente atribuídas a cotas sem evidência. A pausa e o controle de consumo não devem ser removidos para repetir chamadas. Amostras manuais não demonstram qualidade de uma nova saída de IA.

## Decisões derivadas

Manter o backend local e JSON; remover wrappers duplicados, experimento de banco e credenciais Cloudflare sem consumidor. Supabase pertence ao Spendwise. Não treinar modelos nem manter dependências de identidade no produto.

Pesquisa futura de publisher, scheduler, hosting ou banco deve partir de requisitos e fontes oficiais verificadas naquele momento. Não adotar preços, permissões ou cotas de uma conversa antiga como atuais.

O upload de mídia ao Cloudinary foi testado em 2026-12-08, após a revisão de serviços datada de 2026-12-03. Esse teste comprova o resultado dos assets consultados, não políticas de retenção, privacidade, cotas futuras ou disponibilidade de um publisher social.

Referências preservadas: [revisão de serviços](./SERVICE_VALIDATION.md), [tons e exemplos editoriais](./GENERATOR_EXPERIMENT.md), [fonte original](./references/marketing-ai.original.md), [manutenção](./MAINTENANCE.md).
