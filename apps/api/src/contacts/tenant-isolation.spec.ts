import { NotFoundException } from '@nestjs/common';
import { ContactsService } from './contacts.service';

describe('Isolamento Multi-Tenant (Fase 2)', () => {
  it('impede que um tenant acesse, edite, exporte ou exclua contatos de outro tenant', async () => {
    const dbContacts = [
      { id: 'c-tenant-a', tenantId: 'tenant-A', name: 'Cliente A', phone: '5511987654321' },
    ];

    const prismaMock: any = {
      contact: {
        findMany: jest.fn(({ where }) =>
          Promise.resolve(dbContacts.filter((c) => c.tenantId === where.tenantId)),
        ),
        findFirst: jest.fn(({ where }) =>
          Promise.resolve(
            dbContacts.find((c) => c.id === where.id && c.tenantId === where.tenantId) || null,
          ),
        ),
        update: jest.fn(),
        delete: jest.fn(),
      },
      consentLog: { findMany: jest.fn().mockResolvedValue([]) },
      auditLog: { create: jest.fn() },
    };

    const service = new ContactsService(prismaMock);

    // Tenant B não enxerga contatos do Tenant A na listagem
    const listB = await service.findAll('tenant-B');
    expect(listB).toEqual([]);

    // Tenant B recebe NotFoundException ao tentar acessar, editar, exportar ou excluir contato do Tenant A
    await expect(service.findOne('tenant-B', 'c-tenant-a')).rejects.toThrow(NotFoundException);
    await expect(service.update('tenant-B', 'c-tenant-a', { name: 'Hack' })).rejects.toThrow(
      NotFoundException,
    );
    await expect(service.exportContactData('tenant-B', 'c-tenant-a')).rejects.toThrow(
      NotFoundException,
    );
    await expect(service.delete('tenant-B', 'c-tenant-a')).rejects.toThrow(NotFoundException);

    expect(prismaMock.contact.update).not.toHaveBeenCalled();
    expect(prismaMock.contact.delete).not.toHaveBeenCalled();
  });
});
