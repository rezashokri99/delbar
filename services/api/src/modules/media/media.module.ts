import { Module } from '@nestjs/common';
import { LocalDiskStorageProvider } from './providers/local-disk.provider';

export const STORAGE_PROVIDER = 'STORAGE_PROVIDER';

@Module({
  providers: [
    { provide: STORAGE_PROVIDER, useClass: LocalDiskStorageProvider },
  ],
  exports: [STORAGE_PROVIDER],
})
export class MediaModule {}
