import { Controller, Get } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Controller()
export class AppController {
  constructor(private readonly config: ConfigService) {}

  @Get('health')
  health() {
    return { status: 'ok', service: 'fortezze-api', ts: new Date().toISOString() };
  }

  @Get('config')
  publicConfig() {
    return {
      siteName: this.config.get<string>('SITE_NAME') || 'Fortezze',
      whatsappNumber: this.config.get<string>('WHATSAPP_BUSINESS_NUMBER') || '',
      cloudinary: {
        cloudName: this.config.get<string>('CLOUDINARY_CLOUD_NAME') || '',
        apiKey: this.config.get<string>('CLOUDINARY_API_KEY') || '',
      },
    };
  }
}
