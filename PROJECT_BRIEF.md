# PostFlow — Brief do produto

## Problema e público

Produzir conteúdo exige ideias, consistência, texto, imagem e acompanhamento. O público inicial são criadores de pequenos produtos, profissionais autônomos e pequenos negócios. Spendwise será a marca piloto, sem acoplar o motor ao seu código ou banco.

Hipótese: contexto de marca versionado e um fluxo de criação reutilizável reduzem trabalho editorial. Crescimento, vendas e disposição a pagar ainda não foram validados.

## Entregas progressivas

| Entrega                 | Resultado                                                                                | Fora desta entrega                        |
| ----------------------- | ---------------------------------------------------------------------------------------- | ----------------------------------------- |
| Primeiro corte: criação | Cadastrar contexto, solicitar texto Threads e legenda/arte Instagram, revisar e exportar | OAuth, publicação, agenda, interface      |
| Motor de publicação     | Conectar contas próprias, aprovar uma revisão e publicar sob comando                     | Autopilot e clientes terceiros            |
| Motor autônomo          | Agendar, recuperar falhas, pausar e acompanhar histórico na nuvem                        | Studio, cobrança e expansão de canais     |
| Studio futuro           | Interface sobre os mesmos casos de uso                                                   | Implementação antes da validação do motor |

Texto é a primeira fatia executável; imagem com template é a segunda. Arte generativa é opcional, condicionada à viabilidade e ao orçamento. O primeiro corte termina com texto e arte exportáveis, mesmo se o fundo usar somente template.

## Restrições iniciais

- Sem GPU local e sem chamadas pagas habilitadas por padrão. R$ 0 recorrente é uma meta a verificar.
- Operação administrativa por CLI/HTTP/OpenAPI; sem telas, chat, calendário visual ou editor gráfico.
- Revisão humana inicial. Gerar ou aprovar um conteúdo não autoriza sua publicação.
- APIs oficiais e contas autorizadas quando a publicação entrar no escopo.
- Modelo preparado para workspace, sem implementar cadastro SaaS, equipes e cobrança agora.
- Conteúdo piloto em inglês (`en`) como idioma principal e português brasileiro (`pt-BR`) como secundário; idioma do conteúdo é atributo da marca, não do código.

## Validação

Avaliar uma amostra inicial proposta de 10 posts: correção factual, adequação à marca, variedade, legibilidade da arte e tempo de revisão. Registrar quantos foram aprovados sem alteração substancial; 80% é uma hipótese inicial, não resultado nem condição suficiente de segurança.

Depois de publicar, medir tentativas, falhas, custo por conteúdo, intervenções e cliques atribuíveis quando houver URL confirmada. Não inventar métricas ou confundir engajamento com aquisição.
