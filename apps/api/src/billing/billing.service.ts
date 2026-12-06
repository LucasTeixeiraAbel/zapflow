import {
  Injectable,
  BadRequestException,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { timingSafeEqual } from 'crypto';
import { PrismaService } from '../prisma.service';

export interface PlanDefinition {
  id: 'TRIAL' | 'STARTER' | 'PRO';
  name: string;
  maxContacts: number;
  maxMessagesPerMonth: number;
  maxUsers: number;
  priceBrl: number | null; // Definido pelo dono antes da abertura de cobrança
}

export const PLAN_CATALOG: PlanDefinition[] = [
  {
    id: 'TRIAL',
    name: 'Teste Gratuito (14 dias)',
    maxContacts: 100,
    maxMessagesPerMonth: 300,
    maxUsers: 1,
    priceBrl: 0,
  },
  {
    id: 'STARTER',
    name: 'Inicial',
    maxContacts: 1000,
    maxMessagesPerMonth: 3000,
    maxUsers: 2,
    priceBrl: null,
  },
  {
    id: 'PRO',
    name: 'Crescimento',
    maxContacts: 5000,
    maxMessagesPerMonth: 15000,
    maxUsers: 5,
    priceBrl: null,
  },
];

@Injectable()
export class BillingService {
  constructor(private readonly prisma: PrismaService) {}

  getPlans() {
    return PLAN_CATALOG;
  }

  async getOrCreateSubscription(tenantId: string) {
    let sub = await this.prisma.subscription.findUnique({ where: { tenantId } });
    if (!sub) {
      const trialEndsAt = new Date();
      trialEndsAt.setDate(trialEndsAt.getDate() + 14);
      sub = await this.prisma.subscription.create({
        data: {
          tenantId,
          planId: 'TRIAL',
          status: 'TRIAL',
          gateway: 'NONE',
          maxContacts: 100,
          maxMessagesPerMonth: 300,
          maxUsers: 1,
          trialEndsAt,
        },
      });
    }
    return sub;
  }

  async getUsageAndLimits(tenantId: string) {
    const subscription = await this.getOrCreateSubscription(tenantId);

    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const [contactsCount, usersCount, sentThisMonth] = await Promise.all([
      this.prisma.contact.count({ where: { tenantId } }),
      this.prisma.membership.count({ where: { tenantId } }),
      this.prisma.campaignRecipient.count({
        where: {
          campaign: { tenantId },
          createdAt: { gte: startOfMonth },
          status: { in: ['QUEUED', 'SENT', 'DELIVERED', 'READ'] },
        },
      }),
    ]);

    return {
      subscription,
      usage: {
        contactsCount,
        usersCount,
        messagesThisMonth: sentThisMonth,
      },
      billingEnabled: process.env.BILLING_ENABLED === 'true',
      recommendedGateway: process.env.BILLING_GATEWAY || 'ASAAS',
    };
  }

  async assertQuota(tenantId: string, additionalMessages = 0) {
    const enforce =
      process.env.ENFORCE_PLAN_QUOTAS === 'true' || process.env.BILLING_ENABLED === 'true';
    if (!enforce) return;

    const { subscription, usage } = await this.getUsageAndLimits(tenantId);
    if (subscription.status === 'CANCELLED' || subscription.status === 'PAST_DUE') {
      throw new ForbiddenException('Assinatura inativa. Regularize seu plano para continuar.');
    }
    if (subscription.status === 'TRIAL' && subscription.trialEndsAt && subscription.trialEndsAt <= new Date()) {
      throw new ForbiddenException('Seu período de teste terminou. Escolha um plano para continuar.');
    }
    if (!['TRIAL', 'ACTIVE'].includes(subscription.status)) {
      throw new ForbiddenException('Assinatura sem acesso ativo. Regularize seu plano para continuar.');
    }

    if (usage.contactsCount > subscription.maxContacts) {
      throw new ForbiddenException(
        `Limite de contatos do plano (${subscription.maxContacts}) atingido.`,
      );
    }

    if (usage.messagesThisMonth + additionalMessages > subscription.maxMessagesPerMonth) {
      throw new ForbiddenException(
        `Limite mensal de mensagens do plano (${subscription.maxMessagesPerMonth}) atingido.`,
      );
    }
  }

  async handleAsaasWebhook(body: any, tokenHeader?: string) {
    const expectedToken = process.env.ASAAS_WEBHOOK_TOKEN;
    const provided = Buffer.from(String(tokenHeader || ''));
    const expected = Buffer.from(String(expectedToken || ''));
    if (!expectedToken || provided.length !== expected.length || !timingSafeEqual(provided, expected)) {
      throw new UnauthorizedException('Token de webhook Asaas inválido');
    }

    const event = String(body?.event || '');
    const externalSubId = body?.payment?.subscription || body?.subscription?.id;
    if (!externalSubId) return { received: true };

    const statusMap: Record<string, string> = {
      PAYMENT_CONFIRMED: 'ACTIVE',
      PAYMENT_RECEIVED: 'ACTIVE',
      PAYMENT_OVERDUE: 'PAST_DUE',
      SUBSCRIPTION_DELETED: 'CANCELLED',
    };

    const nextStatus = statusMap[event];
    if (nextStatus) {
      await this.prisma.subscription.updateMany({
        where: { externalSubscriptionId: String(externalSubId) },
        data: { status: nextStatus },
      });
    }

    return { received: true };
  }
}
