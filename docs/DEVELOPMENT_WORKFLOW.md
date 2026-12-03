# Workflow de desenvolvimento

Adaptação do modelo Spendwise. Repositório Git independente inicializado em `postflow/`, com destino remoto `https://github.com/angelobarilari/postflow`. A entrega inicial publica a documentação em `main`; as fases de implementação seguem o fluxo abaixo.

1. Antes da primeira alteração de código, verificar estado Git e mudanças locais. Definir repositório independente; não incluir os outros projetos no commit.
2. Usar `main` estável, `develop` de integração e uma branch por fase ou incremento coeso, partindo de develop. Exemplos: `feat/phase-02-local-drafts`, `fix/draft-storage` e `docs/phase-02-status`.
3. Implementar fatias verticais com contratos, regras, adaptadores, testes relevantes e docs consistentes. Spikes pequenos registram resultados antes de virar arquitetura definitiva.
4. Executar checks aplicáveis e registrar resultado real, incluindo limitações e checks não executados. Criar commits Conventional Commits por incremento revisável, com código, testes e docs consistentes. Não acumular várias fases sem commits nem inventar retrospectivamente entregas históricas independentes.
5. Enviar a branch e abrir PR para develop como parte da entrega solicitada. Usar o template do repositório e informar problema, comportamento, validação e riscos. Não encerrar uma entrega de implementação somente com mudanças locais sem registrar o impedimento concreto.
6. Aguardar a CI e corrigir falhas antes de declarar a entrega pronta para merge. Não avançar para outro incremento misturando trabalho ainda não registrado. Merge em develop/main e release seguem autorização explícita; não fazer merge automático.
7. Marcar critérios do roadmap somente com evidência e indicar PR/commits quando disponíveis. Produção e publicação real são ações distintas de concluir código local.

## Checks e proteção

`npm run check` executa lint, formatação, tipos, testes e builds. A CI em `.github/workflows/ci.yml` roda em PRs para develop/main e pushes nessas branches, com Node 22 e Windows, correspondendo ao ambiente já validado para fontes/Sharp e workerd. Não usa chave de IA, não publica conteúdo e não executa deploy. Fontes/runtimes Linux permanecem sem validação.

Exigir checks verdes antes de merge é regra do projeto. Branch protection/rulesets no servidor não foram configurados por este documento; não afirmar bloqueio técnico de merge sem verificar as configurações do repositório.

## Regularização do histórico

O usuário reafirmou que commits e workflow devem fazer parte das entregas. Até essa correção, experimentos da Fase 1 e a primeira fatia da Fase 2 estavam acumulados em alterações locais, embora branches existissem. Essa foi uma falha de execução do workflow.

A recuperação registra um commit de consolidação do estado implementado e validado e um commit de CI/workflow, reunidos em um PR para develop. Não representa uma sequência de PRs por fase que não aconteceu. Depois dessa recuperação, cada incremento deve seguir commits/checks/PR antes de continuar ao próximo.

Registro: [PR #1](https://github.com/angelobarilari/postflow/pull/1), branch feat/phase-02-local-drafts → develop. Commits iniciais da recuperação: `5081893` e `719bb34`. Main e develop não receberam merge dessa entrega; consultar o PR para o status atual da CI/revisão.

Commits, push e PR fazem parte das entregas de implementação autorizadas pelo usuário sob esse fluxo; não precisam de nova confirmação por operação. Uma pergunta somente explicativa não autoriza alterações. Este fluxo não autoriza merge, release, deploy ou publicação social sem o escopo correspondente.
