# Pesquisa e viabilidade

Status em 2026-12-03: cinco chamadas iniciais produziram 15 rascunhos e 3.333 tokens, avaliados positivamente pelo usuário. Prompt v2 teve uma chamada bem-sucedida adicional, três rascunhos e 798 tokens. Outra tentativa falhou e manteve a pausa de consumo; causa não identificada, sem repetição. Template EN/pt-BR exportado e inspecionado; runtime Hono/SQLite/D1 validado somente localmente. Revisão de serviços registrada em SERVICE_VALIDATION. Teste social, integração texto/arte e deploy permanecem pendentes.

## Matriz de spikes

| Spike              | Evidência necessária                                                   | Status                                                                                                                                                                                                                                                                     |
| ------------------ | ---------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Texto remoto       | Modelo disponível, schema válido, latência, uso, termos e erro de cota | Geração/exportação reais, amostras iniciais aceitas, 429 simulado e limites locais testados; fontes de uso/dados/cobrança revisadas em SERVICE_VALIDATION. Cota real não precisa ser esgotada para concluir o spike; falha real posterior permanece sem causa identificada |
| Workers + banco    | Drizzle, SQLite/D1, constraints e reivindicação atômica de job         | Validado localmente no workerd: CRUD, autorização, dedupe, lease, rollback e persistência após restart; cloud pendente                                                                                                                                                     |
| Template e imagem  | Arquivo real legível, runtime e exportação                             | Validado localmente: Sharp/Node, EN/pt-BR, PNG/JPEG 1080×1350, inspeção visual, determinismo no mesmo host e rejeição de overflow; amostras 442–597 ms. Memória/carga e cloud permanecem posteriores                                                                       |
| Storage            | Upload/expiração/remoção, acesso protegido e custo                     | Pendente quando mídia exigir                                                                                                                                                                                                                                               |
| Threads/Instagram  | Conta elegível, OAuth, scopes, formatos, publicação e ID real          | Pendente, fase social                                                                                                                                                                                                                                                      |
| Cron e recuperação | Persistência, lease, atraso observado e execução sem computador        | Pendente, automação                                                                                                                                                                                                                                                        |

Para cada resultado registrar: data, hipótese, ambiente/versões, comando reproduzível sem secrets, saída observada, consumo, limitações e decisão. Falha também é evidência; não marcar sucesso por documentação do fornecedor.

Viabilidade de texto e template local concluída: [media-template](../spikes/media-template/README.md) contém os comandos e medidas; [SERVICE_VALIDATION](./SERVICE_VALIDATION.md) registra a revisão atual de limites, uso/dados, cobrança e runtime. A documentação da Groq foi revisada sem novas chamadas de IA ou mudanças na conta. Serviços futuros não são requisitos para esse encerramento.

Fase 2, primeira fatia: [backend local](../backend/README.md) implementa contexto versionado e histórico JSON. Testes com provider sintético validam gerar/salvar/listar/consultar, origem preservada após atualização da marca e recuperação de resposta salva sem nova chamada. Importação e listagem pela CLI executadas com contexto educativo Spendwise. Nenhuma nova chamada real, migração do histórico antigo ou mudança no ledger de consumo do usuário foi realizada.

Baseline de qualidade validada localmente e em runner limpo do GitHub: [CI do commit 26f7f50](https://github.com/angelobarilari/postflow/actions/runs/47097137282). Passaram instalação, commitlint do range/título e o gate com 28 testes. Hooks de commit/push foram executados localmente. Essa evidência não inclui proteção de branches, Linux, deploy ou publicação; veja TECHNOLOGY_DECISIONS para adoções e adiamentos.

## Referências a verificar no momento do spike

- [Workers: limites](https://developers.cloudflare.com/workers/platform/limits/)
- [Workers AI: preços](https://developers.cloudflare.com/workers-ai/platform/pricing/)
- [R2: preços](https://developers.cloudflare.com/r2/pricing/)
- [Supabase: planos](https://supabase.com/pricing)
- [Gemini: preços](https://ai.google.dev/gemini-api/docs/pricing)
- [Instagram Platform](https://developers.facebook.com/docs/instagram-platform/)
- [Threads](https://developers.facebook.com/docs/threads/)

Não repetir os números de franquia do documento original como vigentes. Alertas de billing não são bloqueio de consumo; comprovar a política local de reservas/limites. Não oferecer garantia de R$ 0 ou acesso social antes de validar.
