import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { ReceiptsService } from './receipts.service';
import { CurrentTenant } from '../../common/decorators/current-tenant.decorator';

@ApiTags('receipts')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('receipts')
export class ReceiptsController {
  constructor(private readonly receiptsService: ReceiptsService) {}

  @Post()
  @ApiOperation({ summary: 'Crear nuevo recibo' })
  create(@CurrentTenant() tenantId: string, @Body() createReceiptDto: any) {
    return this.receiptsService.create(tenantId, createReceiptDto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todos los recibos' })
  @ApiQuery({ name: 'storeId', required: false })
  @ApiQuery({ name: 'orderId', required: false })
  @ApiQuery({ name: 'paymentMethod', required: false })
  @ApiQuery({ name: 'date', required: false })
  findAll(
    @CurrentTenant() tenantId: string,
    @Query('storeId') storeId?: string,
    @Query('orderId') orderId?: string,
    @Query('paymentMethod') paymentMethod?: string,
    @Query('date') date?: string,
  ) {
    return this.receiptsService.findAll(tenantId, {
      storeId,
      orderId,
      paymentMethod,
      date,
    });
  }

  @Get('order/:orderId')
  @ApiOperation({ summary: 'Obtener recibos de una orden' })
  findByOrder(
    @CurrentTenant() tenantId: string,
    @Param('orderId') orderId: string,
  ) {
    return this.receiptsService.findByOrder(tenantId, orderId);
  }

  @Get('number/:receiptNumber')
  @ApiOperation({ summary: 'Buscar recibo por número' })
  findByReceiptNumber(
    @CurrentTenant() tenantId: string,
    @Param('receiptNumber') receiptNumber: string,
  ) {
    return this.receiptsService.findByReceiptNumber(tenantId, receiptNumber);
  }

  @Get('sales-summary')
  @ApiOperation({ summary: 'Obtener resumen de ventas' })
  @ApiQuery({ name: 'storeId', required: true })
  @ApiQuery({ name: 'startDate', required: true })
  @ApiQuery({ name: 'endDate', required: true })
  getSalesSummary(
    @CurrentTenant() tenantId: string,
    @Query('storeId') storeId: string,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    return this.receiptsService.getSalesSummary(
      tenantId,
      storeId,
      new Date(startDate),
      new Date(endDate),
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener recibo por ID' })
  findOne(@CurrentTenant() tenantId: string, @Param('id') id: string) {
    return this.receiptsService.findOne(tenantId, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar recibo' })
  update(
    @CurrentTenant() tenantId: string,
    @Param('id') id: string,
    @Body() updateReceiptDto: any,
  ) {
    return this.receiptsService.update(tenantId, id, updateReceiptDto);
  }
}
