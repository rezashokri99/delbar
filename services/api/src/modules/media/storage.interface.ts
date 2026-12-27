export interface StoredFile {
  url: string;
  key: string;
}

/**
 * Swappable file storage, same pattern as OTP/billing. Dev uses local
 * disk; swap in an S3-compatible provider for production (see the build
 * plan's note on fronting Iran-reachable traffic with a regional CDN
 * mirror, e.g. ArvanCloud, alongside the primary S3 bucket).
 */
export interface StorageProvider {
  save(buffer: Buffer, filename: string, mimeType: string): Promise<StoredFile>;
  read(url: string): Promise<Buffer>;
  delete(key: string): Promise<void>;
}
