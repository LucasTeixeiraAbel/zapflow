import {
  Controller,
  Get,
  Post,
  Query,
  Body,
  Headers,
  Req,
  HttpCode,
  HttpStatus,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { WhatsappService } from './whatsapp.service';
import { PrismaService } from '../prisma.service';
import { createHmac, timingSafeEqual } from 'crypto';

@Controller('webhooks')
export class WebhooksController {
  constructor(
    private readonly whatsappService: WhatsappService,
    private readonly prisma: PrismaService,
  ) {}

  @Get('whatsapp')
  verifyWhatsappWebhook(
    @Query('hub.mode') mode: string,
    @Query('hub.verify_token') token: string,
    @Query('hub.challenge') challenge: string,
  ) {
    const expectedToken = process.env.META_WEBHOOK_VERIFY_TOKEN || 'zapflow_verify_token_2026';
    if (mode === 'subscribe' && token === expectedToken) {
      return challenge;
    }
    throw new ForbiddenException('Token de verificação inválido');
  }

  @Post('whatsapp')
  @HttpCode(HttpStatus.OK)
  async handleWhatsappWebhook(
    @Req() req: { rawBody?: Buffer },
    @Headers('x-hub-signature-256') signature: string,
    @Body() body: any,
  ) {
    if (!this.whatsappService.verifyMetaSignature(req.rawBody, signature)) {
      throw new UnauthorizedException('Assinatura X-Hub-Signature-256 inválida');
    }
    return this.whatsappService.processMetaWebhook(body);
  }

  @Post('email')
  @HttpCode(HttpStatus.OK)
  async handleEmailWebhook(@Body() body: any) {
    const event = String(body?.event || '').toLowerCase();
    const email = String(body?.email || '').trim().toLowerCase();

    await this.prisma.webhookLog.create({
      data: {
        eventType: `email_${event || 'unknown'}`,
        payload: JSON.stringify(body),
        processed: true,
      },
    });

    if (email && ['hard_bounce', 'spam', 'unsubscribed', 'blocked'].includes(event)) {
      const contacts = await this.prisma.contact.findMany({
        where: { email },
      });

      for (const contact of contacts) {
        await this.prisma.contact.update({
          where: { id: contact.id },
          data: {
            consentStatus: 'OPT_OUT',
            suppressionReason: `E-mail suprimido por evento "${event}"`,
          },
        });

        await this.prisma.consentLog.create({
          data: {
            tenantId: contact.tenantId,
            contactId: contact.id,
            status: 'OPT_OUT',
            source: 'EMAIL_WEBHOOK',
            consentText: event,
          },
        });
      }
    }

    return { received: true };
  }

  @Get('unsubscribe')
  async unsubscribeByToken(
    @Query('contactId') contactId: string,
    @Query('sig') sig: string,
  ) {
    if (!contactId || !sig) {
      throw new ForbiddenException('Link de descadastro inválido');
    }

    const secret = process.env.JWT_SECRET || 'zapflow-dev-fallback-key-change-in-prod';
    const expectedSig = createHmac('sha256', secret).update(contactId).digest('hex');

    const a = Buffer.from(sig, 'hex');
    const b = Buffer.from(expectedSig, 'hex');
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      throw new ForbiddenException('Assinatura de descadastro inválida');
    }

    const contact = await this.prisma.contact.findUnique({ where: { id: contactId } });
    if (!contact) {
      return { success: true, message: 'Descadastro processado.' };
    }

    await this.prisma.contact.update({
      where: { id: contact.id },
      data: {
        consentStatus: 'OPT_OUT',
        suppressionReason: 'Descadastro por link no e-mail',
      },
    });

    await this.prisma.consentLog.create({
      data: {
        tenantId: contact.tenantId,
        contactId: contact.id,
        status: 'OPT_OUT',
        source: 'EMAIL_UNSUBSCRIBE',
        consentText: 'Link de descadastro',
      },
    });

    return {
      success: true,
      message: 'Você foi removido da lista e não receberá novas mensagens desta empresa.',
    };
  }
}
