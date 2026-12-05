import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class SegmentsService {
  constructor(private readonly prisma: PrismaService) {}

  async getSegmentedContacts(
    tenantId: string,
    filter: 'allOptIn' | 'recent30' | 'tag',
    tag?: string,
  ) {
    const where: any = { tenantId, consentStatus: 'OPT_IN' };

    if (filter === 'recent30') {
      const date = new Date();
      date.setDate(date.getDate() - 30);
      where.createdAt = { gte: date };
    } else if (filter === 'tag' && tag) {
      where.tags = { has: tag.trim() };
    }

    return this.prisma.contact.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }
}
