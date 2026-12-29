import type {
  AnthemTrack,
  DiscoveryFilters,
  DiscoveryMode,
  FeedCard,
  SwipeAction,
  SwipeResult,
} from '@app/shared-types';
import { apiClient } from './client';

export const discoveryApi = {
  getFeed: (mode: DiscoveryMode) =>
    apiClient.get<FeedCard[]>('/discovery/feed', { params: { mode } }),

  getProfile: (targetUserId: string) =>
    apiClient.get<FeedCard>(`/discovery/profile/${targetUserId}`),

  swipe: (payload: { targetUserId?: string; targetDuoId?: string; action: SwipeAction }) =>
    apiClient.post<SwipeResult>('/discovery/swipe', payload),

  rewind: () => apiClient.post<FeedCard | null>('/discovery/swipe/rewind'),

  getLikes: () => apiClient.get<FeedCard[]>('/discovery/likes'),

  getStandouts: () => apiClient.get<FeedCard[]>('/discovery/standouts'),

  getRoseBalance: () =>
    apiClient.get<{ remaining: number; nextFreeRoseAt: string | null }>('/discovery/roses/balance'),

  sendRose: (targetUserId: string) =>
    apiClient.post<{
      sent: boolean;
      matched: boolean;
      matchId?: string;
      remaining: number;
      nextFreeRoseAt: string | null;
    }>('/discovery/roses/send', { targetUserId }),

  getFilters: () => apiClient.get<DiscoveryFilters>('/discovery/filters'),

  updateFilters: (patch: Partial<DiscoveryFilters>) =>
    apiClient.put<DiscoveryFilters>('/discovery/filters', patch),

  block: (targetUserId: string) => apiClient.post('/discovery/block', { targetUserId }),

  report: (targetUserId: string, reason: string, details?: string) =>
    apiClient.post('/discovery/report', { targetUserId, reason, details }),

  getCompatibility: (targetUserId: string) =>
    apiClient.get<{ viewerSign: string; targetSign: string; tier: string; blurbFa: string }>(
      `/discovery/astrology/${targetUserId}`,
    ),

  searchMusic: (q: string) =>
    apiClient.get<Array<{ id: string; title: string; artist: string; artworkUrl: string | null }>>(
      '/discovery/music/search',
      { params: { q } },
    ),

  saveAnthem: (trackId: string) => apiClient.put<AnthemTrack>('/discovery/music/anthem', { trackId }),

  removeAnthem: () => apiClient.delete('/discovery/music/anthem'),
};

export interface DuoSummary {
  id: string;
  status: 'pending' | 'active';
  inviteCode?: string;
  partner: { firstName: string | null; photoUrl: string | null } | null;
}

export const duoApi = {
  getMine: () => apiClient.get<DuoSummary | null>('/duo'),
  createInvite: () => apiClient.post<DuoSummary>('/duo/invite'),
  join: (inviteCode: string) => apiClient.post<DuoSummary>('/duo/join', { inviteCode }),
  leave: () => apiClient.delete('/duo'),
};
