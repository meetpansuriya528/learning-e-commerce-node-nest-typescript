import { Controller, Get, Post, Body, Param, Delete, Query, Put, UseGuards } from '@nestjs/common';
import { ProductService } from './product.service.js';
import { RegisterProductDto } from './dto/create-product.dto.js';
import { AuthenticationGuard, AuthorizationMiddlewareGuard } from '../middleware/index.js';
import { Roles } from '../common/index.js'


@UseGuards(AuthenticationGuard, AuthorizationMiddlewareGuard)
@Controller('product')
export class ProductController {
  constructor(private readonly productService: ProductService) { }

  @Post()
  @Roles('admin')
  create(@Body() createProductDto: RegisterProductDto) {
    return this.productService.create(createProductDto);
  }

  @Get()
  @Roles('admin', 'user')
  findAll(@Query() query: { page?: number; limit?: number; search?: string }) {
    const page: number = Math.max(1, Number(query.page) || 1);
    const limit: number = Math.min(100, Math.max(1, Number(query.limit) || 100));
    const search: string = typeof query.search === "string" ? query.search : "";
    return this.productService.findAll(search, page, limit);
  }

  @Get(':id')
  @Roles('admin', 'user')
  findOne(@Param('id') id: string) {
    return this.productService.findOne(+id);
  }

  @Put(':id')
  @Roles('admin')
  update(@Param('id') id: string, @Body() updateProductDto: RegisterProductDto) {
    return this.productService.update(+id, updateProductDto);
  }

  @Delete(':id')
  @Roles('admin')
  remove(@Param('id') id: string) {
    return this.productService.remove(+id);
  }
}
