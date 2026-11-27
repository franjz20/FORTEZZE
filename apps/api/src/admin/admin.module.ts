import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { ConsultationsModule } from '../consultations/consultations.module';

@Module({
  imports: [ConsultationsModule],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}
