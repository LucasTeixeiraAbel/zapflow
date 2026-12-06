import { BadRequestException } from '@nestjs/common';

jest.mock('@nestjs/bullmq', () => ({
  InjectQueue: () => () => {},
}));
jest.mock('bullmq', () => ({
  Queue: jest.fn(),
}));

import { CampaignsService } from './campaigns.service';

describe('CampaignsService - Envio Assistido (wa.me)', () => {
  let service: CampaignsService;
  let prismaMock: any;
  let queueMock: any;

  beforeEach(() => {
    prismaMock = {
      contact: {
        findMany: jest.fn(),
      },
      campaign: {
        create: jest.fn(),
        findFirst: jest.fn(),
        update: jest.fn(),
      },
      campaignRecipient: {
        createMany: jest.fn(),
        findMany: jest.fn(),
        findFirst: jest.fn(),
        update: jest.fn(),
        count: jest.fn(),
      },
    };
    queueMock = { addBulk: jest.fn() };
    service = new CampaignsService(prismaMock, queueMock);
  });

  it('cria campanha WHATSAPP_ASSISTED sem enfileirar no BullMQ', async () => {
    prismaMock.contact.findMany.mockResolvedValue([
      { id: 'c1', name: 'Ana', phone: '5511987654321', email: null, consentStatus: 'OPT_IN' },
    ]);
    prismaMock.campaign.create.mockResolvedValue({
      id: 'camp-1',
      name: 'Retorno Barbearia',
      channel: 'WHATSAPP_ASSISTED',
      status: 'PROCESSING',
      totalCount: 1,
    });

    const result = await service.create('t1', {
      name: 'Retorno Barbearia',
      channel: 'WHATSAPP_ASSISTED',
      messageBody: 'Olá {{nome}}!',
    });

    expect(result.recipientsQueued).toBe(1);
    expect(queueMock.addBulk).not.toHaveBeenCalled();
    expect(prismaMock.campaignRecipient.createMany).toHaveBeenCalledWith(
      expect.objectContaining({
        data: [expect.objectContaining({ status: 'PENDING', contactId: 'c1' })],
      }),
    );
  });

  it('marca destinatário como enviado e conclui campanha quando não há mais pendentes', async () => {
    prismaMock.campaign.findFirst.mockResolvedValue({ id: 'camp-1', tenantId: 't1' });
    prismaMock.campaignRecipient.findFirst.mockResolvedValue({
      id: 'rec-1',
      campaignId: 'camp-1',
      status: 'PENDING',
      contact: { id: 'c1', consentStatus: 'OPT_IN' },
    });
    prismaMock.campaignRecipient.update.mockResolvedValue({ id: 'rec-1', status: 'SENT' });
    prismaMock.campaignRecipient.count.mockResolvedValue(0);

    const res = await service.markRecipientSent('t1', 'camp-1', 'rec-1');

    expect(res.completed).toBe(true);
    expect(prismaMock.campaign.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'camp-1' },
        data: expect.objectContaining({ status: 'COMPLETED' }),
      }),
    );
  });

  it('bloqueia marcação se contato estiver em OPT_OUT', async () => {
    prismaMock.campaign.findFirst.mockResolvedValue({ id: 'camp-1', tenantId: 't1' });
    prismaMock.campaignRecipient.findFirst.mockResolvedValue({
      id: 'rec-1',
      campaignId: 'camp-1',
      status: 'PENDING',
      contact: { id: 'c1', consentStatus: 'OPT_OUT' },
    });

    await expect(service.markRecipientSent('t1', 'camp-1', 'rec-1')).rejects.toThrow(
      BadRequestException,
    );
  });
});
