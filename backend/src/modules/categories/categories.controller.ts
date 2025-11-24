import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CategoriesService } from './categories.service';
import { CurrentTenant } from '../../common/decorators/current-tenant.decorator';

@ApiTags('categories')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Post()
  @ApiOperation({ summary: 'Crear nueva categoría' })
  create(@CurrentTenant() tenantId: string, @Body() createCategoryDto: any) {
    return this.categoriesService.create(tenantId, createCategoryDto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todas las categorías del tenant' })
  findAll(@CurrentTenant() tenantId: string) {
    return this.categoriesService.findAll(tenantId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener categoría por ID' })
  findOne(@CurrentTenant() tenantId: string, @Param('id') id: string) {
    return this.categoriesService.findOne(tenantId, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar categoría' })
  update(
    @CurrentTenant() tenantId: string,
    @Param('id') id: string,
    @Body() updateCategoryDto: any,
  ) {
    return this.categoriesService.update(tenantId, id, updateCategoryDto);
  }

  @Post('reorder')
  @ApiOperation({ summary: 'Reordenar categorías' })
  reorder(
    @CurrentTenant() tenantId: string,
    @Body('categoryIds') categoryIds: string[],
  ) {
    return this.categoriesService.reorder(tenantId, categoryIds);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar categoría (soft delete)' })
  remove(@CurrentTenant() tenantId: string, @Param('id') id: string) {
    return this.categoriesService.remove(tenantId, id);
  }
}
