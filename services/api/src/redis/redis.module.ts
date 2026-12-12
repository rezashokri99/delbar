import {
  Global,
  Injectable,
  Module,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

export const REDIS_CLIENT = 'REDIS_CLIENT';

@Injectable()
class RedisClientHolder extends Redis implements OnModuleInit, OnModuleDestroy {
  constructor(config: ConfigService) {
    super(config.get<string>('REDIS_URL', 'redis://localhost:6381'));
  }

  async onModuleInit() {
    // ioredis connects lazily on first command by default; nothing to do,
    // this hook exists purely so Nest tracks this provider's lifecycle.
  }

  async onModuleDestroy() {
    await this.quit();
  }
}

@Global()
@Module({
  providers: [{ provide: REDIS_CLIENT, useClass: RedisClientHolder }],
  exports: [REDIS_CLIENT],
})
export class RedisModule {}
