import {
  Controller,
  Get,
  Put,
  Post,
  Body,
  Query,
  Headers,
  Req,
  UseGuards,
  HttpCode,
  HttpStatus,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { WhatsappService } from './whatsapp.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentTenant } from '../auth/current-user.decorator';

@Controller('whatsapp')
export class WhatsappController {
  constructor(private readonly whatsappService: WhatsappService) {}

  @UseGuards(JwtAuthGuard)
  @Get('connection')
  async getConnection(@CurrentTenant() tenantId: string) {
    return this.whatsappService.getConnection(tenantId);
  }

  @UseGuards(JwtAuthGuard)
  @Put('connection')
  async updateConnection(
    @CurrentTenant() tenantId: string,
    @Body()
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
    return this.whatsappService.updateConnection(tenantId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post('evolution/test')
  async testEvolutionConnection(@CurrentTenant() tenantId: string) {
    return this.whatsappService.testEvolutionConnection(tenantId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('templates')
  async getTemplates() {
    return this.whatsappService.getAvailableTemplates();
  }

  @UseGuards(JwtAuthGuard)
  @Get('meta-templates')
  async listMetaTemplates(@CurrentTenant() tenantId: string) {
    return this.whatsappService.listMetaTemplates(tenantId);
  }

  @UseGuards(JwtAuthGuard)
  @Post('meta-templates')
  async createMetaTemplate(
    @CurrentTenant() tenantId: string,
    @Body()
    dto: {
      name: string;
      language?: string;
      category: 'MARKETING' | 'UTILITY';
      bodyText: string;
      exampleValues?: string[];
    },
  ) {
    return this.whatsappService.createMetaTemplate(tenantId, dto);
  }

  @Get('webhook')
  verifyWebhook(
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

  @Post('webhook')
  @HttpCode(HttpStatus.OK)
  async handleWebhook(
    @Req() req: { rawBody?: Buffer },
    @Headers('x-hub-signature-256') signature: string,
    @Body() body: any,
  ) {
    if (!this.whatsappService.verifyMetaSignature(req.rawBody, signature)) {
      throw new UnauthorizedException('Assinatura X-Hub-Signature-256 inválida');
    }
    return this.whatsappService.processMetaWebhook(body);
  }
}
