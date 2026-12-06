import {
  Injectable,
  Logger,
  BadRequestException,
} from '@nestjs/common';
import { createHmac, timingSafeEqual } from 'crypto';
import { normalizeBrPhone } from '@zapflow/shared';
import { PrismaService } from '../prisma.service';
import { decryptSecret, encryptSecret } from '../common/crypto.util';

export interface SendMessagePayload {
  recipientPhone: string;
  contactName: string;
  templateName: string;
  variables?: Record<string, string>;
}

export interface SendResult {
  success: boolean;
  messageId: string;
  error?: string;
  retryable?: boolean;
}

export interface TemplateDefinition {
  id: string;
  name: string;
  category: 'MARKETING' | 'UTILITY';
  language: string;
  body: string;
  exampleVariables: string[];
}

export const SYSTEM_TEMPLATES: TemplateDefinition[] = [
  {
    id: 'ola_boas_vindas',
    name: 'Boas-Vindas ZapFlow',
    category: 'MARKETING',
    language: 'pt_BR',
    body: 'Olá {{1}}! Seja muito bem-vindo(a). Qualquer dúvida, responda a esta mensagem. Para cancelar o recebimento, envie SAIR.',
    exampleVariables: ['Nome do Cliente'],
  },
  {
    id: 'promocao_exclusiva',
    name: 'Oferta Especial',
    category: 'MARKETING',
    language: 'pt_BR',
    body: 'Olá {{1}}! Preparamos uma condição especial para você hoje: {{2}}. Responda SAIR para descadastrar.',
    exampleVariables: ['Nome do Cliente', '20% OFF no corte'],
  },
  {
    id: 'lembrete_agendamento',
    name: 'Lembrete de Horário',
    category: 'UTILITY',
    language: 'pt_BR',
    body: 'Olá {{1}}, este é um lembrete do seu horário marcado para {{2}}. Responda SIM para confirmar.',
    exampleVariables: ['Nome do Cliente', 'Amanhã às 14:00'],
  },
  {
    id: 'retorno_orcamento',
    name: 'Acompanhamento de Orçamento',
    category: 'UTILITY',
    language: 'pt_BR',
    body: 'Olá {{1}}! Passando para saber se ficou alguma dúvida sobre o orçamento que enviamos ({{2}}).',
    exampleVariables: ['Nome do Cliente', 'Serviço solicitado'],
  },
];

const OPT_OUT_KEYWORDS = new Set(['SAIR', 'PARAR', 'CANCELAR', 'STOP', 'UNSUBSCRIBE']);

const META_ERROR_MESSAGES: Record<number, { message: string; retryable: boolean }> = {
  4: { message: 'Limite de requisições da Meta atingido. Tentando novamente com atraso.', retryable: true },
  130429: { message: 'Limite de taxa (rate limit) da WhatsApp Cloud API atingido.', retryable: true },
  131026: { message: 'Número sem WhatsApp ativo ou indisponível no momento.', retryable: false },
  131047: { message: 'Janela de 24h encerrada. Use um template aprovado pela Meta.', retryable: false },
  132000: { message: 'Quantidade de variáveis não confere com o template aprovado.', retryable: false },
  132001: { message: 'Template não encontrado ou ainda não aprovado pela Meta.', retryable: false },
  131056: { message: 'Limite de envios para o mesmo destinatário em curto prazo.', retryable: true },
};

const STATUS_ORDER: Record<string, number> = {
  PENDING: 0,
  QUEUED: 1,
  SENT: 2,
  DELIVERED: 3,
  READ: 4,
  FAILED: 5,
};

@Injectable()
export class WhatsappService {
  private readonly logger = new Logger(WhatsappService.name);
  private readonly graphVersion = process.env.META_GRAPH_API_VERSION || 'v21.0';

  constructor(private readonly prisma: PrismaService) {}

  getAvailableTemplates(): TemplateDefinition[] {
    return SYSTEM_TEMPLATES;
  }

