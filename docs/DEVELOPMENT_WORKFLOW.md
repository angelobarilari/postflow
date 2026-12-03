# Workflow de desenvolvimento

Adaptação do modelo Spendwise. Repositório Git independente inicializado em `postflow/`, com destino remoto `https://github.com/angelobarilari/postflow`. A entrega inicial publica a documentação em `main`; as fases de implementação seguem o fluxo abaixo.

1. Antes da primeira alteração de código, verificar estado Git e mudanças locais. Definir repositório independente; não incluir os outros projetos no commit.
2. Quando houver remoto, usar `main` estável, `develop` de integração e uma branch por fase ou incremento coeso, partindo de develop.
3. Implementar fatias verticais com contratos, regras, adaptadores, testes relevantes e docs consistentes. Spikes pequenos registram resultados antes de virar arquitetura definitiva.
4. Executar checks aplicáveis e registrar resultado real, incluindo limitações e checks não executados.
5. Abrir PR para develop quando o remoto estiver disponível; descrição informa problema, comportamento, validação e riscos. Revisão/merge segue o fluxo combinado com o usuário.
6. Marcar critérios do roadmap somente com evidência. Produção e publicação real são ações distintas de concluir código local.

Este documento não autoriza commits, push ou criação de repositório remoto por si só. O commit e o push iniciais da documentação foram solicitados explicitamente pelo usuário; ações posteriores seguem o escopo autorizado em cada tarefa.
