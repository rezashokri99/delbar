import { Injectable, Logger } from '@nestjs/common';
import { SongSearchProvider, SongSearchResult } from '../song-search.interface';
import { StubSongSearchProvider } from './stub-song-search.provider';

interface DeezerTrack {
  id: number;
  title: string;
  artist: { name: string };
  album: { cover_medium: string | null };
}

/**
 * Real catalog search via Deezer's public search API — no API key, no
 * developer account, no premium subscription needed (unlike Spotify's
 * Web API, which as of late 2024 requires the app owner to have an
 * active Premium subscription even just to call Search). Falls back to
 * the static curated catalog only on a network/API failure.
 */
@Injectable()
export class DeezerSongSearchProvider implements SongSearchProvider {
  readonly name = 'deezer';
  private readonly logger = new Logger(DeezerSongSearchProvider.name);
  private readonly fallback = new StubSongSearchProvider();

  private mapTrack(track: DeezerTrack): SongSearchResult {
    return {
      id: String(track.id),
      title: track.title,
      artist: track.artist.name,
      artworkUrl: track.album.cover_medium ?? null,
    };
  }

  async search(query: string, limit = 20): Promise<SongSearchResult[]> {
    if (!query.trim()) return this.fallback.search(query, limit);

    try {
      const url = new URL('https://api.deezer.com/search');
      url.searchParams.set('q', query.trim());
      url.searchParams.set('limit', String(Math.min(limit, 50)));
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Deezer search failed: ${response.status}`);
      const data = (await response.json()) as { data: DeezerTrack[] };
      return data.data.map((t) => this.mapTrack(t));
    } catch (err) {
      this.logger.error(`Deezer search failed, falling back to curated catalog: ${err}`);
      return this.fallback.search(query, limit);
    }
  }

  async findById(id: string): Promise<SongSearchResult | null> {
    try {
      const response = await fetch(`https://api.deezer.com/track/${id}`);
      if (response.status === 404) return null;
      if (!response.ok) throw new Error(`Deezer track lookup failed: ${response.status}`);
      const track = (await response.json()) as DeezerTrack & { error?: unknown };
      if (track.error) return null;
      return this.mapTrack(track);
    } catch (err) {
      this.logger.error(`Deezer lookup failed, falling back to curated catalog: ${err}`);
      return this.fallback.findById(id);
    }
  }
}
