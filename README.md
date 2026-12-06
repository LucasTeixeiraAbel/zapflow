# ZapFlow

Plataforma em desenvolvimento para pequenos negócios brasileiros organizarem contatos e campanhas de WhatsApp e e-mail.

**Demo:** https://zapflow-sage-eta.vercel.app/
**Estado:** o modo simulado permite experimentar o fluxo sem enviar mensagens reais. O envio assistido abre uma conversa no WhatsApp para revisão e envio manual. Envios automáticos dependem das integrações oficiais e da configuração de cada canal.

## Aplicações

- `apps/web`: painel Next.js, React e Tailwind CSS.
- `apps/api`: API NestJS, Prisma e filas BullMQ.
- `apps/worker`: processamento assíncrono das campanhas.
- `packages/shared`: tipos, schemas e utilitários compartilhados.
- `docs`: arquitetura, modelo de dados e contratos.

## Requisitos

- Node.js 20 ou superior
- pnpm
- Docker Desktop (PostgreSQL e Redis locais)

## Desenvolvimento local

```powershell
pnpm install
Copy-Item .env.example .env
Copy-Item .env.example apps/api/.env
Copy-Item apps/web/.env.example apps/web/.env.local
docker compose up -d
pnpm --filter @zapflow/shared build
pnpm --filter @zapflow/api exec prisma generate
pnpm --filter @zapflow/api exec prisma db push
```

Inicie a API e o painel em terminais separados:

```powershell
pnpm --filter @zapflow/api dev
pnpm --filter @zapflow/web dev
```

- Painel: http://localhost:3001
- API: http://localhost:3000

## Configuração

O arquivo `.env.example` lista as variáveis usadas localmente. Em produção:

- Defina `JWT_SECRET` e `ENCRYPTION_KEY` como valores aleatórios distintos, com pelo menos 32 caracteres.
- Configure `API_SERVER_URL` no ambiente do painel (Vercel) e `API_PUBLIC_URL` na API.
- Para a Evolution API, mantenha `API_PUBLIC_URL` apontando para a API pÃºblica via HTTPS; o ZapFlow registra automaticamente o webhook de mensagens recebidas.
- Configure `ASAAS_WEBHOOK_TOKEN` no Asaas e na API antes de habilitar cobranÃ§a. O token Ã© obrigatÃ³rio para aceitar eventos.
- Para webhooks do WhatsApp, configure `META_WEBHOOK_VERIFY_TOKEN` e `META_APP_SECRET`.
- Para webhooks transacionais do Brevo, configure `EMAIL_WEBHOOK_TOKEN` e o mesmo token como Bearer na configuração do webhook.

Nunca publique valores reais dessas variáveis. A API rejeita webhooks sem autenticação; eventos do Brevo só alteram consentimento quando incluem os metadados de tenant e contato emitidos pelo ZapFlow.

### Atualização do banco

Após implantar uma versão com alterações no schema, execute `pnpm --filter @zapflow/api exec prisma db push` com o `DATABASE_URL` do ambiente correto. Na primeira atualização desta versão, execute uma vez `node apps/api/prisma/scripts/backfill-unverified-consent.js` a partir da raiz do repositório. O script move para revisão os opt-ins antigos sem evidência registrada; eles ficam fora das campanhas até confirmação manual.

## Verificações

```powershell
pnpm --filter @zapflow/shared build
pnpm --filter @zapflow/web lint
pnpm --filter @zapflow/api test
pnpm --filter @zapflow/api build
pnpm --filter @zapflow/web build
```

## Escopo atual

O projeto está em validação. Antes de usar com clientes, valide as integrações oficiais, os fluxos de consentimento e descadastro, a retenção dos dados e os documentos legais com as informações reais da operação.

## Licença

Consulte [LICENSE](./LICENSE).
