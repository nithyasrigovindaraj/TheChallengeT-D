import { UserProfile, DailyChallenge, LeaderboardEntry, ReportItem, GameRoom } from '../types/game';

const USER_STORAGE_KEY = 'truthverse_current_user_profile';
const REPORTS_STORAGE_KEY = 'truthverse_admin_reports';
const ROOM_PREFIX = 'truthverse_room_';
const ROOMS_LIST_KEY = 'truthverse_rooms_catalog';

export const INITIAL_USER: UserProfile = {
  id: 'user_' + Math.random().toString(36).substring(2, 9),
  username: '',
  email: '',
  avatar: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=150&auto=format&fit=crop&q=80',
  frame: 'border-cyan-400 shadow-[0_0_15px_#22d3ee]',
  level: 1,
  xp: 40,
  xpToNextLevel: 100,
  coins: 450,
  stats: {
    gamesPlayed: 3,
    gamesWon: 2,
    truthsCompleted: 4,
    daresCompleted: 3,
    skipsUsed: 1,
    epicVotesReceived: 2,
    currentStreak: 2,
    highestStreak: 4,
  },
  completedLevels: [1],
  unlockedAchievements: ['first_step'],
  claimedAchievements: [],
  inventory: ['avatar_neon_cyber', 'frame_neon_pulse'],
  friends: ['friend_1', 'friend_2', 'friend_3'],
  role: 'user', // Default is regular player - no admin preview
  createdAt: new Date().toISOString(),
};

export const MOCK_FRIENDS = [
  {
    id: 'friend_1',
    username: 'NeonShadow',
    avatar: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=150&auto=format&fit=crop&q=80',
    level: 24,
    status: 'online',
    currentActivity: 'In Lobby'
  },
  {
    id: 'friend_2',
    username: 'LunaValkyrie',
    avatar: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=150&auto=format&fit=crop&q=80',
    level: 42,
    status: 'playing',
    currentActivity: 'Level 5 - Question 3/5'
  },
  {
    id: 'friend_3',
    username: 'PixelSamurai',
    avatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
    level: 16,
    status: 'offline',
    currentActivity: 'Last seen 2 hours ago'
  }
];

export const MOCK_LEADERBOARD: LeaderboardEntry[] = [
  { rank: 1, userId: 'u_101', username: 'VortexQueen', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80', level: 98, xp: 48900, coins: 14200, epicVotes: 89 },
  { rank: 2, userId: 'u_102', username: 'QuantumGhost', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80', level: 92, xp: 43200, coins: 11800, epicVotes: 74 },
  { rank: 3, userId: 'u_103', username: 'NeonShadow', avatar: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=150&auto=format&fit=crop&q=80', level: 24, xp: 6200, coins: 2100, epicVotes: 18, isFriend: true },
  { rank: 4, userId: 'u_104', username: 'LunaValkyrie', avatar: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=150&auto=format&fit=crop&q=80', level: 42, xp: 14800, coins: 4900, epicVotes: 32, isFriend: true },
  { rank: 5, userId: 'u_105', username: 'CyberPilot', avatar: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=150&auto=format&fit=crop&q=80', level: 1, xp: 40, coins: 450, epicVotes: 2 },
  { rank: 6, userId: 'u_106', username: 'PixelSamurai', avatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80', level: 16, xp: 3400, coins: 1200, epicVotes: 11, isFriend: true }
];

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
      if (parsed.username === 'CyberPilot') {
        parsed.username = '';
      }
      // Ensure user role is 'user'
      return { ...parsed, role: 'user', completedLevels: parsed.completedLevels || [1] };
    }
  } catch (e) {
    console.error('Failed to load user profile from storage', e);
  }
  return INITIAL_USER;
}

export function saveStoredUser(user: UserProfile) {
  try {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  } catch (e) {
    console.error('Failed to save user profile', e);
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

// Global cross-tab Room storage helpers
export function saveRoomToCatalog(room: GameRoom) {
  try {
    localStorage.setItem(`${ROOM_PREFIX}${room.code}`, JSON.stringify(room));
    const listRaw = localStorage.getItem(ROOMS_LIST_KEY);
    const list: string[] = listRaw ? JSON.parse(listRaw) : [];
    if (!list.includes(room.code)) {
      list.push(room.code);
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
