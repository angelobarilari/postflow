# Arquitetura proposta

Monólito modular. CLI/HTTP → casos de uso → regras e portas → adaptadores de banco, IA e mídia. Redes sociais e cron serão adaptadores de fases posteriores.

## Primeiro corte

- `brands`: contexto e versões; somente fatos confirmados.
- `contents`: solicitações, revisões, validação, aprovação e exportação.
- `jobs`: execução persistida, lease e status consultável. No ambiente local, comando administrativo processa jobs; não precisa cron cloud nesta etapa.
- `provider-usage`: política de consumo, reservas e reconciliação.
- Adaptadores: um provider de texto, templates e storage conforme necessidade.

O domínio não conhece SDK, HTTP ou banco. Não é necessário extrair packages/domain até existir compartilhamento real. A API nunca depende do Studio.

## Geração confiável

Autenticar → autorizar workspace → validar e reservar limite → registrar job com contexto/prompt versionados → gerar → validar → persistir revisão e uso → concluir job. Uma falha não vira draft vazio bem-sucedido.

Mesmo job não cria duas revisões finais. Timeout de IA pode consumir cota sem resposta: manter reserva incerta, limitar tentativas e reconciliar quando possível. Não pressupor idempotência do provider.

## Extensões posteriores

Publicação referencia revisão aprovada imutável e conta autorizada. Persistir container antes do envio final. Estado remoto incerto vira UNKNOWN e exige reconciliação ou revisão operacional.

Cron apenas desperta o dispatcher; estado fica no banco. Usar UTC para instantes e IANA para regras locais. Ao retomar indisponibilidade, expirar ou espaçar posts conforme política, sem rajada automática. Jobs curtos e mídia em adaptador compatível com o runtime.
