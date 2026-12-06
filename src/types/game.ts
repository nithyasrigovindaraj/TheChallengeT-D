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
  | 'quick'
  | 'draw_guess'
  | 'tic_tac_dare';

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

export interface GameSessionRecord {
  id: string;
  roomCode: string;
  roomName: string;
  date: string;
  mode: GameMode;
  roundsPlayed: number;
  totalQuestions: number;
  playersCount: number;
  finalScore: number;
  xpEarned: number;
  coinsEarned: number;
  outcome: string;
  badge: string;
}

export interface FriendEntry {
  id: string;
  username: string;
  avatar: string;
  level: number;
  status: 'online' | 'playing' | 'offline';
  currentActivity?: string;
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
  friendDetails?: FriendEntry[];
  role: 'user' | 'admin';
  is18Plus?: boolean;
  ageConfirmed?: boolean;
  consentEnabled?: boolean;
  createdAt: string;
  lastDailySpin?: string;
  lastDailyChallenge?: string;
  dailyRewardsClaimedCount?: number;
  lastRewardDate?: string;
  gameHistory?: GameSessionRecord[];
}

export type RoomStatus = 
  | 'waiting' 
  | 'wheel_spin'
  | 'question_select'
  | 'answering'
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

export interface DrawGuessGuess {
  id: string;
  playerId: string;
  playerName: string;
  text: string;
  isCorrect: boolean;
  timestamp: number;
}

export interface DrawGuessState {
  drawerId: string;
  drawerName: string;
  phase: 'word_select' | 'drawing' | 'round_end';
  wordChoices: string[];
  selectedWord: string;
  hintText: string;
  currentStrokes: string | null;
  roundDuration: number;
  roundStartedAt: number;
  guessedPlayerIds: string[];
  guesses: DrawGuessGuess[];
}

export interface ChallengeSubmission {
  playerId: string;
  playerName: string;
  type: 'text' | 'voice' | 'photo' | 'drawing' | 'completion';
  content: string; // answer text, photo url/base64, audio url, or drawing dataUrl
  note?: string;
  submittedAt: number;
  aiEvaluation?: {
    status: 'approved' | 'rejected' | 'flagged';
    overallConfidence: number;
    aiGeneratedRisk: number;
    verdictTitle: string;
  };
}

export interface RoomMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  type: 'voice' | 'text';
  content: string; // base64 audio data URL or short text
  durationSec?: number;
  timestamp: number;
}

export interface EmojiReaction {
  id: string;
  senderId: string;
  senderName: string;
  emoji: string;
  timestamp: number;
}

export interface TicTacDareCell {
  index: number;
  ownerId: string | null;
  symbol: 'X' | 'O' | null;
  promptType: 'truth' | 'dare' | 'tf';
  promptText: string;
}

export interface TicTacDareState {
  playerXId: string;
  playerXName: string;
  playerOId: string;
  playerOName: string;
  currentTurnId: string;
  activeCellIndex: number | null;
  cells: TicTacDareCell[];
  winnerId: string | null;
}

export interface GameRoom {
  id: string;
  code: string;
  name: string;
  hostId: string;
  mode: GameMode;
  selectedLevel: number; // Current level (1 to maxLevel)
  maxLevel: number; // Host-selected max level (e.g. 10)
  categories: CardCategory[];
  maxPlayers: number;
  totalRounds: number; // Always 5 questions per level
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
  targetPlayerId?: string | null;
  giverPlayerId?: string | null;
  displayedQuestion?: {
    id: string;
    type: 'truth' | 'dare' | 'tf';
    text: string;
    giverName: string;
    targetName: string;
    giverId: string;
    targetId: string;
    points: number;
  } | null;
  lastWinnerInfo?: {
    targetName: string;
    giverName: string;
    pointsEarned: number;
    challengeType: 'truth' | 'dare' | 'tf';
  } | null;
  spinEvent?: {
    isSpinning: boolean;
    giverPlayerId?: string;
    giverPlayerName?: string;
    targetPlayerId: string;
    targetPlayerName: string;
    finalAngle: number;
    startTime: number;
    duration: number;
  } | null;
  drawGuessState?: DrawGuessState | null;
  ticTacDareState?: TicTacDareState | null;
  submittedAnswer?: ChallengeSubmission | null;
  messages?: RoomMessage[];
  reactions?: EmojiReaction[];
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
