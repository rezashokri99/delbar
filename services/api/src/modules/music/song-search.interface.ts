export interface SongSearchResult {
  id: string;
  title: string;
  artist: string;
  artworkUrl: string | null;
}

/**
 * Swappable the same way OTP/billing/storage/liveness are.
 * `ItunesSongSearchProvider` calls Apple's public iTunes Search API —
 * no key, account, or subscription needed. Spotify's Web API requires
 * the app owner to have an active Premium subscription just to call
 * Search; Deezer's API is unreachable from this server's hosting
 * provider (geo/sanctions-blocked, confirmed by direct test) — iTunes
 * was the first of the three that actually works from where this
 * backend runs. Falls back to `StubSongSearchProvider`'s small curated
 * catalog only if the network/API call itself fails.
 */
export interface SongSearchProvider {
  readonly name: string;
  search(query: string, limit?: number): Promise<SongSearchResult[]>;
  findById(id: string): Promise<SongSearchResult | null>;
}
