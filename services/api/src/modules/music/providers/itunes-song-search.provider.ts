import { Injectable, Logger } from '@nestjs/common';
import { SongSearchProvider, SongSearchResult } from '../song-search.interface';
import { StubSongSearchProvider } from './stub-song-search.provider';

interface ItunesTrack {
  trackId: number;
  trackName: string;
  artistName: string;
  artworkUrl100?: string;
}

/**
 * Real catalog search via Apple's public iTunes Search API — no key,
 * account, or subscription needed. Picked after both Spotify (requires
 * the app owner to have an active Premium subscription just to call
 * Search) and Deezer (its API is unreachable from this server's
 * hosting provider — likely geo/sanctions-blocked) turned out not to
 * work from where this backend actually runs.
 */
@Injectable()
export class ItunesSongSearchProvider implements SongSearchProvider {
  readonly name = 'itunes';
  private readonly logger = new Logger(ItunesSongSearchProvider.name);
  private readonly fallback = new StubSongSearchProvider();

  private mapTrack(track: ItunesTrack): SongSearchResult {
    return {
      id: String(track.trackId),
      title: track.trackName,
      artist: track.artistName,
      artworkUrl: track.artworkUrl100?.replace('100x100bb', '600x600bb') ?? null,
    };
  }

  async search(query: string, limit = 20): Promise<SongSearchResult[]> {
    if (!query.trim()) return this.fallback.search(query, limit);

    try {
      const url = new URL('https://itunes.apple.com/search');
      url.searchParams.set('term', query.trim());
      url.searchParams.set('entity', 'song');
      url.searchParams.set('limit', String(Math.min(limit, 50)));
      const response = await fetch(url);
      if (!response.ok) throw new Error(`iTunes search failed: ${response.status}`);
      const data = (await response.json()) as { results: ItunesTrack[] };
      return data.results.map((t) => this.mapTrack(t));
    } catch (err) {
      this.logger.error(`iTunes search failed, falling back to curated catalog: ${err}`);
      return this.fallback.search(query, limit);
    }
  }

  async findById(id: string): Promise<SongSearchResult | null> {
    try {
      const url = new URL('https://itunes.apple.com/lookup');
      url.searchParams.set('id', id);
      const response = await fetch(url);
      if (!response.ok) throw new Error(`iTunes lookup failed: ${response.status}`);
      const data = (await response.json()) as { results: ItunesTrack[] };
      return data.results[0] ? this.mapTrack(data.results[0]) : null;
    } catch (err) {
      this.logger.error(`iTunes lookup failed, falling back to curated catalog: ${err}`);
      return this.fallback.findById(id);
    }
  }
}
