import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Photo, Prompt, Profile, User } from '@prisma/client';
import {
  AnthemTrack,
  ageFromBirthDate,
  compatibilityBlurbFa,
  DEFAULT_DISCOVERY_FILTERS,
  DiscoveryFilters,
  DiscoveryMode,
  FeedCard,
  SwipeResult,
  zodiacCompatibility,
  zodiacSignFromBirthDate,
  ZodiacSign,
} from '@app/shared-types';
import { PrismaService } from '../../prisma/prisma.service';
import { SONG_SEARCH_PROVIDER } from '../music/music.module';
import { SongSearchProvider } from '../music/song-search.interface';
import { SwipeDto } from './dto/swipe.dto';
import { UpdateFiltersDto } from './dto/update-filters.dto';
import { ReportDto } from './dto/report.dto';

const ACTIVE_WINDOW_MINUTES = 15;
const MIN_RESULTS_BEFORE_EXPANDING = 5;
const MAX_FEED_SIZE = 30;
const MAX_STANDOUTS = 12;
const ROSE_REFILL_DAYS = 7;
const CANDIDATE_FETCH_SIZE = 200;

type ProfileWithRelations = Profile & { photos: Photo[]; prompts: Prompt[]; user: User };

function haversineKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat +
    Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * sinLng * sinLng;
  return R * 2 * Math.asin(Math.min(1, Math.sqrt(h)));
}

