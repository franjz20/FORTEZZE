import { Controller, Get, Param, Query } from '@nestjs/common';
import { ProductsService } from './products.service';
import { QueryProductsDto } from './product.dto';

@Controller('products')
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get()
  list(@Query() query: QueryProductsDto) {
    return this.products.listPublic(query);
  }

  @Get('featured')
  featured(@Query('limit') limit?: string) {
    return this.products.featured(limit ? Number(limit) : 8);
  }

  @Get('newest')
  newest(@Query('limit') limit?: string) {
    return this.products.newest(limit ? Number(limit) : 8);
  }

  @Get(':slug')
  findBySlug(@Param('slug') slug: string) {
    return this.products.findBySlugPublic(slug);
  }
}
