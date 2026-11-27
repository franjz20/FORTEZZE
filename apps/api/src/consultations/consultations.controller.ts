import { Body, Controller, Post } from '@nestjs/common';

import { Throttle } from '@nestjs/throttler';

import { ConsultationsService } from './consultations.service';
import { CreateConsultationDto } from './consultation.dto';

@Controller('consultations')
export class ConsultationsController {
  constructor(private readonly consultations: ConsultationsService) {}

  //Ruta pública: 20 por minuto por IP (varias personas pueden compartir IP
  //en redes móviles, por eso no es más bajo)
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  @Post()
  create(@Body() dto: CreateConsultationDto) {
    return this.consultations.create(dto);
  }
}
