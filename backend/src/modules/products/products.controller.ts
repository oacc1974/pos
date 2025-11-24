import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { ProductsService } from './products.service';
import { CurrentTenant } from '../../common/decorators/current-tenant.decorator';

@ApiTags('products')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  @ApiOperation({ summary: 'Crear nuevo producto' })
  create(@CurrentTenant() tenantId: string, @Body() createProductDto: any) {
    return this.productsService.create(tenantId, createProductDto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todos los productos del tenant' })
  @ApiQuery({ name: 'categoryId', required: false })
  @ApiQuery({ name: 'search', required: false })
  findAll(
    @CurrentTenant() tenantId: string,
    @Query('categoryId') categoryId?: string,
    @Query('search') search?: string,
  ) {
    return this.productsService.findAll(tenantId, { categoryId, search });
  }

  @Get('category/:categoryId')
  @ApiOperation({ summary: 'Listar productos por categoría' })
  findByCategory(
    @CurrentTenant() tenantId: string,
    @Param('categoryId') categoryId: string,
  ) {
    return this.productsService.findByCategory(tenantId, categoryId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener producto por ID' })
  findOne(@CurrentTenant() tenantId: string, @Param('id') id: string) {
    return this.productsService.findOne(tenantId, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar producto' })
  update(
    @CurrentTenant() tenantId: string,
    @Param('id') id: string,
    @Body() updateProductDto: any,
  ) {
    return this.productsService.update(tenantId, id, updateProductDto);
  }

  @Patch(':id/stock')
  @ApiOperation({ summary: 'Actualizar stock del producto' })
  updateStock(
    @CurrentTenant() tenantId: string,
    @Param('id') id: string,
    @Body('quantity') quantity: number,
  ) {
    return this.productsService.updateStock(tenantId, id, quantity);
  }

  @Patch(':id/toggle-availability')
  @ApiOperation({ summary: 'Alternar disponibilidad del producto' })
  toggleAvailability(@CurrentTenant() tenantId: string, @Param('id') id: string) {
    return this.productsService.toggleAvailability(tenantId, id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar producto (soft delete)' })
  remove(@CurrentTenant() tenantId: string, @Param('id') id: string) {
    return this.productsService.remove(tenantId, id);
  }
}
