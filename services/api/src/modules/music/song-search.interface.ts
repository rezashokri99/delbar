export interface SongSearchResult {
  id: string;
  title: string;
  artist: string;
  artworkUrl: string | null;
}

/**
 * Swappable the same way OTP/billing/storage/liveness are.
 * `DeezerSongSearchProvider` calls Deezer's public search API — no key,
 * account, or subscription needed. (Spotify's Web API was tried first,
 * but as of late 2024 it requires the app owner to have an active
 * Premium subscription just to call Search, so it was dropped.) Falls
 * back to `StubSongSearchProvider`'s small curated catalog only if the
 * network/API call itself fails.
 */
export interface SongSearchProvider {
  readonly name: string;
  search(query: string, limit?: number): Promise<SongSearchResult[]>;
  findById(id: string): Promise<SongSearchResult | null>;
}
