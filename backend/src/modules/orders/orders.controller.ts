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
import { OrdersService } from './orders.service';
import { CurrentTenant } from '../../common/decorators/current-tenant.decorator';

@ApiTags('orders')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @ApiOperation({ summary: 'Crear nueva orden' })
  create(@CurrentTenant() tenantId: string, @Body() createOrderDto: any) {
    return this.ordersService.create(tenantId, createOrderDto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todas las órdenes del tenant' })
  @ApiQuery({ name: 'storeId', required: false })
  @ApiQuery({ name: 'status', required: false })
  @ApiQuery({ name: 'tableId', required: false })
  @ApiQuery({ name: 'date', required: false })
  findAll(
    @CurrentTenant() tenantId: string,
    @Query('storeId') storeId?: string,
    @Query('status') status?: string,
    @Query('tableId') tableId?: string,
    @Query('date') date?: string,
  ) {
    return this.ordersService.findAll(tenantId, { storeId, status, tableId, date });
  }

  @Get('table/:tableId')
  @ApiOperation({ summary: 'Obtener órdenes activas de una mesa' })
  findByTable(
    @CurrentTenant() tenantId: string,
    @Param('tableId') tableId: string,
  ) {
    return this.ordersService.findByTable(tenantId, tableId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener orden por ID' })
  findOne(@CurrentTenant() tenantId: string, @Param('id') id: string) {
    return this.ordersService.findOne(tenantId, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar orden' })
  update(
    @CurrentTenant() tenantId: string,
    @Param('id') id: string,
    @Body() updateOrderDto: any,
  ) {
    return this.ordersService.update(tenantId, id, updateOrderDto);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Actualizar estado de la orden' })
  updateStatus(
    @CurrentTenant() tenantId: string,
    @Param('id') id: string,
    @Body('status') status: string,
  ) {
    return this.ordersService.updateStatus(tenantId, id, status);
  }

  @Post(':id/items')
  @ApiOperation({ summary: 'Agregar items a la orden' })
  addItems(
    @CurrentTenant() tenantId: string,
    @Param('id') id: string,
    @Body('items') items: any[],
  ) {
    return this.ordersService.addItems(tenantId, id, items);
  }

  @Delete(':id/items/:itemId')
  @ApiOperation({ summary: 'Eliminar item de la orden' })
  removeItem(
    @CurrentTenant() tenantId: string,
    @Param('id') id: string,
    @Param('itemId') itemId: string,
  ) {
    return this.ordersService.removeItem(tenantId, id, itemId);
  }

  @Post(':id/cancel')
  @ApiOperation({ summary: 'Cancelar orden' })
  cancel(
    @CurrentTenant() tenantId: string,
    @Param('id') id: string,
    @Body('reason') reason: string,
  ) {
    return this.ordersService.cancel(tenantId, id, reason);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar orden (solo para testing)' })
  remove(@CurrentTenant() tenantId: string, @Param('id') id: string) {
    return this.ordersService.update(tenantId, id, { isActive: false });
  }
}