  private sanitizeConnection(connection: any) {
    return {
      id: connection.id,
      tenantId: connection.tenantId,
      phoneNumberId: connection.phoneNumberId,
      wabaId: connection.wabaId,
      displayPhoneNumber: connection.displayPhoneNumber,
      displayName: connection.displayName,
      provider: connection.provider,
      status: connection.status,
      qualityRating: connection.qualityRating,
      hasAccessToken: Boolean(connection.accessTokenEncrypted),
      evolutionBaseUrl: connection.evolutionBaseUrl,
      evolutionInstance: connection.evolutionInstance,
      hasEvolutionApiKey: Boolean(connection.evolutionApiKeyEncrypted),
      evolutionWebhookUrl:
        connection.provider === 'EVOLUTION_API' && connection.evolutionInstance && process.env.API_PUBLIC_URL && process.env.ENCRYPTION_KEY
          ? this.getEvolutionWebhookUrl(connection.tenantId, connection.evolutionInstance)
          : undefined,
      createdAt: connection.createdAt,
      updatedAt: connection.updatedAt,
    };
  }

  async getConnection(tenantId: string) {
    let connection = await this.prisma.whatsAppConnection.findFirst({
      where: { tenantId },
    });

    if (!connection) {
      connection = await this.prisma.whatsAppConnection.create({
        data: {
          tenantId,
          provider: 'SIMULATED',
          status: 'CONNECTED',
          displayName: 'WhatsApp Simulado (Testes)',
          displayPhoneNumber: '5511999990000',
          qualityRating: 'GREEN',
        },
      });
    }

    return this.sanitizeConnection(connection);
  }

  async updateConnection(
    tenantId: string,
    dto: {
      provider: 'SIMULATED' | 'CLOUD_API' | 'EVOLUTION_API';
      phoneNumberId?: string;
      wabaId?: string;
      displayPhoneNumber?: string;
      displayName?: string;
      accessToken?: string;
      evolutionBaseUrl?: string;
      evolutionInstance?: string;
      evolutionApiKey?: string;
    },
  ) {
    if (!['SIMULATED', 'CLOUD_API', 'EVOLUTION_API'].includes(dto.provider)) {
      throw new BadRequestException(
        'Provedor inválido. Apenas SIMULATED (testes) e CLOUD_API (oficial Meta) são suportados.',
      );
    }

    const current = await this.prisma.whatsAppConnection.findFirst({ where: { tenantId } });

    if (dto.provider === 'CLOUD_API') {
      const hasToken = Boolean(dto.accessToken?.trim() || current?.accessTokenEncrypted);
      const hasPhoneId = Boolean(dto.phoneNumberId?.trim() || current?.phoneNumberId);
      if (!hasToken || !hasPhoneId) {
        throw new BadRequestException(
          'Para usar a WhatsApp Cloud API oficial, informe o Phone Number ID e o Access Token.',
        );
      }
    }

    if (dto.provider === 'EVOLUTION_API') {
      const baseUrl = dto.evolutionBaseUrl?.trim() || current?.evolutionBaseUrl;
      const instance = dto.evolutionInstance?.trim() || current?.evolutionInstance;
      const apiKey = dto.evolutionApiKey?.trim() || decryptSecret(current?.evolutionApiKeyEncrypted);
      const hasApiKey = Boolean(apiKey);
      if (!baseUrl || !instance || !hasApiKey) {
        throw new BadRequestException('Informe URL base, nome da instância e chave da Evolution API.');
      }
      this.validateEvolutionBaseUrl(baseUrl);
      const duplicate = await this.prisma.whatsAppConnection.findFirst({
        where: { provider: 'EVOLUTION_API', evolutionInstance: instance, tenantId: { not: tenantId } },
        select: { id: true },
      });
      if (duplicate) throw new BadRequestException('Esta instância Evolution já está vinculada a outra organização.');
      await this.configureEvolutionWebhook(tenantId, instance, baseUrl, apiKey);
    }

    const existing = current ? this.sanitizeConnection(current) : await this.getConnection(tenantId);
    const encryptedToken =
      dto.accessToken && dto.accessToken.trim().length > 0
        ? encryptSecret(dto.accessToken.trim())
        : undefined;
    const encryptedEvolutionKey = dto.evolutionApiKey?.trim()
      ? encryptSecret(dto.evolutionApiKey.trim())
      : undefined;

    const updated = await this.prisma.whatsAppConnection.update({
      where: { id: existing.id },
      data: {
        provider: dto.provider,
        phoneNumberId:
          dto.phoneNumberId !== undefined ? dto.phoneNumberId.trim() : existing.phoneNumberId,
        wabaId: dto.wabaId !== undefined ? dto.wabaId.trim() : existing.wabaId,
        displayPhoneNumber: dto.displayPhoneNumber?.trim() || existing.displayPhoneNumber,
        displayName: dto.displayName?.trim() || existing.displayName,
        ...(encryptedToken !== undefined ? { accessTokenEncrypted: encryptedToken } : {}),
        ...(dto.evolutionBaseUrl !== undefined ? { evolutionBaseUrl: dto.evolutionBaseUrl.trim() } : {}),
        ...(dto.evolutionInstance !== undefined ? { evolutionInstance: dto.evolutionInstance.trim() } : {}),
        ...(encryptedEvolutionKey !== undefined ? { evolutionApiKeyEncrypted: encryptedEvolutionKey } : {}),
        status: 'CONNECTED',
      },
    });

    return this.sanitizeConnection(updated);
  }

