import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ListingType, Prisma, ProductStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CacheService } from '../cache/cache.service';
import { CategoryAttribute, uniqueSlug } from '../common/attributes';
import {
  CreateProductDto,
  ProductSort,
  QueryProductsDto,
  UpdateProductDto,
} from './product.dto';

const PRODUCT_INCLUDE = {
  category: { select: { id: true, name: true, slug: true, purchaseMode: true, allowsRent: true } },
  images: { orderBy: { sortOrder: 'asc' as const } },
} satisfies Prisma.ProductInclude;

type ProductWithRelations = Prisma.ProductGetPayload<{ include: typeof PRODUCT_INCLUDE }>;

@Injectable()
export class ProductsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
  ) {}

  private async invalidate() {
    await this.cache.delByPrefix('products:');
  }

  // ---------- Publico ----------

  async listPublic(query: QueryProductsDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 12;
    const cacheKey = `products:list:${JSON.stringify({ ...query, page, limit })}`;
    return this.cache.getOrSet(cacheKey, () => this.queryProducts(query, page, limit, ProductStatus.ACTIVE), 60);
  }

  async findBySlugPublic(slug: string) {
    const cacheKey = `products:slug:${slug}`;
    const product = await this.cache.getOrSet<ProductWithRelations | null>(
      cacheKey,
      async () => {
        const p = await this.prisma.product.findUnique({
          where: { slug },
          include: PRODUCT_INCLUDE,
        });
        if (!p || p.status !== ProductStatus.ACTIVE) return null;
        return p;
      },
      120,
    );
    if (!product) throw new NotFoundException('Producto no encontrado');
    // fire-and-forget: no bloquea la respuesta
    this.prisma.product
      .update({ where: { id: product.id }, data: { viewCount: { increment: 1 } } })
      .catch(() => undefined);
    return product;
  }

  async featured(limit = 8) {
    return this.cache.getOrSet(
      `products:featured:${limit}`,
      () =>
        this.prisma.product.findMany({
          where: { 
            status: ProductStatus.ACTIVE, 
            isFeatured: true, 
            // stock: { gt: 0 }
            // Las piezas únicas (modo INQUIRY) no usan Stock
            OR: [{ stock: { gt: 0 } }, { category: { purchaseMode: 'INQUIRY' } }],
          },
          include: PRODUCT_INCLUDE,
          orderBy: [{ createdAt: 'desc' }],
          take: limit,
        }),
      120,
    );
  }

  async newest(limit = 8) {
    return this.cache.getOrSet(
      `products:newest:${limit}`,
      () =>
        this.prisma.product.findMany({
          where: { status: ProductStatus.ACTIVE },
          include: PRODUCT_INCLUDE,
          orderBy: [{ createdAt: 'desc' }],
          take: limit,
        }),
      120,
    );
  }

  // ---------- Admin ----------

  async listAdmin(query: QueryProductsDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    return this.queryProducts(query, page, limit, null);
  }

  async findOneAdmin(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: PRODUCT_INCLUDE,
    });
    if (!product) throw new NotFoundException('Producto no encontrado');
    return product;
  }

  async findBySlugAdmin(slug: string) {
    return this.prisma.product.findUnique({ where: { slug }, include: PRODUCT_INCLUDE });
  }

  // ---------- CRUD ----------

  async create(dto: CreateProductDto) {
    const category = await this.assertCategory(dto.categoryId);

    this.assertListingType(category, dto.listingType ?? 'SALE');

    const attributes = this.validateAttributes(category.attributes as unknown as CategoryAttribute[], dto.attributes ?? {});
    const slug = await uniqueSlug(dto.slug || dto.title, (s) =>
      this.prisma.product.findUnique({ where: { slug: s } }).then(Boolean),
    );
    const product = await this.prisma.product.create({
      data: {
        title: dto.title,
        slug,
        categoryId: dto.categoryId,
        description: dto.description,
        price: dto.price,

        currency: dto.currency ?? 'ARS',
        listingType: dto.listingType ?? 'SALE',

        compareAtPrice: dto.compareAtPrice,
        condition: dto.condition ?? 'USED',
        // stock: dto.stock ?? 0,
        stock: dto.stock ?? (category.purchaseMode === 'INQUIRY' ? 1 : 0),
        
        status: dto.status ?? 'DRAFT',
        isFeatured: dto.isFeatured ?? false,
        location: dto.location,
        attributes: attributes as Prisma.InputJsonValue,
        images: dto.images?.length
          ? {
              create: dto.images.map((img, i) => ({
                url: img.url,
                publicId: img.publicId,
                sortOrder: img.sortOrder ?? i,
              })),
            }
          : undefined,
      },
      include: PRODUCT_INCLUDE,
    });
    await this.invalidate();
    return product;
  }

  async update(id: string, dto: UpdateProductDto) {
    const existing = await this.findOneAdmin(id);
    const categoryId = dto.categoryId ?? existing.categoryId;
    const category = await this.assertCategory(categoryId);

    this.assertListingType(category, dto.listingType ?? existing.listingType);

    let attributes = existing.attributes as Record<string, unknown>;
    if (dto.attributes !== undefined) {
      attributes = this.validateAttributes(category.attributes as unknown as CategoryAttribute[], dto.attributes);
    }

    const data: Prisma.ProductUpdateInput = {};
    if (dto.title !== undefined) data.title = dto.title;
    if (dto.slug !== undefined) {
      const slug = await uniqueSlug(dto.slug, async (s) => {
        const found = await this.prisma.product.findUnique({ where: { slug: s } });
        return !!found && found.id !== id;
      });
      data.slug = slug;
    }
    if (dto.categoryId !== undefined) data.category = { connect: { id: dto.categoryId } };
    if (dto.description !== undefined) data.description = dto.description;
    if (dto.price !== undefined) data.price = dto.price;

    if (dto.currency != null) data.currency = dto.currency;
    if (dto.listingType != null) data.listingType = dto.listingType;

    if (dto.compareAtPrice !== undefined) data.compareAtPrice = dto.compareAtPrice;
    if (dto.condition !== undefined) data.condition = dto.condition;
    if (dto.stock !== undefined) data.stock = dto.stock;
    if (dto.status !== undefined) data.status = dto.status;
    if (dto.isFeatured !== undefined) data.isFeatured = dto.isFeatured;
    if (dto.location !== undefined) data.location = dto.location;
    data.attributes = attributes as Prisma.InputJsonValue;

    const product = await this.prisma.$transaction(async (tx) => {
      if (dto.images !== undefined) {
        await tx.productImage.deleteMany({ where: { productId: id } });
        if (dto.images.length) {
          await tx.productImage.createMany({
            data: dto.images.map((img, i) => ({
              productId: id,
              url: img.url,
              publicId: img.publicId,
              sortOrder: img.sortOrder ?? i,
            })),
          });
        }
      }
      return tx.product.update({ where: { id }, data, include: PRODUCT_INCLUDE });
    });
    await this.invalidate();
    return product;
  }

  async remove(id: string) {
    await this.findOneAdmin(id);
    await this.prisma.product.delete({ where: { id } });
    await this.invalidate();
    return { deleted: true };
  }

  // ---------- Helpers ----------

  private async queryProducts(query: QueryProductsDto, page: number, limit: number, status: ProductStatus | null) {
    const where = await this.buildWhere(query, status);
    const orderBy = this.buildOrderBy(query.sort);

    const [total, items] = await Promise.all([
      this.prisma.product.count({ where }),
      this.prisma.product.findMany({
        where,
        include: PRODUCT_INCLUDE,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    return { items, total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) };
  }

  private async buildWhere(query: QueryProductsDto, status: ProductStatus | null): Promise<Prisma.ProductWhereInput> {
    const where: Prisma.ProductWhereInput = {};
    if (status) where.status = status;

    if (query.q?.trim()) {
      const q = query.q.trim();
      where.OR = [
        { title: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
      ];
    }

    if (query.category) {
      const ids = await this.resolveCategoryIds(query.category);
      if (ids.length === 0) {
        where.id = '___none___'; // categoria inexistente -> sin resultados
      } else {
        where.categoryId = { in: ids };
      }
    }

    if (query.minPrice !== undefined || query.maxPrice !== undefined) {
      where.price = {
        ...(query.minPrice !== undefined && { gte: query.minPrice }),
        ...(query.maxPrice !== undefined && { lte: query.maxPrice }),
      };
    }

    if (query.condition) where.condition = query.condition;

    if (query.listingType) where.listingType = query.listingType;
    if (query.currency) where.currency = query.currency;
    
    return where;
  }

  private buildOrderBy(sort?: ProductSort): Prisma.ProductOrderByWithRelationInput[] {
    switch (sort) {
      case 'price_asc':
        return [{ price: { sort: 'asc', nulls: 'last' } }];
      case 'price_desc':
        return [{ price: { sort: 'desc', nulls: 'last' } }];
      case 'relevant':
        return [{ isFeatured: 'desc' }, { viewCount: 'desc' }, { createdAt: 'desc' }];
      case 'newest':
      default:
        return [{ createdAt: 'desc' }];
    }
  }

  /** Devuelve el id de la categoria + todos sus descendientes (para filtrar por padre). */
  private async resolveCategoryIds(slugOrId: string): Promise<string[]> {
    const category = await this.prisma.category.findFirst({
      where: { OR: [{ slug: slugOrId }, { id: slugOrId }] },
      select: { id: true },
    });
    if (!category) return [];
    return this.descendantIds(category.id);
  }

  private async descendantIds(rootId: string): Promise<string[]> {
    const all = await this.prisma.category.findMany({ select: { id: true, parentId: true } });
    const childrenOf = new Map<string, string[]>();
    for (const c of all) {
      if (!c.parentId) continue;
      const list = childrenOf.get(c.parentId) ?? [];
      list.push(c.id);
      childrenOf.set(c.parentId, list);
    }
    const ids = [rootId];
    const queue = [rootId];
    while (queue.length) {
      const current = queue.shift()!;
      for (const child of childrenOf.get(current) ?? []) {
        ids.push(child);
        queue.push(child);
      }
    }
    return ids;
  }

  private assertListingType(category: { allowsRent: boolean }, listingType: ListingType) {
    if (listingType === 'RENT' && !category.allowsRent) {
      throw new BadRequestException('Esta categoría no admite alquileres');
    }
  }

  private async assertCategory(id: string) {
    const category = await this.prisma.category.findUnique({ where: { id } });
    if (!category) throw new NotFoundException('Categoria no encontrada');
    return category;
  }

  /**
   * Valida/coerciona los valores de atributos del producto contra el schema
   * definido en la categoria. Los campos requeridos deben estar presentes.
   */
  private validateAttributes(
    schema: CategoryAttribute[],
    values: Record<string, unknown>,
  ): Record<string, unknown> {
    const result: Record<string, unknown> = {};
    const allowedKeys = new Set(schema.map((a) => a.key));

    for (const attr of schema) {
      const raw = values[attr.key];
      if (raw === undefined || raw === null || raw === '') {
        if (attr.required) {
          throw new BadRequestException(`El atributo "${attr.label}" es requerido`);
        }
        continue;
      }
      switch (attr.type) {
        case 'number': {
          const n = Number(raw);
          if (Number.isNaN(n)) throw new BadRequestException(`"${attr.label}" debe ser un numero`);
          result[attr.key] = n;
          break;
        }
        case 'boolean':
          result[attr.key] = raw === true || raw === 'true';
          break;
        case 'select':
          if (attr.options?.length && !attr.options.includes(String(raw))) {
            throw new BadRequestException(`"${attr.label}" debe ser una de las opciones definidas`);
          }
          result[attr.key] = String(raw);
          break;
        default:
          result[attr.key] = String(raw).slice(0, 2000);
      }
    }

    // Conservar claves extra solo si la categoria no define schema (libre)
    if (schema.length === 0) {
      for (const [k, v] of Object.entries(values)) {
        if (!allowedKeys.has(k)) result[k] = v;
      }
    }
    return result;
  }
}
