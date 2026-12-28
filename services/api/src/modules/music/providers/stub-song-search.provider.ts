import { Injectable, Logger } from '@nestjs/common';
import { SongSearchProvider, SongSearchResult } from '../song-search.interface';

/** Static catalog so Music mode has something real to search/pick from
 * without a Spotify Developer account. artworkUrl is deliberately null —
 * we have no license to serve real album art, so the mobile UI falls back
 * to a music-note placeholder tile instead of a fabricated image URL. */
const CATALOG: SongSearchResult[] = [
  { id: 'stub-1', title: 'Jazireh', artist: 'Siavash Ghomayshi', artworkUrl: null },
  { id: 'stub-2', title: 'Sekte', artist: 'Shayan Yo, Tber Beats', artworkUrl: null },
  { id: 'stub-3', title: 'Saghi', artist: 'Hayedeh', artworkUrl: null },
  { id: 'stub-4', title: 'Goriz', artist: 'Ebi', artworkUrl: null },
  { id: 'stub-5', title: 'Bi Ehsas', artist: 'Shadmehr Aghili', artworkUrl: null },
  { id: 'stub-6', title: 'Kam Kam', artist: 'Shayan Yo, Tber Beats', artworkUrl: null },
  { id: 'stub-7', title: 'Soghati', artist: 'Hayedeh', artworkUrl: null },
  { id: 'stub-8', title: 'Man Bahat Gharam', artist: 'Amir Tataloo', artworkUrl: null },
  { id: 'stub-9', title: 'Navazesh', artist: 'Amir Tataloo', artworkUrl: null },
  { id: 'stub-10', title: 'Pooste Shir', artist: 'Ebi', artworkUrl: null },
  { id: 'stub-11', title: 'Taghdir', artist: 'Mohsen Yeganeh', artworkUrl: null },
  { id: 'stub-12', title: 'Bman Begoo', artist: 'Mohsen Chavoshi', artworkUrl: null },
  { id: 'stub-13', title: 'Gandom', artist: 'Mohsen Chavoshi', artworkUrl: null },
  { id: 'stub-14', title: 'Setareh', artist: 'Googoosh', artworkUrl: null },
  { id: 'stub-15', title: 'Talagh', artist: 'Dariush', artworkUrl: null },
  { id: 'stub-16', title: 'Shabe Yalda', artist: 'Homayoun Shajarian', artworkUrl: null },
  { id: 'stub-17', title: 'Begoo Begoo', artist: 'Sirvan Khosravi', artworkUrl: null },
  { id: 'stub-18', title: 'Hamnafas', artist: 'Sirvan Khosravi', artworkUrl: null },
  { id: 'stub-19', title: 'Divoone', artist: 'Benyamin Bahadori', artworkUrl: null },
  { id: 'stub-20', title: 'Toranj', artist: 'Benyamin Bahadori', artworkUrl: null },
];

@Injectable()
export class StubSongSearchProvider implements SongSearchProvider {
  readonly name = 'stub-song-search';
  private readonly logger = new Logger(StubSongSearchProvider.name);

  async search(query: string, limit = 20): Promise<SongSearchResult[]> {
    this.logger.warn(
      '[stub] no Spotify Developer account configured — searching the static curated catalog',
    );
    const q = query.trim().toLowerCase();
    const matches = q
      ? CATALOG.filter(
          (track) =>
            track.title.toLowerCase().includes(q) || track.artist.toLowerCase().includes(q),
        )
      : CATALOG;
    return matches.slice(0, limit);
  }

  async findById(id: string): Promise<SongSearchResult | null> {
    return CATALOG.find((track) => track.id === id) ?? null;
  }
}
