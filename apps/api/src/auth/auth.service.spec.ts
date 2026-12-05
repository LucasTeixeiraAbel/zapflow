import { ServiceUnavailableException, BadRequestException } from '@nestjs/common';

jest.mock('@nestjs/jwt', () => ({
  JwtService: jest.fn(),
}));

import { AuthService } from './auth.service';

describe('AuthService - Recuperação de senha por e-mail', () => {
  let service: AuthService;
  let prismaMock: any;
  let jwtMock: any;

  beforeEach(() => {
    prismaMock = {
      user: {
        findUnique: jest.fn(),
        findFirst: jest.fn(),
        update: jest.fn(),
      },
    };
    jwtMock = { sign: jest.fn().mockReturnValue('jwt-token') };
    service = new AuthService(prismaMock, jwtMock);
    delete process.env.BREVO_API_KEY;
    delete process.env.MAIL_FROM_EMAIL;
    process.env.NODE_ENV = 'test';
  });

  it('retorna erro claro em produção se BREVO_API_KEY não estiver configurada', async () => {
    process.env.NODE_ENV = 'production';
    await expect(service.requestPasswordReset('lucas@exemplo.com')).rejects.toThrow(
      ServiceUnavailableException,
    );
  });

  it('envia e-mail via Brevo API v3 quando BREVO_API_KEY e MAIL_FROM_EMAIL estão configurados', async () => {
    process.env.BREVO_API_KEY = 'xkeysib-teste';
    process.env.MAIL_FROM_EMAIL = 'no-reply@zapflow.com.br';
    process.env.WEB_PUBLIC_URL = 'https://zapflow-sage-eta.vercel.app';

    prismaMock.user.findUnique.mockResolvedValue({
      id: 'u1',
      email: 'lucas@exemplo.com',
      name: 'Lucas',
    });

    const fetchSpy = jest
      .spyOn(global, 'fetch')
      .mockResolvedValue({ ok: true, json: async () => ({ messageId: 'm1' }) } as any);

    const res = await service.requestPasswordReset('lucas@exemplo.com');

    expect(res.sent).toBe(true);
    expect(prismaMock.user.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'u1' },
        data: expect.objectContaining({
          resetToken: expect.any(String),
          resetTokenExpiresAt: expect.any(Date),
        }),
      }),
    );
    expect(fetchSpy).toHaveBeenCalledWith(
      'https://api.brevo.com/v3/smtp/email',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({ 'api-key': 'xkeysib-teste' }),
      }),
    );

    fetchSpy.mockRestore();
  });

  it('rejeita senha fraca ao redefinir', async () => {
    await expect(service.resetPassword('tok', '12345')).rejects.toThrow(BadRequestException);
  });
});
