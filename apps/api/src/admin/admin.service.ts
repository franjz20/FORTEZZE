import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async stats() {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const [
      totalProducts,
      activeProducts,
      draftProducts,
      outOfStock,
      totalCategories,
      totalConsultations,
      consultationsLast30d,
      productsByCategory,
      topProducts,
      recentConsultations,
    ] = await Promise.all([
      this.prisma.product.count(),
      this.prisma.product.count({ where: { status: 'ACTIVE' } }),
      this.prisma.product.count({ where: { status: 'DRAFT' } }),
      this.prisma.product.count({ where: { status: 'ACTIVE', stock: 0, category: { purchaseMode: 'CART'} } }),
      this.prisma.category.count({ where: { isActive: true } }),
      this.prisma.consultation.count(),
      this.prisma.consultation.count({ where: { createdAt: { gte: thirtyDaysAgo } } }),
      this.prisma.product.groupBy({
        by: ['categoryId'],
        where: { status: 'ACTIVE' },
        _count: { _all: true },
      }),
      this.prisma.product.findMany({
        where: { status: 'ACTIVE' },
        orderBy: { viewCount: 'desc' },
        take: 5,
        select: { id: true, title: true, slug: true, viewCount: true, price: true, currency: true },
      }),
      this.prisma.consultation.findMany({
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: { product: { select: { title: true } } },
      }),
    ]);

    const categoryIds = productsByCategory.map((c) => c.categoryId);
    const categories = await this.prisma.category.findMany({
      where: { id: { in: categoryIds } },
      select: { id: true, name: true },
    });
    const nameById = new Map(categories.map((c) => [c.id, c.name]));

    return {
      totals: {
        products: totalProducts,
        activeProducts,
        draftProducts,
        outOfStock,
        categories: totalCategories,
        consultations: totalConsultations,
        consultationsLast30d,
      },
      productsByCategory: productsByCategory.map((c) => ({
        categoryId: c.categoryId,
        category: nameById.get(c.categoryId) ?? 'Sin categoria',
        count: c._count._all,
      })),
      topProducts,
      recentConsultations,
    };
  }
}
