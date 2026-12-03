# Estrutura proposta

Somente os arquivos documentais existem. Criar as áreas de código conforme a fase exigir:

```text
postflow/
  apps/
    engine/src/
      modules/           # brands, contents; publications e automations depois
      providers/         # texto, mídia e redes: adaptadores externos
      jobs/              # execução persistente e recuperação
      database/          # schema e migrations
      security/
      observability/
    cli/                 # cliente administrativo fino, se necessário
    studio/              # somente fase futura
  packages/
    contracts/           # schemas de entrada/saída e OpenAPI
    domain/              # regras determinísticas realmente compartilhadas
  spikes/                # experimentos curtos e seus resultados
  docs/
```

Dentro de cada módulo, separar regras, casos de uso e infraestrutura quando existirem responsabilidades concretas. HTTP/CLI chamam os mesmos casos de uso. Não criar um pacote de schemas paralelo a contracts nem um api-client antes de haver consumidor.

Proposta: pnpm workspaces, lockfile único e configuração na raiz. Dependências ficam no pacote proprietário; domínio não importa Hono, SDK de IA ou banco. Studio permanece ausente até sua fase.
