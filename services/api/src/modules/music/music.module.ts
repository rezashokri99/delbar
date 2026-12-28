import { Module } from '@nestjs/common';
import { StubSongSearchProvider } from './providers/stub-song-search.provider';

export const SONG_SEARCH_PROVIDER = 'SONG_SEARCH_PROVIDER';

@Module({
  providers: [{ provide: SONG_SEARCH_PROVIDER, useClass: StubSongSearchProvider }],
  exports: [SONG_SEARCH_PROVIDER],
})
export class MusicModule {}