  async listMetaTemplates(tenantId: string) {
    const connection = await this.prisma.whatsAppConnection.findFirst({ where: { tenantId } });
    if (!connection || connection.provider !== 'CLOUD_API') {
      return { source: 'SYSTEM', templates: SYSTEM_TEMPLATES };
    }

    const token = decryptSecret(connection.accessTokenEncrypted);
    if (!connection.wabaId || !token) {
      throw new BadRequestException('Configure o WABA ID e o Access Token para consultar templates na Meta.');
    }

    const url = `https://graph.facebook.com/${this.graphVersion}/${connection.wabaId}/message_templates?limit=50`;
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (!res.ok) {
      throw new BadRequestException(data?.error?.message || 'Erro ao buscar templates na Meta.');
    }

    return { source: 'META', templates: data.data || [] };
  }

  async createMetaTemplate(
    tenantId: string,
    dto: {
      name: string;
      language?: string;
      category: 'MARKETING' | 'UTILITY';
      bodyText: string;
      exampleValues?: string[];
    },
  ) {
    const connection = await this.prisma.whatsAppConnection.findFirst({ where: { tenantId } });
    if (!connection || connection.provider !== 'CLOUD_API') {
      throw new BadRequestException('Conecte a WhatsApp Cloud API antes de cadastrar templates na Meta.');
    }

    const token = decryptSecret(connection.accessTokenEncrypted);
    if (!connection.wabaId || !token) {
      throw new BadRequestException('WABA ID e Access Token são obrigatórios.');
    }

    const cleanName = dto.name
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, '_')
      .replace(/_+/g, '_');

    const bodyComponent: any = {
      type: 'BODY',
      text: dto.bodyText,
    };
    if (dto.exampleValues && dto.exampleValues.length > 0) {
      bodyComponent.example = { body_text: [dto.exampleValues] };
    }

