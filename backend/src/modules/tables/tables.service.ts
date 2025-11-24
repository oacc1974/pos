import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Table, TableDocument } from '../../schemas/table.schema';

@Injectable()
export class TablesService {
  constructor(
    @InjectModel(Table.name) private tableModel: Model<TableDocument>,
  ) {}

  async create(tenantId: string, createTableDto: any): Promise<Table> {
    const table = new this.tableModel({
      ...createTableDto,
      tenantId,
      status: 'available',
    });
    return table.save();
  }

  async findAll(tenantId: string, filters?: any): Promise<Table[]> {
    const query: any = { tenantId, isActive: true };

    if (filters?.storeId) {
      query.storeId = filters.storeId;
    }

    if (filters?.status) {
      query.status = filters.status;
    }

    if (filters?.section) {
      query.section = filters.section;
    }

    return this.tableModel
      .find(query)
      .populate('storeId', 'name')
      .populate('currentOrderId')
      .sort({ section: 1, number: 1 })
      .exec();
  }

  async findByStore(tenantId: string, storeId: string): Promise<Table[]> {
    return this.tableModel
      .find({ tenantId, storeId, isActive: true })
      .populate('currentOrderId')
      .sort({ section: 1, number: 1 })
      .exec();
  }

  async findAvailable(tenantId: string, storeId: string): Promise<Table[]> {
    return this.tableModel
      .find({ tenantId, storeId, status: 'available', isActive: true })
      .sort({ section: 1, number: 1 })
      .exec();
  }

  async findOne(tenantId: string, id: string): Promise<Table> {
    const table = await this.tableModel
      .findOne({ _id: id, tenantId })
      .populate('storeId')
      .populate('currentOrderId')
      .exec();

    if (!table) {
      throw new NotFoundException('Table not found');
    }

    return table;
  }

  async update(tenantId: string, id: string, updateTableDto: any): Promise<Table> {
    const table = await this.tableModel
      .findOneAndUpdate(
        { _id: id, tenantId },
        updateTableDto,
        { new: true },
      )
      .exec();

    if (!table) {
      throw new NotFoundException('Table not found');
    }

    return table;
  }

  async updateStatus(
    tenantId: string,
    id: string,
    status: string,
    orderId?: string,
  ): Promise<Table> {
    const validStatuses = ['available', 'occupied', 'reserved', 'cleaning'];

    if (!validStatuses.includes(status)) {
      throw new BadRequestException('Invalid status');
    }

    const updateData: any = { status };

    if (status === 'occupied' && orderId) {
      updateData.currentOrderId = orderId;
    } else if (status === 'available') {
      updateData.currentOrderId = null;
    }

    const table = await this.tableModel
      .findOneAndUpdate(
        { _id: id, tenantId },
        updateData,
        { new: true },
      )
      .exec();

    if (!table) {
      throw new NotFoundException('Table not found');
    }

    return table;
  }

  async mergeTables(
    tenantId: string,
    tableIds: string[],
    mainTableId: string,
  ): Promise<Table> {
    if (tableIds.length < 2) {
      throw new BadRequestException('At least 2 tables required to merge');
    }

    // Verificar que todas las mesas existan y estén disponibles
    const tables = await this.tableModel.find({
      _id: { $in: tableIds },
      tenantId,
    });

    if (tables.length !== tableIds.length) {
      throw new NotFoundException('Some tables not found');
    }

    const unavailableTables = tables.filter(t => t.status !== 'available');
    if (unavailableTables.length > 0) {
      throw new BadRequestException('All tables must be available to merge');
    }

    // Marcar las mesas secundarias como merged
    await this.tableModel.updateMany(
      { _id: { $in: tableIds.filter(id => id !== mainTableId) }, tenantId },
      { status: 'occupied', isMerged: true },
    );

    // Actualizar la mesa principal
    const mainTable = await this.tableModel.findOneAndUpdate(
      { _id: mainTableId, tenantId },
      {
        status: 'occupied',
        mergedWith: tableIds.filter(id => id !== mainTableId),
      },
      { new: true },
    );

    if (!mainTable) {
      throw new NotFoundException('Main table not found');
    }

    return mainTable;
  }

  async splitTable(tenantId: string, mainTableId: string): Promise<Table> {
    const mainTable: any = await this.findOne(tenantId, mainTableId);

    if (!mainTable.mergedWith || mainTable.mergedWith.length === 0) {
      throw new BadRequestException('Table is not merged');
    }

    // Liberar las mesas secundarias
    await this.tableModel.updateMany(
      { _id: { $in: mainTable.mergedWith }, tenantId },
      { status: 'available', isMerged: false },
    );

    // Actualizar la mesa principal
    mainTable.mergedWith = [];
    mainTable.status = 'available' as any;

    return mainTable.save();
  }

  async remove(tenantId: string, id: string): Promise<void> {
    const table = await this.findOne(tenantId, id);

    if (table.status === 'occupied') {
      throw new BadRequestException('Cannot delete occupied table');
    }

    const result = await this.tableModel
      .findOneAndUpdate(
        { _id: id, tenantId },
        { isActive: false },
        { new: true },
      )
      .exec();

    if (!result) {
      throw new NotFoundException('Table not found');
    }
  }
}
