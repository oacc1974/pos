import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { PrinterChannel, PrinterChannelDocument } from '../../schemas/printer-channel.schema';

@Injectable()
export class PrinterChannelsService {
  constructor(
    @InjectModel(PrinterChannel.name)
    private printerChannelModel: Model<PrinterChannelDocument>,
  ) {}

  async create(tenantId: string, createPrinterChannelDto: any): Promise<PrinterChannel> {
    const printerChannel = new this.printerChannelModel({
      ...createPrinterChannelDto,
      tenantId,
    });
    return printerChannel.save();
  }

  async findAll(tenantId: string, storeId?: string): Promise<PrinterChannel[]> {
    const query: any = { tenantId, isActive: true };

    if (storeId) {
      query.storeId = storeId;
    }

    return this.printerChannelModel
      .find(query)
      .populate('storeId', 'name')
      .sort({ type: 1, name: 1 })
      .exec();
  }

  async findByStore(tenantId: string, storeId: string): Promise<PrinterChannel[]> {
    return this.printerChannelModel
      .find({ tenantId, storeId, isActive: true })
      .sort({ type: 1, name: 1 })
      .exec();
  }

  async findByType(
    tenantId: string,
    storeId: string,
    type: string,
  ): Promise<PrinterChannel[]> {
    return this.printerChannelModel
      .find({ tenantId, storeId, type, isActive: true })
      .sort({ name: 1 })
      .exec();
  }

  async findOne(tenantId: string, id: string): Promise<PrinterChannel> {
    const printerChannel = await this.printerChannelModel
      .findOne({ _id: id, tenantId })
      .populate('storeId')
      .exec();

    if (!printerChannel) {
      throw new NotFoundException('Printer channel not found');
    }

    return printerChannel;
  }

  async update(
    tenantId: string,
    id: string,
    updatePrinterChannelDto: any,
  ): Promise<PrinterChannel> {
    const printerChannel = await this.printerChannelModel
      .findOneAndUpdate(
        { _id: id, tenantId },
        updatePrinterChannelDto,
        { new: true },
      )
      .exec();

    if (!printerChannel) {
      throw new NotFoundException('Printer channel not found');
    }

    return printerChannel;
  }

  async remove(tenantId: string, id: string): Promise<void> {
    const result = await this.printerChannelModel
      .findOneAndUpdate(
        { _id: id, tenantId },
        { isActive: false },
        { new: true },
      )
      .exec();

    if (!result) {
      throw new NotFoundException('Printer channel not found');
    }
  }
}
