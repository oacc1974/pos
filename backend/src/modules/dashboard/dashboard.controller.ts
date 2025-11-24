import {
  Controller,
  Get,
  Query,
  UseGuards,
  Param,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { DashboardService } from './dashboard.service';
import { CurrentTenant } from '../../common/decorators/current-tenant.decorator';

@ApiTags('dashboard')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('overview')
  @ApiOperation({ summary: 'Obtener resumen general del dashboard' })
  @ApiQuery({ name: 'storeId', required: false })
  getOverview(
    @CurrentTenant() tenantId: string,
    @Query('storeId') storeId?: string,
  ) {
    return this.dashboardService.getOverview(tenantId, storeId);
  }

  @Get('sales-analytics')
  @ApiOperation({ summary: 'Obtener análisis de ventas' })
  @ApiQuery({ name: 'storeId', required: true })
  @ApiQuery({ name: 'startDate', required: true })
  @ApiQuery({ name: 'endDate', required: true })
  getSalesAnalytics(
    @CurrentTenant() tenantId: string,
    @Query('storeId') storeId: string,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    return this.dashboardService.getSalesAnalytics(
      tenantId,
      storeId,
      new Date(startDate),
      new Date(endDate),
    );
  }

  @Get('top-products')
  @ApiOperation({ summary: 'Obtener productos más vendidos' })
  @ApiQuery({ name: 'storeId', required: true })
  @ApiQuery({ name: 'startDate', required: true })
  @ApiQuery({ name: 'endDate', required: true })
  @ApiQuery({ name: 'limit', required: false })
  getTopProducts(
    @CurrentTenant() tenantId: string,
    @Query('storeId') storeId: string,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @Query('limit') limit?: string,
  ) {
    return this.dashboardService.getTopProducts(
      tenantId,
      storeId,
      new Date(startDate),
      new Date(endDate),
      limit ? parseInt(limit) : 10,
    );
  }

  @Get('waiter-performance')
  @ApiOperation({ summary: 'Obtener rendimiento de meseros' })
  @ApiQuery({ name: 'storeId', required: true })
  @ApiQuery({ name: 'startDate', required: true })
  @ApiQuery({ name: 'endDate', required: true })
  getWaiterPerformance(
    @CurrentTenant() tenantId: string,
    @Query('storeId') storeId: string,
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    return this.dashboardService.getWaiterPerformance(
      tenantId,
      storeId,
      new Date(startDate),
      new Date(endDate),
    );
  }

  @Get('hourly-sales/:date')
  @ApiOperation({ summary: 'Obtener ventas por hora de un día específico' })
  @ApiQuery({ name: 'storeId', required: true })
  getHourlySales(
    @CurrentTenant() tenantId: string,
    @Query('storeId') storeId: string,
    @Param('date') date: string,
  ) {
    return this.dashboardService.getHourlySales(
      tenantId,
      storeId,
      new Date(date),
    );
  }
}
