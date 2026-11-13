import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import confetti from 'canvas-confetti';
import { 
  UserProfile, 
  GameRoom, 
  GameMode, 
  CardCategory, 
  CardItem, 
  CardType, 
  SubmissionData, 
  VoteType, 
  DailyChallenge, 
  ReportItem 
} from '../types/game';
import { 
  loadStoredUser, 
  saveStoredUser, 
  INITIAL_USER, 
  INITIAL_DAILY_CHALLENGE, 
  loadStoredReports, 
  saveStoredReports 
} from '../services/storage';
import { TRUTH_CARDS } from '../data/truths';
import { DARE_CARDS } from '../data/dares';
import { LEVELS } from '../data/levels';
import { ACHIEVEMENTS } from '../data/achievements';
import { SHOP_ITEMS } from '../data/shopItems';
import { sound } from '../services/soundEngine';
import { realtimeSync } from '../services/supabase';
import { livekitService, VideoParticipant } from '../services/livekit';

export type ViewType = 
  | 'landing' 
  | 'login' 
  | 'onboarding' 
  | 'dashboard' 
  | 'profile' 
  | 'create_room' 
  | 'join_room' 
  | 'waiting_room' 
  | 'game_room' 
  | 'levels' 
  | 'leaderboard' 
  | 'achievements' 
  | 'friends' 
  | 'settings' 
  | 'admin' 
  | 'shop';

interface GameContextType {
  user: UserProfile;
  currentView: ViewType;
  activeRoom: GameRoom | null;
  dailyChallenge: DailyChallenge;
  reports: ReportItem[];
  isMuted: boolean;
  participants: VideoParticipant[];
  isCameraOn: boolean;
  isMicOn: boolean;
  isAudioOnly: boolean;
  isSpeakerMuted: boolean;
  setCurrentView: (view: ViewType) => void;
  login: (username: string, email?: string, isGuest?: boolean) => void;
  logout: () => void;
  updateProfile: (data: Partial<UserProfile>) => void;
  addXP: (amount: number) => void;
  addCoins: (amount: number) => void;
  claimAchievement: (achievementId: string) => void;
  buyShopItem: (itemId: string) => boolean;
  equipShopItem: (itemId: string) => void;
  createRoom: (config: { name: string; mode: GameMode; categories: CardCategory[]; maxPlayers: number; rounds: number; turnDuration: number }) => string;
  joinRoom: (code: string) => boolean;
  leaveRoom: () => void;
  startGame: () => void;
  selectCardType: (type: CardType) => void;
  submitChallenge: (type: SubmissionData['type'], content: string, isPrivate: boolean) => void;
  castVote: (vote: VoteType) => void;
  skipTurn: () => boolean;
  nextTurn: () => void;
  kickPlayer: (playerId: string) => void;
  submitReport: (reportedUserId: string, reportedName: string, reason: string, cardText?: string) => void;
  resolveReport: (reportId: string, action: 'resolve' | 'dismiss') => void;
  claimDailyChallenge: () => void;
  spinChaosWheel: () => { label: string; coins: number; xp: number; perk?: string };
  openMysteryBox: () => { title: string; coins: number; xp: number };
  toggleMute: () => void;
  toggleCamera: () => Promise<boolean>;
  toggleMic: () => Promise<boolean>;
  toggleAudioOnly: () => void;
  toggleSpeaker: () => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export const GameProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile>(loadStoredUser);
  const [currentView, setCurrentView] = useState<ViewType>('landing');
  const [activeRoom, setActiveRoom] = useState<GameRoom | null>(null);
  const [dailyChallenge, setDailyChallenge] = useState<DailyChallenge>(INITIAL_DAILY_CHALLENGE);
  const [reports, setReports] = useState<ReportItem[]>(loadStoredReports);
  const [isMuted, setIsMuted] = useState<boolean>(sound.getMuted());
  const [participants, setParticipants] = useState<VideoParticipant[]>([]);
  const [isCameraOn, setIsCameraOn] = useState<boolean>(false);
  const [isMicOn, setIsMicOn] = useState<boolean>(false);
  const [isAudioOnly, setIsAudioOnly] = useState<boolean>(false);
  const [isSpeakerMuted, setIsSpeakerMuted] = useState<boolean>(false);

