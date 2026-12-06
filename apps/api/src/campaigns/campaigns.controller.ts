import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  Res,
  UseGuards,
} from '@nestjs/common';
import { CampaignsService, CreateCampaignDto } from './campaigns.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentTenant } from '../auth/current-user.decorator';

@UseGuards(JwtAuthGuard)
@Controller('campaigns')
export class CampaignsController {
  constructor(private readonly campaignsService: CampaignsService) {}

  @Get()
  async findAll(@CurrentTenant() tenantId: string) {
    return this.campaignsService.findAll(tenantId);
  }

  @Get('stats')
  async getStats(@CurrentTenant() tenantId: string) {
    return this.campaignsService.getStats(tenantId);
  }

  @Get(':id')
  async findOne(
    @CurrentTenant() tenantId: string,
    @Param('id') id: string,
  ) {
    return this.campaignsService.findOne(tenantId, id);
  }

  @Post()
  async create(
    @CurrentTenant() tenantId: string,
    @Body() dto: CreateCampaignDto,
  ) {
    return this.campaignsService.create(tenantId, dto);
  }

  @Post(':id/recipients/:recipientId/mark-sent')
  async markRecipientSent(
    @CurrentTenant() tenantId: string,
    @Param('id') id: string,
    @Param('recipientId') recipientId: string,
  ) {
    return this.campaignsService.markRecipientSent(tenantId, id, recipientId);
  }

  @Post(':id/pause')
  async pause(
    @CurrentTenant() tenantId: string,
    @Param('id') id: string,
  ) {
    return this.campaignsService.pause(tenantId, id);
  }

  @Post(':id/cancel')
  async cancel(
    @CurrentTenant() tenantId: string,
    @Param('id') id: string,
  ) {
    return this.campaignsService.cancel(tenantId, id);
  }

  @Get(':id/export')
  async exportCsv(
    @CurrentTenant() tenantId: string,
    @Param('id') id: string,
    @Res() res: { setHeader: (k: string, v: string) => void; send: (body: string) => void },
  ) {
    const csv = await this.campaignsService.exportCsv(tenantId, id);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="campanha-${id}.csv"`);
    res.send(csv);
  }
}
