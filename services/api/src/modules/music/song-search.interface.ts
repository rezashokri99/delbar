export interface SongSearchResult {
  id: string;
  title: string;
  artist: string;
  artworkUrl: string | null;
}

/**
 * Swappable the same way OTP/billing/storage/liveness are. The real
 * integration would call Spotify's Web API search endpoint (needs a
 * client id/secret — no Spotify Developer account configured yet, same
 * situation as Kavenegar for SMS). Until then StubSongSearchProvider
 * serves a small curated catalog so the Music mode is fully usable, just
 * not backed by the real Spotify catalog.
 */
export interface SongSearchProvider {
  readonly name: string;
  search(query: string, limit?: number): Promise<SongSearchResult[]>;
  findById(id: string): Promise<SongSearchResult | null>;
}
