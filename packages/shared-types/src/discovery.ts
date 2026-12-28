import type { ZodiacSign } from "./zodiac";

export type SwipeAction = "pass" | "like" | "superlike";

export type DiscoveryMode = "for_you" | "double_date" | "astrology" | "music";

export interface AnthemTrack {
  id: string;
  title: string;
  artist: string;
  artworkUrl: string | null;
  provider: string;
}

/** One profile's worth of card content, already shaped for the swipe
 * deck — the API does all filtering/sorting server-side so the client
 * never has to know the discovery rules. */
export interface FeedCard {
  userId: string;
  firstName: string;
  age: number | null;
  city: string | null;
  neighborhood: string | null;
  distanceKm: number | null;
  isActive: boolean;
  isVerified: boolean;
  heightCm: number | null;
  jobTitle: string | null;
  workplace: string | null;
  universityName: string | null;
  interests: string[];
  photos: Array<{ id: string; url: string }>;
  prompts: Array<{ id: string; promptText: string; answerText: string }>;
  // astrology mode
  zodiacSign: ZodiacSign | null;
  compatibilityLabel: string | null;
  // music mode
  anthemTrack: AnthemTrack | null;
  // double_date mode: when present, this card represents a Duo, not a
  // single person — `partner` is the other member.
  duo: { id: string; partner: { firstName: string; photoUrl: string | null } } | null;
}

export interface DiscoveryFilters {
  distanceKm: number;
  ageMin: number;
  ageMax: number;
  expandIfFew: boolean;
  interestFilters: string[];
  verifiedOnly: boolean;
}

export const DEFAULT_DISCOVERY_FILTERS: DiscoveryFilters = {
  distanceKm: 15,
  ageMin: 18,
  ageMax: 40,
  expandIfFew: true,
  interestFilters: [],
  verifiedOnly: false,
};

export interface SwipeResult {
  matched: boolean;
  matchId?: string;
}
