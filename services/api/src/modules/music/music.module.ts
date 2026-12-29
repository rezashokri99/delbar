import { Module } from '@nestjs/common';
import { ItunesSongSearchProvider } from './providers/itunes-song-search.provider';

export const SONG_SEARCH_PROVIDER = 'SONG_SEARCH_PROVIDER';

@Module({
  providers: [{ provide: SONG_SEARCH_PROVIDER, useClass: ItunesSongSearchProvider }],
  exports: [SONG_SEARCH_PROVIDER],
})
export class MusicModule {}
