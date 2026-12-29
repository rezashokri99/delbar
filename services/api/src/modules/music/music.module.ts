import { Module } from '@nestjs/common';
import { DeezerSongSearchProvider } from './providers/deezer-song-search.provider';

export const SONG_SEARCH_PROVIDER = 'SONG_SEARCH_PROVIDER';

@Module({
  providers: [{ provide: SONG_SEARCH_PROVIDER, useClass: DeezerSongSearchProvider }],
  exports: [SONG_SEARCH_PROVIDER],
})
export class MusicModule {}
