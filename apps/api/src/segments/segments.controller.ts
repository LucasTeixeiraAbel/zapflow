import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { SegmentsService } from './segments.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentTenant } from '../auth/current-user.decorator';

@UseGuards(JwtAuthGuard)
@Controller('segments')
export class SegmentsController {
  constructor(private readonly segmentsService: SegmentsService) {}

  @Get('contacts')
  async getContacts(
    @CurrentTenant() tenantId: string,
    @Query('type') type: 'allOptIn' | 'recent30' | 'tag' = 'allOptIn',
    @Query('tag') tag?: string,
  ) {
    return this.segmentsService.getSegmentedContacts(tenantId, type, tag);
  }
}
