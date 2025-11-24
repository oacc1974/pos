import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Terminal, TerminalDocument } from '../../schemas/terminal.schema';

@Injectable()
export class TerminalsService {
  constructor(
    @InjectModel(Terminal.name) private terminalModel: Model<TerminalDocument>,
  ) {}

  async create(tenantId: string, createTerminalDto: any): Promise<Terminal> {
    // Verificar que el código sea único en la tienda
    const existing = await this.terminalModel.findOne({
      tenantId,
      storeId: createTerminalDto.storeId,
      code: createTerminalDto.code,
    });

    if (existing) {
      throw new BadRequestException('Terminal code already exists in this store');
    }

    const terminal = new this.terminalModel({
      ...createTerminalDto,
      tenantId,
    });
    return terminal.save();
  }

  async findAll(tenantId: string, storeId?: string): Promise<Terminal[]> {
    const query: any = { tenantId, isActive: true };

    if (storeId) {
      query.storeId = storeId;
    }

    return this.terminalModel
      .find(query)
      .populate('storeId', 'name address')
      .sort({ name: 1 })
      .exec();
  }

  async findByStore(tenantId: string, storeId: string): Promise<Terminal[]> {
    return this.terminalModel
      .find({ tenantId, storeId, isActive: true })
      .sort({ name: 1 })
      .exec();
  }

  async findOne(tenantId: string, id: string): Promise<Terminal> {
    const terminal = await this.terminalModel
      .findOne({ _id: id, tenantId })
      .populate('storeId')
      .exec();

    if (!terminal) {
      throw new NotFoundException('Terminal not found');
    }

    return terminal;
  }

  async findByCode(tenantId: string, storeId: string, code: string): Promise<Terminal> {
    const terminal = await this.terminalModel
      .findOne({ tenantId, storeId, code })
      .populate('storeId')
      .exec();

    if (!terminal) {
      throw new NotFoundException('Terminal not found');
    }

    return terminal;
  }

  async update(tenantId: string, id: string, updateTerminalDto: any): Promise<Terminal> {
    // Si se está actualizando el código, verificar que sea único
    if (updateTerminalDto.code) {
      const terminal = await this.findOne(tenantId, id);
      const existing = await this.terminalModel.findOne({
        tenantId,
        storeId: terminal.storeId,
        code: updateTerminalDto.code,
        _id: { $ne: id },
      });

      if (existing) {
        throw new BadRequestException('Terminal code already exists in this store');
      }
    }

    const terminal = await this.terminalModel
      .findOneAndUpdate(
        { _id: id, tenantId },
        updateTerminalDto,
        { new: true },
      )
      .exec();

    if (!terminal) {
      throw new NotFoundException('Terminal not found');
    }

    return terminal;
  }

  async updateSettings(
    tenantId: string,
    id: string,
    settings: any,
  ): Promise<Terminal> {
    const terminal = await this.terminalModel
      .findOneAndUpdate(
        { _id: id, tenantId },
        { settings },
        { new: true },
      )
      .exec();

    if (!terminal) {
      throw new NotFoundException('Terminal not found');
    }

    return terminal;
  }

  async remove(tenantId: string, id: string): Promise<void> {
    const result = await this.terminalModel
      .findOneAndUpdate(
        { _id: id, tenantId },
        { isActive: false },
        { new: true },
      )
      .exec();

    if (!result) {
      throw new NotFoundException('Terminal not found');
    }
  }
}
