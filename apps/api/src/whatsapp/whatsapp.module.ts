import { Module } from '@nestjs/common';
import { WhatsappController } from './whatsapp.controller';
import { WhatsappService } from './whatsapp.service';
import { WebhooksController } from './webhooks.controller';

@Module({
  controllers: [WhatsappController, WebhooksController],
  providers: [WhatsappService],
  exports: [WhatsappService],
})
export class WhatsappModule {}
