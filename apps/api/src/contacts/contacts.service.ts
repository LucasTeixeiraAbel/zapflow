import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { parse } from 'csv-parse/sync';
import {
  createContactSchema,
  updateContactSchema,
  normalizeBrPhone,
  type CreateContactInput,
  type UpdateContactInput,
} from '@zapflow/shared';

export type CreateContactDto = CreateContactInput;
export type UpdateContactDto = UpdateContactInput;

@Injectable()
export class ContactsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(tenantId: string, search?: string) {
    return this.prisma.contact.findMany({
      where: {
        tenantId,
        ...(search
          ? {
              OR: [
                { name: { contains: search, mode: 'insensitive' } },
                { phone: { contains: search } },
              ],
            }
          : {}),
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(tenantId: string, id: string) {
    const contact = await this.prisma.contact.findFirst({
      where: { id, tenantId },
    });
    if (!contact) throw new NotFoundException('Contato não encontrado');
    return contact;
  }

  async create(tenantId: string, rawDto: unknown) {
    const parsed = createContactSchema.safeParse(rawDto);
    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message || 'Dados do contato inválidos';
      throw new BadRequestException(firstError);
    }

    const dto = parsed.data;
    if (dto.consentStatus === 'OPT_IN' && !dto.consentEvidence) {
      throw new BadRequestException('Descreva onde está registrado o consentimento antes de ativar o opt-in.');
    }

    const contact = await this.prisma.contact.upsert({
      where: {
        tenantId_phone: {
          tenantId,
          phone: dto.phone,
        },
      },
      update: {
        name: dto.name,
        email: dto.email ?? null,
        tags: dto.tags ?? [],
        ...(dto.consentStatus ? { consentStatus: dto.consentStatus } : {}),
        ...(dto.consentStatus === 'OPT_IN'
          ? { consentSource: 'MANUAL', consentAt: new Date(), suppressionReason: null }
          : {}),
        ...(dto.consentStatus === 'OPT_OUT'
          ? { consentSource: 'MANUAL', consentAt: new Date(), suppressionReason: 'Marcado como descadastrado no painel' }
          : {}),
      },
      create: {
        tenantId,
        name: dto.name,
        phone: dto.phone,
        email: dto.email ?? null,
        tags: dto.tags ?? [],
        consentStatus: dto.consentStatus ?? 'PENDING',
        consentSource: 'MANUAL',
        consentAt: dto.consentStatus === 'OPT_IN' ? new Date() : null,
      },
    });

    await this.prisma.consentLog?.create?.({
      data: {
        tenantId,
        contactId: contact.id,
        status: contact.consentStatus,
        source: 'MANUAL',
        consentText: dto.consentStatus === 'OPT_IN'
          ? dto.consentEvidence!
          : 'Contato cadastrado manualmente; consentimento ainda não confirmado.',
      },
    });

    return contact;
  }

  async update(tenantId: string, id: string, rawDto: unknown) {
    const existing = await this.findOne(tenantId, id);

    const parsed = updateContactSchema.safeParse(rawDto);
    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message || 'Dados de atualização inválidos';
      throw new BadRequestException(firstError);
    }

    const dto = parsed.data;
    if (dto.consentStatus === 'OPT_IN' && existing.consentStatus !== 'OPT_IN' && !dto.consentEvidence) {
      throw new BadRequestException('Descreva onde está registrado o consentimento antes de ativar o opt-in.');
    }
    const updateData: Record<string, unknown> = {};
    if (dto.name !== undefined) updateData.name = dto.name;
    if (dto.phone !== undefined) updateData.phone = dto.phone;
    if (dto.email !== undefined) updateData.email = dto.email;
    if (dto.tags !== undefined) updateData.tags = dto.tags;
    if (dto.consentStatus !== undefined && dto.consentStatus !== existing.consentStatus) {
      updateData.consentStatus = dto.consentStatus;
      updateData.consentSource = 'MANUAL';
      updateData.consentAt = dto.consentStatus === 'PENDING' ? null : new Date();
      updateData.suppressionReason = dto.consentStatus === 'OPT_OUT' ? 'Marcado como descadastrado no painel' : null;
    }

    const updated = await this.prisma.contact.update({
      where: { id },
      data: updateData,
    });
    if (dto.consentStatus !== undefined && dto.consentStatus !== existing.consentStatus) {
      await this.prisma.consentLog?.create?.({
        data: {
          tenantId,
          contactId: id,
          status: dto.consentStatus,
          source: 'MANUAL',
          consentText: dto.consentStatus === 'OPT_IN'
            ? dto.consentEvidence
            : dto.consentStatus === 'OPT_OUT'
              ? 'Descadastramento registrado pelo operador.'
              : 'Consentimento redefinido como pendente.',
        },
      });
    }
    return updated;
  }

  async delete(tenantId: string, id: string) {
    await this.findOne(tenantId, id);
    const deleted = await this.prisma.contact.delete({
      where: { id },
    });
    await this.prisma.auditLog?.create?.({
      data: {
        tenantId,
        action: 'CONTACT_DELETED',
        targetType: 'Contact',
        targetId: id,
      },
    });
    return deleted;
  }

  async exportContactData(tenantId: string, id: string) {
    const contact = await this.findOne(tenantId, id);
    const consentLogs = await this.prisma.consentLog.findMany({
      where: { tenantId, contactId: id },
      orderBy: { createdAt: 'desc' },
    });
    await this.prisma.auditLog?.create?.({
      data: {
        tenantId,
        action: 'CONTACT_DATA_EXPORTED',
        targetType: 'Contact',
        targetId: id,
      },
    });
    return { contact, consentLogs, exportedAt: new Date().toISOString() };
  }

  async toggleConsent(tenantId: string, id: string, consentStatus: 'OPT_IN' | 'OPT_OUT', consentEvidence?: string) {
    if (consentStatus === 'OPT_IN' && (consentEvidence?.trim().length || 0) < 5) {
      throw new BadRequestException('Descreva onde está registrado o consentimento antes de ativar o opt-in.');
    }
    await this.findOne(tenantId, id);
    const updated = await this.prisma.contact.update({
      where: { id },
      data: {
        consentStatus,
        consentSource: 'MANUAL',
        consentAt: new Date(),
        suppressionReason:
          consentStatus === 'OPT_OUT' ? 'Solicitado pelo usuário / descadastramento' : null,
      },
    });
    await this.prisma.consentLog?.create?.({
      data: {
        tenantId,
        contactId: id,
        status: consentStatus,
        source: 'MANUAL',
        consentText: consentStatus === 'OPT_IN'
          ? consentEvidence!.trim()
          : 'Descadastramento registrado pelo operador.',
      },
    });
    return updated;
  }

  async importCsv(tenantId: string, fileBuffer: Buffer) {
    let records: Record<string, string>[] = [];
    try {
      records = parse(fileBuffer, {
        columns: true,
        skip_empty_lines: true,
        trim: true,
      });
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'formato inválido';
      throw new BadRequestException('Erro ao processar arquivo CSV: ' + msg);
    }

    const seenPhones = new Set<string>();
    const results = {
      total: records.length,
      imported: 0,
      invalidCount: 0,
      duplicateCount: 0,
      summary: '',
      errors: [] as { row: number; phone?: string; reason: string }[],
    };

    for (let i = 0; i < records.length; i++) {
      const record = records[i];
      const rowNumber = i + 2; // Linha 1 é o cabeçalho do CSV
      try {
        const rawPhone =
          record.phone || record.telefone || record.celular || record.whatsapp || '';
        const name = (record.name || record.nome || `Contato ${i + 1}`).trim();

        if (!rawPhone) {
          throw new Error('Telefone ausente');
        }

        const phone = normalizeBrPhone(rawPhone);
        if (!phone) {
          throw new Error(`Telefone inválido: "${rawPhone}"`);
        }

        if (seenPhones.has(phone)) {
          results.duplicateCount++;
          results.errors.push({
            row: rowNumber,
            phone: rawPhone,
            reason: 'Telefone duplicado neste CSV após normalização',
          });
          continue;
        }
        seenPhones.add(phone);

        const tags = record.tags
          ? record.tags
              .split(';')
              .map((t: string) => t.trim())
              .filter(Boolean)
          : [];

        await this.prisma.contact.upsert({
          where: {
            tenantId_phone: {
              tenantId,
              phone,
            },
          },
          update: {
            name,
            tags,
          },
          create: {
            tenantId,
            name,
            phone,
            email: record.email ? record.email.trim() : null,
            tags,
            consentStatus: 'PENDING',
            consentSource: 'CSV_IMPORT',
            consentAt: null,
          },
        });
        results.imported++;
      } catch (err: unknown) {
        results.invalidCount++;
        results.errors.push({
          row: rowNumber,
          phone: record.phone || record.telefone || record.celular || record.whatsapp,
          reason: err instanceof Error ? err.message : 'Erro desconhecido',
        });
      }
    }

    const invalidRows = results.errors.map((e) => e.row);
    const totalRejected = results.errors.length;
    results.summary =
      totalRejected > 0
        ? `${results.imported} importados, ${totalRejected} inválidos/duplicados (linhas ${invalidRows.join(', ')})`
        : `${results.imported} importados, 0 inválidos`;

    return results;
  }
}
