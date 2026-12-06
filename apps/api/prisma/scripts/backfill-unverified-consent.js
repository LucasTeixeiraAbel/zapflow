const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  const changed = await prisma.$executeRaw`
    WITH unverified AS (
      UPDATE "Contact" AS contact
      SET
        "consentStatus" = 'PENDING',
        "consentSource" = 'REVIEW_REQUIRED',
        "consentAt" = NULL,
        "suppressionReason" = 'Revisar evidência de consentimento anterior antes de enviar',
        "updatedAt" = NOW()
      WHERE contact."consentStatus" = 'OPT_IN'
        AND NOT EXISTS (
          SELECT 1
          FROM "ConsentLog" AS log
          WHERE log."contactId" = contact.id
            AND log."tenantId" = contact."tenantId"
            AND log.status = 'OPT_IN'
            AND NULLIF(BTRIM(log."consentText"), '') IS NOT NULL
            AND log."consentText" NOT IN (
              'Cadastro ou atualização manual no painel',
              'Alteração de status de consentimento no painel'
            )
        )
      RETURNING contact.id, contact."tenantId"
    )
    INSERT INTO "ConsentLog" (id, "tenantId", "contactId", status, source, "consentText")
    SELECT
      gen_random_uuid()::text,
      unverified."tenantId",
      unverified.id,
      'PENDING',
      'SYSTEM_REVIEW',
      'Opt-in anterior sem evidência registrada; revisar antes de enviar.'
    FROM unverified
  `;

  console.log(`Contatos movidos para revisão: ${changed}`);
}

main()
  .catch((error) => {
    console.error('Falha ao revisar consentimentos antigos.', error.message);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