@Injectable()
export class DiscoveryService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(SONG_SEARCH_PROVIDER) private readonly songSearch: SongSearchProvider,
  ) {}

  private touchLastActive(userId: string) {
    // Fire-and-forget — a slightly stale "فعال" badge is harmless, but
    // making every feed/swipe call wait on this write is not worth it.
    void this.prisma.user.update({
      where: { id: userId },
      data: { lastActiveAt: new Date() },
    });
  }

  // ---- filters --------------------------------------------------------

  async getFilters(userId: string): Promise<DiscoveryFilters> {
    const existing = await this.prisma.discoveryPreference.findUnique({ where: { userId } });
    if (existing) {
      return {
        distanceKm: existing.distanceKm,
        ageMin: existing.ageMin,
        ageMax: existing.ageMax,
        expandIfFew: existing.expandIfFew,
        interestFilters: existing.interestFilters,
        verifiedOnly: existing.verifiedOnly,
      };
    }
    await this.prisma.discoveryPreference.create({
      data: { userId, ...DEFAULT_DISCOVERY_FILTERS },
    });
    return DEFAULT_DISCOVERY_FILTERS;
  }

  async updateFilters(userId: string, dto: UpdateFiltersDto): Promise<DiscoveryFilters> {
    const current = await this.getFilters(userId);
    const next: DiscoveryFilters = { ...current, ...dto };
    if (next.ageMin > next.ageMax) {
      throw new BadRequestException('ageMin cannot be greater than ageMax');
    }
    await this.prisma.discoveryPreference.update({ where: { userId }, data: next });
    return next;
  }

  // ---- feed -------------------------------------------------------------

  async getFeed(userId: string, mode: DiscoveryMode): Promise<FeedCard[]> {
    this.touchLastActive(userId);

    if (mode === 'double_date') {
      return this.getDuoFeed(userId);
    }

    const viewer = await this.prisma.profile.findUnique({ where: { userId } });
    if (!viewer) throw new NotFoundException('Complete onboarding before using discovery');

    const filters = await this.getFilters(userId);
    const excludeIds = await this.getExcludedUserIds(userId);

    const baseWhere = {
      userId: { notIn: Array.from(excludeIds) },
      user: { status: 'active' as const },
      OR: [{ seekingGender: { isEmpty: true } }, ...(viewer.gender ? [{ seekingGender: { has: viewer.gender } }] : [])],
    };

    const candidates = await this.prisma.profile.findMany({
      where: baseWhere,
      include: {
        photos: { where: { moderationStatus: { not: 'rejected' } }, orderBy: { position: 'asc' } },
        prompts: { orderBy: { position: 'asc' }, take: 3 },
        user: true,
      },
      take: CANDIDATE_FETCH_SIZE,
      orderBy: { updatedAt: 'desc' },
    });

    let pool = this.applyOrientationAndMusicGate(candidates, viewer, mode);
    let scored = this.scoreAndFilter(pool, viewer, filters, { relaxInterests: false, relaxAge: false });

    if (scored.length < MIN_RESULTS_BEFORE_EXPANDING && filters.expandIfFew) {
      scored = this.scoreAndFilter(pool, viewer, filters, { relaxInterests: true, relaxAge: true });
    }

    if (mode === 'astrology' && viewer.birthDate) {
      const viewerSign = zodiacSignFromBirthDate(viewer.birthDate);
      scored.sort((a, b) => {
        const rank = { great: 0, good: 1, challenging: 2 } as const;
        const tierA = a.candidate.birthDate
          ? zodiacCompatibility(viewerSign, zodiacSignFromBirthDate(a.candidate.birthDate))
          : 'challenging';
        const tierB = b.candidate.birthDate
          ? zodiacCompatibility(viewerSign, zodiacSignFromBirthDate(b.candidate.birthDate))
          : 'challenging';
        if (rank[tierA] !== rank[tierB]) return rank[tierA] - rank[tierB];
        return (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity);
      });
    } else {
      scored.sort((a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity));
    }

    return scored.slice(0, MAX_FEED_SIZE).map(({ candidate, distanceKm }) =>
      this.buildCard(candidate, distanceKm, viewer),
    );
  }

  private async getExcludedUserIds(userId: string): Promise<Set<string>> {
    const [swiped, blockedByMe, blockedMe] = await Promise.all([
      this.prisma.swipe.findMany({ where: { actorId: userId }, select: { targetId: true } }),
      this.prisma.block.findMany({ where: { blockerId: userId }, select: { blockedId: true } }),
      this.prisma.block.findMany({ where: { blockedId: userId }, select: { blockerId: true } }),
    ]);
    return new Set<string>([
      userId,
      ...swiped.map((s) => s.targetId),
      ...blockedByMe.map((b) => b.blockedId),
      ...blockedMe.map((b) => b.blockerId),
    ]);
  }

  private applyOrientationAndMusicGate(
    candidates: ProfileWithRelations[],
    viewer: Profile,
    mode: DiscoveryMode,
  ): ProfileWithRelations[] {
    return candidates.filter((candidate) => {
      const viewerAcceptsCandidate =
        viewer.seekingGender.length === 0 ||
        (candidate.gender != null && viewer.seekingGender.includes(candidate.gender));
      if (!viewerAcceptsCandidate) return false;
      if (mode === 'music' && !candidate.anthemTrack) return false;
      return true;
    });
  }

  private scoreAndFilter(
    pool: ProfileWithRelations[],
    viewer: Profile,
    filters: DiscoveryFilters,
    opts: { relaxInterests: boolean; relaxAge: boolean },
  ): Array<{ candidate: ProfileWithRelations; distanceKm: number | null }> {
    const ageMin = opts.relaxAge ? Math.max(18, filters.ageMin - 5) : filters.ageMin;
    const ageMax = opts.relaxAge ? filters.ageMax + 5 : filters.ageMax;

    const results: Array<{ candidate: ProfileWithRelations; distanceKm: number | null }> = [];
    for (const candidate of pool) {
      if (!candidate.birthDate) continue;
      const age = ageFromBirthDate(candidate.birthDate);
      if (age < ageMin || age > ageMax) continue;

      let distanceKm: number | null = null;
      if (viewer.latitude != null && viewer.longitude != null && candidate.latitude != null && candidate.longitude != null) {
        distanceKm = haversineKm(
          { lat: viewer.latitude, lng: viewer.longitude },
          { lat: candidate.latitude, lng: candidate.longitude },
        );
        if (distanceKm > filters.distanceKm) continue;
      }

      if (!opts.relaxInterests && filters.interestFilters.length > 0) {
        const hasOverlap = candidate.interests.some((i) => filters.interestFilters.includes(i));
        if (!hasOverlap) continue;
      }

      results.push({ candidate, distanceKm });
    }
    return results;
  }

  private buildCard(
    candidate: ProfileWithRelations,
    distanceKm: number | null,
    viewer: Profile,
  ): FeedCard {
    const isActive =
      !!candidate.user.lastActiveAt &&
      Date.now() - candidate.user.lastActiveAt.getTime() < ACTIVE_WINDOW_MINUTES * 60 * 1000;

    let zodiacSign: ZodiacSign | null = null;
    let compatibilityLabel: string | null = null;
    if (candidate.birthDate) {
      zodiacSign = zodiacSignFromBirthDate(candidate.birthDate);
      if (viewer.birthDate) {
        compatibilityLabel = compatibilityBlurbFa(zodiacSignFromBirthDate(viewer.birthDate), zodiacSign);
      }
    }

    return {
      userId: candidate.userId,
      firstName: candidate.firstName ?? '',
      age: candidate.birthDate ? ageFromBirthDate(candidate.birthDate) : null,
      city: candidate.city,
      neighborhood: candidate.neighborhood,
      distanceKm: distanceKm != null ? Math.round(distanceKm) : null,
      isActive,
      isVerified: candidate.user.status === 'active',
      heightCm: candidate.heightCm,
      jobTitle: candidate.jobTitleVisible ? candidate.jobTitle : null,
      workplace: candidate.workplaceVisible ? candidate.workplace : null,
      universityName: candidate.universityVisible ? candidate.universityName : null,
      interests: candidate.interests,
      photos: candidate.photos.map((p) => ({ id: p.id, url: p.url })),
      prompts: candidate.prompts.map((p) => ({
        id: p.id,
        promptText: p.promptText,
        answerText: p.answerText,
      })),
      zodiacSign,
      compatibilityLabel,
      anthemTrack: (candidate.anthemTrack as unknown as AnthemTrack | null) ?? null,
      duo: null,
    };
  }

  // ---- double date (duo vs duo) -----------------------------------------

  private async getDuoFeed(userId: string): Promise<FeedCard[]> {
    const myDuo = await this.prisma.duo.findFirst({
      where: { status: 'active', OR: [{ memberAId: userId }, { memberBId: userId }] },
    });
    if (!myDuo) return []; // caller should prompt the user to form/join a duo first

    const alreadySwiped = await this.prisma.duoSwipe.findMany({
      where: { actingDuoId: myDuo.id },
      select: { targetDuoId: true },
    });
    const excludeDuoIds = new Set([myDuo.id, ...alreadySwiped.map((s) => s.targetDuoId)]);

    const otherDuos = await this.prisma.duo.findMany({
      where: { status: 'active', id: { notIn: Array.from(excludeDuoIds) } },
      take: MAX_FEED_SIZE,
    });

    const cards: FeedCard[] = [];
    for (const duo of otherDuos) {
      const [profileA, profileB] = await Promise.all([
        this.prisma.profile.findUnique({
          where: { userId: duo.memberAId },
          include: { photos: { where: { isPrimary: true }, take: 1 } },
        }),
        duo.memberBId
          ? this.prisma.profile.findUnique({
              where: { userId: duo.memberBId },
              include: { photos: { where: { isPrimary: true }, take: 1 } },
            })
          : null,
      ]);
      if (!profileA || !profileB) continue;
      cards.push({
        userId: duo.memberAId,
        firstName: `${profileA.firstName ?? ''} & ${profileB.firstName ?? ''}`,
        age: null,
        city: profileA.city,
        neighborhood: profileA.neighborhood,
        distanceKm: null,
        isActive: false,
        isVerified: true,
        heightCm: null,
        jobTitle: null,
        workplace: null,
        universityName: null,
        interests: [],
        photos: [
          ...profileA.photos.map((p) => ({ id: p.id, url: p.url })),
          ...profileB.photos.map((p) => ({ id: p.id, url: p.url })),
        ],
        prompts: [],
        zodiacSign: null,
        compatibilityLabel: null,
        anthemTrack: null,
        duo: {
          id: duo.id,
          partner: { firstName: profileB.firstName ?? '', photoUrl: profileB.photos[0]?.url ?? null },
        },
      });
    }
    return cards;
  }

  // ---- swiping ------------------------------------------------------------

  async swipe(userId: string, dto: SwipeDto): Promise<SwipeResult> {
    this.touchLastActive(userId);
    if (dto.targetDuoId) {
      return this.swipeDuo(userId, dto.targetDuoId, dto.action);
    }
    if (!dto.targetUserId) throw new BadRequestException('targetUserId or targetDuoId is required');
    if (dto.targetUserId === userId) throw new BadRequestException('Cannot swipe on yourself');

    await this.prisma.swipe.upsert({
      where: { actorId_targetId: { actorId: userId, targetId: dto.targetUserId } },
      create: { actorId: userId, targetId: dto.targetUserId, action: dto.action },
      update: { action: dto.action },
    });

    if (dto.action === 'pass') return { matched: false };

    const reciprocal = await this.prisma.swipe.findUnique({
      where: { actorId_targetId: { actorId: dto.targetUserId, targetId: userId } },
    });
    if (!reciprocal || reciprocal.action === 'pass') return { matched: false };

    const [userAId, userBId] = [userId, dto.targetUserId].sort();
    const match = await this.prisma.match.upsert({
      where: { userAId_userBId: { userAId, userBId } },
      create: { userAId, userBId },
      update: {},
    });
    return { matched: true, matchId: match.id };
  }

  private async swipeDuo(userId: string, targetDuoId: string, action: SwipeDto['action']): Promise<SwipeResult> {
    const myDuo = await this.prisma.duo.findFirst({
      where: { status: 'active', OR: [{ memberAId: userId }, { memberBId: userId }] },
    });
    if (!myDuo) throw new BadRequestException('Join or create a duo before swiping in Double Date mode');

    await this.prisma.duoSwipe.upsert({
      where: { actingDuoId_targetDuoId: { actingDuoId: myDuo.id, targetDuoId } },
      create: { actingDuoId: myDuo.id, targetDuoId, action },
      update: { action },
    });

    if (action === 'pass') return { matched: false };

    const reciprocal = await this.prisma.duoSwipe.findUnique({
      where: { actingDuoId_targetDuoId: { actingDuoId: targetDuoId, targetDuoId: myDuo.id } },
    });
    if (!reciprocal || reciprocal.action === 'pass') return { matched: false };

    // Duo-to-duo matches don't yet create a Match row or thread — there's
    // no chat module to hand them to. Wire this up once chat exists.
    return { matched: true };
  }

  async rewindLastSwipe(userId: string): Promise<FeedCard | null> {
    const last = await this.prisma.swipe.findFirst({
      where: { actorId: userId },
      orderBy: { createdAt: 'desc' },
    });
    if (!last) return null;
    await this.prisma.swipe.delete({ where: { id: last.id } });

    const viewer = await this.prisma.profile.findUnique({ where: { userId } });
    const candidate = await this.prisma.profile.findUnique({
      where: { userId: last.targetId },
      include: {
        photos: { where: { moderationStatus: { not: 'rejected' } }, orderBy: { position: 'asc' } },
        prompts: { orderBy: { position: 'asc' }, take: 3 },
        user: true,
      },
    });
    if (!viewer || !candidate) return null;

    let distanceKm: number | null = null;
    if (viewer.latitude != null && viewer.longitude != null && candidate.latitude != null && candidate.longitude != null) {
      distanceKm = haversineKm(
        { lat: viewer.latitude, lng: viewer.longitude },
        { lat: candidate.latitude, lng: candidate.longitude },
      );
    }
    return this.buildCard(candidate as ProfileWithRelations, distanceKm, viewer);
  }

  // ---- single profile (full-profile detail screen) -----------------------

  async getCardForUser(viewerId: string, targetUserId: string): Promise<FeedCard> {
    const [viewer, candidate] = await Promise.all([
      this.prisma.profile.findUnique({ where: { userId: viewerId } }),
      this.prisma.profile.findUnique({
        where: { userId: targetUserId },
        include: {
          photos: { where: { moderationStatus: { not: 'rejected' } }, orderBy: { position: 'asc' } },
          prompts: { orderBy: { position: 'asc' }, take: 3 },
          user: true,
        },
      }),
    ]);
    if (!viewer || !candidate) throw new NotFoundException('Profile not found');

    let distanceKm: number | null = null;
    if (viewer.latitude != null && viewer.longitude != null && candidate.latitude != null && candidate.longitude != null) {
      distanceKm = haversineKm(
        { lat: viewer.latitude, lng: viewer.longitude },
        { lat: candidate.latitude, lng: candidate.longitude },
      );
    }
    return this.buildCard(candidate as ProfileWithRelations, distanceKm, viewer);
  }

  // ---- likes / matches --------------------------------------------------

  async getLikesReceived(userId: string): Promise<FeedCard[]> {
    const viewer = await this.prisma.profile.findUnique({ where: { userId } });
    if (!viewer) return [];

    const myOutgoing = await this.prisma.swipe.findMany({
      where: { actorId: userId },
      select: { targetId: true },
    });
    const alreadyDecided = new Set(myOutgoing.map((s) => s.targetId));

    const incoming = await this.prisma.swipe.findMany({
      where: { targetId: userId, action: { in: ['like', 'superlike'] } },
      orderBy: { createdAt: 'desc' },
      take: MAX_FEED_SIZE,
    });

    const candidateIds = incoming.map((s) => s.actorId).filter((id) => !alreadyDecided.has(id));
    if (candidateIds.length === 0) return [];

    const candidates = await this.prisma.profile.findMany({
      where: { userId: { in: candidateIds } },
      include: {
        photos: { where: { moderationStatus: { not: 'rejected' } }, orderBy: { position: 'asc' } },
        prompts: { orderBy: { position: 'asc' }, take: 3 },
        user: true,
      },
    });

    return candidates.map((candidate) => this.buildCard(candidate as ProfileWithRelations, null, viewer));
  }

  // ---- block / report -----------------------------------------------------

  async block(userId: string, targetUserId: string) {
    if (targetUserId === userId) throw new BadRequestException('Cannot block yourself');
    await this.prisma.block.upsert({
      where: { blockerId_blockedId: { blockerId: userId, blockedId: targetUserId } },
      create: { blockerId: userId, blockedId: targetUserId },
      update: {},
    });
    return { blocked: true };
  }

  async report(userId: string, dto: ReportDto) {
    await this.prisma.report.create({
      data: {
        reporterId: userId,
        targetId: dto.targetUserId,
        reason: dto.reason,
        details: dto.details,
      },
    });
    return { reported: true };
  }

  // ---- astrology -----------------------------------------------------------

  async getCompatibility(userId: string, targetUserId: string) {
    const [viewer, target] = await Promise.all([
      this.prisma.profile.findUnique({ where: { userId } }),
      this.prisma.profile.findUnique({ where: { userId: targetUserId } }),
    ]);
    if (!viewer?.birthDate || !target?.birthDate) {
      throw new NotFoundException('Birth date not available for one or both profiles');
    }
    const viewerSign = zodiacSignFromBirthDate(viewer.birthDate);
    const targetSign = zodiacSignFromBirthDate(target.birthDate);
    return {
      viewerSign,
      targetSign,
      tier: zodiacCompatibility(viewerSign, targetSign),
      blurbFa: compatibilityBlurbFa(viewerSign, targetSign),
    };
  }

  // ---- music ---------------------------------------------------------------

  // ---- standouts / roses -----------------------------------------------

  async getStandouts(userId: string): Promise<FeedCard[]> {
    const viewer = await this.prisma.profile.findUnique({ where: { userId } });
    if (!viewer) throw new NotFoundException('Complete onboarding before using discovery');

    const excludeIds = await this.getExcludedUserIds(userId);
    const candidates = await this.prisma.profile.findMany({
      where: {
        userId: { notIn: Array.from(excludeIds) },
        user: { status: 'active' as const },
        OR: [{ seekingGender: { isEmpty: true } }, ...(viewer.gender ? [{ seekingGender: { has: viewer.gender } }] : [])],
      },
      include: {
        photos: { where: { moderationStatus: { not: 'rejected' } }, orderBy: { position: 'asc' } },
        prompts: { orderBy: { position: 'asc' }, take: 3 },
        user: true,
      },
      take: CANDIDATE_FETCH_SIZE,
      orderBy: { updatedAt: 'desc' },
    });

    const pool = this.applyOrientationAndMusicGate(candidates, viewer, 'for_you');
    // "Standout" here is a simple, honest proxy — recently active and
    // verified profiles first — rather than a fabricated engagement
    // score the way some competitors do (see docs/research).
    const cards = pool
      .map((candidate) => this.buildCard(candidate, null, viewer))
      .sort((a, b) => Number(b.isActive) - Number(a.isActive) || Number(b.isVerified) - Number(a.isVerified));
    return cards.slice(0, MAX_STANDOUTS);
  }

  async getRoseBalance(userId: string): Promise<{ remaining: number; nextFreeRoseAt: Date | null }> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    if (user.freeRosesRemaining <= 0 && user.nextFreeRoseAt && user.nextFreeRoseAt <= new Date()) {
      const refreshed = await this.prisma.user.update({
        where: { id: userId },
        data: { freeRosesRemaining: 1, nextFreeRoseAt: null },
      });
      return { remaining: refreshed.freeRosesRemaining, nextFreeRoseAt: null };
    }
    return { remaining: user.freeRosesRemaining, nextFreeRoseAt: user.nextFreeRoseAt };
  }

  async sendRose(
    userId: string,
    targetUserId: string,
  ): Promise<{ sent: boolean; matched: boolean; matchId?: string; remaining: number; nextFreeRoseAt: Date | null }> {
    const balance = await this.getRoseBalance(userId);
    if (balance.remaining <= 0) {
      return { sent: false, matched: false, remaining: 0, nextFreeRoseAt: balance.nextFreeRoseAt };
    }

    const remaining = balance.remaining - 1;
    const nextFreeRoseAt =
      remaining === 0 ? new Date(Date.now() + ROSE_REFILL_DAYS * 24 * 60 * 60 * 1000) : null;
    await this.prisma.user.update({
      where: { id: userId },
      data: { freeRosesRemaining: remaining, nextFreeRoseAt },
    });

    const result = await this.swipe(userId, { targetUserId, action: 'superlike' } as SwipeDto);
    return { sent: true, matched: result.matched, matchId: result.matchId, remaining, nextFreeRoseAt };
  }

  async searchMusic(query: string) {
    return this.songSearch.search(query ?? '');
  }

  async saveAnthem(userId: string, trackId: string): Promise<AnthemTrack> {
    const track = await this.songSearch.findById(trackId);
    if (!track) throw new NotFoundException('Track not found');
    const anthem: AnthemTrack = {
      id: track.id,
      title: track.title,
      artist: track.artist,
      artworkUrl: track.artworkUrl,
      provider: this.songSearch.name,
    };
    await this.prisma.profile.update({ where: { userId }, data: { anthemTrack: anthem as object } });
    return anthem;
  }

  async removeAnthem(userId: string) {
    await this.prisma.profile.update({ where: { userId }, data: { anthemTrack: null } });
    return { removed: true };
  }
}
