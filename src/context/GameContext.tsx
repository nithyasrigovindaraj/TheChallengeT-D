import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import confetti from 'canvas-confetti';
import { 
  UserProfile, 
  GameRoom, 
  RoomPlayer,
  GameMode, 
  CardCategory, 
  CardItem, 
  CardType, 
  SubmissionData, 
  ChallengeSubmission,
  VoteType, 
  DailyChallenge, 
  ReportItem 
} from '../types/game';
import { 
  loadStoredUser, 
  saveStoredUser, 
  createFreshUser,
  findLocalUserByNameOrEmail,
  clearStoredActiveUser,
  INITIAL_DAILY_CHALLENGE, 
  loadStoredReports, 
  saveStoredReports,
  getRoomFromCatalog,
  saveRoomToCatalog
} from '../services/storage';
import { LEVELS } from '../data/levels';
import { ACHIEVEMENTS } from '../data/achievements';
import { SHOP_ITEMS } from '../data/shopItems';
import { getCardForLevel } from '../data/levelQuestions';
import { getRandomWordChoices, generateWordHint } from '../data/skribblWords';
import { sound } from '../services/soundEngine';
import { 
  realtimeSync,
  supabase,
  isSupabaseConfigured,
  upsertCloudProfile,
  fetchCloudProfile,
  fetchRoomFromCloud,
  saveRoomToCloud,
  signOutCloud
} from '../services/supabase';
import { livekitService, VideoParticipant } from '../services/livekit';

