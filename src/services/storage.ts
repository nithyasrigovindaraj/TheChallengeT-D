import { UserProfile, DailyChallenge, ReportItem, GameRoom } from '../types/game';

const USER_STORAGE_KEY = 'truthverse_current_user_profile';
const USERS_BY_ID_KEY = 'truthverse_users_by_id';
const REPORTS_STORAGE_KEY = 'truthverse_admin_reports';
const ROOM_PREFIX = 'truthverse_room_';
const ROOMS_LIST_KEY = 'truthverse_rooms_catalog';

/**
 * Creates a clean, zero-mock profile for a specific player.
 * Every stat starts at 0 so only that player's real earned progress is displayed.
 */
export function createFreshUser(username: string = '', email?: string, id?: string): UserProfile {
  return {
    id: id || ('user_' + (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID().slice(0, 12) : Date.now().toString(36) + Math.random().toString(36).substring(2, 6))),
    username,
    email: email || '',
    avatar: '/socrates/socrates_minecraft.png',
    frame: 'border-amber-400 shadow-[0_0_15px_#f59e0b]',
    level: 1,
    xp: 0,
    xpToNextLevel: 100,
    coins: 0,
    stats: {
      gamesPlayed: 0,
      gamesWon: 0,
      truthsCompleted: 0,
      daresCompleted: 0,
      skipsUsed: 0,
      epicVotesReceived: 0,
      currentStreak: 0,
      highestStreak: 0,
    },
    completedLevels: [],
    unlockedAchievements: [],
    claimedAchievements: [],
    inventory: ['avatar_socrates_bust', 'frame_laurel_wreath'],
    friends: [],
    friendDetails: [],
    role: 'user',
    createdAt: new Date().toISOString(),
    gameHistory: []
  };
}

export const INITIAL_USER: UserProfile = createFreshUser('');

export const INITIAL_DAILY_CHALLENGE: DailyChallenge = {
  id: 'daily_' + new Date().toISOString().slice(0, 10),
  title: 'Daredevil Debut',
  description: 'Conquer 2 Dare challenges in any game mode today.',
  type: 'dare',
  target: 2,
  current: 0,
  rewardCoins: 150,
  rewardXp: 100,
  completed: false,
  claimed: false,
  expiresAt: new Date(Date.now() + 86400000).toISOString()
};

export const INITIAL_REPORTS: ReportItem[] = [];

export function loadStoredUser(): UserProfile {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...createFreshUser(parsed.username || '', parsed.email || '', parsed.id),
        ...parsed,
        role: 'user',
        completedLevels: Array.isArray(parsed.completedLevels) ? parsed.completedLevels : [],
        unlockedAchievements: Array.isArray(parsed.unlockedAchievements) ? parsed.unlockedAchievements : [],
        claimedAchievements: Array.isArray(parsed.claimedAchievements) ? parsed.claimedAchievements : [],
        friends: Array.isArray(parsed.friends) ? parsed.friends : [],
        friendDetails: Array.isArray(parsed.friendDetails) ? parsed.friendDetails : [],
        gameHistory: Array.isArray(parsed.gameHistory) ? parsed.gameHistory : []
      };
    }
  } catch (e) {
    console.error('Failed to load user profile from storage', e);
  }
  return createFreshUser('');
}

export function saveStoredUser(user: UserProfile) {
  try {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
    if (user.id && user.username.trim()) {
      const mapRaw = localStorage.getItem(USERS_BY_ID_KEY);
      const map: Record<string, UserProfile> = mapRaw ? JSON.parse(mapRaw) : {};
      map[user.id] = user;
      localStorage.setItem(USERS_BY_ID_KEY, JSON.stringify(map));
    }
  } catch (e) {
    console.error('Failed to save user profile', e);
  }
}

export function findLocalUserByNameOrEmail(username: string, email?: string): UserProfile | null {
  try {
    const mapRaw = localStorage.getItem(USERS_BY_ID_KEY);
    if (!mapRaw) return null;
    const map: Record<string, UserProfile> = JSON.parse(mapRaw);
    const normalizedName = username.trim().toLowerCase();
    const normalizedEmail = email?.trim().toLowerCase();

    for (const profile of Object.values(map)) {
      if (normalizedEmail && profile.email?.toLowerCase() === normalizedEmail) {
        return profile;
      }
      if (normalizedName && profile.username.toLowerCase() === normalizedName) {
        return profile;
      }
    }
  } catch {
    // ignore
  }
  return null;
}

export function clearStoredActiveUser() {
  try {
    localStorage.removeItem(USER_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function loadStoredReports(): ReportItem[] {
  try {
    const raw = localStorage.getItem(REPORTS_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // fallback
  }
  return INITIAL_REPORTS;
}

export function saveStoredReports(reports: ReportItem[]) {
  try {
    localStorage.setItem(REPORTS_STORAGE_KEY, JSON.stringify(reports));
  } catch {
    // fallback
  }
}

// Global cross-tab Room storage helpers (local fallback cache)
export function saveRoomToCatalog(room: GameRoom) {
  try {
    localStorage.setItem(`${ROOM_PREFIX}${room.code.trim().toUpperCase()}`, JSON.stringify(room));
    const listRaw = localStorage.getItem(ROOMS_LIST_KEY);
    const list: string[] = listRaw ? JSON.parse(listRaw) : [];
    const normalizedCode = room.code.trim().toUpperCase();
    if (!list.includes(normalizedCode)) {
      list.push(normalizedCode);
      localStorage.setItem(ROOMS_LIST_KEY, JSON.stringify(list));
    }
  } catch (e) {
    console.error('Error saving room to catalog', e);
  }
}

export function getRoomFromCatalog(code: string): GameRoom | null {
  try {
    const raw = localStorage.getItem(`${ROOM_PREFIX}${code.trim().toUpperCase()}`);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.error('Error fetching room from catalog', e);
  }
  return null;
}
