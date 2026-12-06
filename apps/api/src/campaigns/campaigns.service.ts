import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { PrismaService } from '../prisma.service';
import { SendMessageJobData } from './campaigns.processor';
import { BillingService } from '../billing/billing.service';

export interface CreateCampaignDto {
  name: string;
  templateName?: string;
  channel?: 'WHATSAPP' | 'WHATSAPP_ASSISTED' | 'EMAIL';
  emailSubject?: string;
  messageBody?: string;
  scheduledAt?: string;
  contactIds?: string[];
  filterTags?: string[];
}

@Injectable()
export class CampaignsService {
  constructor(
    private readonly prisma: PrismaService,
    @InjectQueue('messages') private readonly messagesQueue: Queue,
    private readonly billingService: BillingService,
  ) {}

  async findAll(tenantId: string) {
    return this.prisma.campaign.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: { recipients: true },
        },
      },
    });
  }

  async findOne(tenantId: string, id: string) {
    const campaign = await this.prisma.campaign.findFirst({
      where: { id, tenantId },
      include: {
        recipients: {
          take: 200,
          orderBy: { createdAt: 'asc' },
          include: {
            contact: {
              select: { name: true, phone: true, email: true, consentStatus: true },
            },
          },
        },
      },
    });

    if (!campaign) throw new NotFoundException('Campanha não encontrada');
    return campaign;
  }

  async create(tenantId: string, dto: CreateCampaignDto) {
    const channel = dto.channel || 'WHATSAPP';
    const templateName =
      dto.templateName || (channel === 'EMAIL' ? 'email_promocional' : 'ola_boas_vindas');

    if (!dto.name || !dto.name.trim()) {
      throw new BadRequestException('Nome da campanha é obrigatório');
    }

    if (channel === 'EMAIL' && !dto.emailSubject?.trim()) {
      throw new BadRequestException('Assunto do e-mail é obrigatório para campanhas de e-mail');
    }

    let delayMs = 0;
    let scheduledDate: Date | null = null;
    if (dto.scheduledAt) {
      scheduledDate = new Date(dto.scheduledAt);
      if (Number.isNaN(scheduledDate.getTime())) {
        throw new BadRequestException('Data de agendamento inválida');
      }
      delayMs = Math.max(0, scheduledDate.getTime() - Date.now());
    }

    const contactsWhere: any = {
      tenantId,
      consentStatus: 'OPT_IN',
    };

    if (channel === 'EMAIL') {
      contactsWhere.email = { not: null };
    }

    if (dto.contactIds && dto.contactIds.length > 0) {
      contactsWhere.id = { in: dto.contactIds };
    } else if (dto.filterTags && dto.filterTags.length > 0) {
      contactsWhere.tags = { hasSome: dto.filterTags };
    }

    const eligibleContacts = await this.prisma.contact.findMany({
      where: contactsWhere,
    });

    if (eligibleContacts.length === 0) {
      throw new BadRequestException(
        channel === 'EMAIL'
          ? 'Nenhum contato com e-mail válido e opt-in ativo foi encontrado.'
          : 'Nenhum contato com opt-in ativo encontrado para esta campanha.',
      );
    }

    await this.billingService.assertQuota(tenantId, eligibleContacts.length);

    const campaign = await this.prisma.campaign.create({
      data: {
        tenantId,
        name: dto.name.trim(),
        channel,
        emailSubject: dto.emailSubject?.trim() || null,
        messageBody: dto.messageBody?.trim() || null,
        templateName,
        status: delayMs > 0 ? 'SCHEDULED' : 'PROCESSING',
        scheduledAt: scheduledDate,
        totalCount: eligibleContacts.length,
      },
    });

    await this.prisma.campaignRecipient.createMany({
      data: eligibleContacts.map((c) => ({
        campaignId: campaign.id,
        contactId: c.id,
        phone: c.phone,
        email: c.email || null,
        contactName: c.name,
        status: channel === 'WHATSAPP_ASSISTED' ? 'PENDING' : 'QUEUED',
      })),
    });

    if (channel === 'WHATSAPP_ASSISTED') {
      return {
        ...campaign,
        recipientsQueued: eligibleContacts.length,
      };
    }

    const recipients = await this.prisma.campaignRecipient.findMany({
      where: { campaignId: campaign.id },
      select: { id: true, contactId: true, phone: true, email: true, contactName: true },
    });

    // Cadência controlada por tenant para evitar rajadas na API da Meta
    const jobs = recipients.map((r, index) => ({
      name: 'send-message',
      data: {
        campaignId: campaign.id,
        recipientId: r.id,
        contactId: r.contactId,
        tenantId,
        phone: r.phone,
        email: r.email || undefined,
        contactName: r.contactName,
        templateName,
        channel,
        emailSubject: dto.emailSubject,
        messageBody: dto.messageBody,
      } as SendMessageJobData,
      opts: {
        jobId: `recipient_${r.id}`,
        delay: delayMs + index * 250,
        attempts: 3,
        backoff: { type: 'exponential', delay: 2000 },
        removeOnComplete: true,
      },
    }));

    await this.messagesQueue.addBulk(jobs);

    return {
      ...campaign,
      recipientsQueued: jobs.length,
    };
  }

  async markRecipientSent(tenantId: string, campaignId: string, recipientId: string) {
    const campaign = await this.prisma.campaign.findFirst({
      where: { id: campaignId, tenantId },
    });
    if (!campaign) {
      throw new NotFoundException('Campanha não encontrada');
    }

    const recipient = await this.prisma.campaignRecipient.findFirst({
      where: { id: recipientId, campaignId },
      include: { contact: true },
    });
    if (!recipient) {
      throw new NotFoundException('Destinatário não encontrado');
    }

    if (!recipient.contact || recipient.contact.consentStatus !== 'OPT_IN') {
      await this.prisma.campaignRecipient.update({
        where: { id: recipient.id },
        data: { status: 'FAILED', errorReason: 'Contato não possui opt-in ativo' },
      });
      throw new BadRequestException('Contato revogou o consentimento (Opt-Out).');
    }

    if (['SENT', 'DELIVERED', 'READ'].includes(recipient.status)) {
      return { recipient, alreadySent: true };
    }

    const updatedRecipient = await this.prisma.campaignRecipient.update({
      where: { id: recipient.id },
      data: {
        status: 'SENT',
        sentAt: new Date(),
        externalMessageId: `assisted_${Date.now()}`,
      },
    });

    await this.prisma.campaign.update({
      where: { id: campaignId },
      data: { sentCount: { increment: 1 } },
    });

    const pendingCount = await this.prisma.campaignRecipient.count({
      where: { campaignId, status: { in: ['PENDING', 'QUEUED'] } },
    });
    if (pendingCount === 0) {
      await this.prisma.campaign.update({
        where: { id: campaignId },
        data: { status: 'COMPLETED', completedAt: new Date() },
      });
    }

    return { recipient: updatedRecipient, completed: pendingCount === 0 };
  }

  async pause(tenantId: string, id: string) {
    const campaign = await this.findOne(tenantId, id);
    if (campaign.status === 'COMPLETED' || campaign.status === 'CANCELLED') {
      throw new BadRequestException('Esta campanha já foi finalizada ou cancelada.');
    }

    return this.prisma.campaign.update({
      where: { id: campaign.id },
      data: { status: 'PAUSED' },
    });
  }

  async cancel(tenantId: string, id: string) {
    const campaign = await this.findOne(tenantId, id);
    if (campaign.status === 'COMPLETED') {
      throw new BadRequestException('Campanha já concluída não pode ser cancelada.');
    }

    await this.prisma.campaignRecipient.updateMany({
      where: { campaignId: campaign.id, status: { in: ['PENDING', 'QUEUED'] } },
      data: { status: 'FAILED', errorReason: 'Campanha cancelada pelo usuário' },
    });

    return this.prisma.campaign.update({
      where: { id: campaign.id },
      data: { status: 'CANCELLED', completedAt: new Date() },
    });
  }

  async exportCsv(tenantId: string, id: string): Promise<string> {
    const campaign = await this.findOne(tenantId, id);
    const header = 'Nome,Telefone,Email,Status,EnviadoEm,EntregueEm,LidoEm,Erro';
    const rows = campaign.recipients.map((r) =>
      [
        `"${(r.contactName || '').replace(/"/g, '""')}"`,
        r.phone,
        r.email || '',
        r.status,
        r.sentAt ? r.sentAt.toISOString() : '',
        r.deliveredAt ? r.deliveredAt.toISOString() : '',
        r.readAt ? r.readAt.toISOString() : '',
        `"${(r.errorReason || '').replace(/"/g, '""')}"`,
      ].join(','),
    );
    return [header, ...rows].join('\n');
  }

  async getStats(tenantId: string) {
    const campaigns = await this.prisma.campaign.findMany({
      where: { tenantId },
      select: {
        totalCount: true,
        sentCount: true,
        deliveredCount: true,
        readCount: true,
        failedCount: true,
      },
    });

    return campaigns.reduce(
      (acc, c) => {
        acc.total += c.totalCount;
        acc.sent += c.sentCount;
        acc.delivered += c.deliveredCount;
        acc.read += c.readCount;
        acc.failed += c.failedCount;
        return acc;
      },
      { total: 0, sent: 0, delivered: 0, read: 0, failed: 0 },
    );
  }
}
