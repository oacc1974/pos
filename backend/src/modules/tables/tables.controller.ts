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
import { TablesService } from './tables.service';
import { CurrentTenant } from '../../common/decorators/current-tenant.decorator';

@ApiTags('tables')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('tables')
export class TablesController {
  constructor(private readonly tablesService: TablesService) {}

  @Post()
  @ApiOperation({ summary: 'Crear nueva mesa' })
  create(@CurrentTenant() tenantId: string, @Body() createTableDto: any) {
    return this.tablesService.create(tenantId, createTableDto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todas las mesas del tenant' })
  @ApiQuery({ name: 'storeId', required: false })
  @ApiQuery({ name: 'status', required: false })
  @ApiQuery({ name: 'section', required: false })
  findAll(
    @CurrentTenant() tenantId: string,
    @Query('storeId') storeId?: string,
    @Query('status') status?: string,
    @Query('section') section?: string,
  ) {
    return this.tablesService.findAll(tenantId, { storeId, status, section });
  }

  @Get('store/:storeId')
  @ApiOperation({ summary: 'Listar mesas por tienda' })
  findByStore(
    @CurrentTenant() tenantId: string,
    @Param('storeId') storeId: string,
  ) {
    return this.tablesService.findByStore(tenantId, storeId);
  }

  @Get('store/:storeId/available')
  @ApiOperation({ summary: 'Listar mesas disponibles de una tienda' })
  findAvailable(
    @CurrentTenant() tenantId: string,
    @Param('storeId') storeId: string,
  ) {
    return this.tablesService.findAvailable(tenantId, storeId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener mesa por ID' })
  findOne(@CurrentTenant() tenantId: string, @Param('id') id: string) {
    return this.tablesService.findOne(tenantId, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar mesa' })
  update(
    @CurrentTenant() tenantId: string,
    @Param('id') id: string,
    @Body() updateTableDto: any,
  ) {
    return this.tablesService.update(tenantId, id, updateTableDto);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Actualizar estado de la mesa' })
  updateStatus(
    @CurrentTenant() tenantId: string,
    @Param('id') id: string,
    @Body('status') status: string,
    @Body('orderId') orderId?: string,
  ) {
    return this.tablesService.updateStatus(tenantId, id, status, orderId);
  }

  @Post('merge')
  @ApiOperation({ summary: 'Unir mesas' })
  mergeTables(
    @CurrentTenant() tenantId: string,
    @Body('tableIds') tableIds: string[],
    @Body('mainTableId') mainTableId: string,
  ) {
    return this.tablesService.mergeTables(tenantId, tableIds, mainTableId);
  }

  @Post(':id/split')
  @ApiOperation({ summary: 'Separar mesas unidas' })
  splitTable(@CurrentTenant() tenantId: string, @Param('id') id: string) {
    return this.tablesService.splitTable(tenantId, id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar mesa (soft delete)' })
  remove(@CurrentTenant() tenantId: string, @Param('id') id: string) {
    return this.tablesService.remove(tenantId, id);
  }
}
