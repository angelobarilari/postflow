# PostFlow — Brief do produto

## Problema e público

Produzir conteúdo exige ideias, consistência, texto, imagem e acompanhamento. O público inicial são criadores de pequenos produtos, profissionais autônomos e pequenos negócios. Spendwise será a marca piloto, sem acoplar o motor ao seu código ou banco.

Hipótese: contexto de marca versionado e um fluxo de criação reutilizável reduzem trabalho editorial. Crescimento, vendas e disposição a pagar ainda não foram validados.

Estado de implementação e limites atuais: [CURRENT_STATE](./docs/CURRENT_STATE.md). A criação local está implementada; Threads possui publisher integrado à CLI e Instagram/LinkedIn continuam em scripts manuais. O agendamento não está implementado.

Direção pública do produto definida em 2026-12-09: o roadmap tem duas partes. A Parte 1 mantém o Postflow local/API-first, operado sem interface. A Parte 2 reúne a expansão futura: publicar vídeos no TikTok primeiro; a interface web vem depois, sobre fluxos já validados. Geração de vídeos não faz parte do escopo atual. Essa divisão de produto é distinta das fases técnicas concluídas, registradas no [roadmap](./docs/ROADMAP.md). A intenção é manter o Postflow gratuito e open source, mas o repositório público ainda não tem arquivo `LICENSE` nem metadados de licença; direitos explícitos de reutilização e redistribuição dependem de uma decisão de licença.

O fluxo local também já escaneia e agrupa mídia sem IA e pode importar conjuntos selecionados ao Cloudinary. Isso é armazenamento de assets, não publicação social; o Postflow continua genérico e não incorpora regras de uma personagem específica ao motor.

## Entregas progressivas

| Parte                     | Resultado                                                                           | Estado e limites                                         |
| ------------------------- | ----------------------------------------------------------------------------------- | -------------------------------------------------------- |
| 1 — engine local          | Contexto, criação, revisão, aprovação, exportação e publisher Threads               | Em uso por CLI; Threads integrado, outros canais manuais |
| 2 — expansão e Studio web | Publicação de vídeos no TikTok; depois interface web e automação conforme validação | Planejada; validar API e definir stack do frontend       |

Texto e arte estática por template já compõem o fluxo local; o Postflow não gera imagens por IA. Geração de imagens não está incluída no roadmap aprovado e exigiria decisão própria. O fluxo exporta texto e arte renderizada, mesmo quando o fundo usa somente um template.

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
