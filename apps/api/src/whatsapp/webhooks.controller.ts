import {
  Controller,
  Get,
  Post,
  Query,
  Param,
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

  @Post('evolution/:tenantId/:instance/:signature')
  @HttpCode(HttpStatus.OK)
  async handleEvolutionWebhook(
    @Param('tenantId') tenantId: string,
    @Param('instance') instance: string,
    @Param('signature') signature: string,
    @Body() body: any,
  ) {
    if (!this.whatsappService.verifyEvolutionWebhookSignature(tenantId, instance, signature)) {
      throw new UnauthorizedException('Assinatura do webhook Evolution inválida.');
    }
    return this.whatsappService.processEvolutionWebhook(tenantId, instance, body);
  }

  @Get('whatsapp')
  verifyWhatsappWebhook(
    @Query('hub.mode') mode: string,
    @Query('hub.verify_token') token: string,
    @Query('hub.challenge') challenge: string,
  ) {
    const expectedToken = process.env.META_WEBHOOK_VERIFY_TOKEN;
    if (expectedToken && mode === 'subscribe' && token === expectedToken) {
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
  async handleEmailWebhook(
    @Headers('authorization') authorizationHeader: string,
    @Body() body: any,
  ) {
    const token = process.env.EMAIL_WEBHOOK_TOKEN;
    const authorization = String(authorizationHeader || '');
    if (!token || !authorization.startsWith('Bearer ')) {
      throw new UnauthorizedException('Autenticação do webhook de e-mail inválida');
    }
    const provided = Buffer.from(authorization.slice(7));
    const expected = Buffer.from(token);
    if (provided.length !== expected.length || !timingSafeEqual(provided, expected)) {
      throw new UnauthorizedException('Autenticação do webhook de e-mail inválida');
    }

    const event = String(body?.event || '').toLowerCase();
    const metadata = String(body?.['X-Mailin-custom'] || '');
    const tenantId = metadata.match(/(?:^|\|)zapflowTenantId=([^|]+)/)?.[1];
    const contactId = metadata.match(/(?:^|\|)zapflowContactId=([^|]+)/)?.[1];
    const isSuppression = ['hardbounce', 'invalid', 'spam', 'unsubscribed', 'blocked'].includes(event);

    let processed = false;
    if (isSuppression && tenantId && contactId) {
      const contact = await this.prisma.contact.findFirst({
        where: {
          id: contactId,
          tenantId,
          email: String(body?.email || '').trim().toLowerCase(),
        },
        select: { id: true, tenantId: true },
      });

      if (contact) {
        await this.prisma.$transaction(async (tx) => {
          await tx.contact.update({
            where: { id: contact.id },
            data: {
              consentStatus: 'OPT_OUT',
              consentSource: 'EMAIL_WEBHOOK',
              consentAt: new Date(),
              suppressionReason: `E-mail suprimido por evento "${event}"`,
            },
          });
          await tx.consentLog.create({
            data: {
              tenantId: contact.tenantId,
              contactId: contact.id,
              status: 'OPT_OUT',
              source: 'EMAIL_WEBHOOK',
              consentText: event,
            },
          });
        });
        processed = true;
      }
    }

    await this.prisma.webhookLog.create({
      data: {
        eventType: `email_${event || 'unknown'}`,
        payload: JSON.stringify({ event, tenantId: tenantId || null, contactId: contactId || null }),
        processed,
      },
    });

    return { received: true, processed };
  }

  @Get('unsubscribe')
  async unsubscribeByToken(
    @Query('contactId') contactId: string,
    @Query('sig') sig: string,
  ) {
    if (!contactId || !sig) {
      throw new ForbiddenException('Link de descadastro inválido');
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new ForbiddenException('Descadastro temporariamente indisponível');
    }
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
        consentSource: 'EMAIL_UNSUBSCRIBE',
        consentAt: new Date(),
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
