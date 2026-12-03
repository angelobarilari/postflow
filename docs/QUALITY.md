# Qualidade e cenários de teste

Nenhum teste foi executado: não há código ainda. Verificações documentais não contam como validação de runtime ou provider.

## Checks por incremento de código

Instalação reproduzível por lockfile, lint, formatação, typecheck, testes relevantes e build do pacote alterado. Configurar comandos reais na fundação; não documentar scripts inexistentes como executados. Testes comuns determinísticos, com rede externa bloqueada e dados sintéticos.

| Fronteira | Cenário e resultado esperado |
| --- | --- |
| Contexto | Marca sem fato confirmado não produz alegação de disponibilidade |
| Provider | Saída inválida, timeout ou cota gera falha explícita, sem conteúdo de sucesso |
| Orçamento | Chamadas concorrentes não gastam a mesma reserva; uso desconhecido não libera saldo automaticamente |
| Idempotência | Mesmo key/payload retorna mesmo job; payload diferente retorna conflito |
| Revisão | Edição concorrente rejeitada; revisão nova não herda aprovação |
| Isolamento | Workspace B não lê, edita, aprova, consulta job ou exporta mídia de A, inclusive por troca direta de IDs |
| Persistência | Reinício não perde draft ou job; lease vencido não duplica revisão final |
| Editorial | Texto vazio, duplicado, idioma/formato inválido e alegação sem suporte são sinalizados/bloqueados; validar inglês (`en`) principal e português brasileiro (`pt-BR`) secundário |
| Imagem | Arquivo exportado abre, corresponde à revisão e preserva legibilidade e logo |
| Exportação | Texto, arte e metadados pertencem à mesma revisão autorizada |

Integração usa PostgreSQL local isolado; mocks HTTP testam comportamento do adaptador, não provam compatibilidade real do banco/provider. Spikes reais registram ambiente, comando, data, modelo/versão, consumo e limitações sem secrets.

Na fase social, adicionar state replay, token expirado, 429/Retry-After, timeout após publish, UNKNOWN, pausa, concorrência, mídia expirada e reconciliação. Publicações reais ficam em execução separada, explicitamente autorizada para conta/conteúdo; teste padrão nunca publica.

Na automação, testar timezone, horário ambíguo/inexistente, retomada após falha, prevenção de rajada e computador desligado. Não prometer exactly-once remoto. Não há meta arbitrária global de coverage; priorizar invariantes e efeitos externos.
