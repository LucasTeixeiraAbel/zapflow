/**
 * Script de migração para normalizar telefones existentes no banco (E.164 sem "+")
 * e marcar contatos inválidos como OPT_OUT para não entrarem em campanhas.
 *
 * Uso:
 *   Dry-run (apenas simula e exibe o relatório):
 *     npx ts-node prisma/scripts/normalize-phones.ts
 *
 *   Aplicar alterações no banco (somente após aprovação):
 *     npx ts-node prisma/scripts/normalize-phones.ts --apply
 */
import { PrismaClient } from '@prisma/client';
import { normalizeBrPhone } from '@zapflow/shared';

const prisma = new PrismaClient();
const applyChanges = process.argv.includes('--apply');

async function main() {
  const contacts = await prisma.contact.findMany({
    orderBy: { createdAt: 'asc' },
  });

  let alreadyOk = 0;
  let normalizedCount = 0;
  let invalidatedCount = 0;
  let duplicateConflicts = 0;

  for (const contact of contacts) {
    const normalized = normalizeBrPhone(contact.phone);

    if (!normalized) {
      invalidatedCount++;
      console.log(
        `[INVÁLIDO] id=${contact.id} phone="${contact.phone}" -> marcar OPT_OUT`,
      );
      if (applyChanges) {
        await prisma.contact.update({
          where: { id: contact.id },
          data: {
            consentStatus: 'OPT_OUT',
            suppressionReason: 'Telefone inválido na higienização (T1)',
          },
        });
      }
      continue;
    }

    if (contact.phone === normalized) {
      alreadyOk++;
      continue;
    }

    const existingTarget = await prisma.contact.findUnique({
      where: {
        tenantId_phone: {
          tenantId: contact.tenantId,
          phone: normalized,
        },
      },
    });

    if (existingTarget && existingTarget.id !== contact.id) {
      duplicateConflicts++;
      console.log(
        `[DUPLICADO] id=${contact.id} phone="${contact.phone}" conflita com id=${existingTarget.id} (${normalized}) -> marcar OPT_OUT`,
      );
      if (applyChanges) {
        await prisma.contact.update({
          where: { id: contact.id },
          data: {
            consentStatus: 'OPT_OUT',
            suppressionReason: 'Contato duplicado após normalização de telefone (T1)',
          },
        });
      }
      continue;
    }

    normalizedCount++;
    console.log(`[NORMALIZAR] id=${contact.id} "${contact.phone}" -> "${normalized}"`);
    if (applyChanges) {
      await prisma.contact.update({
        where: { id: contact.id },
        data: { phone: normalized },
      });
    }
  }

  console.log('\n--- Resumo ---');
  console.log(`Modo: ${applyChanges ? 'APLICADO' : 'DRY-RUN (sem alterações)'}`);
  console.log(`Total analisado: ${contacts.length}`);
  console.log(`Já normalizados: ${alreadyOk}`);
  console.log(`Normalizados: ${normalizedCount}`);
  console.log(`Inválidos marcados como OPT_OUT: ${invalidatedCount}`);
  console.log(`Duplicados marcados como OPT_OUT: ${duplicateConflicts}`);
}

main()
  .catch((err) => {
    console.error('Erro na migração:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