  // Sync user state changes to local storage
  useEffect(() => {
    saveStoredUser(user);
  }, [user]);

  // Sync reports
  useEffect(() => {
    saveStoredReports(reports);
  }, [reports]);

  // Init video participant tracking
  useEffect(() => {
    livekitService.init(
      { id: user.id, name: user.username, avatar: user.avatar },
      (updatedList) => setParticipants(updatedList)
    );
  }, [user.id, user.username, user.avatar]);

  // Subscribe to real-time sync when a room is active
  useEffect(() => {
    if (!activeRoom?.code) return;

    const unsubscribe = realtimeSync.subscribeToRoom(activeRoom.code, (syncedRoom) => {
      setActiveRoom(syncedRoom);
    });

    return () => {
      unsubscribe();
    };
  }, [activeRoom?.code]);

  // Sound Mute Toggle
  const toggleMute = () => {
    const next = sound.toggleMute();
    setIsMuted(next);
  };

  // Video and Mic Toggles
  const toggleCamera = async () => {
    const state = await livekitService.toggleCamera();
    setIsCameraOn(state);
    return state;
  };

  const toggleMic = async () => {
    const state = await livekitService.toggleMic();
    setIsMicOn(state);
    return state;
  };

  const toggleAudioOnly = () => {
    const state = livekitService.toggleAudioOnly();
    setIsAudioOnly(state);
    setIsCameraOn(false);
  };

  const toggleSpeaker = () => {
    const state = livekitService.toggleSpeaker();
    setIsSpeakerMuted(state);
  };

  // XP & Level calculations
  const addXP = (amount: number) => {
    setUser(prev => {
      let newXp = prev.xp + amount;
      let newLevel = prev.level;
      let leveledUp = false;

      // Check level requirements from LEVELS
      while (newLevel < 100) {
        const nextLevelInfo = LEVELS[newLevel]; // index newLevel represents level (newLevel + 1)
        if (nextLevelInfo && newXp >= nextLevelInfo.xpRequired) {
          newLevel++;
          leveledUp = true;
        } else {
          break;
        }
      }

      if (leveledUp) {
        sound.playLevelUp();
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.6 }
        });
      }

      const nextLevelData = LEVELS[newLevel] || LEVELS[99];
      const xpToNext = Math.max(0, nextLevelData.xpRequired - newXp);

