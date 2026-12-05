import { BadRequestException } from '@nestjs/common';
import { ContactsService } from './contacts.service';
import { normalizeBrPhone, sanitizePhoneDigits } from '@zapflow/shared';

describe('Validação e normalização de telefone (T1)', () => {
  let service: ContactsService;
  let prismaMock: any;

  beforeEach(() => {
    prismaMock = {
      contact: {
        findMany: jest.fn(),
        findFirst: jest.fn(),
        upsert: jest.fn().mockImplementation(async ({ create }) => ({ id: 'c1', ...create })),
        update: jest.fn().mockImplementation(async ({ data }) => ({ id: 'c1', ...data })),
        delete: jest.fn(),
      },
    };
    service = new ContactsService(prismaMock);
  });

  describe('normalizeBrPhone (regra única)', () => {
    it('aceita parênteses, espaços e hífens e salva em E.164 sem +', () => {
      expect(normalizeBrPhone('(11) 98765-4321')).toBe('5511987654321');
      expect(normalizeBrPhone(' 11 98765 4321 ')).toBe('5511987654321');
      expect(normalizeBrPhone('11-98765-4321')).toBe('5511987654321');
    });

    it('aceita +55 e 55 no início', () => {
      expect(normalizeBrPhone('+55 11 98765-4321')).toBe('5511987654321');
      expect(normalizeBrPhone('+5511987654321')).toBe('5511987654321');
      expect(normalizeBrPhone('5511987654321')).toBe('5511987654321');
    });

    it('aceita número sem nono dígito (10 dígitos) e celular com nono dígito (11 dígitos)', () => {
      expect(normalizeBrPhone('(11) 3234-5678')).toBe('551132345678');
      expect(normalizeBrPhone('1198765432')).toBe('551198765432');
      expect(normalizeBrPhone('(11) 98765-4321')).toBe('5511987654321');
    });

    it('rejeita letras, sem DDD, curto e longo', () => {
      expect(normalizeBrPhone('11abc987654321')).toBeNull();
      expect(normalizeBrPhone('telefone')).toBeNull();
      expect(normalizeBrPhone('987654321')).toBeNull(); // sem DDD
      expect(normalizeBrPhone('119876')).toBeNull(); // curto
      expect(normalizeBrPhone('551198765432100')).toBeNull(); // longo
      expect(normalizeBrPhone('00987654321')).toBeNull(); // DDD inválido
    });

    it('sanitizePhoneDigits remove não-dígitos e limita a 13 dígitos', () => {
      expect(sanitizePhoneDigits('(11) 98765-4321abc')).toBe('11987654321');
      expect(sanitizePhoneDigits('+55 11 98765-4321999')).toBe('5511987654321');
    });
  });

  describe('ContactsService.create e update', () => {
    it('salva telefone normalizado sem + ao criar contato', async () => {
      const created = await service.create('tenant-1', {
        name: 'Maria',
        phone: '(11) 98765-4321',
      });
      expect(prismaMock.contact.upsert).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { tenantId_phone: { tenantId: 'tenant-1', phone: '5511987654321' } },
        }),
      );
      expect(created.phone).toBe('5511987654321');
    });

    it('rejeita telefone inválido com BadRequestException (HTTP 400)', async () => {
      await expect(
        service.create('tenant-1', { name: 'João', phone: 'abc123' }),
      ).rejects.toThrow(BadRequestException);

      prismaMock.contact.findFirst.mockResolvedValue({ id: 'c1', tenantId: 'tenant-1' });
      await expect(
        service.update('tenant-1', 'c1', { phone: '987654321' }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('ContactsService.importCsv', () => {
    it('normaliza linha a linha, ignora inválidos, remove duplicados após normalizar e gera relatório', async () => {
      const csv = [
        'nome,telefone,email',
        'Ana,(11) 98765-4321,ana@exemplo.com',
        'Ana Duplicada,+55 11 98765-4321,ana2@exemplo.com',
        'Carlos,1132345678,carlos@exemplo.com',
        'Invalido Curto,11999,',
        'Invalido Letras,11abc99999999,',
      ].join('\n');

      const result = await service.importCsv('tenant-1', Buffer.from(csv, 'utf-8'));

      expect(result.total).toBe(5);
      expect(result.imported).toBe(2);
      expect(result.duplicateCount).toBe(1);
      expect(result.invalidCount).toBe(2);
      expect(result.errors).toHaveLength(3);
      expect(result.summary).toContain('2 importados');
      expect(result.summary).toContain('3 inválidos/duplicados');
      expect(result.summary).toContain('linhas 3, 5, 6');
    });
  });
});
