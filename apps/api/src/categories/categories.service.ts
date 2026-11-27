import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CacheService } from '../cache/cache.service';
import { CategoryAttribute, slugify, uniqueSlug } from '../common/attributes';
import { CreateCategoryDto, UpdateCategoryDto } from './category.dto';

const CATEGORY_INCLUDE = {
  children: { where: { isActive: true }, orderBy: { sortOrder: 'asc' as const }, select: { id: true, name: true, slug: true } },
  _count: { select: { products: { where: { status: 'ACTIVE' as const } } } },
};

//Las claves ya validas se respetan tal cual
const ATTRIBUTE_KEY = /^[a-zA-Z][a-zA-Z0-9_]{0,59}$/;

@Injectable()
export class CategoriesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
  ) {}

  private async invalidate() {
    await this.cache.delByPrefix('categories:');
    await this.cache.delByPrefix('products:');
  }

  async findAllActive() {
    return this.cache.getOrSet('categories:tree', () =>
      this.prisma.category.findMany({
        where: { isActive: true, parentId: null },
        orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
        include: CATEGORY_INCLUDE,
      }),
      120,
    );
  }

  async findBySlug(slug: string) {
    const category = await this.prisma.category.findUnique({
      where: { slug },
      include: CATEGORY_INCLUDE,
    });
    if (!category || !category.isActive) throw new NotFoundException('Categoria no encontrada');
    return category;
  }

  async findAllAdmin() {
    return this.prisma.category.findMany({
      where: { parentId: null },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      include: {
        children: {
          orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
          include: {
            children: { orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }] },
          },
        },
        _count: { select: { products: true } },
      },
    });
  }

  async findOneAdmin(id: string) {
    const category = await this.prisma.category.findUnique({
      where: { id },
      include: { children: true },
    });
    if (!category) throw new NotFoundException('Categoria no encontrada');
    return category;
  }

  private normalizeAttributes(attributes?: CategoryAttributeDtoLike[]): CategoryAttribute[] {
    if (!attributes) return [];
    return attributes.map((a) => ({
      // key: slugify(a.key).replace(/-/g, '_') || a.key,
      key: ATTRIBUTE_KEY.test(a.key) ? a.key : slugify(a.key).replace(/-/g, '_') || a.key, 
      label: a.label,
      type: a.type,
      required: !!a.required,
      options: a.type === 'select' ? (a.options ?? []).filter(Boolean) : undefined,
      unit: a.unit || undefined,
    }));
  }

  async create(dto: CreateCategoryDto) {
    if (dto.parentId) await this.assertCategory(dto.parentId);
    const attributes = this.normalizeAttributes(dto.attributes);
    const base = dto.slug || dto.name;
    const slug = await uniqueSlug(base, (s) =>
      this.prisma.category.findUnique({ where: { slug: s } }).then(Boolean),
    );
    const category = await this.prisma.category.create({
      data: {
        name: dto.name,
        slug,
        description: dto.description,
        imageUrl: dto.imageUrl,
        parentId: dto.parentId || null,
        attributes: attributes as unknown as Prisma.InputJsonValue,
        sortOrder: dto.sortOrder ?? 0,
        isActive: dto.isActive ?? true,

        purchaseMode: dto.purchaseMode ?? 'CART',
        allowsRent: dto.allowsRent ?? false,
      },
    });
    await this.invalidate();
    return category;
  }

  async update(id: string, dto: UpdateCategoryDto) {
    await this.assertCategory(id);
    if (dto.parentId === id) throw new BadRequestException('Una categoria no puede ser su propio padre');
    if (dto.parentId) await this.assertCategory(dto.parentId);

    const data: Prisma.CategoryUpdateInput = {};
    if (dto.name !== undefined) data.name = dto.name;
    if (dto.slug !== undefined) {
      const slug = await uniqueSlug(dto.slug, async (s) => {
        const existing = await this.prisma.category.findUnique({ where: { slug: s } });
        return !!existing && existing.id !== id;
      });
      data.slug = slug;
    }
    if (dto.description !== undefined) data.description = dto.description;
    if (dto.imageUrl !== undefined) data.imageUrl = dto.imageUrl;
    if (dto.parentId !== undefined) data.parent = dto.parentId ? { connect: { id: dto.parentId } } : { disconnect: true };
    if (dto.attributes !== undefined) {
      data.attributes = this.normalizeAttributes(dto.attributes) as unknown as Prisma.InputJsonValue;
    }
    if (dto.sortOrder !== undefined) data.sortOrder = dto.sortOrder;
    if (dto.isActive !== undefined) data.isActive = dto.isActive;

    if (dto.purchaseMode !== undefined) data.purchaseMode = dto.purchaseMode;
    if (dto.allowsRent !== undefined) data.allowsRent = dto.allowsRent;

    const category = await this.prisma.category.update({ where: { id }, data });
    await this.invalidate();
    return category;
  }

  async remove(id: string) {
    await this.assertCategory(id);
    const productsCount = await this.prisma.product.count({ where: { categoryId: id } });
    if (productsCount > 0) {
      throw new BadRequestException(
        `No se puede eliminar: la categoria tiene ${productsCount} producto(s). Reasignalos o desactivalos primero.`,
      );
    }
    await this.prisma.category.delete({ where: { id } });
    await this.invalidate();
    return { deleted: true };
  }

  private async assertCategory(id: string) {
    const exists = await this.prisma.category.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException('Categoria no encontrada');
    return exists;
  }
}

type CategoryAttributeDtoLike = CategoryAttribute;
