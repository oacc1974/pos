import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PrinterChannelsController } from './printer-channels.controller';
import { PrinterChannelsService } from './printer-channels.service';
import { PrinterChannel, PrinterChannelSchema } from '../../schemas/printer-channel.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: PrinterChannel.name, schema: PrinterChannelSchema }]),
  ],
  controllers: [PrinterChannelsController],
  providers: [PrinterChannelsService],
  exports: [PrinterChannelsService],
})
export class PrinterChannelsModule {}
