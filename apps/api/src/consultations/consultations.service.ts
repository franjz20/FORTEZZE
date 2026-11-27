import { BadRequestException, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateConsultationDto } from './consultation.dto';

@Injectable()
export class ConsultationsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateConsultationDto) {
    let productId: string | null = null;
    if (dto.productId) {
      const product = await this.prisma.product.findUnique({
        where: { id: dto.productId },
        select: { id: true },
      });
      if (!product) throw new BadRequestException('Producto inexistente');
      productId = product.id;
    }
    return this.prisma.consultation.create({
      data: {
        productId,
        items: dto.items?.length
          ? (dto.items as unknown as Prisma.InputJsonValue)
          : undefined,
        message: dto.message,
      },
    });
  }

  list(params: { page?: number; limit?: number; productId?: string }) {
    const page = params.page ?? 1;
    const limit = params.limit ?? 20;
    const where = params.productId ? { productId: params.productId } : {};
    return Promise.all([
      this.prisma.consultation.count({ where }),
      this.prisma.consultation.findMany({
        where,
        include: { product: { select: { id: true, title: true, slug: true } } },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]).then(([total, items]) => ({
      items,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    }));
  }
}
