# Experimento de geração de texto

Experimento original em TypeScript/Node, mantido para comparação e exportação antiga. Provider, prompt, consumo e seus testes foram promovidos para backend; a CLI do spike delega a esses componentes, sem duplicar código. O backend local e seu histórico são o caminho ativo; este comando antigo não cria registros na nova biblioteca. Nenhum banco é necessário.

## Executar

Configure `.env` na raiz com GROQ_API_KEY e GROQ_PLAN=free, conforme `.env.example`. A declaração não altera nem verifica faturamento: confirme o plano Free no console. Nunca compartilhe a chave.

```powershell
npm ci --ignore-scripts
npm run typecheck
npm test
npm run spike:text -- --tone playful
npm run spike:text -- --tone gentle --language pt-BR
npm run spike:text -- --input outra-marca.json --tone bold --topic "Your topic"
```

Comandos executados na raiz. Input JSON no formato de fixtures/spendwise.json, caminho relativo ao spike ou absoluto. Três sugestões por pedido, limite experimental de 450 caracteres cada. Exportações JSON/Markdown em `.postflow/outputs/`, fora do Git. Sem publicação.

## Limites

Modelo fixo openai/gpt-oss-120b. Até 10 chamadas e 50 mil tokens reservados por dia UTC neste diretório local. Reserva conservadora por bytes do prompt + margem + teto de saída de 2.400 tokens; não representa cálculo de cobrança. Timeout de 45 segundos.

Lock exclusivo impede concorrência no mesmo diretório. Reserva persistida antes do envio e retida após qualquer falha. Falha de geração pausa o restante do dia UTC; ledger inválido bloqueia chamadas. Sem retry ou fallback. Após crash, verificar processo ativo e consumo antes de remover generation.lock; não apagar usage.json para contornar cotas.

Controle não cobre outras aplicações/computadores e não garante gasto zero se a conta mudar de plano. Erros sanitizados evitam imprimir credenciais e respostas brutas. Consultar configuração, ledger e painel em caso de falha.

Diagnósticos usam códigos controlados, como PROVIDER_QUOTA, PROVIDER_AUTH, PROVIDER_INVALID_OUTPUT, LOCAL_LIMIT e LOCAL_PAUSED. Falhas novas registram lastFailure no ledger. Pausas antigas sem esse campo continuam válidas; não liberar consumo incerto para tentar descobrir retroativamente a causa.

## Evidência de 2026-12-03

Cinco chamadas reais no plano Free confirmado pelo usuário: 15 rascunhos. Tokens informados pela API: playful 706, serious 684, gentle 681, educational 632, bold 630; total **3.333**. Cerca de 2–3 segundos por comando, sem benchmark formal. Billing não auditado no painel.

Estrutura/exportação passaram nos cinco tons e o usuário considerou os primeiros textos bons. Prompt v2 reforça a diferença entre saldo atual, contas futuras e renda esperada e evita metáforas misturadas. Uma chamada adicional produziu três rascunhos em inglês, 798 tokens. Essa amostra separa melhor saldo e compromissos, mas a revisão editorial permanece necessária; aprovação das primeiras amostras não aprova automaticamente gerações futuras. Claims/warnings do modelo não comprovam veracidade.

Testes cobrem defaults, tons, entrada inválida, resposta estruturada, duplicação, saída incompleta, 429 sem retry, erro sem vazamento, orçamento, ledger corrompido e lock entre execuções sobrepostas. Timeout/cota reais, crash, processos distribuídos e qualidade pt-BR ainda não validados. Banco e Workers têm evidência separada no experimento de infraestrutura; mídia continua pendente.

Uma tentativa real após a reorganização falhou antes da exportação e manteve a reserva, pausando o dia UTC. O diagnóstico antigo não distingue a causa; não foi classificada como cota comprovada nem contada como geração bem-sucedida. A melhoria de códigos foi testada com transporte simulado, sem repetir a chamada real ou remover a pausa.

Referências consultadas: [API Groq](https://console.groq.com/docs/api-reference), [saída estruturada](https://console.groq.com/docs/structured-outputs), [limites](https://console.groq.com/docs/rate-limits). Versões exatas no lockfile do spike.
