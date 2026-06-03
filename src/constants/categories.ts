import { Ionicons } from '@expo/vector-icons';

export interface Category {
  /** Stable id used internally and mapped to each provider's own taxonomy. */
  id: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}

/**
 * Internal, provider-agnostic categories. Each provider adapter maps these
 * ids to its own query params (see src/api/providers/gnews.ts).
 */
export const CATEGORIES: Category[] = [
  { id: 'general', label: 'Top Stories', icon: 'newspaper-outline' },
  { id: 'technology', label: 'Tech', icon: 'hardware-chip-outline' },
  { id: 'business', label: 'Business', icon: 'briefcase-outline' },
  { id: 'sports', label: 'Sports', icon: 'football-outline' },
  { id: 'nation', label: 'Politics', icon: 'megaphone-outline' },
  { id: 'science', label: 'Science', icon: 'flask-outline' },
  { id: 'health', label: 'Health', icon: 'fitness-outline' },
  { id: 'entertainment', label: 'Entertainment', icon: 'film-outline' },
  { id: 'world', label: 'World', icon: 'earth-outline' },
];

export interface Region {
  /** ISO 3166-1 alpha-2 country code (GNews "country" param). */
  id: string;
  label: string;
  flag: string;
}

export const REGIONS: Region[] = [
  { id: 'us', label: 'United States', flag: '🇺🇸' },
  { id: 'gb', label: 'United Kingdom', flag: '🇬🇧' },
  { id: 'in', label: 'India', flag: '🇮🇳' },
  { id: 'ca', label: 'Canada', flag: '🇨🇦' },
  { id: 'au', label: 'Australia', flag: '🇦🇺' },
  { id: 'de', label: 'Germany', flag: '🇩🇪' },
  { id: 'fr', label: 'France', flag: '🇫🇷' },
  { id: 'jp', label: 'Japan', flag: '🇯🇵' },
];

export const categoryLabel = (id: string): string =>
  CATEGORIES.find((c) => c.id === id)?.label ?? id;
