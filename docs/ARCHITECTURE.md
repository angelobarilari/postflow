# Arquitetura atual

Estado em 2026-12-09. Monólito modular local com CLI, regras puras, operações, repositórios JSON e adaptadores Groq/Sharp. Não há servidor HTTP, banco externo, scheduler ou UI de produção.

```mermaid
flowchart LR
  CLI[CLI local] --> OPS[Operações por feature]
  OPS --> RULES[Regras e contratos]
  OPS --> JSON[Repositórios JSON]
  OPS --> GROQ[Provider Groq]
  OPS --> SHARP[Renderer Sharp]
  OPS --> MEDIA[Feature de mídia]
  MEDIA --> MEDIAJSON[Plano e catálogo JSON]
  MEDIA --> CLOUD[Adapter Cloudinary]
  OPS --> EXPORT[Bundles revisáveis]
  MANUAL[Scripts manuais autorizados] --> SOCIAL[APIs sociais]
```

Scripts manuais de publicação ficam fora do fluxo integrado da CLI. Suas provas reais são descritas em [CURRENT_STATE](./CURRENT_STATE.md); não constituem serviço multiusuário ou automação.

## Responsabilidades implementadas

- `brands`: importar contexto, versões imutáveis e proveniência.
- `contents`: gerar drafts, salvar checkpoints, recuperar, revisar, aprovar e exportar.
- `posts`: posts completos, planner, antirrepetição, validação, renderização e exportação.
- `media`: scan local, agrupamento determinístico, catálogo por destino e coordenação de uploads.
- `usage`: reservas, limites, pausas e locks locais.
- `art` e raster nativo: composição determinística e produção de arquivos.
- `providers/groq`: transporte, envelopes e mapeamento sanitizado.
- `providers/cloudinary`: upload assinado de imagens/vídeos ao armazenamento Cloudinary.
- `packages/contracts`: schemas públicos; schemas privados ficam com seus donos.

## Integridade e recuperação

Obter snapshot e reservar consumo antes da chamada; persistir request/IDs e resposta validada antes da materialização. Recuperação de resposta salva não chama IA; ausência de resposta não autoriza repetir uma operação incerta.

Revisões e aprovações são append-only. Editar cria novo DRAFT, sem herdar mídia/aprovação. Locks locais, hashes e manifestos protegem consistência operacional; não autenticam um ator remoto nem impedem adulteração por quem controla todos os arquivos.

Uploads usam uma pasta por grupo com ID derivado do rótulo, caminhos relativos e hashes; nomes repetidos em conjuntos diferentes não colidem. O catálogo local mantém status independente por rede. Tags do Cloudinary são espelhos desse estado, aplicados no upload, e não verificações da plataforma social.

## Evolução

O publisher Threads está integrado à CLI com autorização explícita, IDs persistidos e reconciliação de resultados incertos. Instagram e LinkedIn continuam em scripts locais. O roadmap público tem duas partes: operação local sem interface e, depois, publicar vídeos no TikTok antes do Studio web. Geração de vídeos não está no escopo atual. Tecnicamente, cada publisher deve vincular conta, revisão e autorização e registrar IDs/resultados incertos. Cloudinary é apenas armazenamento de mídia; isso não escolhe hosting da aplicação, banco ou agenda. Filas e infraestrutura só entram com casos de uso e testes próprios. Os pacotes de experimentos e a configuração Cloudflare foram removidos.

Referências: [estrutura](../MONOREPO_STRUCTURE.md), [padrão](./DESIGN_PATTERN.md), [dados](./DATA_MODEL.md), [persistência](./STORAGE.md), [revisão estrutural](./ARCHITECTURE_REVIEW.md).
