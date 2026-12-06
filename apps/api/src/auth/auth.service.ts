import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  NotFoundException,
  BadRequestException,
  ServiceUnavailableException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { randomBytes } from 'crypto';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma.service';

export interface RegisterDto {
  email: string;
  password: string;
  name: string;
  companyName: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  private validatePasswordPolicy(password: string) {
    if (!password || password.length < 8) {
      throw new BadRequestException('A senha deve ter no mínimo 8 caracteres.');
    }
    if (!/[a-zA-Z]/.test(password) || !/\d/.test(password)) {
      throw new BadRequestException('A senha deve conter pelo menos uma letra e um número.');
    }
  }

  async register(dto: RegisterDto) {
    this.validatePasswordPolicy(dto.password);
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase().trim() },
    });

    if (existing) {
      throw new ConflictException('Já existe um usuário com este e-mail');
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(dto.password, salt);
    const verificationToken = randomBytes(24).toString('hex');

    // Cria Tenant, Usuário, Membership e Conexão WhatsApp simulada inicial em transação
    const result = await this.prisma.$transaction(async (tx) => {
      const tenant = await tx.tenant.create({
        data: {
          name: dto.companyName.trim(),
          slug: dto.companyName
            .toLowerCase()
            .replace(/[^a-z0-9]/g, '-')
            .replace(/-+/g, '-') + '-' + Math.random().toString(36).substring(2, 6),
        },
      });

      const user = await tx.user.create({
        data: {
          email: dto.email.toLowerCase().trim(),
          passwordHash,
          name: dto.name.trim(),
          verificationToken,
        },
      });

      const membership = await tx.membership.create({
        data: {
          userId: user.id,
          tenantId: tenant.id,
          role: 'OWNER',
        },
      });

      // Criação da conexão WhatsApp padrão no modo simulado para teste imediato
      await tx.whatsAppConnection.create({
        data: {
          tenantId: tenant.id,
          provider: 'SIMULATED',
          status: 'CONNECTED',
          displayName: `${tenant.name} WhatsApp`,
          displayPhoneNumber: '+55 11 99999-0000',
          qualityRating: 'GREEN',
        },
      });

      return { user, tenant, membership };
    });

    const token = this.generateToken(result.user.id, result.user.email, result.tenant.id, result.membership.role);

    return {
      token,
      user: {
        id: result.user.id,
        email: result.user.email,
        name: result.user.name,
      },
      tenant: {
        id: result.tenant.id,
        name: result.tenant.name,
        role: result.membership.role,
      },
    };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase().trim() },
      include: {
        memberships: {
          include: { tenant: true },
        },
      },
    });

    if (!user) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    const validPassword = await bcrypt.compare(dto.password, user.passwordHash);
    if (!validPassword) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    if (!user.memberships || user.memberships.length === 0) {
      throw new UnauthorizedException('Usuário não pertence a nenhuma empresa');
    }

    // Seleciona a primeira empresa por padrão
    const activeMembership = user.memberships[0];

    const token = this.generateToken(
      user.id,
      user.email,
      activeMembership.tenantId,
      activeMembership.role,
    );

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
      tenant: {
        id: activeMembership.tenant.id,
        name: activeMembership.tenant.name,
        role: activeMembership.role,
      },
    };
  }

  async getProfile(userId: string, tenantId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, name: true, createdAt: true },
    });

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
      include: {
        whatsappConnections: {
          select: {
            id: true,
            provider: true,
            status: true,
            displayName: true,
            displayPhoneNumber: true,
            qualityRating: true,
          },
        },
      },
    });

    const membership = await this.prisma.membership.findFirst({
      where: { userId, tenantId },
      select: { role: true },
    });

    return {
      user,
      tenant: tenant ? { ...tenant, role: membership?.role || 'MEMBER' } : null,
    };
  }

  async verifyEmail(token: string) {
    if (!token) throw new BadRequestException('Token inválido');
    const user = await this.prisma.user.findFirst({ where: { verificationToken: token } });
    if (!user) throw new BadRequestException('Token de verificação inválido ou já utilizado');

    await this.prisma.user.update({
      where: { id: user.id },
      data: { emailVerified: true, verificationToken: null },
    });
    return { verified: true };
  }

  async requestPasswordReset(email: string) {
    if (!email || !email.trim()) {
      throw new BadRequestException('Informe um e-mail válido.');
    }

    const brevoKey = process.env.BREVO_API_KEY;
    if (!brevoKey && process.env.NODE_ENV === 'production') {
      this.logger.error('BREVO_API_KEY não configurada para recuperação de senha.');
      throw new ServiceUnavailableException(
        'Envio de e-mail transacional não configurado no servidor (BREVO_API_KEY ausente).',
      );
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user) {
      return {
        sent: Boolean(brevoKey),
        message: 'Se o e-mail estiver cadastrado, enviaremos um link de recuperação.',
      };
    }

    const resetToken = randomBytes(24).toString('hex');
    const resetTokenExpiresAt = new Date(Date.now() + 60 * 60 * 1000);

    await this.prisma.user.update({
      where: { id: user.id },
      data: { resetToken, resetTokenExpiresAt },
    });

    const webBaseUrl = (
      process.env.WEB_PUBLIC_URL || 'https://zapflow-sage-eta.vercel.app'
    ).replace(/\/$/, '');
    const resetUrl = `${webBaseUrl}/reset-password?token=${resetToken}`;

    if (brevoKey) {
      const fromEmail = process.env.MAIL_FROM_EMAIL || process.env.BREVO_SENDER_EMAIL;
      if (!fromEmail) {
        this.logger.error('MAIL_FROM_EMAIL não configurado para envio de recuperação.');
        throw new ServiceUnavailableException(
          'Remetente de e-mail transacional não configurado no servidor (MAIL_FROM_EMAIL ausente).',
        );
      }
      const fromName = process.env.MAIL_FROM_NAME || 'ZapFlow';

      const res = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'api-key': brevoKey,
        },
        body: JSON.stringify({
          sender: { name: fromName, email: fromEmail },
          to: [{ email: user.email, name: user.name }],
          subject: 'Redefinição de senha — ZapFlow',
          htmlContent: `
            <div style="font-family: Arial, sans-serif; padding: 24px; color: #0f172a; max-width: 560px; margin: 0 auto;">
              <h2 style="margin-top: 0; color: #059669;">Redefinir sua senha</h2>
              <p>Olá, <strong>${user.name}</strong>.</p>
              <p>Recebemos um pedido para redefinir a senha da sua conta no ZapFlow. Clique no botão abaixo para criar uma nova senha (o link vale por 1 hora):</p>
              <p style="margin: 24px 0;">
                <a href="${resetUrl}" style="display: inline-block; padding: 12px 20px; background: #25D366; color: #04130A; font-weight: bold; text-decoration: none; border-radius: 8px;">
                  Criar nova senha
                </a>
              </p>
              <p style="font-size: 12px; color: #64748b;">Se você não pediu isso, pode ignorar este e-mail.</p>
            </div>
          `,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        this.logger.error(`Erro ao enviar e-mail de recuperação via Brevo: ${JSON.stringify(errData)}`);
        throw new ServiceUnavailableException(
          'Não foi possível enviar o e-mail de recuperação no momento. Tente novamente em instantes.',
        );
      }

      return {
        sent: true,
        message: 'Se o e-mail estiver cadastrado, enviaremos um link de recuperação.',
      };
    }

    return {
      sent: false,
      message: 'Modo de desenvolvimento sem BREVO_API_KEY: use o link de teste retornado.',
      devResetToken: resetToken,
      devResetUrl: resetUrl,
    };
  }

  async resetPassword(token: string, newPassword: string) {
    this.validatePasswordPolicy(newPassword);
    const user = await this.prisma.user.findFirst({
      where: {
        resetToken: token,
        resetTokenExpiresAt: { gt: new Date() },
      },
    });
    if (!user) {
      throw new BadRequestException('Token de recuperação inválido ou expirado');
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(newPassword, salt);

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        resetToken: null,
        resetTokenExpiresAt: null,
      },
    });

    return { success: true, message: 'Senha redefinida com sucesso.' };
  }

  private generateToken(userId: string, email: string, tenantId: string, role: string): string {
    return this.jwtService.sign({
      sub: userId,
      email,
      tenantId,
      role,
    });
  }
}
