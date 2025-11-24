import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from '../../schemas/user.schema';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  async create(tenantId: string, createUserDto: any): Promise<User> {
    // Verificar que el email no exista en el tenant
    const existing = await this.userModel.findOne({
      tenantId,
      email: createUserDto.email,
    });

    if (existing) {
      throw new BadRequestException('User with this email already exists in tenant');
    }

    const user = new this.userModel({
      ...createUserDto,
      tenantId,
    });
    return user.save();
  }

  async findAll(tenantId: string, filters?: any): Promise<User[]> {
    const query: any = { tenantId, isActive: true };

    if (filters?.role) {
      query.role = filters.role;
    }

    if (filters?.storeId) {
      query.storeIds = filters.storeId;
    }

    return this.userModel
      .find(query)
      .populate('storeIds', 'name address')
      .select('-refreshToken -googleId')
      .sort({ name: 1 })
      .exec();
  }

  async findOne(tenantId: string, id: string): Promise<User> {
    const user = await this.userModel
      .findOne({ _id: id, tenantId })
      .populate('storeIds')
      .select('-refreshToken')
      .exec();

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async findByEmail(tenantId: string, email: string): Promise<User> {
    const user = await this.userModel
      .findOne({ tenantId, email })
      .exec();

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async update(tenantId: string, id: string, updateUserDto: any): Promise<User> {
    // Si se está actualizando el email, verificar que sea único
    if (updateUserDto.email) {
      const existing = await this.userModel.findOne({
        tenantId,
        email: updateUserDto.email,
        _id: { $ne: id },
      });

      if (existing) {
        throw new BadRequestException('Email already in use');
      }
    }

    const user = await this.userModel
      .findOneAndUpdate(
        { _id: id, tenantId },
        updateUserDto,
        { new: true },
      )
      .select('-refreshToken')
      .exec();

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async updateRole(tenantId: string, id: string, role: string): Promise<User> {
    const validRoles = ['owner', 'manager', 'waiter', 'kitchen', 'bar', 'cashier'];

    if (!validRoles.includes(role)) {
      throw new BadRequestException('Invalid role');
    }

    const user = await this.userModel
      .findOneAndUpdate(
        { _id: id, tenantId },
        { role },
        { new: true },
      )
      .select('-refreshToken')
      .exec();

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async assignStores(tenantId: string, id: string, storeIds: string[]): Promise<User> {
    const user = await this.userModel
      .findOneAndUpdate(
        { _id: id, tenantId },
        { storeIds },
        { new: true },
      )
      .populate('storeIds')
      .select('-refreshToken')
      .exec();

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async toggleActive(tenantId: string, id: string): Promise<User> {
    const user: any = await this.findOne(tenantId, id);

    if (user.role === 'owner') {
      throw new BadRequestException('Cannot deactivate owner');
    }

    user.isActive = !user.isActive;
    return user.save();
  }

  async remove(tenantId: string, id: string): Promise<void> {
    const user = await this.findOne(tenantId, id);

    if (user.role === 'owner') {
      throw new BadRequestException('Cannot delete owner');
    }

    const result = await this.userModel
      .findOneAndUpdate(
        { _id: id, tenantId },
        { isActive: false },
        { new: true },
      )
      .exec();

    if (!result) {
      throw new NotFoundException('User not found');
    }
  }

  async getStats(tenantId: string): Promise<any> {
    const total = await this.userModel.countDocuments({ tenantId, isActive: true });
    const byRole = await this.userModel.aggregate([
      { $match: { tenantId, isActive: true } },
      { $group: { _id: '$role', count: { $sum: 1 } } },
    ]);

    return {
      total,
      byRole: byRole.reduce((acc, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {}),
    };
  }
}
