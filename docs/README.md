# Índice da documentação

Estado consolidado: Fases 0/1/2 concluídas localmente. Geração, revisões, conflitos, aprovação e exportação JSON/Markdown estão implementados por CLI; suíte atual com 42 testes. O PR #1 foi integrado em develop; a conclusão funcional está no [PR #2](https://github.com/angelobarilari/postflow/pull/2), sem merge. Próxima fase: planner e integração texto/arte, conforme o roadmap.

## Produto e sequência

- [Brief](../PROJECT_BRIEF.md)
- [Decisões](./DECISIONS.md)
- [Roadmap](./ROADMAP.md)
- [Guia de implementação](./IMPLEMENTATION_GUIDE.md)
- [Backend local: comandos e recuperação](../backend/README.md)
- [Regras editoriais](./CONTENT_RULES.md)
- [Experimento de geração e exemplos por tom](./GENERATOR_EXPERIMENT.md)
- [Marca piloto Spendwise](./SPENDWISE_PILOT.md)
- [Pesquisa e viabilidade](./RESEARCH.md)
- [Validação de serviços e runtime](./SERVICE_VALIDATION.md)

## Projeto técnico

- [Stack e decisões tecnológicas](./TECH_STACK.md)
- [Project design pattern](./DESIGN_PATTERN.md)
- [Arquitetura](./ARCHITECTURE.md)
- [Estrutura proposta](../MONOREPO_STRUCTURE.md)
- [Modelo de dados](./DATA_MODEL.md)
- [Persistência: JSON, SQLite e D1](./STORAGE.md)
- [Contratos da API](./API_CONTRACTS.md)
- [Segurança](./SECURITY.md)

## Engenharia

- [Workflow](./DEVELOPMENT_WORKFLOW.md)
- [Structural review against Spendwise](./ARCHITECTURE_REVIEW.md)
- [Convenções do projeto](./PROJECT_CONVENTIONS.md)
- [Adoção das ferramentas do Spendwise](./TECHNOLOGY_DECISIONS.md)
- [Experimento de infraestrutura](../spikes/infrastructure/README.md)
- [Experimento de arte por template](../spikes/media-template/README.md)
- [Qualidade e cenários de teste](./QUALITY.md)
- [Especificação original preservada](./references/marketing-ai.original.md)

Preparação e experimentos em 2026-12-03. Gerador JSON e experimento SQLite/D1 têm implementação e evidências; demais componentes seguem propostas conforme o roadmap. Docs de frontend, localização de interface e performance de páginas serão criadas quando houver interface no escopo.
