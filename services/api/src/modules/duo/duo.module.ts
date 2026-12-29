import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { DuoController } from './duo.controller';
import { DuoService } from './duo.service';

@Module({
  imports: [AuthModule],
  controllers: [DuoController],
  providers: [DuoService],
  exports: [DuoService],
})
export class DuoModule {}
