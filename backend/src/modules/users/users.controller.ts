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
import { UsersService } from './users.service';
import { CurrentTenant } from '../../common/decorators/current-tenant.decorator';

@ApiTags('users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @ApiOperation({ summary: 'Crear nuevo usuario' })
  create(@CurrentTenant() tenantId: string, @Body() createUserDto: any) {
    return this.usersService.create(tenantId, createUserDto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todos los usuarios del tenant' })
  @ApiQuery({ name: 'role', required: false })
  @ApiQuery({ name: 'storeId', required: false })
  findAll(
    @CurrentTenant() tenantId: string,
    @Query('role') role?: string,
    @Query('storeId') storeId?: string,
  ) {
    return this.usersService.findAll(tenantId, { role, storeId });
  }

  @Get('stats')
  @ApiOperation({ summary: 'Obtener estadísticas de usuarios' })
  getStats(@CurrentTenant() tenantId: string) {
    return this.usersService.getStats(tenantId);
  }

  @Get('email/:email')
  @ApiOperation({ summary: 'Buscar usuario por email' })
  findByEmail(
    @CurrentTenant() tenantId: string,
    @Param('email') email: string,
  ) {
    return this.usersService.findByEmail(tenantId, email);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener usuario por ID' })
  findOne(@CurrentTenant() tenantId: string, @Param('id') id: string) {
    return this.usersService.findOne(tenantId, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar usuario' })
  update(
    @CurrentTenant() tenantId: string,
    @Param('id') id: string,
    @Body() updateUserDto: any,
  ) {
    return this.usersService.update(tenantId, id, updateUserDto);
  }

  @Patch(':id/role')
  @ApiOperation({ summary: 'Actualizar rol del usuario' })
  updateRole(
    @CurrentTenant() tenantId: string,
    @Param('id') id: string,
    @Body('role') role: string,
  ) {
    return this.usersService.updateRole(tenantId, id, role);
  }

  @Patch(':id/stores')
  @ApiOperation({ summary: 'Asignar tiendas al usuario' })
  assignStores(
    @CurrentTenant() tenantId: string,
    @Param('id') id: string,
    @Body('storeIds') storeIds: string[],
  ) {
    return this.usersService.assignStores(tenantId, id, storeIds);
  }

  @Patch(':id/toggle-active')
  @ApiOperation({ summary: 'Activar/desactivar usuario' })
  toggleActive(@CurrentTenant() tenantId: string, @Param('id') id: string) {
    return this.usersService.toggleActive(tenantId, id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar usuario (soft delete)' })
  remove(@CurrentTenant() tenantId: string, @Param('id') id: string) {
    return this.usersService.remove(tenantId, id);
  }
}
