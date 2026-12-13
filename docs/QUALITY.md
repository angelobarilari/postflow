# Qualidade e evidências

## Último gate de código: 2026-12-09

`npm run check` passou em 2026-12-09 após a implementação da importação local de mídia e as atualizações documentais: arquitetura em **114 módulos de produção**, links locais, lint/import spacing, formatação, tipos, **63 testes (54 backend e 9 tooling)** e build do backend. Há somente dois workspaces. Testes SQLite/D1 e builds dos pacotes retirados não integram o gate.

Os testes automatizados de mídia usam arquivos temporários e um uploader falso: cobrem agrupamento `bedroom.jpg`/`bedroom (2).jpg`, identidades de grupo sem colisão por conteúdo diferente, status por rede, tags, idempotência, alteração de arquivo e bloqueio após resultado incerto. Testes automatizados não chamam Cloudinary nem publicam em rede social.

Operação real separada em 2026-12-08: 15 imagens em seis grupos foram verificadas na API do Cloudinary; 13 foram uploads novos e duas já estavam enviadas. Todas foram confirmadas na pasta de grupo esperada; as cinco imagens dos dois grupos registrados como publicados no Instagram receberam `posted` e `instagram_posted`. Nenhuma rede social foi chamada e os 15 originais locais foram mantidos.

Publicação manual separada em 2026-12-09: com autorização explícita, três imagens foram enviadas ao LinkedIn como post multi-image público. A API confirmou a criação (HTTP 201) e uma correção da legenda (HTTP 204): [post](https://www.linkedin.com/feed/update/urn:li:ugcPost:7536314109961859072/). O registro local está em `.postflow/manual-linkedin/postflow-career-opportunity.json`. A leitura posterior do post pela API retornou 403 por falta de permissão de leitura; a evidência é a resposta de criação/edição, não uma leitura remota posterior. Isso continua sendo prova manual e não valida um publisher integrado.

Evidência local ignorada: `.postflow/maintenance-retirement-check.log`. Uma execução inicial de teste falhou com `EPERM` durante rename de bundle no OneDrive; o teste isolado e o gate completo passaram nas tentativas seguintes. Isso é compatível com falha transitória de filesystem, sem causa raiz confirmada.

O gate valida o código local; a operação separada comprova upload/resposta dos 15 assets, não as permissões de contas sociais, publicação social ou CI remota. Credenciais ficam em `.env.cloudinary`, local e ignorado; nenhum valor foi incluído na documentação.

A auditoria documental atual inventariou os 34 arquivos Markdown do repositório, varreu as afirmações de estado e atualizou os guias operacionais afetados; a referência original foi mantida como histórico. O checker validou links locais em 34 arquivos. O gate completo foi repetido nesta branch e passou; `npm run postflow -- help` também confirma os comandos de mídia sem chamar provider. Nenhuma CI remota foi consultada nesta rodada.

## Cobertura implementada

- Geração estruturada, envelopes Groq, erros sanitizados, reserva/pausa e ausência de retry automático.
- Contexto versionado, proveniência, recuperação e materialização idempotente.
- Revisões, aprovação, histórico, integridade, conflitos, concorrência e exportação.
- Renderização EN/pt-BR, mídia decodificável, overflow, manifestos e checksums.
- Planner, antirrepetição por histórico, validação editorial e amostra manual isolada.
- Configuração Groq: processo tem prioridade sobre `.env.groq`, que precede o fallback `.env`.
- Regras de arquitetura e links Markdown.

A auditoria de ambiente inicial verificou quatro arquivos privados ignorados. Depois, `.env.cloudinary` foi configurado localmente e usado no teste de upload; não foi registrado nem exposto. Os exemplos permanecem sem segredos e os oito scripts manuais de publicação passaram em checagem de sintaxe. O publisher Threads usa testes sintéticos para criação, publicação, persistência e reconciliação; isso não substitui uma publicação remota real.

## Evidência editorial histórica preservada

Em 2026-12-05, o usuário aceitou dez propostas educativas manuais (8 EN/2 pt-BR), com aprovação por revisão. Tempo humano não medido. Esse aceite não aprova automaticamente novas saídas, fatos promocionais ou publicação.

Uma chamada real separada reportou 798 tokens, com reserva local de 6665. A saída apresentou promessa editorial indevida; a original foi preservada, o preflight/prompt foi ajustado sem outra chamada e uma revisão manual separada foi preparada. A versão posterior do prompt não foi validada por nova geração real nessa manutenção.

As contagens antigas de 28, 32, 34, 42, 50 e 60 testes são marcos anteriores à composição atual. O experimento de banco teve validação local, mas foi removido. A [CI histórica de 26f7f50](https://github.com/angelobarilari/postflow/actions/runs/47097137282) não comprova CI do working tree atual, merge ou proteção de branches.

## Limites e próximos testes

Os [registros manuais de publicação](./CURRENT_STATE.md) não substituem testes de publishers integrados. Ainda serão necessários cenários de token inválido, limite, mídia expirada, revisão alterada, timeout incerto, reconciliação e dedupe por conta/rede. Agenda exige testes de timezone, atraso, retomada e prevenção de rajadas.

Mocks não provam qualidade editorial, cotas remotas, autorização de conta ou execução em nuvem. Não há garantia de exactly-once remoto, cobertura percentual arbitrária ou aprovação factual automática.
