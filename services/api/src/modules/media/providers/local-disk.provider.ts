import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { mkdir, readFile, unlink, writeFile } from 'fs/promises';
import { extname, join } from 'path';
import { StorageProvider, StoredFile } from '../storage.interface';

const UPLOADS_DIR = join(process.cwd(), 'uploads');

@Injectable()
export class LocalDiskStorageProvider implements StorageProvider {
  async save(
    buffer: Buffer,
    filename: string,
    _mimeType: string,
  ): Promise<StoredFile> {
    await mkdir(UPLOADS_DIR, { recursive: true });
    const key = `${randomUUID()}${extname(filename)}`;
    await writeFile(join(UPLOADS_DIR, key), buffer);
    return { key, url: `/uploads/${key}` };
  }

  async read(url: string): Promise<Buffer> {
    const key = url.replace(/^\/uploads\//, '');
    return readFile(join(UPLOADS_DIR, key));
  }

  async delete(key: string): Promise<void> {
    await unlink(join(UPLOADS_DIR, key)).catch(() => undefined);
  }
}
