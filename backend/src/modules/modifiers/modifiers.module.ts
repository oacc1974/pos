import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ModifiersController } from './modifiers.controller';
import { ModifiersService } from './modifiers.service';
import { Modifier, ModifierSchema } from '../../schemas/modifier.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Modifier.name, schema: ModifierSchema }]),
  ],
  controllers: [ModifiersController],
  providers: [ModifiersService],
  exports: [ModifiersService],
})
export class ModifiersModule {}
