# Primeiro experimento — gerador genérico com tom

Status: [spike local implementado e testado](../spikes/text-generation/README.md) com Groq. Cinco chamadas iniciais geraram 15 rascunhos em inglês avaliados positivamente pelo usuário. Prompt v2 testado em mais uma chamada, com três sugestões; versões futuras continuam sujeitas a revisão. Os textos da tabela abaixo continuam sendo referências escritas manualmente, não saídas observadas do gerador.

## Objetivo

Comparar textos em inglês sobre o mesmo tema, variando o tom. Spendwise fornece contexto de exemplo, mas o gerador aceita outra marca sem alterar código. Começar com texto curto para Threads; adaptação de legenda e arte vem depois.

Não exigir URL, logo, cadastro de marca, banco ou publicação para executar esse experimento. Contexto inicial: planejamento de gastos para pessoas com renda irregular; conteúdo educativo, sem alegações de recursos disponíveis.

## Entrada proposta

```json
{
  "brand": {
    "name": "Spendwise",
    "audience": "Freelancers and people with irregular income",
    "context": "Educational content about planning spending around upcoming bills and uncertain payment dates",
    "confirmedProductClaims": []
  },
  "platform": "threads",
  "language": "en",
  "topic": "Your account balance is not all available to spend",
  "tone": "playful"
}
```

Saída proposta: `body`, `language`, `tone`, `claims`, `warnings` e metadados de provider/modelo/prompt. Para cada comparação, manter tema, contexto e idioma fixos. `en` é o padrão do piloto; `pt-BR` é suportado como idioma secundário, sem tradução automática obrigatória a cada execução.

## Presets e exemplos

| Tom         | Direção                                                     | Exemplo em inglês                                                                                                                                                                                                 |
| ----------- | ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| playful     | Humor cotidiano, sem ridicularizar dificuldades financeiras | Your bank balance says “weekend getaway.” Your upcoming bills say “let’s take a walk.” Before you spend, check what that money already has plans for.                                                             |
| serious     | Claro e objetivo, sem alarmismo                             | Your account balance tells you what you have today. It does not tell you what is already needed for upcoming bills. Consider those commitments before deciding what to spend.                                     |
| gentle      | Acolhedor, sem culpa ou pressão                             | You don’t need to figure out your whole financial future today. Start with the next payment and the bills due before it. One small plan can make the next decision feel clearer.                                  |
| educational | Uma ideia prática explicada de forma simples                | A simple spending check: start with your current balance, subtract upcoming bills and the money you want to keep aside, then consider how long the remainder needs to last. Expected income is not cash received. |
| bold        | Gancho direto e contraste relevante, sem clickbait enganoso | Your balance is a number. It isn’t a spending plan. The better question: how much of it needs to last until your next payment actually arrives?                                                                   |

Tom vale para vocabulário, ritmo, humor e estrutura. A identidade e os limites da marca têm prioridade. Não exigir pergunta, emoji, hashtag ou CTA em todo post; variar quando ajudar o conteúdo.

## Avaliação manual

- O texto tem um gancho compreensível e uma ideia central?
- O tom pedido é perceptível sem caricatura, culpa ou exagero?
- O inglês soa natural e o conteúdo faz sentido para renda irregular?
- Há alegação de produto, resultado, número ou link sem fonte? Nesse caso, rejeitar ou sinalizar para revisão.
- A saída respeita formato/schema e não inventa uma geração bem-sucedida após falha do provider?

Comparar pelo menos um tema nos cinco tons. Exemplos são referências, não textos obrigatórios para o modelo reproduzir. Criatividade e utilidade precisam de avaliação humana; validação estrutural não comprova qualidade editorial.

## Próximo passo executável

Refinar o prompt e avaliar as amostras antes de consolidar a fundação. Spike usa Groq, Zod e exportação JSON/Markdown; testes usam transporte simulado, sem geração fictícia na CLI. Conta Free confirmada pelo usuário; limites e limitações estão no README do spike.
