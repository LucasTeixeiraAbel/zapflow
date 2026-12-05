import { createHmac } from 'crypto';
import { WhatsappService } from './whatsapp.service';
import { encryptSecret, decryptSecret } from '../common/crypto.util';

describe('WhatsappService & Criptografia (Fase 2)', () => {
  let service: WhatsappService;
  let prismaMock: any;

  beforeEach(() => {
    prismaMock = {
      webhookLog: { create: jest.fn() },
      campaignRecipient: { findFirst: jest.fn(), update: jest.fn() },
      campaign: { update: jest.fn() },
      contact: { findMany: jest.fn(), update: jest.fn() },
      consentLog: { create: jest.fn() },
      whatsAppConnection: { findFirst: jest.fn(), create: jest.fn(), update: jest.fn() },
    };
    service = new WhatsappService(prismaMock);
  });

  it('criptografa e descriptografa tokens em repouso com AES-256-GCM', () => {
    const original = 'EAAB_token_secreto_meta_123';
    const encrypted = encryptSecret(original);
    expect(encrypted).not.toBe(original);
    expect(encrypted.startsWith('enc:v1:')).toBe(true);
    expect(decryptSecret(encrypted)).toBe(original);
  });

  it('valida assinatura X-Hub-Signature-256 quando META_APP_SECRET está definido', () => {
    process.env.META_APP_SECRET = 'segredo-teste-meta';
    const rawBody = Buffer.from('{"object":"whatsapp_business_account"}');
    const validSig =
      'sha256=' + createHmac('sha256', 'segredo-teste-meta').update(rawBody).digest('hex');

    expect(service.verifyMetaSignature(rawBody, validSig)).toBe(true);
    expect(service.verifyMetaSignature(rawBody, 'sha256=deadbeef')).toBe(false);
    expect(service.verifyMetaSignature(rawBody, undefined)).toBe(false);
    delete process.env.META_APP_SECRET;
  });

  it('processa webhook de status com idempotência (não incrementa duas vezes)', async () => {
    prismaMock.campaignRecipient.findFirst.mockResolvedValue({
      id: 'rec-1',
      campaignId: 'camp-1',
      status: 'DELIVERED',
    });

    await service.processMetaWebhook({
      entry: [
        {
          changes: [
            {
              field: 'messages',
              value: {
                statuses: [{ id: 'wamid.123', status: 'delivered' }],
              },
            },
          ],
        },
      ],
    });

    expect(prismaMock.campaignRecipient.update).not.toHaveBeenCalled();
    expect(prismaMock.campaign.update).not.toHaveBeenCalled();
  });

  it('marca contato como OPT_OUT ao receber SAIR via webhook', async () => {
    prismaMock.contact.findMany.mockResolvedValue([
      { id: 'c1', tenantId: 't1', phone: '5511987654321', consentStatus: 'OPT_IN' },
    ]);

    await service.processMetaWebhook({
      entry: [
        {
          changes: [
            {
              field: 'messages',
              value: {
                messages: [{ from: '5511987654321', text: { body: 'SAIR' } }],
              },
            },
          ],
        },
      ],
    });

    expect(prismaMock.contact.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'c1' },
        data: expect.objectContaining({ consentStatus: 'OPT_OUT' }),
      }),
    );
    expect(prismaMock.consentLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          tenantId: 't1',
          contactId: 'c1',
          status: 'OPT_OUT',
          source: 'WHATSAPP_INBOUND',
        }),
      }),
    );
  });
});
