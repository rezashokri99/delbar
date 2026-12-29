export interface SongSearchResult {
  id: string;
  title: string;
  artist: string;
  artworkUrl: string | null;
}

/**
 * Swappable the same way OTP/billing/storage/liveness are.
 * `SpotifySongSearchProvider` calls Spotify's real Web API (Client
 * Credentials flow — free, no Premium/paid plan needed) when
 * `SPOTIFY_CLIENT_ID`/`SPOTIFY_CLIENT_SECRET` are configured, and falls
 * back to `StubSongSearchProvider`'s small curated catalog otherwise.
 */
export interface SongSearchProvider {
  readonly name: string;
  search(query: string, limit?: number): Promise<SongSearchResult[]>;
  findById(id: string): Promise<SongSearchResult | null>;
}
