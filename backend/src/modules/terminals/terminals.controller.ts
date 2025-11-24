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
import { TerminalsService } from './terminals.service';
import { CurrentTenant } from '../../common/decorators/current-tenant.decorator';

@ApiTags('terminals')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('terminals')
export class TerminalsController {
  constructor(private readonly terminalsService: TerminalsService) {}

  @Post()
  @ApiOperation({ summary: 'Crear nuevo terminal' })
  create(@CurrentTenant() tenantId: string, @Body() createTerminalDto: any) {
    return this.terminalsService.create(tenantId, createTerminalDto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todos los terminales del tenant' })
  @ApiQuery({ name: 'storeId', required: false })
  findAll(
    @CurrentTenant() tenantId: string,
    @Query('storeId') storeId?: string,
  ) {
    return this.terminalsService.findAll(tenantId, storeId);
  }

  @Get('store/:storeId')
  @ApiOperation({ summary: 'Listar terminales por tienda' })
  findByStore(
    @CurrentTenant() tenantId: string,
    @Param('storeId') storeId: string,
  ) {
    return this.terminalsService.findByStore(tenantId, storeId);
  }

  @Get('store/:storeId/code/:code')
  @ApiOperation({ summary: 'Buscar terminal por código en tienda' })
  findByCode(
    @CurrentTenant() tenantId: string,
    @Param('storeId') storeId: string,
    @Param('code') code: string,
  ) {
    return this.terminalsService.findByCode(tenantId, storeId, code);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener terminal por ID' })
  findOne(@CurrentTenant() tenantId: string, @Param('id') id: string) {
    return this.terminalsService.findOne(tenantId, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar terminal' })
  update(
    @CurrentTenant() tenantId: string,
    @Param('id') id: string,
    @Body() updateTerminalDto: any,
  ) {
    return this.terminalsService.update(tenantId, id, updateTerminalDto);
  }

  @Patch(':id/settings')
  @ApiOperation({ summary: 'Actualizar configuración del terminal' })
  updateSettings(
    @CurrentTenant() tenantId: string,
    @Param('id') id: string,
    @Body('settings') settings: any,
  ) {
    return this.terminalsService.updateSettings(tenantId, id, settings);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar terminal (soft delete)' })
  remove(@CurrentTenant() tenantId: string, @Param('id') id: string) {
    return this.terminalsService.remove(tenantId, id);
  }
}
