# Pesquisa e viabilidade

Status em 2026-12-03: leitura local da especificação e documentação Spendwise. Sem consultas externas atuais, contas criadas, chamadas de provider, benchmarks, teste social ou deploy. Links abaixo vêm da especificação; disponibilidade, versões, cotas e termos ainda não foram verificados.

## Matriz de spikes

| Spike | Evidência necessária | Status |
| --- | --- | --- |
| Texto remoto | Modelo disponível, schema válido, latência, uso, termos e erro de cota | Pendente |
| Workers + banco | Driver, transação, constraints de workspace e reivindicação concorrente de job | Pendente |
| Template e imagem | Arquivo real legível, runtime, memória/tempo e exportação | Pendente |
| Storage | Upload/expiração/remoção, acesso protegido e custo | Pendente quando mídia exigir |
| Threads/Instagram | Conta elegível, OAuth, scopes, formatos, publicação e ID real | Pendente, fase social |
| Cron e recuperação | Persistência, lease, atraso observado e execução sem computador | Pendente, automação |

Para cada resultado registrar: data, hipótese, ambiente/versões, comando reproduzível sem secrets, saída observada, consumo, limitações e decisão. Falha também é evidência; não marcar sucesso por documentação do fornecedor.

## Referências a verificar no momento do spike

- [Workers: limites](https://developers.cloudflare.com/workers/platform/limits/)
- [Workers AI: preços](https://developers.cloudflare.com/workers-ai/platform/pricing/)
- [R2: preços](https://developers.cloudflare.com/r2/pricing/)
- [Supabase: planos](https://supabase.com/pricing)
- [Gemini: preços](https://ai.google.dev/gemini-api/docs/pricing)
- [Instagram Platform](https://developers.facebook.com/docs/instagram-platform/)
- [Threads](https://developers.facebook.com/docs/threads/)

Não repetir os números de franquia do documento original como vigentes. Alertas de billing não são bloqueio de consumo; comprovar a política local de reservas/limites. Não oferecer garantia de R$ 0 ou acesso social antes de validar.
