import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SongSearchProvider, SongSearchResult } from '../song-search.interface';
import { StubSongSearchProvider } from './stub-song-search.provider';

interface SpotifyTrack {
  id: string;
  name: string;
  artists: { name: string }[];
  album: { images: { url: string }[] };
}

/**
 * Real Spotify catalog search via the Client Credentials flow — free,
 * no Spotify Premium or paid plan needed, just a free Spotify Developer
 * app (client id/secret) from developer.spotify.com. Falls back to the
 * static curated catalog when no credentials are configured, same
 * graceful-degradation pattern as the OTP/liveness providers.
 */
@Injectable()
export class SpotifySongSearchProvider implements SongSearchProvider {
  readonly name = 'spotify';
  private readonly logger = new Logger(SpotifySongSearchProvider.name);
  private readonly clientId?: string;
  private readonly clientSecret?: string;
  private readonly fallback = new StubSongSearchProvider();
  private token: { value: string; expiresAt: number } | null = null;

  constructor(config: ConfigService) {
    this.clientId = config.get<string>('SPOTIFY_CLIENT_ID') || undefined;
    this.clientSecret = config.get<string>('SPOTIFY_CLIENT_SECRET') || undefined;
    if (!this.clientId || !this.clientSecret) {
      this.logger.warn(
        '[fallback] no SPOTIFY_CLIENT_ID/SPOTIFY_CLIENT_SECRET configured — serving the static curated catalog',
      );
    }
  }

  private async getAccessToken(): Promise<string> {
    if (this.token && this.token.expiresAt > Date.now()) return this.token.value;

    const basicAuth = Buffer.from(`${this.clientId}:${this.clientSecret}`).toString('base64');
    const response = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${basicAuth}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: 'grant_type=client_credentials',
    });
    if (!response.ok) {
      throw new Error(`Spotify token request failed: ${response.status}`);
    }
    const data = (await response.json()) as { access_token: string; expires_in: number };
    this.token = {
      value: data.access_token,
      // refresh a minute early to avoid racing the real expiry
      expiresAt: Date.now() + (data.expires_in - 60) * 1000,
    };
    return this.token.value;
  }

  private mapTrack(track: SpotifyTrack): SongSearchResult {
    return {
      id: track.id,
      title: track.name,
      artist: track.artists.map((a) => a.name).join(', '),
      artworkUrl: track.album.images[0]?.url ?? null,
    };
  }

  async search(query: string, limit = 20): Promise<SongSearchResult[]> {
    if (!this.clientId || !this.clientSecret) return this.fallback.search(query, limit);
    if (!query.trim()) return this.fallback.search(query, limit);

    try {
      const token = await this.getAccessToken();
      const url = new URL('https://api.spotify.com/v1/search');
      url.searchParams.set('q', query.trim());
      url.searchParams.set('type', 'track');
      url.searchParams.set('limit', String(Math.min(limit, 50)));
      const response = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
      if (!response.ok) throw new Error(`Spotify search failed: ${response.status}`);
      const data = (await response.json()) as { tracks: { items: SpotifyTrack[] } };
      return data.tracks.items.map((t) => this.mapTrack(t));
    } catch (err) {
      this.logger.error(`Spotify search failed, falling back to curated catalog: ${err}`);
      return this.fallback.search(query, limit);
    }
  }

  async findById(id: string): Promise<SongSearchResult | null> {
    if (!this.clientId || !this.clientSecret) return this.fallback.findById(id);

    try {
      const token = await this.getAccessToken();
      const response = await fetch(`https://api.spotify.com/v1/tracks/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.status === 404) return null;
      if (!response.ok) throw new Error(`Spotify track lookup failed: ${response.status}`);
      const track = (await response.json()) as SpotifyTrack;
      return this.mapTrack(track);
    } catch (err) {
      this.logger.error(`Spotify lookup failed, falling back to curated catalog: ${err}`);
      return this.fallback.findById(id);
    }
  }
}
