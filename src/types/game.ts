export type CardType = 'truth' | 'dare';

export type TruthCategory = 
  | 'Funny' 
  | 'Friendship' 
  | 'Love' 
  | 'Deep and Personal' 
  | 'Couples & Romance';

export type DareCategory = 
  | 'Creative' 
  | 'Social Media' 
  | 'Performance' 
  | 'Friendship' 
  | 'Couples & Romance';

export type CardCategory = TruthCategory | DareCategory;

export type DifficultyLevel = 'Easy' | 'Medium' | 'Hard' | 'Extreme' | 'Legendary';

export type GameMode = 
  | 'classic' 
  | 'couple' 
  | 'squad' 
  | '1v1' 
  | 'mystery' 
  | 'quick';

export interface CardItem {
  id: string;
  type: CardType;
  category: CardCategory;
  description: string;
  difficulty: DifficultyLevel;
  suitableModes: GameMode[];
  estimatedTime: number; // in seconds
  xpReward: number;
  minLevel: number;
  levelNumber?: number;
  questionNumber?: number;
  isBoss?: boolean;
}

export interface PlayerStats {
  gamesPlayed: number;
  gamesWon: number;
  truthsCompleted: number;
  daresCompleted: number;
  skipsUsed: number;
  epicVotesReceived: number;
  currentStreak: number;
  highestStreak: number;
}

export interface UserProfile {
  id: string;
  username: string;
  email?: string;
  avatar: string;
  frame?: string;
  level: number;
  xp: number;
  xpToNextLevel: number;
  coins: number;
  stats: PlayerStats;
  completedLevels: number[];
  unlockedAchievements: string[];
  claimedAchievements: string[];
  inventory: string[];
  friends: string[];
  role: 'user' | 'admin';
  consentEnabled?: boolean;
  is18Plus?: boolean;
  ageConfirmed?: boolean;
  createdAt: string;
  lastDailySpin?: string;
  lastDailyChallenge?: string;
}

export type RoomStatus = 
  | 'waiting' 
  | 'choosing' 
  | 'card_reveal' 
  | 'submission' 
  | 'voting' 
  | 'results' 
  | 'level_completed'
  | 'ended';

export interface RoomPlayer {
  id: string;
  username: string;
  avatar: string;
  frame?: string;
  level: number;
  isHost: boolean;
  isReady: boolean;
  connected: boolean;
  score: number;
  skipsRemaining: number;
  hasAudio: boolean;
  hasVideo: boolean;
}

export interface GameRoom {
  id: string;
  code: string;
  name: string;
  hostId: string;
  mode: GameMode;
  selectedLevel: number; // 1 to 100
  categories: CardCategory[];
  maxPlayers: number;
  totalRounds: number; // 5 questions per level
  currentRound: number; // 1 to 5
  turnDuration: number; // seconds
  status: RoomStatus;
  currentTurnPlayerId: string;
  secondDuelistId?: string; // for 1v1 battle mode
  currentCard: CardItem | null;
  turnStartTime: number | null;
  usedCardIds: string[];
  players: RoomPlayer[];
  activeSubmission: SubmissionData | null;
  secondSubmission?: SubmissionData | null; // for 1v1
  votes: Record<string, VoteType>; // voterId -> vote
  createdAt: string;
}

export type SubmissionType = 'text' | 'voice' | 'photo' | 'video' | 'drawing' | 'completion';

export interface SubmissionData {
  playerId: string;
  cardId: string;
  type: SubmissionType;
  content: string; // text, audio base64/url, image base64/url
  isPrivate: boolean;
  submittedAt: number;
}

export type VoteType = 'pass' | 'epic' | 'fail';

export interface ZoneInfo {
  id: number;
  name: string;
  levelStart: number;
  levelEnd: number;
  themeColor: string;
  badge: string;
  description: string;
}

export interface LevelData {
  level: number;
  name: string;
  zoneId: number;
  zoneName: string;
  xpRequired: number;
  unlockable: string;
  difficulty: DifficultyLevel;
  icon: string;
  rewardCoins: number;
  questionsCount?: number;
}

export interface AchievementItem {
  id: string;
  title: string;
  description: string;
  category: 'gameplay' | 'social' | 'streak' | 'levels' | 'special';
  icon: string;
  xpReward: number;
  coinReward: number;
  maxProgress: number;
}

export interface ShopItem {
  id: string;
  name: string;
  type: 'avatar' | 'frame' | 'card_skin' | 'room_theme' | 'sound_pack';
  price: number;
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary';
  preview: string;
  description: string;
}

export interface ReportItem {
  id: string;
  reporterId: string;
  reporterName: string;
  reportedId: string;
  reportedName: string;
  reason: string;
  cardContent?: string;
  timestamp: string;
  status: 'pending' | 'resolved' | 'dismissed';
}

export interface DailyChallenge {
  id: string;
  title: string;
  description: string;
  type: 'truth' | 'dare' | 'squad' | 'spin';
  target: number;
  current: number;
  rewardCoins: number;
  rewardXp: number;
  completed: boolean;
  claimed: boolean;
  expiresAt: string;
}

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  username: string;
  avatar: string;
  level: number;
  xp: number;
  coins: number;
  epicVotes: number;
  isFriend?: boolean;
}
