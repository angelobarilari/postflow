# Roadmap

Estado consolidado em 2026-12-09, conforme [CURRENT_STATE](./CURRENT_STATE.md). As entregas técnicas 0–3 estão concluídas no escopo local. Há provas manuais de publicação, mas não um publisher integrado à CLI. O roadmap público é dividido em duas partes: primeiro, o produto local sem interface; depois, a expansão do produto e a interface web.

| Frente                    | Estado             | Evidência e limite                                                          |
| ------------------------- | ------------------ | --------------------------------------------------------------------------- |
| Refinamento e viabilidade | Concluídos         | Texto e template locais; experimentos incorporados ou retirados             |
| Backend local             | Implementado       | Marcas, drafts, revisões, aprovação, recuperação e exportação               |
| Posts completos           | Implementados      | Planner, geração estruturada, arte e preflight; amostra educativa aceita    |
| Qualidade técnica         | Último gate passou | 63 testes (54 backend, 9 tooling), 114 módulos no scanner e build           |
| Publicação                | Threads integrado  | Publisher Threads com persistência; Instagram e LinkedIn permanecem manuais |
| Agenda/hosting/UI         | Não implementados  | Cloudinary atende somente mídia; app-hosting e banco continuam sem decisão  |

## Roadmap público do produto: duas partes

Esta divisão descreve a evolução do produto apresentada publicamente. A Parte 1 mantém o foco no engine local, operado por CLI e sem interface. A Parte 2 reúne a expansão do produto e o Studio web: a direção aprovada é publicar vídeos no TikTok primeiro e construir a interface depois, sobre fluxos já validados. Geração de vídeos não faz parte do escopo definido. Essas partes não renumeram as fases técnicas abaixo: por exemplo, a Fase 2 técnica, concluída no PR #2, entregou revisão e exportação de drafts.

| Parte                           | Direção                                                                                                                                                          | Estado                                                                                                                                        |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 — Engine local, sem interface | Operar o produto localmente/API-first, com CLI, criação/revisão/exportação e publicação Threads integrada, além de scripts LinkedIn/Instagram.                   | Em uso; Threads está integrado e os outros scripts continuam separados. O repositório é público, mas a licença ainda não foi definida.        |
| 2 — Expansão e Studio web       | Publicar vídeos no TikTok; depois, construir a interface web do PostFlow Studio sobre fluxos já validados. Automação e demais capacidades exigem gates próprios. | Planejada; validar API, permissões, formato de mídia e tratamento de falhas antes de publicar. Nenhum frontend foi escolhido ou implementado. |

Esta é uma direção de alto nível, não uma estimativa de entrega. Hospedagem, banco externo e agendamento continuam decisões separadas.

## Fases de entrega técnica

As fases numeradas abaixo registram os marcos de implementação e seus gates. Seus números não correspondem às duas partes do roadmap público acima.

## Fases 0–1 — Refinamento e viabilidade concluídos

- [x] Definir gerador genérico, idiomas, tons e uso educativo do contexto Spendwise.
- [x] Validar geração estruturada com Groq e template local com Sharp.
- [x] Registrar consumo, qualidade observada e limitações sem transformar resultados antigos em garantias atuais.
- [x] Incorporar geração e renderização ao backend e remover wrappers antigos.

O experimento SQLite/D1 e a configuração Cloudflare foram descontinuados. Não são entregas a reconstruir. A referência original permanece apenas como histórico.

## Fase 2 — Fundação e primeira fatia de texto

- [x] Workspaces, schemas, CLI, hooks e verificações de código/documentação.
- [x] Contexto versionado, geração de três drafts, snapshots e consumo reservado.
- [x] Checkpoints e recuperação sem repetir chamada remota.
- [x] Revisões imutáveis, conflitos, aprovação por hash/revisão, histórico e exportação.
- [x] Testes de corrupção, escopo, concorrência, falhas e comportamento da CLI.

Persistência ativa: JSON local de um operador. Nenhuma migração de banco foi solicitada.