    const url = `https://graph.facebook.com/${this.graphVersion}/${connection.wabaId}/message_templates`;
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: cleanName,
        language: dto.language || 'pt_BR',
        category: dto.category || 'MARKETING',
        allow_category_change: true,
        components: [bodyComponent],
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new BadRequestException(data?.error?.message || 'Erro ao cadastrar template na Meta.');
    }

    return data;
  }

  async sendMessage(tenantId: string, payload: SendMessagePayload): Promise<SendResult> {
    const connection = await this.prisma.whatsAppConnection.findFirst({
      where: { tenantId },
    });

    if (!connection || connection.provider === 'SIMULATED') {
      return this.sendSimulated(payload);
    }

    if (connection.provider === 'CLOUD_API') {
      return this.sendCloudApi(connection, payload);
    }
    if (connection.provider === 'EVOLUTION_API') {
      return this.sendEvolutionApi(connection, payload);
    }

    return {
      success: false,
      messageId: '',
      retryable: false,
      error: 'Provedor não suportado para envio. Configure a WhatsApp Cloud API oficial.',
    };
  }

  private validateEvolutionBaseUrl(value: string): URL {
    let url: URL;
    try {
      url = new URL(value);
    } catch {
      throw new BadRequestException('Informe uma URL válida para a Evolution API.');
    }
    const host = url.hostname.toLowerCase();
    const privateIpv4 = /^(10\.|127\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host);
    const ipLiteral = /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.startsWith('[');
    if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash || host === 'localhost' || host.endsWith('.localhost') || privateIpv4 || ipLiteral) {
      throw new BadRequestException('A URL da Evolution API deve usar HTTPS e um host público.');
    }
    return url;
  }

  private getEvolutionWebhookUrl(tenantId: string, instance: string): string {
    const apiUrl = process.env.API_PUBLIC_URL?.replace(/\/+$/, '');
    const signingKey = process.env.ENCRYPTION_KEY;
    if (!apiUrl || !signingKey) {
      throw new BadRequestException('Configure API_PUBLIC_URL e ENCRYPTION_KEY para ativar o webhook Evolution.');
    }
    const base = new URL(apiUrl);
    if (process.env.NODE_ENV === 'production' && base.protocol !== 'https:') {
      throw new BadRequestException('API_PUBLIC_URL deve usar HTTPS em produção.');
    }
    const signature = createHmac('sha256', signingKey).update(`${tenantId}:${instance}`).digest('hex');
    return `${apiUrl}/webhooks/evolution/${encodeURIComponent(tenantId)}/${encodeURIComponent(instance)}/${signature}`;
  }

  private async configureEvolutionWebhook(
    tenantId: string,
    instance: string,
    baseUrl: string,
    apiKey: string,
  ) {
    const webhookUrl = this.getEvolutionWebhookUrl(tenantId, instance);
    const base = this.validateEvolutionBaseUrl(baseUrl).toString().replace(/\/$/, '');
    try {
      const response = await fetch(`${base}/webhook/set/${encodeURIComponent(instance)}`, {
        method: 'POST',
        headers: { apikey: apiKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          enabled: true,
          url: webhookUrl,
          webhookByEvents: false,
          webhookBase64: false,
          events: ['MESSAGES_UPSERT'],
        }),
        signal: AbortSignal.timeout(10000),
        redirect: 'error',
      });
      if (!response.ok) {
        throw new BadRequestException(`Evolution API não aceitou o webhook (HTTP ${response.status}).`);
      }
    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      throw new BadRequestException('Não foi possível configurar o webhook de opt-out na Evolution API.');
    }
  }

  async testEvolutionConnection(tenantId: string) {
    const connection = await this.prisma.whatsAppConnection.findFirst({ where: { tenantId } });
    if (!connection || connection.provider !== 'EVOLUTION_API') {
      throw new BadRequestException('Salve a Evolution API como provedor ativo antes de testar.');
    }
    const apiKey = decryptSecret(connection.evolutionApiKeyEncrypted);
    if (!connection.evolutionBaseUrl || !connection.evolutionInstance || !apiKey) {
      throw new BadRequestException('Configuração da Evolution API incompleta.');
    }
    const baseUrl = this.validateEvolutionBaseUrl(connection.evolutionBaseUrl).toString().replace(/\/$/, '');
    try {
      const response = await fetch(`${baseUrl}/instance/connectionState/${encodeURIComponent(connection.evolutionInstance)}`, {
        headers: { apikey: apiKey },
        signal: AbortSignal.timeout(10000),
        redirect: 'error',
      });
      if (!response.ok) return { success: false, error: `Evolution API respondeu HTTP ${response.status}.` };
      const data: any = await response.json();
      const state = String(data?.instance?.state || data?.state || 'unknown');
      return { success: state === 'open', state, error: state === 'open' ? undefined : 'A instância não está conectada.' };
    } catch {
      return { success: false, error: 'Não foi possível conectar à Evolution API. Verifique URL, instância e rede.' };
    }
  }

  private async sendEvolutionApi(connection: any, payload: SendMessagePayload): Promise<SendResult> {
    const apiKey = decryptSecret(connection.evolutionApiKeyEncrypted);
    if (!connection.evolutionBaseUrl || !connection.evolutionInstance || !apiKey) {
      return { success: false, messageId: '', retryable: false, error: 'Configuração da Evolution API incompleta.' };
    }
    const template = SYSTEM_TEMPLATES.find((item) => item.id === payload.templateName);
    if (!template) {
      return { success: false, messageId: '', retryable: false, error: 'Template não encontrado para envio via Evolution API.' };
    }
    const variables = [
      payload.contactName,
      ...template.exampleVariables.slice(1).map((example, index) => Object.values(payload.variables || {})[index] || example),
    ];
    const text = template.body.replace(/\{\{(\d+)\}\}/g, (_match, index) => variables[Number(index) - 1] || '');
    try {
      const baseUrl = this.validateEvolutionBaseUrl(connection.evolutionBaseUrl).toString().replace(/\/$/, '');
      const response = await fetch(`${baseUrl}/message/sendText/${encodeURIComponent(connection.evolutionInstance)}`, {
        method: 'POST',
        headers: { apikey: apiKey, 'Content-Type': 'application/json' },
        body: JSON.stringify({ number: payload.recipientPhone.replace(/\D/g, ''), text }),
        signal: AbortSignal.timeout(15000),
        redirect: 'error',
      });
      const data: any = await response.json().catch(() => ({}));
      if (!response.ok) {
        return { success: false, messageId: '', retryable: response.status >= 500 || response.status === 429, error: `Evolution API respondeu HTTP ${response.status}.` };
      }
      return { success: true, messageId: data?.key?.id || data?.message?.key?.id || data?.id || `evolution_${Date.now()}` };
    } catch {
      return { success: false, messageId: '', retryable: true, error: 'Falha de rede ao enviar pela Evolution API.' };
    }
  }

  private async sendSimulated(payload: SendMessagePayload): Promise<SendResult> {
    await new Promise((r) => setTimeout(r, 40));

    const wamid =
      'wamid.' +
      Buffer.from(
        `sim_${Date.now()}_${Math.random().toString(36).substring(2, 9)}_${payload.recipientPhone}`,
      ).toString('base64');

    this.logger.log(
      `[SIMULATED] Mensagem simulada para ${payload.recipientPhone} (${payload.contactName}). WAMID: ${wamid}`,
    );

    return {
      success: true,
      messageId: wamid,
    };
  }

  private async sendCloudApi(
    connection: any,
    payload: SendMessagePayload,
  ): Promise<SendResult> {
    const accessToken = decryptSecret(connection.accessTokenEncrypted);
    if (!connection.phoneNumberId || !accessToken) {
      return {
        success: false,
        messageId: '',
        retryable: false,
        error: 'Configurações de WhatsApp Cloud API incompletas.',
      };
    }

    const template = SYSTEM_TEMPLATES.find((t) => t.id === payload.templateName);
    const templateNameOnMeta = template ? template.id : payload.templateName;

    try {
      const url = `https://graph.facebook.com/${this.graphVersion}/${connection.phoneNumberId}/messages`;
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: payload.recipientPhone.replace(/\D/g, ''),
          type: 'template',
          template: {
            name: templateNameOnMeta,
            language: { code: template?.language || 'pt_BR' },
            components: [
              {
                type: 'body',
                parameters: [
                  { type: 'text', text: payload.contactName },
                  ...(payload.variables
                    ? Object.values(payload.variables).map((v) => ({ type: 'text', text: v }))
                    : []),
                ],
              },
            ],
          },
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        const metaCode = Number(data?.error?.code);
        const mapped = META_ERROR_MESSAGES[metaCode];
        const errorMessage = mapped?.message || data?.error?.message || 'Falha no envio pela Meta Cloud API';
        this.logger.error(`Erro Meta Cloud API (${metaCode}): ${errorMessage}`);
        return {
          success: false,
          messageId: '',
          retryable: mapped ? mapped.retryable : res.status >= 500,
          error: errorMessage,
        };
      }

      const messageId = data.messages?.[0]?.id || 'wamid.meta_' + Date.now();
      return {
        success: true,
        messageId,
      };
    } catch (err: any) {
      this.logger.error(`Exceção ao chamar Meta Cloud API: ${err.message}`);
      return {
        success: false,
        messageId: '',
        retryable: true,
        error: err.message,
      };
    }
  }

  verifyMetaSignature(rawBody: Buffer | undefined, signatureHeader: string | undefined): boolean {
    const appSecret = process.env.META_APP_SECRET;
    if (!appSecret) {
      // Em desenvolvimento sem META_APP_SECRET definido, não bloqueia testes locais, mas registra alerta
      this.logger.warn('META_APP_SECRET não configurado: assinatura de webhook não validada.');
      return false;
    }

    if (!rawBody || !signatureHeader || !signatureHeader.startsWith('sha256=')) {
      return false;
    }

    const providedHex = signatureHeader.slice('sha256='.length);
    const expectedHex = createHmac('sha256', appSecret).update(rawBody).digest('hex');

    const providedBuf = Buffer.from(providedHex, 'hex');
    const expectedBuf = Buffer.from(expectedHex, 'hex');
    if (providedBuf.length !== expectedBuf.length) {
      return false;
    }

    return timingSafeEqual(providedBuf, expectedBuf);
  }

  verifyEvolutionWebhookSignature(tenantId: string, instance: string, signature: string): boolean {
    const key = process.env.ENCRYPTION_KEY;
    if (!key || !/^[a-f0-9]{64}$/i.test(signature)) return false;
    const expected = createHmac('sha256', key).update(`${tenantId}:${instance}`).digest();
    const provided = Buffer.from(signature, 'hex');
    return provided.length === expected.length && timingSafeEqual(provided, expected);
  }

  async processEvolutionWebhook(tenantId: string, instance: string, body: any) {
    const connection = await this.prisma.whatsAppConnection.findFirst({
      where: { tenantId, provider: 'EVOLUTION_API', evolutionInstance: instance },
      select: { id: true },
    });
    if (!connection) return { received: true, ignored: true };
    if (body?.instance && body.instance !== instance) return { received: true, ignored: true };

    const event = String(body?.event || '').toUpperCase().replace(/[.\-\s]/g, '_').replace(/[^A-Z_]/g, '');
    if (event && event !== 'MESSAGES_UPSERT') return { received: true, ignored: true };
    const message = body?.data;
    const key = message?.key || {};
    if (!message || key.fromMe === true) return { received: true, ignored: true };

    const remoteJid = String(key.remoteJidAlt || key.remoteJid || '');
    if (!remoteJid || remoteJid.includes('@g.us') || remoteJid === 'status@broadcast') {
      return { received: true, ignored: true };
    }
    const phone = normalizeBrPhone(remoteJid.split('@')[0].split(':')[0]);
    const text = String(
      message.message?.conversation ||
      message.message?.extendedTextMessage?.text ||
      message.message?.buttonsResponseMessage?.selectedButtonId ||
      message.message?.listResponseMessage?.singleSelectReply?.selectedRowId ||
      '',
    ).trim().toUpperCase();
    if (!phone || !OPT_OUT_KEYWORDS.has(text)) return { received: true, ignored: true };

    const contact = await this.prisma.contact.findFirst({
      where: { tenantId, phone: { in: [phone, `+${phone}`] } },
      select: { id: true, consentStatus: true },
    });
    if (!contact || contact.consentStatus === 'OPT_OUT') return { received: true, ignored: true };

    await this.prisma.$transaction(async (tx) => {
      await tx.contact.update({
        where: { id: contact.id },
        data: {
          consentStatus: 'OPT_OUT',
          consentSource: 'WHATSAPP_INBOUND',
          consentAt: new Date(),
          suppressionReason: `Opt-out via Evolution (${text})`,
        },
      });
      await tx.consentLog.create({
        data: {
          tenantId,
          contactId: contact.id,
          status: 'OPT_OUT',
          source: 'WHATSAPP_INBOUND',
          consentText: text,
        },
      });
    });
    return { received: true, processed: true };
  }

  async processMetaWebhook(body: any) {
    await this.prisma.webhookLog.create({
      data: {
        eventType: body?.entry?.[0]?.changes?.[0]?.field || 'whatsapp_webhook',
        payload: JSON.stringify(body),
        processed: true,
      },
    });

    const changes = body?.entry?.[0]?.changes?.[0]?.value;
    if (!changes) return { received: true };

    // 1. Atualizações de status (sent, delivered, read, failed) com idempotência
    if (Array.isArray(changes.statuses)) {
      for (const statusObj of changes.statuses) {
        const wamid = statusObj.id;
        const nextStatus = statusObj.status?.toUpperCase();
        if (!wamid || !nextStatus) continue;

        const recipient = await this.prisma.campaignRecipient.findFirst({
          where: { externalMessageId: wamid },
        });
        if (!recipient) continue;

        const currentOrder = STATUS_ORDER[recipient.status] ?? 0;
        const nextOrder = STATUS_ORDER[nextStatus] ?? 0;
        if (recipient.status === nextStatus || (nextOrder < currentOrder && nextStatus !== 'FAILED')) {
          continue; // Idempotente: ignora reentrega duplicada ou fora de ordem
        }

        const updateData: any = { status: nextStatus };
        if (nextStatus === 'DELIVERED') updateData.deliveredAt = new Date();
        if (nextStatus === 'READ') updateData.readAt = new Date();
        if (nextStatus === 'FAILED') {
          const code = Number(statusObj.errors?.[0]?.code);
          updateData.errorReason =
            META_ERROR_MESSAGES[code]?.message ||
            statusObj.errors?.[0]?.title ||
            'Falha na entrega';
        }

        await this.prisma.campaignRecipient.update({
          where: { id: recipient.id },
          data: updateData,
        });

        if (nextStatus === 'DELIVERED') {
          await this.prisma.campaign.update({
            where: { id: recipient.campaignId },
            data: { deliveredCount: { increment: 1 } },
          });
        } else if (nextStatus === 'READ') {
          await this.prisma.campaign.update({
            where: { id: recipient.campaignId },
            data: { readCount: { increment: 1 } },
          });
        } else if (nextStatus === 'FAILED') {
          await this.prisma.campaign.update({
            where: { id: recipient.campaignId },
            data: { failedCount: { increment: 1 } },
          });
        }
      }
    }

    // 2. Mensagens recebidas (detecção automática de opt-out: SAIR / PARAR)
    if (Array.isArray(changes.messages)) {
      for (const msg of changes.messages) {
        const normalizedPhone = normalizeBrPhone(String(msg.from || '')) || String(msg.from || '').replace(/\D/g, '');
        const text = msg.text?.body?.trim().toUpperCase();
        if (!normalizedPhone || !text || !OPT_OUT_KEYWORDS.has(text)) continue;

        const phoneCandidates = [normalizedPhone, `+${normalizedPhone}`];
        const contacts = await this.prisma.contact.findMany({
          where: { phone: { in: phoneCandidates } },
        });

        for (const contact of contacts) {
          if (contact.consentStatus === 'OPT_OUT') continue;

          await this.prisma.contact.update({
            where: { id: contact.id },
            data: {
              consentStatus: 'OPT_OUT',
              consentSource: 'WHATSAPP_INBOUND',
              consentAt: new Date(),
              suppressionReason: `Opt-out via WhatsApp (${text})`,
            },
          });

          await this.prisma.consentLog.create({
            data: {
              tenantId: contact.tenantId,
              contactId: contact.id,
              status: 'OPT_OUT',
              source: 'WHATSAPP_INBOUND',
              consentText: text,
            },
          });
        }
      }
    }

    return { received: true };
  }
}
