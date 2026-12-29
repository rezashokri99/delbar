import { Module } from '@nestjs/common';
import { SpotifySongSearchProvider } from './providers/spotify-song-search.provider';

export const SONG_SEARCH_PROVIDER = 'SONG_SEARCH_PROVIDER';

@Module({
  providers: [{ provide: SONG_SEARCH_PROVIDER, useClass: SpotifySongSearchProvider }],
  exports: [SONG_SEARCH_PROVIDER],
})
export class MusicModule {}
