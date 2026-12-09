# Índice da documentação

Revisão consolidada em 2026-12-09. Comece pelo [estado atual](./CURRENT_STATE.md): backend local e JSON ativos, upload de mídia ao Cloudinary implementado, provas manuais em três redes e nenhum publisher integrado à CLI. O roadmap público tem duas partes: produto local sem interface; depois, publicação de vídeos no TikTok e interface web. A segunda parte continua planejada.

## Operação

- [Configuração de ambiente e credenciais](./ENVIRONMENT.md)
- [Backend: comandos, revisões e recuperação](../backend/README.md)
- [Scan, agrupamento e upload de mídia](../backend/README.md#local-media-intake)
- [Posts completos: criar, renderizar, aprovar e exportar](./COMPLETE_POSTS.md)
- [Planner, geração estruturada e preflight](./EDITORIAL_WORKFLOW.md)
- [Regras editoriais](./CONTENT_RULES.md)
- [Persistência JSON e proteção do estado](./STORAGE.md)
- [Segurança e limites atuais](./SECURITY.md)

## Produto e decisões

- [Brief](../PROJECT_BRIEF.md)
- [Especificação mantida](../SPECIFICATION.md)
- [Decisões do usuário](./DECISIONS.md)
- [Roadmap e gates](./ROADMAP.md)
- [Guia de implementação](./IMPLEMENTATION_GUIDE.md)
- [Contexto educativo Spendwise](./SPENDWISE_PILOT.md)
- [Tons e exemplos editoriais do experimento histórico](./GENERATOR_EXPERIMENT.md)

## Engenharia

- [Stack atual](./TECH_STACK.md)
- [Padrão de projeto](./DESIGN_PATTERN.md)
- [Convenções](./PROJECT_CONVENTIONS.md)
- [Arquitetura](./ARCHITECTURE.md)
- [Estrutura do repositório](../MONOREPO_STRUCTURE.md)
- [Modelo local de dados](./DATA_MODEL.md)
- [CLI e propostas HTTP](./API_CONTRACTS.md)
- [Revisão estrutural](./ARCHITECTURE_REVIEW.md)
- [Workflow de desenvolvimento](./DEVELOPMENT_WORKFLOW.md)
- [Ferramentas adotadas do Spendwise](./TECHNOLOGY_DECISIONS.md)
- [Qualidade e evidências](./QUALITY.md)

## Histórico e manutenção

- [Componentes retirados e substitutos atuais](./MAINTENANCE.md)
- [Pesquisa e observações históricas](./RESEARCH.md)
- [Revisão datada de serviços](./SERVICE_VALIDATION.md)
- [Fonte original preservada](./references/marketing-ai.original.md)

A fonte original foi preservada sem reescrever seu conteúdo. Ela registra uma proposta antiga, não comandos executáveis, infraestrutura instalada ou preços/permissões atuais. Os pacotes de experimentos não existem mais. O Supabase pertence ao Spendwise, e a configuração Cloudflare foi retirada. Cloudinary foi adotado somente como armazenamento remoto de mídia; não implica hosting da aplicação, banco, publisher social, scheduler ou interface.