## Fase 3 — Posts completos e qualidade editorial

- [x] Criar/editar/renderizar/aprovar/exportar posts completos por revisão.
- [x] Planner por pilares/tópicos, antirrepetição normalizada e histórico por marca/canal.
- [x] Geração estruturada e origem/proveniência sem simular resultado de IA.
- [x] Preflight de copy, claims, URLs e mídia com revisão factual humana obrigatória.
- [x] Amostra de dez posts manuais educativos aceita pelo usuário; tempo humano não medido.

Esse aceite não aprova novas revisões, fatos promocionais ou publicação futura. Arte provisória não vira identidade oficial por passar nos testes.

## Fase 4 — Contas e publicação sob comando

- [x] Executar provas manuais autorizadas; há IDs em registros locais de Instagram, Threads e LinkedIn.
- [x] Integrar o publisher Threads ao motor com conta descoberta pelo token, conteúdo/revisão explícitos, persistência e reconciliação de resultados incertos.
- [ ] Integrar publishers Instagram e LinkedIn ao motor com conta, conteúdo e revisão explícitos.
- [ ] Implementar fluxo de conexão, expiração/reconexão e armazenamento apropriado de credenciais.
- [ ] Persistir autorização, containers, IDs remotos e estado por rede; impedir duplicação em retomadas.
- [ ] Testar falhas de token, limite, mídia, revisão alterada e timeout com resultado incerto.
- [ ] Verificar permissões e documentação oficial ao implementar cada integração.

Os scripts atuais não encerram esses gates. Registros históricos não provam que um post ainda está disponível ou que um token recuperado continua válido.

## Fase 5 — Catálogo e automação

- [x] Escanear mídia local sem IA, agrupar conjuntos de 1–4 arquivos, persistir status por rede e importar um grupo revisado ao Cloudinary.
- [ ] Definir catálogo de posts com mídia ordenada, legenda, redes e status independente por rede.
- [ ] Escolher operação local e/ou hospedagem para execução com PC desligado.
- [ ] Implementar agenda com IANA/UTC, pausas, retomada, dedupe e reconciliação.
- [ ] Testar atraso, prevenção de rajadas, concorrência, recuperação e backup/restauração.
- [ ] Medir necessidade de outro armazenamento antes de propor migração; manter JSON enquanto atender.

O adaptador Cloudinary só armazena mídia; não é publisher, agenda ou catálogo editorial completo. O scanner aceita arquivos na raiz e um nível de pastas, e os uploads devem ser escolhidos explicitamente por grupo. Menu de terminal/executável e automação ainda não estão implementados. Não há cron Cloudflare nem banco Supabase em uso no PostFlow.

Teste operacional em 2026-12-08 confirmou 15 imagens em seis pastas de grupo no Cloudinary; não houve publicação social. Os arquivos locais foram mantidos. Ver [CURRENT_STATE](./CURRENT_STATE.md) e [QUALITY](./QUALITY.md).

## Fase 6 — Piloto contínuo

- [ ] Confirmar marca, fatos, assets e contas autorizadas para o piloto escolhido.
- [ ] Operar com revisão humana e volume explicitamente definido.
- [ ] Medir qualidade, custo, falhas e trabalho manual; autonomia precisa ser limitada e revogável.

## Fase 7 — Studio e expansão

Esta fase técnica corresponde à Parte 2 do roadmap público: publicação de vídeos no TikTok primeiro e Studio web depois. Onboarding de terceiros, equipes, billing e métricas dependem de validação própria. A interface não exige automaticamente outro banco. Não copiar credenciais, regras financeiras ou a stack do Spendwise.

## Regra transversal

Atualizar documentos com evidência, preservar o estado do operador e seguir o [workflow](./DEVELOPMENT_WORKFLOW.md). Testes sintéticos, aprovação editorial, autorização para publicar e merge são decisões distintas. Componentes retirados e substitutos: [MAINTENANCE](./MAINTENANCE.md).
