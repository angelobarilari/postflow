# PostFlow

Ferramenta local para planejar, gerar, revisar e exportar conteúdo para redes sociais. O publisher Threads está integrado à CLI; Instagram, LinkedIn e agendamento continuam separados.

**Estado em 2026-12-13:** dois workspaces (`backend` e `packages/contracts`), persistência JSON, Groq para texto, Sharp para arte determinística e Cloudinary para armazenamento remoto de mídia. O projeto é local/API-first e ainda não tem interface. Threads está integrado à CLI com autorização explícita e reconciliação; Instagram e LinkedIn permanecem em scripts locais. Agendamento continua pendente. Sem Supabase, Cloudflare ou SQLite/D1 ativos.

O [estado atual](./docs/CURRENT_STATE.md) distingue o que funciona, a importação de mídia remota, as provas manuais de publicação e os planos futuros. Em 2026-12-08, um upload de teste confirmou 15 assets no Cloudinary. Em 2026-12-09, uma publicação manual de três imagens no LinkedIn foi confirmada pela API; nenhuma dessas operações transforma os scripts em publisher integrado.

**Roadmap público em duas partes:** a Parte 1 é o produto local, operado por CLI e sem interface. A Parte 2 reúne a expansão: publicar vídeos no TikTok; depois, construir a interface web. A publicação no TikTok e a interface ainda não estão implementadas; veja o [roadmap](./docs/ROADMAP.md).

**Licença pendente:** o repositório é público, mas ainda não contém um arquivo `LICENSE` nem metadados de licença no `package.json`. Até a licença ser definida, a visibilidade pública não concede direitos explícitos de reutilização ou redistribuição; não trate o projeto como legalmente licenciado como open source ainda.

## Executar na raiz

```powershell
npm ci
npm run postflow -- help
npm run postflow -- brands:import --brand spendwise --file backend/fixtures/spendwise.json
npm run generate -- --brand spendwise --topic "Your balance is not your spending plan" --tone playful
npm run postflow -- drafts:list --brand spendwise
npm run check
```

Geração real exige `.env.groq` configurado, conta Free e orçamento disponível. Os comandos de revisão, renderização e exportação não chamam IA. Testes usam dados sintéticos. A fixture Spendwise é contexto educativo de exemplo, sem acesso ao código, credenciais ou dados financeiros desse projeto.

Credenciais ficam em `.env.groq`, `.env.instagram`, `.env.linkedin`, `.env.threads` e `.env.cloudinary`, todos na raiz e ignorados pelo Git. Os `.example` não contêm segredos; valores usam aspas duplas. Consulte [ENVIRONMENT](./docs/ENVIRONMENT.md). Cloudinary é usado somente para upload de mídia; isso não implementa publisher social nem valida tokens sociais.

## Fluxos disponíveis

- [Backend: marcas, geração, drafts, recuperação e revisão](./backend/README.md).
- [Posts completos: criar, renderizar, aprovar e exportar](./docs/COMPLETE_POSTS.md).
- [Planner, geração estruturada, antirrepetição e preflight](./docs/EDITORIAL_WORKFLOW.md).
- [Scan local, agrupamento e upload de mídia ao Cloudinary](./backend/README.md#local-media-intake).
- [Persistência e cuidados com os arquivos JSON](./docs/STORAGE.md).

Publicar exige autorização para conta e conteúdo. Uma aprovação editorial ou um teste de código não autoriza envio às redes. O publisher Threads requer `--authorized yes`, persiste IDs e impede repostagem automática; os scripts Instagram/LinkedIn não são um menu, scheduler ou serviço integrado.

## Documentação e desenvolvimento

Comece pelo [índice](./docs/README.md), [brief](./PROJECT_BRIEF.md), [roadmap](./docs/ROADMAP.md) e [guia de implementação](./docs/IMPLEMENTATION_GUIDE.md). [MAINTENANCE](./docs/MAINTENANCE.md) registra os componentes removidos e seus substitutos.

`npm run check` executa arquitetura, links locais, lint, formatação, tipos, testes e build. Hooks e CI seguem o [workflow](./docs/DEVELOPMENT_WORKFLOW.md). Situação atual de merge, proteção de branches e CI remota não foi consultada nesta manutenção.

A [especificação mantida](./SPECIFICATION.md) descreve o produto atual e sua direção. A [fonte original](./docs/references/marketing-ai.original.md) é uma referência histórica preservada, não instrução de instalação ou adoção da stack antiga.