export type ViewType = 
  | 'intro'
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
  preselectedMode: GameMode | null;
  dailyChallenge: DailyChallenge;
  reports: ReportItem[];
  isMuted: boolean;
  participants: VideoParticipant[];
  isCameraOn: boolean;
  isMicOn: boolean;
  isAudioOnly: boolean;
  isSpeakerMuted: boolean;
  setCurrentView: (view: ViewType) => void;
  setPreselectedMode: (mode: GameMode | null) => void;
  setAuthenticatedUser: (profile: UserProfile) => void;
  login: (username: string, email?: string) => void;
  logout: () => void;
  updateProfile: (data: Partial<UserProfile>) => void;
  addXP: (amount: number) => void;
  addCoins: (amount: number) => void;
  claimAchievement: (achievementId: string) => void;
  buyShopItem: (itemId: string) => boolean;
  equipShopItem: (itemId: string) => void;
  createRoom: (config: { 
    name: string; 
    customCode: string;
    mode: GameMode; 
    selectedLevel: number;
    maxLevel?: number;
    categories: CardCategory[]; 
    maxPlayers: number; 
    turnDuration: number;
    adminName?: string;
  }) => Promise<string | null>;
  joinRoom: (codeOrUrl: string, playerName?: string) => Promise<boolean>;
  leaveRoom: () => void;
  startGame: () => void;
  triggerSyncSpin: (targetPlayer: RoomPlayer, giverPlayer: RoomPlayer, finalAngle: number) => void;
  spinPlayerWheelResult: (targetPlayer: RoomPlayer, giverPlayer: RoomPlayer) => void;
  sendQuestionToPlayer: (type: 'truth' | 'dare' | 'tf', customText?: string) => void;
  submitChallengerResponse: (
    type: 'text' | 'voice' | 'photo' | 'drawing' | 'completion',
    content: string,
    note?: string,
    aiEvaluation?: ChallengeSubmission['aiEvaluation']
  ) => void;
  markChallengeCompleted: (bonus?: boolean) => void;
  disagreeChallenge: (penaltyAmount?: number) => void;
  recordCompletedSession: (room: GameRoom) => void;
  nextRoundWheel: () => void;
  sendRoomMessage: (type: 'voice' | 'text', content: string, durationSec?: number) => void;
  sendEmojiReaction: (emoji: string) => void;
  selectTicTacDareCell: (cellIndex: number) => void;
  claimTicTacDareCell: (cellIndex: number, outcome: 'completed' | 'failed') => void;
  resetTicTacDareBoard: () => void;
  startDrawGuessRound: () => void;
  selectDrawGuessWord: (word: string) => void;
  submitDrawGuess: (guess: string) => boolean;
  syncCanvasStroke: (dataUrl: string) => void;
  endDrawGuessRound: () => void;
  selectCardType: (type: CardType) => void;
  submitChallenge: (type: SubmissionData['type'], content: string, isPrivate: boolean) => void;
  castVote: (vote: VoteType) => void;
  skipTurn: () => boolean;
  nextTurn: () => void;
  advanceToNextLevel: () => void;
  kickPlayer: (playerId: string) => void;
  submitReport: (reportedUserId: string, reportedName: string, reason: string, cardText?: string) => void;
  resolveReport: (reportId: string, action: 'resolve' | 'dismiss') => void;
  dailyRewardsRemaining: number;
  maxDailyRewards: number;
  claimDailyChallenge: () => boolean;
  spinChaosWheel: () => { label: string; coins: number; xp: number; perk?: string } | null;
  openMysteryBox: () => { title: string; coins: number; xp: number } | null;
  toggleMute: () => void;
  toggleCamera: () => Promise<boolean>;
  toggleMic: () => Promise<boolean>;
  toggleAudioOnly: () => void;
  toggleSpeaker: () => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export const GameProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile>(loadStoredUser);
  const [currentView, setCurrentView] = useState<ViewType>('intro');
  const [activeRoom, setActiveRoom] = useState<GameRoom | null>(null);
  const [preselectedMode, setPreselectedMode] = useState<GameMode | null>(null);
  const [dailyChallenge, setDailyChallenge] = useState<DailyChallenge>(INITIAL_DAILY_CHALLENGE);
  const [reports, setReports] = useState<ReportItem[]>(loadStoredReports);
  const [isMuted, setIsMuted] = useState<boolean>(sound.getMuted());
  const [participants, setParticipants] = useState<VideoParticipant[]>([]);
  const [isCameraOn, setIsCameraOn] = useState<boolean>(false);
  const [isMicOn, setIsMicOn] = useState<boolean>(false);
  const [isAudioOnly, setIsAudioOnly] = useState<boolean>(false);
  const [isSpeakerMuted, setIsSpeakerMuted] = useState<boolean>(false);

  // Restore authenticated Supabase Cloud session & subscribe to auth state changes
  useEffect(() => {
    if (!supabase) return;

    supabase.auth.getSession().then(async ({ data }) => {
      const authUser = data.session?.user;
      if (authUser) {
        const cloudProfile = await fetchCloudProfile(authUser.id);
        if (cloudProfile) {
          setUser(cloudProfile);
        } else {
          const metaName = (authUser.user_metadata?.username as string) || (authUser.user_metadata?.full_name as string) || '';
          const fresh = createFreshUser(metaName, authUser.email || '', authUser.id);
          setUser(fresh);
          if (fresh.username) {
            void upsertCloudProfile(fresh);
          }
        }
      }
    });

    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session?.user) {
        const cloudProfile = await fetchCloudProfile(session.user.id);
        if (cloudProfile) {
          setUser(cloudProfile);
        } else {
          const metaName = (session.user.user_metadata?.username as string) || (session.user.user_metadata?.full_name as string) || '';
          const fresh = createFreshUser(metaName, session.user.email || '', session.user.id);
          setUser(fresh);
          if (fresh.username) {
            await upsertCloudProfile(fresh);
          }
        }
      } else if (event === 'SIGNED_OUT') {
        clearStoredActiveUser();
        setUser(createFreshUser(''));
      }
    });

    return () => {
      authListener?.subscription.unsubscribe();
    };
  }, []);

  // Sync user state changes to local storage AND Cloud/Unified Server
  useEffect(() => {
    saveStoredUser(user);
    if (user.username.trim()) {
      void upsertCloudProfile(user);
    }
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
      // Auto-navigate other players if room status transitioned to playing
      if (syncedRoom.status !== 'waiting' && syncedRoom.status !== 'ended') {
        setCurrentView('game_room');
      }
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

      while (newLevel < 100) {
        const nextLevelInfo = LEVELS[newLevel];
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
        coins: prev.coins + (leveledUp ? newLevel * 25 : 0)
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

  const setAuthenticatedUser = (profile: UserProfile) => {
    setUser(profile);
    saveStoredUser(profile);
    if (profile.username.trim()) {
      setCurrentView('dashboard');
    } else {
      setCurrentView('onboarding');
    }
  };

  const login = (username: string, email?: string) => {
    const cleanName = username.trim();
    if (!cleanName) return;
    sound.playClick();

    // Load existing isolated profile for this specific player if available, otherwise start fresh at 0 XP/Coins
    const existing = findLocalUserByNameOrEmail(cleanName, email);
    const activeProfile = existing
      ? { ...existing, email: email?.trim() || existing.email }
      : createFreshUser(cleanName, email?.trim());

    setUser(activeProfile);
    setCurrentView('dashboard');
  };

  const logout = () => {
    sound.playClick();
    livekitService.leave();
    void signOutCloud();
    clearStoredActiveUser();
    setUser(createFreshUser(''));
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
  const createRoom = async (config: {
    name: string;
    customCode: string;
    mode: GameMode;
    selectedLevel: number;
    maxLevel?: number;
    categories: CardCategory[];
    maxPlayers: number;
    turnDuration: number;
    adminName?: string;
  }): Promise<string | null> => {
    sound.playClick();
    const effectiveAdminName = (config.adminName || user.username || '').trim();
    const effectiveRoomName = config.name.trim();
    const code = config.customCode.replace(/[^A-Za-z0-9-]/g, '').toUpperCase().trim();

    if (!effectiveAdminName || !effectiveRoomName || !code) {
      return null;
    }

    const maxLvl = Math.max(1, Math.min(100, config.maxLevel || config.selectedLevel || 10));
    const startLvl = 1;

    if (config.adminName && config.adminName.trim() && config.adminName.trim() !== user.username) {
      const matched = findLocalUserByNameOrEmail(effectiveAdminName);
      if (matched) {
        setUser(matched);
      } else {
        setUser(prev => ({ ...prev, username: effectiveAdminName }));
      }
    }

    const newRoom: GameRoom = {
      id: 'room_' + Date.now(),
      code,
      name: effectiveRoomName,
      hostId: user.id,
      mode: config.mode,
      selectedLevel: startLvl,
      maxLevel: maxLvl,
      categories: config.categories.length > 0 ? config.categories : ['Funny', 'Friendship'],
      maxPlayers: Math.max(2, Math.min(10, config.maxPlayers)),
      totalRounds: 5, // Strictly 5 questions per level
      currentRound: 1, // Question 1 of 5
      turnDuration: config.turnDuration || (config.mode === 'quick' ? 25 : 60),
      status: 'waiting',
      currentTurnPlayerId: user.id,
      currentCard: null,
      turnStartTime: null,
      usedCardIds: [],
      players: [
        {
          id: user.id,
          username: effectiveAdminName,
          avatar: user.avatar,
          frame: user.frame,
          level: user.level,
          isHost: true,
          isReady: true,
          connected: true,
          score: 0,
          skipsRemaining: 2,
          hasAudio: isMicOn,
          hasVideo: isCameraOn,
        }
      ],
      activeSubmission: null,
      votes: {},
      messages: [],
      reactions: [],
      createdAt: new Date().toISOString()
    };

    setPreselectedMode(null);
    setActiveRoom(newRoom);
    saveRoomToCatalog(newRoom);
    await saveRoomToCloud(newRoom);
    realtimeSync.broadcastRoomUpdate(newRoom);
    setCurrentView('waiting_room');
    return code;
  };

  // Extracts clean room code from either raw code or URL "https://site.com/?room=CODE"
  const extractRoomCode = (input: string): string => {
    let raw = input.trim();
    if (raw.includes('room=') || raw.includes('join=')) {
      try {
        const urlObj = new URL(raw.startsWith('http') ? raw : `http://dummy.io/${raw}`);
        const found = urlObj.searchParams.get('room') || urlObj.searchParams.get('join');
        if (found) raw = found;
      } catch {
        const parts = raw.split(/room=|join=/);
        if (parts[1]) raw = parts[1].split('&')[0];
      }
    }
    return raw.replace(/[^A-Za-z0-9-]/g, '').toUpperCase();
  };

  const joinRoom = async (codeOrUrl: string, playerName?: string): Promise<boolean> => {
    sound.playClick();
    const cleanCode = extractRoomCode(codeOrUrl);

    if (!cleanCode) {
      return false;
    }

    const joiningUsername = (playerName || user.username || '').trim();
    if (!joiningUsername) {
      return false;
    }

    // 1. Check Cloud / Unified Server first (enables cross-device multiplayer!)
    let roomToJoin: GameRoom | null = await fetchRoomFromCloud(cleanCode);

    // 2. Fallback to local catalog or in-memory room
    if (!roomToJoin) {
      roomToJoin = getRoomFromCatalog(cleanCode);
    }
    if (!roomToJoin && activeRoom?.code === cleanCode) {
      roomToJoin = activeRoom;
    }

    if (!roomToJoin) {
      return false;
    }

    // Check player capacity
    if (roomToJoin.players.length >= roomToJoin.maxPlayers && !roomToJoin.players.some(p => p.id === user.id)) {
      return false;
    }

    // Ensure joining user has their own isolated player identity if joining from a second tab as another person
    let activeJoiningUser = user;
    if (roomToJoin.hostId === user.id && joiningUsername.toLowerCase() !== (roomToJoin.players[0]?.username || '').toLowerCase()) {
      const existingByName = findLocalUserByNameOrEmail(joiningUsername);
      activeJoiningUser = existingByName || createFreshUser(joiningUsername);
      setUser(activeJoiningUser);
    } else if (user.username !== joiningUsername) {
      activeJoiningUser = { ...user, username: joiningUsername };
      setUser(activeJoiningUser);
    }

    const existingIndex = roomToJoin.players.findIndex(p => p.id === activeJoiningUser.id);
    const updatedPlayers = [...roomToJoin.players];

    if (existingIndex >= 0) {
      updatedPlayers[existingIndex] = {
        ...updatedPlayers[existingIndex],
        username: joiningUsername,
        avatar: activeJoiningUser.avatar,
        connected: true
      };
    } else {
      updatedPlayers.push({
        id: activeJoiningUser.id,
        username: joiningUsername,
        avatar: activeJoiningUser.avatar,
        frame: activeJoiningUser.frame,
        level: activeJoiningUser.level,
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
    saveRoomToCatalog(updatedRoom);
    if (supabase) {
      await saveRoomToCloud(updatedRoom);
    }
    realtimeSync.broadcastRoomUpdate(updatedRoom);

    if (updatedRoom.status === 'waiting') {
      setCurrentView('waiting_room');
    } else {
      setCurrentView('game_room');
    }

    return true;
  };

  const leaveRoom = () => {
    sound.playClick();
    if (activeRoom) {
      if (activeRoom.currentRound >= 1 && activeRoom.players.some(p => p.score > 0)) {
        recordCompletedSession(activeRoom);
      }
      const remainingPlayers = activeRoom.players.filter(p => p.id !== user.id);
      if (remainingPlayers.length > 0) {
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

  const buildTicTacDareBoard = (
    players: RoomPlayer[],
    level: number,
    categories: CardCategory[]
  ) => {
    const pX = players[0];
    const pO = players[1] || players[0];
    const promptTypes: ('truth' | 'dare' | 'tf')[] = [
      'truth', 'tf', 'dare',
      'dare', 'tf', 'truth',
      'tf', 'truth', 'dare'
    ];
    const cells = promptTypes.map((promptType, idx) => {
      const card = getCardForLevel(level, (idx % 5) + 1, promptType, categories, true);
      return {
        index: idx,
        ownerId: null,
        symbol: null,
        promptType,
        promptText: card.description
      };
    });
    return {
      playerXId: pX.id,
      playerXName: pX.username,
      playerOId: pO.id,
      playerOName: pO.username,
      currentTurnId: pX.id,
      activeCellIndex: null,
      cells,
      winnerId: null
    };
  };

  const startGame = () => {
    if (!activeRoom) return;
    sound.playSuccess();

    if (activeRoom.mode === 'draw_guess') {
      const drawer = activeRoom.players[0];
      const choices = getRandomWordChoices(3);
      const updatedRoom: GameRoom = {
        ...activeRoom,
        status: 'game_room' as any,
        currentRound: 1,
        drawGuessState: {
          drawerId: drawer.id,
          drawerName: drawer.username,
          phase: 'word_select',
          wordChoices: choices,
          selectedWord: '',
          hintText: '_ _ _ _ _',
          currentStrokes: null,
          roundDuration: 60,
          roundStartedAt: Date.now(),
          guessedPlayerIds: [],
          guesses: []
        }
      };
      setActiveRoom(updatedRoom);
      saveRoomToCatalog(updatedRoom);
      realtimeSync.broadcastRoomUpdate(updatedRoom);
      setCurrentView('game_room');
      return;
    }

    if (activeRoom.mode === 'tic_tac_dare') {
      const updatedRoom: GameRoom = {
        ...activeRoom,
        status: 'game_room' as any,
        currentRound: 1,
        ticTacDareState: buildTicTacDareBoard(
          activeRoom.players,
          activeRoom.selectedLevel || 1,
          activeRoom.categories
        )
      };
      setActiveRoom(updatedRoom);
      saveRoomToCatalog(updatedRoom);
      realtimeSync.broadcastRoomUpdate(updatedRoom);
      setCurrentView('game_room');
      return;
    }

    const updatedRoom: GameRoom = {
      ...activeRoom,
      status: 'wheel_spin',
      currentRound: 1,
      giverPlayerId: activeRoom.players[0].id,
      targetPlayerId: null,
      displayedQuestion: null,
      lastWinnerInfo: null,
      currentTurnPlayerId: activeRoom.players[0].id,
      currentCard: null,
      turnStartTime: Date.now(),
      votes: {},
      activeSubmission: null,
      spinEvent: null
    };
    setActiveRoom(updatedRoom);
    saveRoomToCatalog(updatedRoom);
    realtimeSync.broadcastRoomUpdate(updatedRoom);
    setCurrentView('game_room');
  };

  const triggerSyncSpin = (targetPlayer: RoomPlayer, giverPlayer: RoomPlayer, finalAngle: number) => {
    if (!activeRoom) return;
    const spinEvent = {
      isSpinning: true,
      giverPlayerId: giverPlayer.id,
      giverPlayerName: giverPlayer.username,
      targetPlayerId: targetPlayer.id,
      targetPlayerName: targetPlayer.username,
      finalAngle,
      startTime: Date.now(),
      duration: 3600
    };
    const updatedRoom: GameRoom = {
      ...activeRoom,
      spinEvent
    };
    setActiveRoom(updatedRoom);
    saveRoomToCatalog(updatedRoom);
    realtimeSync.broadcastRoomUpdate(updatedRoom);
  };

  const spinPlayerWheelResult = (targetPlayer: RoomPlayer, giverPlayer: RoomPlayer) => {
    if (!activeRoom) return;
    sound.playLevelUp();
    const updatedRoom: GameRoom = {
      ...activeRoom,
      giverPlayerId: giverPlayer.id,
      targetPlayerId: targetPlayer.id,
      status: 'question_select',
      spinEvent: null
    };
    setActiveRoom(updatedRoom);
    saveRoomToCatalog(updatedRoom);
    realtimeSync.broadcastRoomUpdate(updatedRoom);
  };

  // --- DRAW & GUESS (SKRIBBL.IO) GAMEPLAY HANDLERS ---
  const startDrawGuessRound = () => {
    if (!activeRoom) return;
    sound.playCardFlip();
    const currentDrawerIndex = activeRoom.players.findIndex(p => p.id === activeRoom.drawGuessState?.drawerId);
    const nextIndex = currentDrawerIndex >= 0 ? (currentDrawerIndex + 1) % activeRoom.players.length : 0;
    const nextDrawer = activeRoom.players[nextIndex];
    const choices = getRandomWordChoices(3);

    const updatedRoom: GameRoom = {
      ...activeRoom,
      currentRound: (activeRoom.currentRound % 5) + 1,
      drawGuessState: {
        drawerId: nextDrawer.id,
        drawerName: nextDrawer.username,
        phase: 'word_select',
        wordChoices: choices,
        selectedWord: '',
        hintText: '_ _ _ _ _',
        currentStrokes: null,
        roundDuration: 60,
        roundStartedAt: Date.now(),
        guessedPlayerIds: [],
        guesses: []
      }
    };
    setActiveRoom(updatedRoom);
    saveRoomToCatalog(updatedRoom);
    realtimeSync.broadcastRoomUpdate(updatedRoom);
  };

  const selectDrawGuessWord = (word: string) => {
    if (!activeRoom || !activeRoom.drawGuessState) return;
    sound.playCardFlip();
    const hint = generateWordHint(word);

    const updatedRoom: GameRoom = {
      ...activeRoom,
      drawGuessState: {
        ...activeRoom.drawGuessState,
        selectedWord: word,
        hintText: hint,
        phase: 'drawing',
        roundStartedAt: Date.now(),
        roundDuration: 60,
        currentStrokes: null
      }
    };
    setActiveRoom(updatedRoom);
    saveRoomToCatalog(updatedRoom);
    realtimeSync.broadcastRoomUpdate(updatedRoom);
  };

  const submitDrawGuess = (guessText: string): boolean => {
    if (!activeRoom || !activeRoom.drawGuessState) return false;
    const secret = activeRoom.drawGuessState.selectedWord.toLowerCase().trim();
    const isCorrect = guessText.toLowerCase().trim() === secret;

    let pointsToAdd = 0;
    let updatedGuessed = [...activeRoom.drawGuessState.guessedPlayerIds];

    if (isCorrect && !updatedGuessed.includes(user.id)) {
      sound.playSuccess();
      confetti({ particleCount: 75, spread: 70, origin: { y: 0.6 } });
      pointsToAdd = Math.max(50, 100 - updatedGuessed.length * 15);
      updatedGuessed.push(user.id);
    }

    const newGuess = {
      id: 'guess_' + Date.now() + Math.random().toString(36).substring(2, 5),
      playerId: user.id,
      playerName: user.username,
      text: isCorrect ? 'Guessed the word!' : guessText.trim(),
      isCorrect,
      timestamp: Date.now()
    };

    // Award points
    const updatedPlayers = activeRoom.players.map(p => {
      if (p.id === user.id && isCorrect) {
        return { ...p, score: p.score + pointsToAdd };
      }
      if (p.id === activeRoom.drawGuessState?.drawerId && isCorrect) {
        return { ...p, score: p.score + 25 }; // Bonus to drawer for good drawing
      }
      return p;
    });

    const allGuessed = updatedGuessed.length >= activeRoom.players.length - 1;

    const updatedRoom: GameRoom = {
      ...activeRoom,
      players: updatedPlayers,
      drawGuessState: {
        ...activeRoom.drawGuessState,
        guesses: [...activeRoom.drawGuessState.guesses, newGuess],
        guessedPlayerIds: updatedGuessed,
        phase: allGuessed ? 'round_end' : activeRoom.drawGuessState.phase
      }
    };

    setActiveRoom(updatedRoom);
    saveRoomToCatalog(updatedRoom);
    realtimeSync.broadcastRoomUpdate(updatedRoom);
    return isCorrect;
  };

  const syncCanvasStroke = (dataUrl: string) => {
    if (!activeRoom || !activeRoom.drawGuessState) return;
    const updatedRoom: GameRoom = {
      ...activeRoom,
      drawGuessState: {
        ...activeRoom.drawGuessState,
        currentStrokes: dataUrl
      }
    };
    setActiveRoom(updatedRoom);
    saveRoomToCatalog(updatedRoom);
    realtimeSync.broadcastRoomUpdate(updatedRoom);
  };

  const endDrawGuessRound = () => {
    if (!activeRoom || !activeRoom.drawGuessState) return;
    sound.playLevelUp();
    const updatedRoom: GameRoom = {
      ...activeRoom,
      drawGuessState: {
        ...activeRoom.drawGuessState,
        phase: 'round_end'
      }
    };
    setActiveRoom(updatedRoom);
    saveRoomToCatalog(updatedRoom);
    realtimeSync.broadcastRoomUpdate(updatedRoom);
  };

  const sendQuestionToPlayer = (type: 'truth' | 'dare' | 'tf', customText?: string) => {
    if (!activeRoom || !activeRoom.targetPlayerId) return;
    sound.playCardFlip();
    const giver = activeRoom.players.find(p => p.id === activeRoom.giverPlayerId) || activeRoom.players[0];
    const target = activeRoom.players.find(p => p.id === activeRoom.targetPlayerId) || activeRoom.players[1] || activeRoom.players[0];

    const isRapid = activeRoom.mode === 'quick';
    const card = getCardForLevel(
      activeRoom.selectedLevel,
      activeRoom.currentRound,
      type,
      activeRoom.categories,
      isRapid,
      activeRoom.usedCardIds
    );
    const text = customText?.trim() || card.description;

    const displayedQuestion = {
      id: card.id,
      type,
      text,
      giverName: giver.username,
      targetName: target.username,
      giverId: giver.id,
      targetId: target.id,
      points: type === 'dare' ? 50 : type === 'tf' ? 30 : 35
    };

    const updatedRoom: GameRoom = {
      ...activeRoom,
      currentCard: card,
      usedCardIds: [...(activeRoom.usedCardIds || []), card.id],
      displayedQuestion,
      submittedAnswer: null,
      status: 'answering',
      turnStartTime: Date.now()
    };
    setActiveRoom(updatedRoom);
    saveRoomToCatalog(updatedRoom);
    realtimeSync.broadcastRoomUpdate(updatedRoom);
  };

  const submitChallengerResponse = (
    type: 'text' | 'voice' | 'photo' | 'drawing' | 'completion',
    content: string,
    note?: string,
    aiEvaluation?: ChallengeSubmission['aiEvaluation']
  ) => {
    if (!activeRoom || !activeRoom.displayedQuestion) return;
    sound.playSuccess();
    confetti({ particleCount: 75, spread: 70, origin: { y: 0.6 } });

    const submission: ChallengeSubmission = {
      playerId: user.id,
      playerName: user.username,
      type,
      content,
      note,
      submittedAt: Date.now(),
      aiEvaluation
    };

    const updatedRoom: GameRoom = {
      ...activeRoom,
      submittedAnswer: submission
    };
    setActiveRoom(updatedRoom);
    saveRoomToCatalog(updatedRoom);
    realtimeSync.broadcastRoomUpdate(updatedRoom);
  };

  // Record real game session in player ledger (Zero random / zero mock data)
  const recordCompletedSession = (room: GameRoom) => {
    const myPlayer = room.players.find(p => p.id === user.id);
    const myScore = myPlayer ? myPlayer.score : 0;
    
    const sorted = [...room.players].sort((a, b) => b.score - a.score);
    const myRank = sorted.findIndex(p => p.id === user.id) + 1;
    const isVictor = myRank === 1 && myScore > 0;
    const outcome = isVictor 
      ? '1st Place (Socratic Victor)' 
      : `${myRank}${myRank === 2 ? 'nd' : myRank === 3 ? 'rd' : 'th'} Place`;

    const xpEarned = Math.max(30, Math.round(myScore * 0.75) + 50);
    const coinsEarned = Math.max(20, Math.round(myScore * 0.5) + 30);

    const newSession = {
      id: 'sess_' + Date.now(),
      roomCode: room.code,
      roomName: room.name,
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
      mode: room.mode,
      roundsPlayed: room.currentRound,
      totalQuestions: 5,
      playersCount: room.players.length,
      finalScore: myScore,
      xpEarned,
      coinsEarned,
      outcome,
      badge: isVictor ? '🏛️' : myRank === 2 ? '🥈' : '📜'
    };

    setUser(prev => {
      const updatedHistory = [newSession, ...(prev.gameHistory || [])];
      return {
        ...prev,
        gameHistory: updatedHistory,
        stats: {
          ...prev.stats,
          gamesPlayed: (prev.stats.gamesPlayed || 0) + 1,
          gamesWon: (prev.stats.gamesWon || 0) + (isVictor ? 1 : 0)
        }
      };
    });
  };

  const markChallengeCompleted = (bonus: boolean = false) => {
    if (!activeRoom || !activeRoom.displayedQuestion) return;
    sound.playSuccess();
    confetti({ particleCount: 110, spread: 80, origin: { y: 0.6 } });

    const points = activeRoom.displayedQuestion.points + (bonus ? 25 : 0);
    const targetId = activeRoom.displayedQuestion.targetId;
    const giverId = activeRoom.displayedQuestion.giverId;

    // Award points to answering challenger (+50 pts) and question giver (+25 pts)
    const updatedPlayers = activeRoom.players.map(p => {
      if (p.id === targetId) {
        return { ...p, score: p.score + points };
      }
      if (p.id === giverId) {
        return { ...p, score: p.score + 25 };
      }
      return p;
    });

    if (user.id === targetId || user.id === giverId) {
      addCoins(user.id === targetId ? 30 : 15);
      addXP(user.id === targetId ? 40 : 20);
    }

    const updatedRoom: GameRoom = {
      ...activeRoom,
      players: updatedPlayers,
      lastWinnerInfo: {
        targetName: activeRoom.displayedQuestion.targetName,
        giverName: activeRoom.displayedQuestion.giverName,
        pointsEarned: points,
        challengeType: activeRoom.displayedQuestion.type
      },
      status: 'results'
    };

    setActiveRoom(updatedRoom);
    realtimeSync.broadcastRoomUpdate(updatedRoom);
  };

  // Disagree Option with minus points penalty for the player assigned the task (Requirement 4)
  const disagreeChallenge = (penaltyAmount: number = 20) => {
    if (!activeRoom || !activeRoom.displayedQuestion) return;
    sound.playFail();

    const targetId = activeRoom.displayedQuestion.targetId;
    const giverId = activeRoom.displayedQuestion.giverId;

    // Deduct minus points from the assigned challenger (-20 pts)
    const updatedPlayers = activeRoom.players.map(p => {
      if (p.id === targetId) {
        return { ...p, score: p.score - penaltyAmount }; // minus points applied
      }
      if (p.id === giverId) {
        return { ...p, score: p.score + 10 }; // Inquisitor gets +10 for dialectic refutation
      }
      return p;
    });

    if (user.id === targetId) {
      setUser(prev => ({
        ...prev,
        xp: Math.max(0, prev.xp - 15)
      }));
    }

    const updatedRoom: GameRoom = {
      ...activeRoom,
      players: updatedPlayers,
      lastWinnerInfo: {
        targetName: activeRoom.displayedQuestion.targetName,
        giverName: activeRoom.displayedQuestion.giverName,
        pointsEarned: -penaltyAmount,
        challengeType: activeRoom.displayedQuestion.type
      },
      status: 'results'
    };

    setActiveRoom(updatedRoom);
    realtimeSync.broadcastRoomUpdate(updatedRoom);
  };

  const nextRoundWheel = () => {
    if (!activeRoom) return;
    sound.playClick();

    // After 5 questions in the current level, either complete level or finish match at maxLevel
    if (activeRoom.currentRound >= 5) {
      recordCompletedSession(activeRoom);
      sound.playLevelUp();
      confetti({ particleCount: 140, spread: 85, origin: { y: 0.6 } });

      setUser(prev => {
        const completed = prev.completedLevels.includes(activeRoom.selectedLevel)
          ? prev.completedLevels
          : [...prev.completedLevels, activeRoom.selectedLevel];
        return {
          ...prev,
          completedLevels: completed,
          coins: prev.coins + (activeRoom.selectedLevel * 20),
          xp: prev.xp + 150
        };
      });

      const reachedMax = activeRoom.selectedLevel >= (activeRoom.maxLevel || 10);
      const finishedLevelRoom: GameRoom = {
        ...activeRoom,
        status: reachedMax ? 'ended' : 'level_completed',
        spinEvent: null
      };
      setActiveRoom(finishedLevelRoom);
      realtimeSync.broadcastRoomUpdate(finishedLevelRoom);
      return;
    }

    const updatedRoom: GameRoom = {
      ...activeRoom,
      currentRound: activeRoom.currentRound + 1,
      giverPlayerId: activeRoom.hostId,
      targetPlayerId: null,
      displayedQuestion: null,
      submittedAnswer: null,
      spinEvent: null,
      status: 'wheel_spin'
    };

    setActiveRoom(updatedRoom);
    realtimeSync.broadcastRoomUpdate(updatedRoom);
  };

  // Room Voice & Chat messages (available to all room members)
  const sendRoomMessage = (type: 'voice' | 'text', content: string, durationSec?: number) => {
    if (!activeRoom || !content) return;
    const msg = {
      id: 'msg_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      senderId: user.id,
      senderName: user.username || 'Player',
      senderAvatar: user.avatar,
      type,
      content,
      durationSec,
      timestamp: Date.now()
    };
    const nextMessages = [...(activeRoom.messages || []), msg].slice(-20);
    const updatedRoom: GameRoom = { ...activeRoom, messages: nextMessages };
    setActiveRoom(updatedRoom);
    realtimeSync.broadcastRoomUpdate(updatedRoom);
  };

  // Spectator & Room Live Emoji Reactions while 2 players play
  const sendEmojiReaction = (emoji: string) => {
    if (!activeRoom || !emoji) return;
    const reaction = {
      id: 'rx_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      senderId: user.id,
      senderName: user.username || 'Player',
      emoji,
      timestamp: Date.now()
    };
    const nextReactions = [...(activeRoom.reactions || []), reaction].slice(-12);
    const updatedRoom: GameRoom = { ...activeRoom, reactions: nextReactions };
    setActiveRoom(updatedRoom);
    realtimeSync.broadcastRoomUpdate(updatedRoom);
  };

  const selectTicTacDareCell = (cellIndex: number) => {
    if (!activeRoom?.ticTacDareState) return;
    const board = activeRoom.ticTacDareState;
    if (board.winnerId || board.activeCellIndex !== null || board.cells[cellIndex]?.symbol) return;
    const updatedRoom: GameRoom = {
      ...activeRoom,
      ticTacDareState: {
        ...board,
        activeCellIndex: cellIndex
      }
    };
    setActiveRoom(updatedRoom);
    realtimeSync.broadcastRoomUpdate(updatedRoom);
  };

  const claimTicTacDareCell = (cellIndex: number, outcome: 'completed' | 'failed') => {
    if (!activeRoom?.ticTacDareState) return;
    const board = activeRoom.ticTacDareState;
    const turnId = board.currentTurnId;
    const symbol: 'X' | 'O' = turnId === board.playerXId ? 'X' : 'O';
    const nextTurnId = turnId === board.playerXId ? board.playerOId : board.playerXId;

    const updatedCells = board.cells.map((c, idx) =>
      idx === cellIndex && outcome === 'completed'
        ? { ...c, ownerId: turnId, symbol }
        : c
    );

    const winLines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      [0, 4, 8], [2, 4, 6]
    ];
    let winnerId: string | null = null;
    for (const [a, b, c] of winLines) {
      if (updatedCells[a].symbol && updatedCells[a].symbol === updatedCells[b].symbol && updatedCells[a].symbol === updatedCells[c].symbol) {
        winnerId = updatedCells[a].ownerId;
        break;
      }
    }
    if (!winnerId && updatedCells.every(c => c.symbol !== null)) {
      winnerId = 'draw';
    }

    if (winnerId && winnerId !== 'draw') {
      sound.playLevelUp();
      confetti({ particleCount: 90, spread: 75 });
    } else if (outcome === 'completed') {
      sound.playSuccess();
    } else {
      sound.playFail();
    }

    const updatedPlayers = activeRoom.players.map(p => {
      if (winnerId && winnerId !== 'draw' && p.id === winnerId) {
        return { ...p, score: p.score + 100 };
      }
      if (outcome === 'completed' && p.id === turnId) {
        return { ...p, score: p.score + 20 };
      }
      return p;
    });

    const updatedRoom: GameRoom = {
      ...activeRoom,
      players: updatedPlayers,
      ticTacDareState: {
        ...board,
        cells: updatedCells,
        activeCellIndex: null,
        currentTurnId: nextTurnId,
        winnerId
      }
    };
    setActiveRoom(updatedRoom);
    realtimeSync.broadcastRoomUpdate(updatedRoom);
  };

  const resetTicTacDareBoard = () => {
    if (!activeRoom) return;
    const updatedRoom: GameRoom = {
      ...activeRoom,
      ticTacDareState: buildTicTacDareBoard(
        activeRoom.players,
        activeRoom.selectedLevel || 1,
        activeRoom.categories
      )
    };
    setActiveRoom(updatedRoom);
    realtimeSync.broadcastRoomUpdate(updatedRoom);
  };

  // Draws distinct card strictly for Room Categories, Level & Mode
  const selectCardType = (type: CardType) => {
    if (!activeRoom) return;
    sound.playCardFlip();

    const card = getCardForLevel(
      activeRoom.selectedLevel,
      activeRoom.currentRound,
      type,
      activeRoom.categories,
      activeRoom.mode === 'quick',
      activeRoom.usedCardIds
    );

    const updatedRoom: GameRoom = {
      ...activeRoom,
      status: 'card_reveal',
      currentCard: card,
      usedCardIds: [...activeRoom.usedCardIds, card.id],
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

    const otherPlayers = activeRoom.players.filter(p => p.id !== activeRoom.currentTurnPlayerId);
    const voteCount = Object.keys(updatedVotes).length;

    let updatedRoom: GameRoom = {
      ...activeRoom,
      votes: updatedVotes
    };

    if (voteCount >= Math.max(1, otherPlayers.length)) {
      const passVotes = Object.values(updatedVotes).filter(v => v === 'pass' || v === 'epic').length;
      const epicVotes = Object.values(updatedVotes).filter(v => v === 'epic').length;
      const isPassed = passVotes >= Math.ceil(voteCount / 2);

      const baseXP = activeRoom.currentCard?.xpReward || (activeRoom.currentCard?.type === 'dare' ? 30 : 20);
      const bonusXP = isPassed ? (epicVotes > 0 ? 25 : 0) : 0;
      const totalEarnedXP = isPassed ? (baseXP + bonusXP) : 0;

      const updatedPlayers = activeRoom.players.map(p => {
        if (p.id === activeRoom.currentTurnPlayerId) {
          return {
            ...p,
            score: p.score + (isPassed ? 100 : 0)
          };
        }
        return p;
      });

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
      alert("No free skips remaining! Players get 2 free skips per game.");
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

  // Advances to next question (1 to 5) or triggers Level Complete
  const nextTurn = (roomOverride?: GameRoom) => {
    const room = roomOverride || activeRoom;
    if (!room) return;
    sound.playClick();

    const currentPlayerIndex = room.players.findIndex(p => p.id === room.currentTurnPlayerId);
    const nextPlayerIndex = (currentPlayerIndex + 1) % room.players.length;

    // Check if 5 questions of this level are completed
    if (room.currentRound >= 5) {
      sound.playLevelUp();
      confetti({ particleCount: 150, spread: 90, origin: { y: 0.6 } });

      // Record level completion for player
      setUser(prev => {
        const completed = prev.completedLevels.includes(room.selectedLevel)
          ? prev.completedLevels
          : [...prev.completedLevels, room.selectedLevel];
        return {
          ...prev,
          completedLevels: completed,
          coins: prev.coins + (room.selectedLevel * 20),
          xp: prev.xp + 150
        };
      });

      const completedRoom: GameRoom = {
        ...room,
        status: 'level_completed'
      };
      setActiveRoom(completedRoom);
      realtimeSync.broadcastRoomUpdate(completedRoom);
      return;
    }

    const nextRound = room.currentRound + 1;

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

  // Host advances match to next Level up to maxLevel
  const advanceToNextLevel = () => {
    if (!activeRoom) return;
    sound.playSuccess();
    const maxLvl = activeRoom.maxLevel || 10;
    if (activeRoom.selectedLevel >= maxLvl) {
      const endedRoom: GameRoom = { ...activeRoom, status: 'ended' };
      setActiveRoom(endedRoom);
      realtimeSync.broadcastRoomUpdate(endedRoom);
      return;
    }
    const nextLvl = activeRoom.selectedLevel + 1;

    const updatedRoom: GameRoom = {
      ...activeRoom,
      selectedLevel: nextLvl,
      currentRound: 1, // Reset to Question 1 of 5
      status: activeRoom.mode === 'tic_tac_dare' ? ('game_room' as any) : 'wheel_spin',
      ticTacDareState:
        activeRoom.mode === 'tic_tac_dare'
          ? buildTicTacDareBoard(activeRoom.players, nextLvl, activeRoom.categories)
          : activeRoom.ticTacDareState,
      targetPlayerId: null,
      displayedQuestion: null,
      submittedAnswer: null,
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

  const MAX_DAILY_REWARDS = 2;
  const todayStr = new Date().toISOString().split('T')[0];
  const isNewRewardDay = user.lastRewardDate !== todayStr;
  const dailyRewardsClaimed = isNewRewardDay ? 0 : (user.dailyRewardsClaimedCount || 0);
  const dailyRewardsRemaining = Math.max(0, MAX_DAILY_REWARDS - dailyRewardsClaimed);

  const registerDailyRewardUse = () => {
    setUser(prev => {
      const isDayNew = prev.lastRewardDate !== todayStr;
      const count = isDayNew ? 1 : (prev.dailyRewardsClaimedCount || 0) + 1;
      return {
        ...prev,
        lastRewardDate: todayStr,
        dailyRewardsClaimedCount: count
      };
    });
  };

  const claimDailyChallenge = (): boolean => {
    if (dailyChallenge.claimed) return false;
    if (dailyRewardsRemaining <= 0) {
      alert("Daily reward limit reached! You have already claimed your maximum of 2 rewards for today. Come back tomorrow!");
      return false;
    }
    sound.playSuccess();
    confetti({ particleCount: 80, spread: 70 });
    addCoins(dailyChallenge.rewardCoins);
    addXP(dailyChallenge.rewardXp);
    setDailyChallenge(prev => ({ ...prev, claimed: true, completed: true }));
    registerDailyRewardUse();
    return true;
  };

  const spinChaosWheel = () => {
    if (dailyRewardsRemaining <= 0) {
      alert("Daily reward limit reached! You have already claimed your maximum of 2 rewards for today. Come back tomorrow!");
      return null;
    }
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
    registerDailyRewardUse();
    return prize;
  };

  const openMysteryBox = () => {
    if (dailyRewardsRemaining <= 0) {
      alert("Daily reward limit reached! You have already claimed your maximum of 2 rewards for today. Come back tomorrow!");
      return null;
    }
    sound.playSuccess();
    const rewards = [
      { title: 'Neon Starlight Pack', coins: 120, xp: 150 },
      { title: 'Cyber Circuit Cache', coins: 180, xp: 100 },
      { title: 'Golden Relic of Truth', coins: 300, xp: 250 }
    ];
    const prize = rewards[Math.floor(Math.random() * rewards.length)];
    addCoins(prize.coins);
    addXP(prize.xp);
    registerDailyRewardUse();
    return prize;
  };

  return (
    <GameContext.Provider
      value={{
        user,
        currentView,
        activeRoom,
        preselectedMode,
        dailyChallenge,
        reports,
        isMuted,
        participants,
        isCameraOn,
        isMicOn,
        isAudioOnly,
        isSpeakerMuted,
        setCurrentView,
        setPreselectedMode,
        setAuthenticatedUser,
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
        triggerSyncSpin,
        spinPlayerWheelResult,
        sendQuestionToPlayer,
        submitChallengerResponse,
        markChallengeCompleted,
        disagreeChallenge,
        recordCompletedSession,
        nextRoundWheel,
        sendRoomMessage,
        sendEmojiReaction,
        selectTicTacDareCell,
        claimTicTacDareCell,
        resetTicTacDareBoard,
        startDrawGuessRound,
        selectDrawGuessWord,
        submitDrawGuess,
        syncCanvasStroke,
        endDrawGuessRound,
        selectCardType,
        submitChallenge,
        castVote,
        skipTurn,
        nextTurn,
        advanceToNextLevel,
        kickPlayer,
        submitReport,
        resolveReport,
        dailyRewardsRemaining,
        maxDailyRewards: MAX_DAILY_REWARDS,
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
