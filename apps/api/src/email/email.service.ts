import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { createHmac } from 'crypto';
import { PrismaService } from '../prisma.service';
import { decryptSecret, encryptSecret } from '../common/crypto.util';

export interface SendEmailPayload {
  toEmail: string;
  recipientName: string;
  subject: string;
  htmlContent: string;
  contactId?: string;
}

export interface EmailSendResult {
  success: boolean;
  messageId: string;
  error?: string;
}

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);

  constructor(private readonly prisma: PrismaService) {}

  private sanitizeConnection(connection: any) {
    return {
      id: connection.id,
      tenantId: connection.tenantId,
      provider: connection.provider,
      senderEmail: connection.senderEmail,
      senderName: connection.senderName,
      status: connection.status,
      hasApiKey: Boolean(connection.apiKeyEncrypted),
      createdAt: connection.createdAt,
      updatedAt: connection.updatedAt,
    };
  }

  async getConnection(tenantId: string) {
    let connection = await this.prisma.emailConnection.findFirst({
      where: { tenantId },
    });

    if (!connection) {
      connection = await this.prisma.emailConnection.create({
        data: {
          tenantId,
          provider: 'SIMULATED',
          status: 'CONNECTED',
          senderEmail: 'contato@zapflow.io',
          senderName: 'ZapFlow Campanhas',
        },
      });
    }

    return this.sanitizeConnection(connection);
  }

  async updateConnection(
    tenantId: string,
    dto: {
      provider: 'SIMULATED' | 'BREVO';
      senderEmail?: string;
      senderName?: string;
      apiKey?: string;
    },
  ) {
    const current = await this.getConnection(tenantId);
    const encryptedKey =
      dto.apiKey && dto.apiKey.trim().length > 0
        ? encryptSecret(dto.apiKey.trim())
        : undefined;

    const updated = await this.prisma.emailConnection.update({
      where: { id: current.id },
      data: {
        provider: dto.provider,
        senderEmail: dto.senderEmail?.trim() || current.senderEmail,
        senderName: dto.senderName?.trim() || current.senderName,
        ...(encryptedKey !== undefined ? { apiKeyEncrypted: encryptedKey } : {}),
        status: 'CONNECTED',
      },
    });

    return this.sanitizeConnection(updated);
  }

  buildUnsubscribeUrl(contactId: string): string {
    const apiBase = process.env.API_PUBLIC_URL || 'http://localhost:3000';
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error('JWT_SECRET deve estar configurada para gerar links de descadastro.');
    }
    const sig = createHmac('sha256', secret).update(contactId).digest('hex');
    return `${apiBase}/webhooks/unsubscribe?contactId=${encodeURIComponent(contactId)}&sig=${sig}`;
  }

  async sendEmail(tenantId: string, payload: SendEmailPayload): Promise<EmailSendResult> {
    const connection = await this.prisma.emailConnection.findFirst({
      where: { tenantId },
    });

    if (!connection || connection.provider === 'SIMULATED') {
      return this.sendSimulated(payload);
    }
    return this.sendBrevo(tenantId, connection, payload);
  }

  private async sendSimulated(payload: SendEmailPayload): Promise<EmailSendResult> {
    await new Promise((r) => setTimeout(r, 40));
    const messageId = `email_sim_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    this.logger.log(
      `[SIMULATED EMAIL] Enviado para ${payload.toEmail} (${payload.recipientName}) - Assunto: "${payload.subject}"`,
    );
    return {
      success: true,
      messageId,
    };
  }

  private async sendBrevo(
    tenantId: string,
    connection: any,
    payload: SendEmailPayload,
  ): Promise<EmailSendResult> {
    const apiKey = decryptSecret(connection.apiKeyEncrypted);
    if (!apiKey) {
      throw new BadRequestException('Chave de API do Brevo não configurada');
    }

    const senderEmail = connection.senderEmail || 'contato@zapflow.io';
    const senderName = connection.senderName || 'ZapFlow';
    const unsubscribeUrl = payload.contactId ? this.buildUnsubscribeUrl(payload.contactId) : null;

    const footerHtml = unsubscribeUrl
      ? `<p style="font-size:12px;color:#64748b;margin-top:24px;text-align:center;">Se não quiser mais receber nossos avisos, <a href="${unsubscribeUrl}" style="color:#059669;">clique aqui para sair da lista</a>.</p>`
      : '';

    try {
      this.logger.log(`[BREVO EMAIL] Enviando para ${payload.toEmail} via Brevo API v3`);

      const res = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'api-key': apiKey,
        },
        body: JSON.stringify({
          sender: { name: senderName, email: senderEmail },
          to: [{ email: payload.toEmail, name: payload.recipientName }],
          subject: payload.subject,
          htmlContent: `${payload.htmlContent}${footerHtml}`,
          ...(unsubscribeUrl
            ? {
                headers: {
                  'List-Unsubscribe': `<${unsubscribeUrl}>`,
                  'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
                  'X-Mailin-custom': `zapflowTenantId=${tenantId}|zapflowContactId=${payload.contactId}`,
                },
              }
            : {}),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        this.logger.error(`[BREVO EMAIL] Erro: ${JSON.stringify(data)}`);
        return {
          success: false,
          messageId: '',
          error: data.message || 'Falha no envio via Brevo',
        };
      }

      return {
        success: true,
        messageId: data.messageId || 'brevo_' + Date.now(),
      };
    } catch (err: any) {
      this.logger.error(`Exceção ao chamar Brevo API: ${err.message}`);
      return {
        success: false,
        messageId: '',
        error: err.message,
      };
    }
  }
}
