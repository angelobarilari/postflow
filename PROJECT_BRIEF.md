# PostFlow — Brief do produto

## Problema e público

Produzir conteúdo exige ideias, consistência, texto, imagem e acompanhamento. O público inicial são criadores de pequenos produtos, profissionais autônomos e pequenos negócios. Spendwise será a marca piloto, sem acoplar o motor ao seu código ou banco.

Hipótese: contexto de marca versionado e um fluxo de criação reutilizável reduzem trabalho editorial. Crescimento, vendas e disposição a pagar ainda não foram validados.

Estado de implementação e limites atuais: [CURRENT_STATE](./docs/CURRENT_STATE.md). A criação local está implementada e existem scripts manuais de publicação para LinkedIn, Instagram e Threads; não há publisher integrado à CLI ou agendamento.

Direção pública do produto definida em 2026-12-09: a intenção é manter o Postflow gratuito e open source, local/API-first e sem interface nesta etapa. Porém, o repositório público ainda não tem arquivo `LICENSE` nem metadados de licença; direitos explícitos de reutilização e redistribuição dependem de uma decisão de licença. A Fase 2 do produto deve adicionar geração de vídeos curtos e publicação no TikTok; a interface web vem depois. Essa numeração é diferente das fases técnicas concluídas, registradas no [roadmap](./docs/ROADMAP.md).

O fluxo local também já escaneia e agrupa mídia sem IA e pode importar conjuntos selecionados ao Cloudinary. Isso é armazenamento de assets, não publicação social; o Postflow continua genérico e não incorpora regras de uma personagem específica ao motor.

## Entregas progressivas

| Entrega           | Resultado                                                   | Estado e limites                                                     |
| ----------------- | ----------------------------------------------------------- | -------------------------------------------------------------------- |
| Engine local      | Contexto de marca, criação, revisão, aprovação e exportação | Implementado por CLI; sem interface                                  |
| Publicação atual  | Scripts locais para LinkedIn, Instagram e Threads           | Provas manuais; sem publisher integrado à CLI                        |
| Fase 2 do produto | Geração de vídeos curtos e publicação no TikTok             | Planejada; exige validação oficial da API e implementação            |
| Studio web        | Interface sobre fluxos validados                            | Depois da Fase 2 do produto; stack ainda não escolhida               |
| Automação         | Agendamento, retomada, pausa e histórico                    | Futuro separado; hospedagem e persistência distribuída não decididas |

Texto e imagem por template já compõem o fluxo local. Arte generativa é opcional, condicionada à viabilidade e ao orçamento. O primeiro corte termina com texto e arte exportáveis, mesmo se o fundo usar somente template.

## Restrições iniciais

- Sem GPU local e sem chamadas pagas habilitadas por padrão. R$ 0 recorrente é uma meta a verificar.
- Operação administrativa atual por CLI; HTTP/OpenAPI ainda futuros; sem telas, chat, calendário visual ou editor gráfico.
- Revisão humana inicial. Gerar ou aprovar um conteúdo não autoriza sua publicação.
- APIs oficiais e contas autorizadas quando a publicação entrar no escopo.
- Modelo preparado para workspace, sem implementar cadastro SaaS, equipes e cobrança agora.
- Conteúdo piloto em inglês (`en`) como idioma principal e português brasileiro (`pt-BR`) como secundário; idioma do conteúdo é atributo da marca, não do código.

## Validação

A amostra inicial de dez posts educativos foi aceita; futuras amostras devem avaliar: correção factual, adequação à marca, variedade, legibilidade da arte e tempo de revisão. Registrar quantos foram aprovados sem alteração substancial; 80% é uma hipótese inicial, não resultado nem condição suficiente de segurança.

Depois de publicar, medir tentativas, falhas, custo por conteúdo, intervenções e cliques atribuíveis quando houver URL confirmada. Não inventar métricas ou confundir engajamento com aquisição.
