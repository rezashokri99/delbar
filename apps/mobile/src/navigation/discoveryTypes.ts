import type { DiscoveryMode } from '@app/shared-types';

/** Shared across every stack that can push to ProfileDetail/Filters/
 * MusicPicker (Swipe tab and Likes tab both do), so those screens don't
 * need to know which tab's stack they were pushed from. */
export type DiscoveryStackParamList = {
  SwipeHome: undefined;
  LikesHome: undefined;
  ExploreHome: undefined;
  ProfileDetail: { userId: string; mode?: DiscoveryMode };
  Filters: undefined;
  MusicPicker: undefined;
};
