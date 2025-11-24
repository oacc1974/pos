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
import { PrinterChannelsService } from './printer-channels.service';
import { CurrentTenant } from '../../common/decorators/current-tenant.decorator';

@ApiTags('printer-channels')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('printer-channels')
export class PrinterChannelsController {
  constructor(private readonly printerChannelsService: PrinterChannelsService) {}

  @Post()
  @ApiOperation({ summary: 'Crear nuevo canal de impresión' })
  create(@CurrentTenant() tenantId: string, @Body() createPrinterChannelDto: any) {
    return this.printerChannelsService.create(tenantId, createPrinterChannelDto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todos los canales de impresión' })
  @ApiQuery({ name: 'storeId', required: false })
  findAll(
    @CurrentTenant() tenantId: string,
    @Query('storeId') storeId?: string,
  ) {
    return this.printerChannelsService.findAll(tenantId, storeId);
  }

  @Get('store/:storeId')
  @ApiOperation({ summary: 'Listar canales por tienda' })
  findByStore(
    @CurrentTenant() tenantId: string,
    @Param('storeId') storeId: string,
  ) {
    return this.printerChannelsService.findByStore(tenantId, storeId);
  }

  @Get('store/:storeId/type/:type')
  @ApiOperation({ summary: 'Listar canales por tienda y tipo' })
  findByType(
    @CurrentTenant() tenantId: string,
    @Param('storeId') storeId: string,
    @Param('type') type: string,
  ) {
    return this.printerChannelsService.findByType(tenantId, storeId, type);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener canal de impresión por ID' })
  findOne(@CurrentTenant() tenantId: string, @Param('id') id: string) {
    return this.printerChannelsService.findOne(tenantId, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar canal de impresión' })
  update(
    @CurrentTenant() tenantId: string,
    @Param('id') id: string,
    @Body() updatePrinterChannelDto: any,
  ) {
    return this.printerChannelsService.update(tenantId, id, updatePrinterChannelDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar canal de impresión (soft delete)' })
  remove(@CurrentTenant() tenantId: string, @Param('id') id: string) {
    return this.printerChannelsService.remove(tenantId, id);
  }
}