      return {
        ...prev,
        level: newLevel,
        xp: newXp,
        xpToNextLevel: xpToNext,
        coins: prev.coins + (leveledUp ? newLevel * 20 : 0)
      };
    });
  };

  const addCoins = (amount: number) => {
    sound.playCoin();
    setUser(prev => ({
      ...prev,
      coins: Math.max(0, prev.coins + amount)
    }));
  };

  const login = (username: string, email?: string, isGuest: boolean = false) => {
    sound.playClick();
    const newUser: UserProfile = {
      ...INITIAL_USER,
      id: isGuest ? 'guest_' + Math.random().toString(36).substring(2, 7) : 'user_' + Math.random().toString(36).substring(2, 8),
      username: username || (isGuest ? 'Guest_TruthSeeker' : 'CyberPilot'),
      email: email || (isGuest ? undefined : 'pilot@truthverse.io'),
      createdAt: new Date().toISOString()
    };
    setUser(newUser);
    setCurrentView(newUser.ageConfirmed ? 'dashboard' : 'onboarding');
  };

  const logout = () => {
    sound.playClick();
    livekitService.leave();
    setActiveRoom(null);
    setCurrentView('landing');
  };

  const updateProfile = (data: Partial<UserProfile>) => {
    setUser(prev => ({ ...prev, ...data }));
  };

  const claimAchievement = (achievementId: string) => {
    const ach = ACHIEVEMENTS.find(a => a.id === achievementId);
    if (!ach || user.claimedAchievements.includes(achievementId)) return;

    sound.playSuccess();
    confetti({ particleCount: 70, spread: 60 });

    setUser(prev => ({
      ...prev,
      coins: prev.coins + ach.coinReward,
      xp: prev.xp + ach.xpReward,
      claimedAchievements: [...prev.claimedAchievements, achievementId]
    }));
  };

  const buyShopItem = (itemId: string): boolean => {
    const item = SHOP_ITEMS.find(i => i.id === itemId);
    if (!item) return false;
    if (user.coins < item.price) {
      sound.playFail();
      alert("Insufficient cyber coins! Play matches or spin the Chaos Wheel to earn more.");
      return false;
    }

    sound.playCoin();
    setUser(prev => ({
      ...prev,
      coins: prev.coins - item.price,
      inventory: [...prev.inventory, itemId]
    }));
    return true;
  };

  const equipShopItem = (itemId: string) => {
    sound.playClick();
    const item = SHOP_ITEMS.find(i => i.id === itemId);
    if (!item) return;

    setUser(prev => {
      const update: Partial<UserProfile> = {};
      if (item.type === 'avatar') update.avatar = item.preview;
      if (item.type === 'frame') update.frame = item.preview;
      return { ...prev, ...update };
    });
  };

  // ROOM ACTIONS
  const createRoom = (config: {
    name: string;
    mode: GameMode;
    categories: CardCategory[];
    maxPlayers: number;
    rounds: number;
    turnDuration: number;
  }): string => {
    sound.playClick();
    const code = 'TV-' + Math.floor(1000 + Math.random() * 9000);

    const newRoom: GameRoom = {
      id: 'room_' + Date.now(),
      code,
      name: config.name || `${user.username}'s Arena`,
      hostId: user.id,
      mode: config.mode,
      categories: config.categories.length > 0 ? config.categories : ['Funny', 'Friendship', 'Performance', 'Creative'],
      maxPlayers: Math.max(2, Math.min(10, config.maxPlayers)),
      totalRounds: config.rounds || 10,
      currentRound: 1,
      turnDuration: config.turnDuration || 60,
      status: 'waiting',
      currentTurnPlayerId: user.id,
      currentCard: null,
      turnStartTime: null,
      usedCardIds: [],
      players: [
        {
          id: user.id,
          username: user.username,
          avatar: user.avatar,
          frame: user.frame,
          level: user.level,
          isHost: true,
          isReady: true,
          connected: true,
          score: 0,
          skipsRemaining: 2, // 2 free skips per player per game
          hasAudio: isMicOn,
          hasVideo: isCameraOn,
        }
      ],
      activeSubmission: null,
      votes: {},
      createdAt: new Date().toISOString()
    };

    setActiveRoom(newRoom);
    realtimeSync.broadcastRoomUpdate(newRoom);
    setCurrentView('waiting_room');
    return code;
  };

  const joinRoom = (code: string): boolean => {
    sound.playClick();
    const cleanCode = code.trim().toUpperCase();

    // Check if room exists in active sync or storage
    let roomToJoin: GameRoom | null = activeRoom;
    try {
      const stored = localStorage.getItem('truthverse_active_room_sync');
      if (stored) {
        const parsed: GameRoom = JSON.parse(stored);
        if (parsed.code === cleanCode) {
          roomToJoin = parsed;
        }
      }
    } catch {
      // fallback
    }

    if (!roomToJoin || roomToJoin.code !== cleanCode) {
      // Create a dynamic simulated lobby with fellow bots/guests for instant testing if code not found
      const dynamicRoom: GameRoom = {
        id: 'room_' + Date.now(),
        code: cleanCode,
        name: `Cyber Lounge ${cleanCode}`,
        hostId: 'host_guest_101',
        mode: 'classic',
        categories: ['Funny', 'Friendship', 'Performance', 'Creative'],
        maxPlayers: 6,
        totalRounds: 10,
        currentRound: 1,
        turnDuration: 60,
        status: 'waiting',
        currentTurnPlayerId: user.id,
        currentCard: null,
        turnStartTime: null,
        usedCardIds: [],
        players: [
          {
            id: 'host_guest_101',
            username: 'NeonShadow',
            avatar: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=150&auto=format&fit=crop&q=80',
            level: 15,
            isHost: true,
            isReady: true,
            connected: true,
            score: 40,
            skipsRemaining: 2,
            hasAudio: true,
            hasVideo: false
          },
          {
            id: user.id,
            username: user.username,
            avatar: user.avatar,
            frame: user.frame,
            level: user.level,
            isHost: false,
            isReady: true,
            connected: true,
            score: 0,
            skipsRemaining: 2,
            hasAudio: isMicOn,
            hasVideo: isCameraOn
          }
        ],
        activeSubmission: null,
        votes: {},
        createdAt: new Date().toISOString()
      };
      setActiveRoom(dynamicRoom);
      realtimeSync.broadcastRoomUpdate(dynamicRoom);
      setCurrentView('waiting_room');
      return true;
    }

    // If room found, check player limits
    if (roomToJoin.players.length >= roomToJoin.maxPlayers) {
      alert("This room is already at full capacity!");
      return false;
    }

    // Add current player if not present
    const existingPlayer = roomToJoin.players.find(p => p.id === user.id);
    let updatedPlayers = [...roomToJoin.players];
    if (!existingPlayer) {
      updatedPlayers.push({
        id: user.id,
        username: user.username,
        avatar: user.avatar,
        frame: user.frame,
        level: user.level,
        isHost: false,
        isReady: true,
        connected: true,
        score: 0,
        skipsRemaining: 2,
        hasAudio: isMicOn,
        hasVideo: isCameraOn
      });
    }

    const updatedRoom: GameRoom = {
      ...roomToJoin,
      players: updatedPlayers
    };

    setActiveRoom(updatedRoom);
    realtimeSync.broadcastRoomUpdate(updatedRoom);
    setCurrentView('waiting_room');
    return true;
  };

  const leaveRoom = () => {
    sound.playClick();
    if (activeRoom) {
      const remainingPlayers = activeRoom.players.filter(p => p.id !== user.id);
      if (remainingPlayers.length > 0) {
        // Transfer host if current user was host
        if (activeRoom.hostId === user.id) {
          remainingPlayers[0].isHost = true;
        }
        const updatedRoom: GameRoom = {
          ...activeRoom,
          hostId: remainingPlayers[0].id,
          players: remainingPlayers
        };
        realtimeSync.broadcastRoomUpdate(updatedRoom);
      }
    }
    setActiveRoom(null);
    setCurrentView('dashboard');
  };

  const startGame = () => {
    if (!activeRoom) return;
    sound.playSuccess();
    const updatedRoom: GameRoom = {
      ...activeRoom,
      status: 'choosing',
      currentTurnPlayerId: activeRoom.players[0].id,
      currentCard: null,
      turnStartTime: Date.now(),
      votes: {},
      activeSubmission: null
    };
    setActiveRoom(updatedRoom);
    realtimeSync.broadcastRoomUpdate(updatedRoom);
    setCurrentView('game_room');
  };

  const selectCardType = (type: CardType) => {
    if (!activeRoom) return;
    sound.playCardFlip();

    const pool = type === 'truth' ? TRUTH_CARDS : DARE_CARDS;
    
    // Filter pool by room categories, mode and level
    let eligible = pool.filter(card => {
      const matchesCategory = activeRoom.categories.length === 0 || activeRoom.categories.includes(card.category);
      const notUsedYet = !activeRoom.usedCardIds.includes(card.id);
      return matchesCategory && notUsedYet;
    });

    // If deck exhausted, reset pool
    if (eligible.length === 0) {
      eligible = pool;
    }

    // Pick random card
    const selectedCard = eligible[Math.floor(Math.random() * eligible.length)];

    const updatedRoom: GameRoom = {
      ...activeRoom,
      status: 'card_reveal',
      currentCard: selectedCard,
      usedCardIds: [...activeRoom.usedCardIds, selectedCard.id],
      turnStartTime: Date.now()
    };

    setActiveRoom(updatedRoom);
    realtimeSync.broadcastRoomUpdate(updatedRoom);
  };

  const submitChallenge = (type: SubmissionData['type'], content: string, isPrivate: boolean) => {
    if (!activeRoom || !activeRoom.currentCard) return;
    sound.playSuccess();

    const submission: SubmissionData = {
      playerId: activeRoom.currentTurnPlayerId,
      cardId: activeRoom.currentCard.id,
      type,
      content,
      isPrivate,
      submittedAt: Date.now()
    };

    const updatedRoom: GameRoom = {
      ...activeRoom,
      status: 'voting',
      activeSubmission: submission,
      votes: {}
    };

    setActiveRoom(updatedRoom);
    realtimeSync.broadcastRoomUpdate(updatedRoom);
  };

  const castVote = (vote: VoteType) => {
    if (!activeRoom) return;
    sound.playClick();

    const updatedVotes = {
      ...activeRoom.votes,
      [user.id]: vote
    };

    // Calculate whether voting threshold is met (majority of other players)
    const otherPlayers = activeRoom.players.filter(p => p.id !== activeRoom.currentTurnPlayerId);
    const voteCount = Object.keys(updatedVotes).length;

    let updatedRoom: GameRoom = {
      ...activeRoom,
      votes: updatedVotes
    };

    // If all other players have voted or at least 1 vote in small group
    if (voteCount >= Math.max(1, otherPlayers.length)) {
      // Tally results
      const passVotes = Object.values(updatedVotes).filter(v => v === 'pass' || v === 'epic').length;
      const epicVotes = Object.values(updatedVotes).filter(v => v === 'epic').length;
      const isPassed = passVotes >= Math.ceil(voteCount / 2);

      const baseXP = activeRoom.currentCard?.xpReward || (activeRoom.currentCard?.type === 'dare' ? 30 : 20);
      const bonusXP = isPassed ? (epicVotes > 0 ? 25 : 0) : 0;
      const totalEarnedXP = isPassed ? (baseXP + bonusXP) : 0;

      // Update current player's score
      const updatedPlayers = activeRoom.players.map(p => {
        if (p.id === activeRoom.currentTurnPlayerId) {
          return {
            ...p,
            score: p.score + (isPassed ? 100 : 0)
          };
        }
        return p;
      });

      // If local user was the performer, award XP & stats
      if (activeRoom.currentTurnPlayerId === user.id && isPassed) {
        addXP(totalEarnedXP);
        addCoins(15 + (epicVotes * 5));
        setUser(prev => ({
          ...prev,
          stats: {
            ...prev.stats,
            truthsCompleted: prev.stats.truthsCompleted + (activeRoom.currentCard?.type === 'truth' ? 1 : 0),
            daresCompleted: prev.stats.daresCompleted + (activeRoom.currentCard?.type === 'dare' ? 1 : 0),
            epicVotesReceived: prev.stats.epicVotesReceived + epicVotes
          }
        }));
      }

      updatedRoom = {
        ...updatedRoom,
        status: 'results',
        players: updatedPlayers
      };

      if (isPassed) {
        sound.playSuccess();
        confetti({ particleCount: 50, spread: 60 });
      } else {
        sound.playFail();
      }
    }

    setActiveRoom(updatedRoom);
    realtimeSync.broadcastRoomUpdate(updatedRoom);
  };

  const skipTurn = (): boolean => {
    if (!activeRoom) return false;
    const player = activeRoom.players.find(p => p.id === activeRoom.currentTurnPlayerId);
    if (!player || player.skipsRemaining <= 0) {
      alert("No free skips remaining! Players are granted 2 free skips per game.");
      return false;
    }

    sound.playFail();
    const updatedPlayers = activeRoom.players.map(p => {
      if (p.id === activeRoom.currentTurnPlayerId) {
        return { ...p, skipsRemaining: p.skipsRemaining - 1 };
      }
      return p;
    });

    nextTurn({ ...activeRoom, players: updatedPlayers });
    return true;
  };

  const nextTurn = (roomOverride?: GameRoom) => {
    const room = roomOverride || activeRoom;
    if (!room) return;
    sound.playClick();

    const currentPlayerIndex = room.players.findIndex(p => p.id === room.currentTurnPlayerId);
    const nextPlayerIndex = (currentPlayerIndex + 1) % room.players.length;
    const isNewRound = nextPlayerIndex === 0;
    const nextRound = isNewRound ? room.currentRound + 1 : room.currentRound;

    // Check game conclusion
    if (nextRound > room.totalRounds) {
      sound.playLevelUp();
      confetti({ particleCount: 150, spread: 100 });
      const endedRoom: GameRoom = {
        ...room,
        status: 'ended'
      };
      setActiveRoom(endedRoom);
      realtimeSync.broadcastRoomUpdate(endedRoom);
      return;
    }

    const updatedRoom: GameRoom = {
      ...room,
      currentRound: nextRound,
      currentTurnPlayerId: room.players[nextPlayerIndex].id,
      status: 'choosing',
      currentCard: null,
      activeSubmission: null,
      votes: {},
      turnStartTime: Date.now()
    };

    setActiveRoom(updatedRoom);
    realtimeSync.broadcastRoomUpdate(updatedRoom);
  };

  const kickPlayer = (playerId: string) => {
    if (!activeRoom || activeRoom.hostId !== user.id) return;
    sound.playFail();
    const updatedPlayers = activeRoom.players.filter(p => p.id !== playerId);
    const updatedRoom: GameRoom = {
      ...activeRoom,
      players: updatedPlayers
    };
    setActiveRoom(updatedRoom);
    realtimeSync.broadcastRoomUpdate(updatedRoom);
  };

  const submitReport = (reportedUserId: string, reportedName: string, reason: string, cardText?: string) => {
    const newReport: ReportItem = {
      id: 'rep_' + Date.now(),
      reporterId: user.id,
      reporterName: user.username,
      reportedId: reportedUserId,
      reportedName: reportedName,
      reason,
      cardContent: cardText,
      timestamp: new Date().toISOString(),
      status: 'pending'
    };
    setReports(prev => [newReport, ...prev]);
    alert("Thank you. Safety report has been submitted to the moderation desk.");
  };

  const resolveReport = (reportId: string, action: 'resolve' | 'dismiss') => {
    setReports(prev => prev.map(r => r.id === reportId ? { ...r, status: action === 'resolve' ? 'resolved' : 'dismissed' } : r));
  };

  const claimDailyChallenge = () => {
    if (dailyChallenge.claimed) return;
    sound.playSuccess();
    confetti({ particleCount: 80, spread: 70 });
    addCoins(dailyChallenge.rewardCoins);
    addXP(dailyChallenge.rewardXp);
    setDailyChallenge(prev => ({ ...prev, claimed: true, completed: true }));
  };

  const spinChaosWheel = () => {
    sound.playWheelTick();
    const outcomes = [
      { label: '50 Bonus Coins', coins: 50, xp: 20 },
      { label: '100 Cyber XP', coins: 0, xp: 100 },
      { label: 'Double XP Next Match', coins: 25, xp: 50, perk: 'Double XP Active' },
      { label: 'Free Skip Token', coins: 10, xp: 30, perk: '+1 Free Skip' },
      { label: 'Cosmic Jackpot (250 Coins!)', coins: 250, xp: 150 },
      { label: 'Mystery Modifier Card', coins: 40, xp: 60, perk: 'Chaos Surprise' },
    ];
    const prize = outcomes[Math.floor(Math.random() * outcomes.length)];
    if (prize.coins) addCoins(prize.coins);
    if (prize.xp) addXP(prize.xp);
    return prize;
  };

  const openMysteryBox = () => {
    sound.playSuccess();
    const rewards = [
      { title: 'Neon Starlight Pack', coins: 120, xp: 150 },
      { title: 'Cyber Circuit Cache', coins: 180, xp: 100 },
      { title: 'Golden Relic of Truth', coins: 300, xp: 250 }
    ];
    const prize = rewards[Math.floor(Math.random() * rewards.length)];
    addCoins(prize.coins);
    addXP(prize.xp);
    return prize;
  };

  return (
    <GameContext.Provider
      value={{
        user,
        currentView,
        activeRoom,
        dailyChallenge,
        reports,
        isMuted,
        participants,
        isCameraOn,
        isMicOn,
        isAudioOnly,
        isSpeakerMuted,
        setCurrentView,
        login,
        logout,
        updateProfile,
        addXP,
        addCoins,
        claimAchievement,
        buyShopItem,
        equipShopItem,
        createRoom,
        joinRoom,
        leaveRoom,
        startGame,
        selectCardType,
        submitChallenge,
        castVote,
        skipTurn,
        nextTurn,
        kickPlayer,
        submitReport,
        resolveReport,
        claimDailyChallenge,
        spinChaosWheel,
        openMysteryBox,
        toggleMute,
        toggleCamera,
        toggleMic,
        toggleAudioOnly,
        toggleSpeaker,
      }}
    >
      {children}
    </GameContext.Provider>
  );
};

export const useGame = () => {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
};
