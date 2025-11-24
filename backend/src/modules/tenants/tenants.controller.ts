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
import { TenantsService } from './tenants.service';
import { Public } from '../../common/decorators/public.decorator';
import { CurrentTenant } from '../../common/decorators/current-tenant.decorator';

@ApiTags('tenants')
@Controller('tenants')
export class TenantsController {
  constructor(private readonly tenantsService: TenantsService) {}

  @Public()
  @Post()
  @ApiOperation({ summary: 'Crear nuevo tenant (registro)' })
  create(@Body() createTenantDto: any) {
    return this.tenantsService.create(createTenantDto);
  }

  @Public()
  @Get('stats')
  @ApiOperation({ summary: 'Obtener estadísticas de tenants (admin)' })
  getStats() {
    return this.tenantsService.getStats();
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('current')
  @ApiOperation({ summary: 'Obtener tenant actual' })
  findCurrent(@CurrentTenant() tenantId: string) {
    return this.tenantsService.findOne(tenantId);
  }

  @Public()
  @Get('email/:email')
  @ApiOperation({ summary: 'Buscar tenant por email' })
  findByEmail(@Param('email') email: string) {
    return this.tenantsService.findByEmail(email);
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Obtener tenant por ID' })
  findOne(@Param('id') id: string) {
    return this.tenantsService.findOne(id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Patch('current')
  @ApiOperation({ summary: 'Actualizar tenant actual' })
  updateCurrent(
    @CurrentTenant() tenantId: string,
    @Body() updateTenantDto: any,
  ) {
    return this.tenantsService.update(tenantId, updateTenantDto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Patch('current/settings')
  @ApiOperation({ summary: 'Actualizar configuración del tenant' })
  updateSettings(
    @CurrentTenant() tenantId: string,
    @Body('settings') settings: any,
  ) {
    return this.tenantsService.updateSettings(tenantId, settings);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Patch('current/subscription')
  @ApiOperation({ summary: 'Actualizar suscripción del tenant' })
  updateSubscription(
    @CurrentTenant() tenantId: string,
    @Body() subscriptionData: any,
  ) {
    return this.tenantsService.updateSubscription(tenantId, subscriptionData);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Patch(':id/toggle-active')
  @ApiOperation({ summary: 'Activar/desactivar tenant (admin)' })
  toggleActive(@Param('id') id: string) {
    return this.tenantsService.toggleActive(id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar tenant (soft delete - admin)' })
  remove(@Param('id') id: string) {
    return this.tenantsService.remove(id);
  }
}
