# ZapFlow

Plataforma SaaS de campanhas de **WhatsApp e e-mail** para **pequenos negócios brasileiros** (barbearias e salões, prestadores de serviço e lojas).

> **Status atual:** Em desenvolvimento ativo. Possui modo simulado funcional para testes sem envio real e integrações em evolução para operação comercial (WhatsApp Cloud API oficial da Meta e envio de e-mail via Brevo).
>
> **Demo publicada (Web):** https://zapflow-sage-eta.vercel.app/

## Estrutura do repositório

```text
zapflow/
├── apps/
│   ├── web/        # Next.js 14 + React + Tailwind CSS
│   ├── api/        # NestJS + Prisma ORM + BullMQ
│   └── worker/     # Worker BullMQ dedicado (filas de envio)
├── packages/
│   └── shared/     # Schemas Zod, normalização de telefone BR e tipos compartilhados
├── docs/           # Arquitetura, ERD, contratos e backlog inicial
├── scripts/        # Scripts auxiliares de desenvolvimento no Windows
└── docker-compose.yml
```

## Pré-requisitos

- Node.js 20+ (LTS)
- `pnpm`
- Docker Desktop (para PostgreSQL e Redis locais)

## Como rodar localmente

1. Instale as dependências:
   ```powershell
   pnpm install
   ```
2. Copie o arquivo de exemplo de ambiente e ajuste suas variáveis locais:
   ```powershell
   Copy-Item .env.example .env
   ```
3. Suba PostgreSQL e Redis:
   ```powershell
   docker compose up -d
   ```
4. Compile o pacote compartilhado e gere o Prisma Client:
   ```powershell
   pnpm --filter @zapflow/shared build
   pnpm --filter @zapflow/api exec prisma generate
   pnpm --filter @zapflow/api exec prisma db push
   ```
5. Inicie a API e o Web em terminais separados:
   ```powershell
   pnpm --filter @zapflow/api dev
   pnpm --filter @zapflow/web dev
   ```

- Web local: `http://localhost:3001`
- API local: `http://localhost:3000`

## Lint, build e testes

```powershell
pnpm --filter @zapflow/shared build
pnpm --filter @zapflow/web lint
pnpm --filter @zapflow/api test
pnpm --filter @zapflow/api build
pnpm --filter @zapflow/web build
```

## Sugestão para o GitHub

- **Descrição:** `SaaS de campanhas de WhatsApp e e-mail para pequenos negócios brasileiros.`
- **Tópicos:** `whatsapp`, `email-marketing`, `nextjs`, `nestjs`, `prisma`, `bullmq`, `saas`, `pequenos-negocios`

## Licença

Software proprietário. Veja [LICENSE](./LICENSE).
