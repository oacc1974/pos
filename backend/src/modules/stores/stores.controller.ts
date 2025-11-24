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
import { StoresService } from './stores.service';
import { CurrentTenant } from '../../common/decorators/current-tenant.decorator';

@ApiTags('stores')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('stores')
export class StoresController {
  constructor(private readonly storesService: StoresService) {}

  @Post()
  @ApiOperation({ summary: 'Crear nueva tienda' })
  create(@CurrentTenant() tenantId: string, @Body() createStoreDto: any) {
    return this.storesService.create(tenantId, createStoreDto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todas las tiendas del tenant' })
  findAll(@CurrentTenant() tenantId: string) {
    return this.storesService.findAll(tenantId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener tienda por ID' })
  findOne(@CurrentTenant() tenantId: string, @Param('id') id: string) {
    return this.storesService.findOne(tenantId, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar tienda' })
  update(
    @CurrentTenant() tenantId: string,
    @Param('id') id: string,
    @Body() updateStoreDto: any,
  ) {
    return this.storesService.update(tenantId, id, updateStoreDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar tienda (soft delete)' })
  remove(@CurrentTenant() tenantId: string, @Param('id') id: string) {
    return this.storesService.remove(tenantId, id);
  }
}
