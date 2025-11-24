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
import { ModifiersService } from './modifiers.service';
import { CurrentTenant } from '../../common/decorators/current-tenant.decorator';

@ApiTags('modifiers')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('modifiers')
export class ModifiersController {
  constructor(private readonly modifiersService: ModifiersService) {}

  @Post()
  @ApiOperation({ summary: 'Crear nuevo modificador' })
  create(@CurrentTenant() tenantId: string, @Body() createModifierDto: any) {
    return this.modifiersService.create(tenantId, createModifierDto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todos los modificadores del tenant' })
  findAll(@CurrentTenant() tenantId: string) {
    return this.modifiersService.findAll(tenantId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener modificador por ID' })
  findOne(@CurrentTenant() tenantId: string, @Param('id') id: string) {
    return this.modifiersService.findOne(tenantId, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar modificador' })
  update(
    @CurrentTenant() tenantId: string,
    @Param('id') id: string,
    @Body() updateModifierDto: any,
  ) {
    return this.modifiersService.update(tenantId, id, updateModifierDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Eliminar modificador (soft delete)' })
  remove(@CurrentTenant() tenantId: string, @Param('id') id: string) {
    return this.modifiersService.remove(tenantId, id);
  }
}
