import {
  DEFAULT_DEMO_USER,
  INITIAL_BOOKING_REQUESTS,
  INITIAL_CHENNAI_LISTINGS,
  INITIAL_MESSAGE_THREADS,
} from '../data/chennaiListings';
import {
  BookingRequest,
  MessageThread,
  ParkingListing,
  UserProfile,
} from '../types/parking';

/**
 * Local storage persistence adapter for the Carparkedin MVP.
 * Designed with clean repository-style signatures so each method can be
 * replaced with REST/GraphQL/Firebase/Supabase backend calls in production.
 */
const STORAGE_KEYS = {
  listings: 'carparkedin_v1_listings',
  savedIds: 'carparkedin_v1_saved_ids',
  bookings: 'carparkedin_v1_bookings',
  threads: 'carparkedin_v1_threads',
  user: 'carparkedin_v1_user',
} as const;

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode write errors gracefully
  }
}

export const storageService = {
  getListings(): ParkingListing[] {
    return safeRead<ParkingListing[]>(STORAGE_KEYS.listings, INITIAL_CHENNAI_LISTINGS);
  },

  saveListings(listings: ParkingListing[]): void {
    safeWrite(STORAGE_KEYS.listings, listings);
  },

  getSavedIds(): string[] {
    return safeRead<string[]>(STORAGE_KEYS.savedIds, ['cpk-chn-002', 'cpk-chn-003']);
  },

  saveSavedIds(ids: string[]): void {
    safeWrite(STORAGE_KEYS.savedIds, ids);
  },

  getBookingRequests(): BookingRequest[] {
    return safeRead<BookingRequest[]>(STORAGE_KEYS.bookings, INITIAL_BOOKING_REQUESTS);
  },

  saveBookingRequests(requests: BookingRequest[]): void {
    safeWrite(STORAGE_KEYS.bookings, requests);
  },

  getMessageThreads(): MessageThread[] {
    return safeRead<MessageThread[]>(STORAGE_KEYS.threads, INITIAL_MESSAGE_THREADS);
  },

  saveMessageThreads(threads: MessageThread[]): void {
    safeWrite(STORAGE_KEYS.threads, threads);
  },

  getCurrentUser(): UserProfile | null {
    return safeRead<UserProfile | null>(STORAGE_KEYS.user, DEFAULT_DEMO_USER);
  },

  saveCurrentUser(user: UserProfile | null): void {
    safeWrite(STORAGE_KEYS.user, user);
  },

  resetDemoData(): void {
    Object.values(STORAGE_KEYS).forEach((key) => {
      try {
        window.localStorage.removeItem(key);
      } catch {
        // no-op
      }
    });
  },
};

export function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}
