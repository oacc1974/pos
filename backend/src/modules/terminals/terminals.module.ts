import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TerminalsController } from './terminals.controller';
import { TerminalsService } from './terminals.service';
import { Terminal, TerminalSchema } from '../../schemas/terminal.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Terminal.name, schema: TerminalSchema }]),
  ],
  controllers: [TerminalsController],
  providers: [TerminalsService],
  exports: [TerminalsService],
})
export class TerminalsModule {}
