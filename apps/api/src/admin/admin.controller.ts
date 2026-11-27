import { Controller, Get, Header, Query, Res, UseGuards } from '@nestjs/common';
import { Response } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AdminService } from './admin.service';
import { ConsultationsService } from '../consultations/consultations.service';
import { PrismaService } from '../prisma/prisma.service';
import { csvEscape } from '../common/attributes';

@UseGuards(JwtAuthGuard)
@Controller('admin')
export class AdminController {
  constructor(
    private readonly admin: AdminService,
    private readonly consultations: ConsultationsService,
    private readonly prisma: PrismaService,
  ) {}

  @Get('stats')
  stats() {
    return this.admin.stats();
  }

  @Get('consultations')
  listConsultations(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('productId') productId?: string,
  ) {
    return this.consultations.list({
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 20,
      productId,
    });
  }

  @Get('export/products.csv')
  @Header('Content-Type', 'text/csv; charset=utf-8')
  async exportProducts(@Res() res: Response) {
    const products = await this.prisma.product.findMany({
      include: { category: { select: { name: true } }, images: { orderBy: { sortOrder: 'asc' }, take: 1 } },
      orderBy: { createdAt: 'desc' },
    });
    const header = ['id', 'titulo', 'slug', 'categoria', 'precio', 'moneda', 'operacion', 'condicion', 'stock', 'estado', 'destacado', 'ubicacion', 'vistas', 'imagen', 'creado'];
    const rows = products.map((p) => [
      p.id,
      p.title,
      p.slug,
      p.category.name,
      p.price?.toString() ?? '',
      p.currency,
      p.listingType,
      p.condition,
      p.stock,
      p.status,
      p.isFeatured ? 'si' : 'no',
      p.location,
      p.viewCount,
      p.images[0]?.url,
      p.createdAt.toISOString(),
    ]);
    const csv = [header, ...rows].map((r) => r.map(csvEscape).join(',')).join('\r\n');
    res.setHeader('Content-Disposition', 'attachment; filename="productos.csv"');
    res.send('﻿' + csv); // BOM para Excel
  }

  @Get('export/consultations.csv')
  @Header('Content-Type', 'text/csv; charset=utf-8')
  async exportConsultations(@Res() res: Response) {
    const items = await this.prisma.consultation.findMany({
      include: { product: { select: { title: true } } },
      orderBy: { createdAt: 'desc' },
    });
    const header = ['id', 'fecha', 'producto', 'items', 'mensaje'];
    const rows = items.map((c) => [
      c.id,
      c.createdAt.toISOString(),
      c.product?.title ?? '',
      c.items ? JSON.stringify(c.items) : '',
      c.message ?? '',
    ]);
    const csv = [header, ...rows].map((r) => r.map(csvEscape).join(',')).join('\r\n');
    res.setHeader('Content-Disposition', 'attachment; filename="consultas.csv"');
    res.send('﻿' + csv);
  }
}
