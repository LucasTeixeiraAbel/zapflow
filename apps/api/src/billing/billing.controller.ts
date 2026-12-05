import { Controller, Get, Post, Body, Headers, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { BillingService } from './billing.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentTenant } from '../auth/current-user.decorator';

@Controller('billing')
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  @Get('plans')
  getPlans() {
    return this.billingService.getPlans();
  }

  @UseGuards(JwtAuthGuard)
  @Get('usage')
  async getUsage(@CurrentTenant() tenantId: string) {
    return this.billingService.getUsageAndLimits(tenantId);
  }

  @Post('webhook/asaas')
  @HttpCode(HttpStatus.OK)
  async handleAsaasWebhook(
    @Body() body: any,
    @Headers('asaas-access-token') token: string,
  ) {
    return this.billingService.handleAsaasWebhook(body, token);
  }
}
