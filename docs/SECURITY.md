# Segurança e operação

Estado em 2026-12-08: aplicação local de um operador confiável. Não há autenticação HTTP, isolamento multiusuário ou armazenamento cifrado de tokens implementados no produto.

## Credenciais

Cinco arquivos privados de serviços podem existir na raiz: `.env.groq`, `.env.instagram`, `.env.linkedin`, `.env.threads` e `.env.cloudinary`. O arquivo Cloudinary está configurado localmente para o upload de mídia. São arquivos locais em texto, protegidos por acesso ao sistema de arquivos e regras de Git; não confundir isso com um cofre cifrado. Exemplos são vazios e todos os valores usam aspas duplas. Não registrar tokens, chaves ou payloads privados em código, logs, URLs ou documentos.

Cloudflare e seu exemplo foram removidos localmente. Isso não revoga a chave na conta nem apaga histórico externo. Credenciais recuperadas do histórico não foram testadas remotamente. IDs de aplicativo, membro e conta não são intercambiáveis. Ver [ENVIRONMENT](./ENVIRONMENT.md).

## Conteúdo, consumo e arquivos

- Guardar snapshots/versionamento e respeitar locks e conflitos de revisão.
- Reservar consumo antes da IA; não apagar pausas/ledger para forçar chamadas.
- Recuperar somente respostas salvas; não repetir efeito remoto incerto.
- Validar hashes, identidade, manifesto e mídia da revisão antes de exportar/aprovar.
- Não enviar dados financeiros do Spendwise, segredos ou conteúdo privado desnecessário ao modelo.
- Proteger destinos exportados e fazer backup do estado operacional; dados de teste não substituem backup.
- Upload de mídia valida origem/hash, exige seleção explícita de grupo e persiste estados antes do efeito remoto. Se o resultado for incerto, verificar o Cloudinary manualmente; não repetir automaticamente.
- Estado `posted` e tags por destino no Cloudinary refletem declaração do operador e metadados locais; não são confirmação consultada à plataforma social.
- Assets enviados usam o tipo Cloudinary `upload`, que é publicamente entregável por URL. `secure_url` significa HTTPS, não acesso privado. O upload em massa de 15 imagens foi confirmado; os originais locais foram mantidos.

Hashes detectam inconsistência, não assinam conteúdo contra um operador com acesso de escrita. Aprovação registra uma decisão local por revisão; não é verificação factual nem identidade autenticada. Uma revisão nova não herda aprovação.

## Publicação

Scripts manuais fazem efeitos externos reais e exigem autorização para conta e conteúdo. Registros de tentativa e IDs remotos evitam repetição cega; consultar o estado antes de retomar. Publicar não faz parte dos testes padrão. Preferência de rótulos de IA e suas limitações estão nas [decisões](./DECISIONS.md); não prometer ausência de sinalização automática nem remover procedência.

Para integrar publicação ao produto ainda faltam conexão/renovação/revogação, proteção adequada dos tokens, revisão vinculada ao envio e testes de falhas. OAuth, RBAC, rate limiting HTTP, SSRF e isolamento de terceiros são gates futuros, não controles já entregues.

## Validação editorial

Preflight de links, claims e mídia é limitado e mantém revisão humana obrigatória. Modelos podem omitir uma afirmação de sua lista de claims; validação estrutural não prova verdade, licença, idioma ou elegibilidade de conta. Ver [regras editoriais](./CONTENT_RULES.md) e [qualidade](./QUALITY.md).
