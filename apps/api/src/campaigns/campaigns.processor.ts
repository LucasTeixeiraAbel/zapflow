import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Logger } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { WhatsappService } from '../whatsapp/whatsapp.service';
import { EmailService } from '../email/email.service';

export interface SendMessageJobData {
  campaignId: string;
  recipientId: string;
  contactId: string;
  tenantId: string;
  phone: string;
  email?: string;
  contactName: string;
  templateName: string;
  channel?: 'WHATSAPP' | 'EMAIL';
  emailSubject?: string;
  messageBody?: string;
}

@Processor('messages', { concurrency: 5 })
export class CampaignsProcessor extends WorkerHost {
  private readonly logger = new Logger(CampaignsProcessor.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly whatsappService: WhatsappService,
    private readonly emailService: EmailService,
  ) {
    super();
  }

  async process(job: Job<SendMessageJobData>): Promise<any> {
    const {
      campaignId,
      recipientId,
      contactId,
      tenantId,
      phone,
      email,
      contactName,
      templateName,
      channel = 'WHATSAPP',
      emailSubject,
      messageBody,
    } = job.data;

    // 1. Verifica estado atual da campanha e idempotência do destinatário
    const [campaign, recipient, contact] = await Promise.all([
      this.prisma.campaign.findUnique({ where: { id: campaignId } }),
      this.prisma.campaignRecipient.findUnique({ where: { id: recipientId } }),
      this.prisma.contact.findUnique({ where: { id: contactId } }),
    ]);

    if (!campaign || campaign.status === 'CANCELLED' || campaign.status === 'PAUSED') {
      return { skipped: true, reason: campaign?.status || 'NOT_FOUND' };
    }

    if (recipient && ['SENT', 'DELIVERED', 'READ'].includes(recipient.status)) {
      return { skipped: true, reason: 'ALREADY_SENT' };
    }

    // 2. Revalidação de opt-out antes do disparo
    if (!contact || contact.consentStatus !== 'OPT_IN') {
      await this.prisma.campaignRecipient.update({
        where: { id: recipientId },
        data: {
          status: 'FAILED',
          errorReason: 'Cancelado: contato não possui opt-in ativo',
        },
      });
      await this.prisma.campaign.update({
        where: { id: campaignId },
        data: { failedCount: { increment: 1 } },
      });
      await this.checkCampaignCompletion(campaignId);
      return { cancelled: true, reason: 'OPT_OUT' };
    }

    try {
      let sendResult: { success: boolean; messageId: string; error?: string; retryable?: boolean };
      let isSimulated = false;

      if (channel === 'EMAIL') {
        const emailConn = await this.emailService.getConnection(tenantId);
        isSimulated = emailConn.provider === 'SIMULATED';

        const targetEmail = email || contact.email;
        if (!targetEmail) {
          throw new Error('Contato não possui e-mail cadastrado');
        }

        const safeBody =
          messageBody ||
          'Temos uma novidade preparada para você. Responda este e-mail se quiser saber mais.';
        const escapeHtml = (value: string) => value
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#39;');
        const escapedSubject = escapeHtml(emailSubject || 'Comunicado');
        const escapedName = escapeHtml(contactName);
        const escapedBody = escapeHtml(safeBody).replace(/\r?\n/g, '<br>');

        sendResult = await this.emailService.sendEmail(tenantId, {
          toEmail: targetEmail,
          recipientName: contactName,
          subject: emailSubject || 'Aviso importante',
          contactId,
          htmlContent: `
            <div style="font-family: Arial, sans-serif; padding: 24px; color: #1e293b; max-width: 600px; margin: 0 auto;">
              <h2 style="color: #059669; margin-top: 0;">${escapedSubject}</h2>
              <p>Olá, <strong>${escapedName}</strong>!</p>
              <p>${escapedBody}</p>
            </div>
          `,
        });
      } else {
        const waConn = await this.whatsappService.getConnection(tenantId);
        isSimulated = waConn.provider === 'SIMULATED';

        sendResult = await this.whatsappService.sendMessage(tenantId, {
          recipientPhone: phone,
          contactName,
          templateName,
        });
      }

      if (sendResult.success) {
        await this.prisma.campaignRecipient.update({
          where: { id: recipientId },
          data: {
            status: 'SENT',
            externalMessageId: sendResult.messageId,
            sentAt: new Date(),
          },
        });

        await this.prisma.campaign.update({
          where: { id: campaignId },
          data: {
            status: campaign.status === 'SCHEDULED' ? 'PROCESSING' : campaign.status,
            sentCount: { increment: 1 },
          },
        });

        if (isSimulated) {
          this.scheduleSimulatedFeedback(recipientId, campaignId);
        }

        await this.checkCampaignCompletion(campaignId);
        return { success: true, messageId: sendResult.messageId };
      }

      // Se o erro for temporário (ex.: rate limit) e ainda houver tentativas no BullMQ, relança para retry com backoff
      if (sendResult.retryable && job.attemptsMade + 1 < (job.opts.attempts || 1)) {
        throw new Error(sendResult.error || 'Erro temporário no envio');
      }

      await this.prisma.campaignRecipient.update({
        where: { id: recipientId },
        data: {
          status: 'FAILED',
          errorReason: sendResult.error || 'Falha ao enviar mensagem',
        },
      });

      await this.prisma.campaign.update({
        where: { id: campaignId },
        data: { failedCount: { increment: 1 } },
      });

      await this.checkCampaignCompletion(campaignId);
      return { success: false, error: sendResult.error };
    } catch (err: any) {
      this.logger.error(`Erro ao disparar para ${phone || email}: ${err.message}`);
      if (job.attemptsMade + 1 >= (job.opts.attempts || 1)) {
        await this.prisma.campaignRecipient.update({
          where: { id: recipientId },
          data: {
            status: 'FAILED',
            errorReason: err.message,
          },
        });
        await this.prisma.campaign.update({
          where: { id: campaignId },
          data: { failedCount: { increment: 1 } },
        });
        await this.checkCampaignCompletion(campaignId);
      }
      throw err;
    }
  }

  private scheduleSimulatedFeedback(recipientId: string, campaignId: string) {
    const deliveryDelay = 1500 + Math.random() * 1500;
    setTimeout(async () => {
      try {
        await this.prisma.campaignRecipient.update({
          where: { id: recipientId },
          data: { status: 'DELIVERED', deliveredAt: new Date() },
        });
        await this.prisma.campaign.update({
          where: { id: campaignId },
          data: { deliveredCount: { increment: 1 } },
        });
      } catch {}
    }, deliveryDelay);

    if (Math.random() > 0.25) {
      const readDelay = 4000 + Math.random() * 3500;
      setTimeout(async () => {
        try {
          await this.prisma.campaignRecipient.update({
            where: { id: recipientId },
            data: { status: 'READ', readAt: new Date() },
          });
          await this.prisma.campaign.update({
            where: { id: campaignId },
            data: { readCount: { increment: 1 } },
          });
        } catch {}
      }, readDelay);
    }
  }

  private async checkCampaignCompletion(campaignId: string) {
    const pendingCount = await this.prisma.campaignRecipient.count({
      where: {
        campaignId,
        status: { in: ['PENDING', 'QUEUED'] },
      },
    });

    if (pendingCount === 0) {
      await this.prisma.campaign.update({
        where: { id: campaignId },
        data: {
          status: 'COMPLETED',
          completedAt: new Date(),
        },
      });
    }
  }
}
