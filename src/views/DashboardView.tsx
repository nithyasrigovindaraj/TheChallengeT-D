import React, { useState, useEffect } from 'react';
import { 
  Zap, 
  Flame, 
  Heart, 
  Users, 
  Swords, 
  Dice5, 
  Timer, 
  Trophy, 
  Sparkles, 
  Coins, 
  Play, 
  Plus, 
  ArrowRight, 
  Gift, 
  CheckCircle2, 
  Layers, 
  RotateCw,
  Award,
  Gamepad2,
  Check,
  RefreshCw,
  Compass,
  Palette
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useGame, ViewType } from '../context/GameContext';
import { ChaosWheelModal } from '../components/ChaosWheelModal';
import { MysteryBoxModal } from '../components/MysteryBoxModal';
import { ConsentModal } from '../components/ConsentModal';
import { PartyPostersGallery } from '../components/PartyPostersGallery';
import { sound } from '../services/soundEngine';
import { getLevelData } from '../data/levels';
import { TRUTH_CARDS } from '../data/truths';
import { DARE_CARDS } from '../data/dares';

export const DashboardView: React.FC = () => {
  const { 
    user, 
    setCurrentView, 
    activeRoom, 
    dailyChallenge, 
    claimDailyChallenge,
    dailyRewardsRemaining,
    maxDailyRewards,
    createRoom,
    addXP,
    addCoins
  } = useGame();

  const [isWheelOpen, setIsWheelOpen] = useState(false);
  const [isMysteryBoxOpen, setIsMysteryBoxOpen] = useState(false);
  const [isConsentOpen, setIsConsentOpen] = useState(false);

  // 3D Flip Card state for Game Modes
  const [flippedCards, setFlippedCards] = useState<Record<string, boolean>>({});

  // Interactive Live Hot Seat Arena on Dashboard
  const [hotSeatCard, setHotSeatCard] = useState<{
    id: string;
    type: 'truth' | 'dare';
    category: string;
    description: string;
    xp: number;
    coins: number;
  } | null>({
    id: 'starter-truth',
    type: 'truth',
    category: 'Socratic Hot Seat',
    description: 'What is the most profound opinion you hold that you rarely share out of fear of being misunderstood?',
    xp: 35,
    coins: 50
  });

  const [cardFlipAnim, setCardFlipAnim] = useState(false);
  const [completedNotification, setCompletedNotification] = useState<string | null>(null);

  const drawRandomCard = (type: 'truth' | 'dare') => {
    sound.playCardFlip();
    setCardFlipAnim(true);
    setTimeout(() => setCardFlipAnim(false), 500);

    const deck = type === 'truth' ? TRUTH_CARDS : DARE_CARDS;
    const randomItem = deck[Math.floor(Math.random() * deck.length)];

    setHotSeatCard({
      id: `${type}-${Date.now()}`,
      type,
      category: randomItem.category,
      description: randomItem.description,
      xp: type === 'dare' ? 45 : 30,
      coins: type === 'dare' ? 60 : 40
    });
  };

  const handleCompleteHotSeat = () => {
    if (!hotSeatCard) return;
    sound.playSuccess();

    // Trigger visual confetti explosion
    confetti({
      particleCount: 70,
      spread: 60,
      origin: { y: 0.6 }
    });

    addXP(hotSeatCard.xp);
    addCoins(hotSeatCard.coins);

    setCompletedNotification(`Trial Completed! +${hotSeatCard.xp} XP • +${hotSeatCard.coins} Drachmas! 🪙`);
    setTimeout(() => setCompletedNotification(null), 3500);

    // Auto-draw next challenge after completion
    setTimeout(() => {
      drawRandomCard(hotSeatCard.type === 'truth' ? 'dare' : 'truth');
    }, 1200);
  };

  const toggleFlip = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    sound.playCardFlip();
    setFlippedCards(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  // Socratic Typewriter Effect in Welcome Panel
  const typewriterPhrases = [
    `Welcome to the Agora, ${user.username.toUpperCase()}... An unexamined life is not worth living.`,
    `Know thyself: Speak your unfiltered truth, or endure the trials of Athenian courage.`,
    `Wisdom begins in wonder. Convene your fellows and let the Dialectic unfold.`,
    `To know, is to know that you know nothing. Step forth into the Hot Seat!`
  ];

  const [phraseIndex, setPhraseIndex] = useState(0);
  const [typedText, setTypedText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const currentPhrase = typewriterPhrases[phraseIndex];
    const typingSpeed = isDeleting ? 20 : 45;

    if (!isDeleting && typedText === currentPhrase) {
      const pauseTimer = setTimeout(() => {
        setIsDeleting(true);
      }, 3000);
      return () => clearTimeout(pauseTimer);
    }

    if (isDeleting && typedText === '') {
      setIsDeleting(false);
      setPhraseIndex(prev => (prev + 1) % typewriterPhrases.length);
      return;
    }

    const timer = setTimeout(() => {
      setTypedText(prev => {
        if (isDeleting) {
          return currentPhrase.substring(0, prev.length - 1);
        } else {
          return currentPhrase.substring(0, prev.length + 1);
        }
      });
    }, typingSpeed);

    return () => clearTimeout(timer);
  }, [typedText, isDeleting, phraseIndex, user.username]);

  const handleNav = (view: ViewType) => {
    sound.playClick();
    setCurrentView(view);
  };

  const handleQuickCreateMode = (mode: any) => {
    sound.playClick();
    if (mode === 'couple') {
      setIsConsentOpen(true);
      return;
    }
    createRoom({
      name: `${user.username}'s ${mode.toUpperCase()} Arena`,
      mode,
      selectedLevel: user.level || 1,
      categories: mode === 'couple' ? ['Couples & Romance', 'Love'] : ['Funny', 'Friendship', 'Performance', 'Creative'],
      maxPlayers: mode === 'couple' ? 2 : mode === '1v1' ? 2 : 6,
      turnDuration: 60
    });
  };

  const currentLevelData = getLevelData(user.level || 1);
  const progressPercent = Math.min(
    100,
    Math.max(5, (user.xp / (user.xp + user.xpToNextLevel)) * 100)
  );

  // 6 Playable Game Modes configured as High-Energy Arcade Cards
  const gameModesList = [
    {
      id: 'classic',
      roman: 'I. DIALECTIC',
      badge: 'CLASSICAL FORUM',
      title: 'CLASSIC MODE',
      tagline: 'Alternate Truth or Dare turns with host control and skips.',
      highlight: '5 Questions • 2 Free Skips • Inquisitor Refutations',
      difficulty: 'Mild',
      playerCount: '2–10 Players',
      theme: 'amber',
      border: 'border-amber-500/40 hover:border-amber-400',
      glow: 'shadow-[0_8px_30px_rgba(245,158,11,0.25)]',
      accentGradient: 'from-amber-500/25 via-yellow-950/30 to-slate-950',
      badgeBg: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
      icon: <Flame className="w-7 h-7 text-amber-400" />,
      rules: [
        '5 Socratic Questions per level (Choice of Truth or Dare)',
        '2 Free Skips per session for uncomfortable trials',
        'Inquisitors review with Accept or Disagree (-20 Pts penalty)'
      ],
      xpReward: '+30 XP & +50 Drachmas'
    },
    {
      id: 'couple',
      roman: 'II. EROS',
      badge: 'INTIMATE 18+',
      title: 'COUPLE MODE',
      tagline: 'Romantic memories, appreciation challenges, and couple chemistry.',
      highlight: 'Mutual Consent • Romantic Memories • Audio Notes',
      difficulty: 'Spicy',
      playerCount: '2 Partners',
      theme: 'pink',
      border: 'border-pink-500/40 hover:border-pink-400',
      glow: 'shadow-[0_8px_30px_rgba(255,0,128,0.25)]',
      accentGradient: 'from-pink-500/25 via-purple-950/30 to-slate-950',
      badgeBg: 'bg-pink-500/20 text-pink-300 border-pink-500/40',
      icon: <Heart className="w-7 h-7 text-pink-400 fill-pink-500/30" />,
      rules: [
        'Mutual consent confirmation required before convening',
        'Heartfelt appreciation and romantic memories',
        'Private submissions and voice recordings supported'
      ],
      xpReward: '+40 XP & +60 Drachmas'
    },
    {
      id: 'squad',
      roman: 'III. SENATE',
      badge: 'ATHENIAN COUNCIL',
      title: 'SQUAD MODE',
      tagline: 'Synchronized group voting, hilarious missions, and team quests.',
      highlight: 'Live Voting • Group Missions • Council Approval',
      difficulty: 'High Energy',
      playerCount: '3–10 Players',
      theme: 'cyan',
      border: 'border-cyan-500/40 hover:border-cyan-400',
      glow: 'shadow-[0_8px_30px_rgba(0,245,212,0.25)]',
      accentGradient: 'from-cyan-500/25 via-blue-950/30 to-slate-950',
      badgeBg: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
      icon: <Users className="w-7 h-7 text-cyan-400" />,
      rules: [
        'Room-wide synchronized voting on player answers',
        'High-energy hilarious performances and impressions',
        'Bonus XP when the entire council approves the feat'
      ],
      xpReward: '+50 XP & +75 Drachmas'
    },
    {
      id: '1v1',
      roman: 'IV. DUEL',
      badge: 'DIALECTIC BATTLE',
      title: 'ONE VS ONE BATTLE',
      tagline: 'Both players take on the same challenge; spectators crown the victor.',
      highlight: 'Same Challenge Face-Off • 45s Timers • Spectator Votes',
      difficulty: 'High Stakes',
      playerCount: '2 Combatants',
      theme: 'purple',
      border: 'border-purple-500/40 hover:border-purple-400',
      glow: 'shadow-[0_8px_30px_rgba(168,85,247,0.25)]',
      accentGradient: 'from-purple-500/25 via-indigo-950/30 to-slate-950',
      badgeBg: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
      icon: <Swords className="w-7 h-7 text-purple-400" />,
      rules: [
        'Head-to-head identical question face-off',
        'Rapid response timers (45 seconds per turn)',
        'Spectators cast votes to determine the duel victor'
      ],
      xpReward: '+60 XP & +100 Drachmas'
    },
    {
      id: 'mystery',
      roman: 'V. ORACLE',
      badge: 'DELPHIC ORACLE',
      title: 'MYSTERY MODE',
      tagline: 'Randomized chaos modifiers, secret missions, and 2x XP multipliers.',
      highlight: 'Secret Missions • Chaos Modifiers • Double XP',
      difficulty: 'Wildcard',
      playerCount: '2–10 Players',
      theme: 'fuchsia',
      border: 'border-fuchsia-500/40 hover:border-fuchsia-400',
      glow: 'shadow-[0_8px_30px_rgba(217,70,239,0.25)]',
      accentGradient: 'from-fuchsia-500/25 via-pink-950/30 to-slate-950',
      badgeBg: 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/40',
      icon: <Dice5 className="w-7 h-7 text-fuchsia-400" />,
      rules: [
        'Randomized modifiers applied to each turn',
        'Secret undercover missions assigned to players',
        'Surprise double-XP multipliers and Drachma drops'
      ],
      xpReward: '2x XP Multipliers'
    },
    {
      id: 'draw_guess',
      roman: 'VI. SKRIBBL',
      badge: 'AGORA PICTIONARY',
      title: 'DRAW & GUESS',
      tagline: 'Real-time drawing canvas arena! Doodle words while friends guess.',
      highlight: 'Live Drawing Canvas • Instant Word Guessing • Chat Points',
      difficulty: 'Creative',
      playerCount: '2–10 Players',
      theme: 'emerald',
      border: 'border-emerald-500/40 hover:border-emerald-400',
      glow: 'shadow-[0_8px_30px_rgba(16,185,129,0.25)]',
      accentGradient: 'from-emerald-500/25 via-teal-950/30 to-slate-950',
      badgeBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
      icon: <Palette className="w-7 h-7 text-emerald-400" />,
      rules: [
        'Synced real-time canvas strokes via broadcast channel',
        'Word picker with 3 difficulty options per round',
        'Fastest correct guesses earn maximum points'
      ],
      xpReward: '+35 XP & +50 Drachmas'
    }
  ];

  return (
    <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      
      {/* 0. Live Agora Online Ticker with Pulsing Lights */}
      <div className="flex items-center justify-between px-4 py-2 rounded-2xl bg-slate-950/70 border border-amber-500/20 backdrop-blur-md text-xs font-mono">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 text-emerald-400 font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span>2,490 PHILOSOPHERS ONLINE</span>
          </span>
          <span className="hidden sm:inline text-slate-500">|</span>
          <span className="hidden sm:flex items-center gap-1 text-amber-300">
            <span>🏛️</span>
            <span>184 ACTIVE AGORA ROOMS</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-amber-400 font-bold">⚡ INSTANT PLAY READY</span>
        </div>
      </div>

      {/* 1. Hero Player HUD (Playable, Animated, Compact) */}
      <div className="relative rounded-3xl p-6 sm:p-7 bg-gradient-to-r from-[#160d2b]/95 via-slate-950/95 to-[#160d26]/95 border border-amber-500/40 shadow-[0_12px_45px_rgba(0,0,0,0.65)] backdrop-blur-2xl overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-6">
          
          {/* Avatar & Player Identity with Pulsing Aura */}
          <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left flex-1">
            <div 
              onClick={() => handleNav('profile')}
              className="relative cursor-pointer group shrink-0"
            >
              <div className="absolute -inset-1.5 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 blur-md opacity-70 group-hover:opacity-100 transition-opacity animate-pulse-glow" />
              <img
                src={user.avatar || '/socrates/socrates_avatar.png'}
                alt={user.username}
                className="relative w-22 h-22 rounded-2xl object-cover border-2 border-amber-400 shadow-[0_0_25px_rgba(245,158,11,0.4)] group-hover:scale-105 transition-transform"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/socrates/socrates_avatar.png';
                }}
              />
              <span className="absolute -bottom-2 -right-2 px-2.5 py-0.5 rounded-full bg-slate-950 text-amber-300 border border-amber-400 font-mono text-[10px] font-bold shadow-md">
                ZONE {currentLevelData.zoneId}
              </span>
            </div>

            <div className="space-y-2 max-w-xl">
              <div>
                <div className="flex items-center gap-2 justify-center sm:justify-start">
                  <span className="text-xl">🏛️</span>
                  <h1 className="text-2xl sm:text-3xl font-black font-['Cinzel',serif] text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-400 tracking-tight">
                    SALVE, {user.username.toUpperCase()}
                  </h1>
                  <span className="text-xl">{currentLevelData.icon}</span>
                </div>

                <p className="text-xs text-amber-300/90 font-mono">
                  {currentLevelData.name} • Level {user.level}
                </p>
              </div>

              {/* Live Typewriter Quote Pill */}
              <div className="p-2.5 rounded-xl bg-slate-950/80 border border-amber-500/30 flex items-center gap-2 text-xs font-serif italic text-amber-100">
                <span className="text-amber-400">🪶</span>
                <span className="line-clamp-1">"{typedText}"</span>
              </div>

              {/* Animated XP Progress */}
              <div className="w-full sm:w-80">
                <div className="flex justify-between text-[11px] text-slate-300 mb-1 font-mono">
                  <span>Level {user.level} ({user.xp.toLocaleString()} XP)</span>
                  <span>{user.xpToNextLevel} XP to Level {user.level + 1}</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-950 border border-amber-500/20 overflow-hidden p-0.5">
                  <div
                    className="h-full bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-300 transition-all duration-500 rounded-full"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Quick Stats & Primary Action Buttons */}
          <div className="flex flex-col sm:flex-row lg:flex-col items-center lg:items-end gap-3 shrink-0">
            {/* Coins & Streaks */}
            <div className="flex items-center gap-3">
              <div className="px-4 py-2.5 rounded-2xl bg-slate-900/90 border border-amber-500/35 flex items-center gap-2.5 shadow-md">
                <Coins className="w-5 h-5 text-amber-400 animate-bounce" />
                <div>
                  <span className="block text-[9px] text-slate-400 uppercase font-mono">Treasury</span>
                  <span className="text-sm font-bold font-['Cinzel',serif] text-amber-300">{user.coins.toLocaleString()} 🪙</span>
                </div>
              </div>

              <div className="px-4 py-2.5 rounded-2xl bg-slate-900/90 border border-amber-500/35 flex items-center gap-2.5 shadow-md">
                <Flame className="w-5 h-5 text-amber-400 animate-flame" />
                <div>
                  <span className="block text-[9px] text-slate-400 uppercase font-mono">Streak</span>
                  <span className="text-sm font-bold font-['Cinzel',serif] text-amber-300">{user.stats.currentStreak} 🔥</span>
                </div>
              </div>
            </div>

            {/* Quick Multiplayer Actions */}
            <div className="flex items-center gap-2 mt-1">
              <button
                onClick={() => handleNav('create_room')}
                className="px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black font-['Cinzel',serif] text-xs uppercase tracking-wider shadow-[0_0_25px_rgba(245,158,11,0.5)] flex items-center gap-2 transition-all hover:scale-105 active:scale-95"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                <span>CONVENE ROOM</span>
              </button>

              <button
                onClick={() => handleNav('join_room')}
                className="px-4 py-3 rounded-2xl bg-slate-900/90 hover:bg-slate-800 text-amber-300 border border-amber-400/40 font-bold font-['Cinzel',serif] text-xs uppercase tracking-wider transition-all"
              >
                <span>JOIN CODE</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. ★ LIVE PLAYABLE HOT SEAT ARENA (PLAY RIGHT HERE!) ★ */}
      <div className="relative rounded-3xl p-6 bg-gradient-to-br from-[#1c1135]/95 via-slate-950/95 to-[#120a22]/95 border-2 border-amber-400/50 shadow-[0_0_40px_rgba(245,158,11,0.25)] backdrop-blur-2xl">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          
          {/* Left: Interactive Controls */}
          <div className="space-y-4 max-w-sm text-center md:text-left">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-[10px] font-mono uppercase font-bold tracking-wider mb-2">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                <span>INSTANT PLAYABLE ARENA</span>
              </div>
              <h2 className="text-2xl font-black font-['Cinzel',serif] text-white">
                THE SOCRATIC HOT SEAT
              </h2>
              <p className="text-xs text-slate-300 mt-1">
                Draw an instant live challenge right now! Complete it to score Drachmas and XP!
              </p>
            </div>

            {/* Playable Action Triggers */}
            <div className="flex flex-wrap items-center gap-2.5 justify-center md:justify-start">
              <button
                onClick={() => drawRandomCard('truth')}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black font-['Cinzel',serif] text-xs uppercase tracking-wider shadow-md hover:scale-105 active:scale-95 transition-all flex items-center gap-1.5"
              >
                <Flame className="w-4 h-4 fill-slate-950" />
                <span>DRAW TRUTH</span>
              </button>

              <button
                onClick={() => drawRandomCard('dare')}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-400 hover:to-rose-400 text-white font-black font-['Cinzel',serif] text-xs uppercase tracking-wider shadow-md hover:scale-105 active:scale-95 transition-all flex items-center gap-1.5"
              >
                <Zap className="w-4 h-4 fill-white" />
                <span>DRAW DARE</span>
              </button>

              <button
                onClick={() => {
                  sound.playClick();
                  setIsWheelOpen(true);
                }}
                className="px-3.5 py-2.5 rounded-xl bg-purple-600/30 hover:bg-purple-600/50 border border-purple-400/50 text-purple-200 font-bold font-['Cinzel',serif] text-xs uppercase flex items-center gap-1.5 transition-all"
              >
                <Dice5 className="w-4 h-4" />
                <span>SPIN WHEEL</span>
              </button>
            </div>
          </div>

          {/* Right: The Active 3D Challenge Card on the Hot Seat */}
          <div className="w-full md:max-w-md">
            {hotSeatCard ? (
              <div className={`relative rounded-3xl p-5 backdrop-blur-xl bg-slate-900/90 border-2 ${
                hotSeatCard.type === 'truth' 
                  ? 'border-amber-400 shadow-[0_0_35px_rgba(245,158,11,0.3)]' 
                  : 'border-pink-500 shadow-[0_0_35px_rgba(255,0,128,0.3)]'
              } transition-all duration-300 ${cardFlipAnim ? 'scale-95 opacity-50 rotate-y-180' : 'scale-100 opacity-100 animate-float'}`}>
                
                {/* Card Top Stamp */}
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider border ${
                    hotSeatCard.type === 'truth'
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                      : 'bg-pink-500/20 text-pink-300 border-pink-500/40'
                  }`}>
                    {hotSeatCard.type === 'truth' ? '🔥 HOT SEAT TRUTH' : '⚡ WILD HOT SEAT DARE'}
                  </span>

                  <span className="text-xs font-mono font-bold text-amber-300 flex items-center gap-1">
                    <span>+{hotSeatCard.xp} XP</span>
                    <span>•</span>
                    <span>+{hotSeatCard.coins} 🪙</span>
                  </span>
                </div>

                {/* Challenge Description */}
                <p className="text-sm sm:text-base font-serif italic text-white leading-relaxed min-h-[64px]">
                  "{hotSeatCard.description}"
                </p>

                {/* Action Completion Buttons */}
                <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                  <button
                    onClick={handleCompleteHotSeat}
                    className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black font-['Cinzel',serif] text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-1.5 transition-all active:scale-95"
                  >
                    <Check className="w-4 h-4 stroke-[3]" />
                    <span>I DID IT! (+{hotSeatCard.xp} XP)</span>
                  </button>

                  <button
                    onClick={() => drawRandomCard(hotSeatCard.type)}
                    className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 transition-colors"
                    title="Draw Next"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>

                {/* Celebration Toast */}
                {completedNotification && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full bg-emerald-500 text-slate-950 font-black font-['Cinzel',serif] text-xs uppercase shadow-xl animate-bounce whitespace-nowrap z-30">
                    {completedNotification}
                  </div>
                )}
              </div>
            ) : null}
          </div>

        </div>
      </div>

      {/* 3. SELECT GAME MODE: ARCADE GAME TILES (PLAYABLE, ANIMATED, LESS TEXT) */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🎮</span>
            <div>
              <h2 className="text-2xl font-black font-['Cinzel',serif] text-white">
                SELECT GAME MODE
              </h2>
              <p className="text-xs text-slate-400 font-sans">
                Choose a mode to convene or jump straight into the arena!
              </p>
            </div>
          </div>

          <span className="text-xs text-amber-300 font-mono px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30">
            6 Modes Available
          </span>
        </div>

        {/* 6 ARCADE TILES GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {gameModesList.map((mode) => {
            const isFlipped = !!flippedCards[mode.id];

            return (
              <div
                key={mode.id}
                className="perspective-1000 w-full h-[270px] select-none"
              >
                <div 
                  className={`relative w-full h-full transform-style-preserve-3d transition-transform duration-500 ${
                    isFlipped ? 'rotate-y-180' : ''
                  }`}
                >
                  
                  {/* FRONT: ARCADE TILE FORMAT (PUNCHY, HIGH ENERGY) */}
                  <div 
                    className={`absolute inset-0 w-full h-full backface-hidden rounded-3xl p-5 backdrop-blur-xl bg-gradient-to-br ${mode.accentGradient} border ${mode.border} ${mode.glow} flex flex-col justify-between game-tile-card cursor-pointer`}
                    onClick={() => handleQuickCreateMode(mode.id)}
                  >
                    {/* Top Row: Icon + Badge + Rules Flip Button */}
                    <div className="flex items-center justify-between">
                      <div className="w-12 h-12 rounded-2xl bg-slate-950/80 border border-white/10 flex items-center justify-center shadow-md animate-float">
                        {mode.icon}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider border ${mode.badgeBg}`}>
                          {mode.badge}
                        </span>

                        <button
                          onClick={(e) => toggleFlip(mode.id, e)}
                          className="p-1 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 text-xs transition-colors"
                          title="Inspect Rules"
                        >
                          <RotateCw className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Middle: Title & Highlight */}
                    <div>
                      <h3 className="text-xl font-black font-['Cinzel',serif] text-white tracking-wide">
                        {mode.title}
                      </h3>
                      <p className="text-xs text-amber-200 font-mono mt-0.5">
                        {mode.playerCount} • {mode.difficulty}
                      </p>
                      <p className="text-xs text-slate-300 mt-1 line-clamp-1 font-sans">
                        {mode.tagline}
                      </p>
                    </div>

                    {/* Bottom: PLAY NOW BUTTON */}
                    <div className="pt-2 border-t border-white/10 flex items-center justify-between">
                      <span className="text-[11px] font-mono text-amber-300 font-bold">
                        {mode.xpReward}
                      </span>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleQuickCreateMode(mode.id);
                        }}
                        className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black font-['Cinzel',serif] text-xs uppercase tracking-wider shadow-md hover:scale-105 active:scale-95 transition-all flex items-center gap-1"
                      >
                        <Play className="w-3.5 h-3.5 fill-slate-950" />
                        <span>PLAY NOW</span>
                      </button>
                    </div>
                  </div>

                  {/* BACK: RULES POPUP */}
                  <div 
                    className={`absolute inset-0 w-full h-full backface-hidden rotate-y-180 rounded-3xl p-5 backdrop-blur-2xl bg-[#0e0a1f]/98 border ${mode.border} flex flex-col justify-between`}
                  >
                    <div>
                      <div className="flex items-center justify-between pb-2 border-b border-white/10">
                        <span className="text-xs font-bold font-['Cinzel',serif] text-amber-300 uppercase">
                          RULES • {mode.title}
                        </span>
                        <button
                          onClick={(e) => toggleFlip(mode.id, e)}
                          className="px-2 py-0.5 rounded-full bg-white/10 text-[10px] font-mono text-slate-300"
                        >
                          Flip Back
                        </button>
                      </div>

                      <div className="mt-2.5 space-y-1.5 text-xs text-slate-200">
                        {mode.rules.map((r, rIdx) => (
                          <div key={rIdx} className="flex items-start gap-1.5">
                            <span className="text-amber-400 font-bold">✓</span>
                            <span>{r}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <button
                      onClick={() => handleQuickCreateMode(mode.id)}
                      className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-black font-['Cinzel',serif] text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-md"
                    >
                      <Play className="w-3.5 h-3.5 fill-slate-950" />
                      <span>START THIS MODE</span>
                    </button>
                  </div>

                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Interactive Daily Reward Strip: Fortuna's Wheel & Delphic Box */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        {/* Daily Protocol */}
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-amber-500/30 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-[10px] font-mono text-amber-400 uppercase font-bold">Daily Protocol</span>
              <h4 className="text-xs font-bold text-white line-clamp-1">{dailyChallenge.title}</h4>
            </div>
          </div>
          <button
            onClick={claimDailyChallenge}
            disabled={dailyChallenge.claimed || dailyRewardsRemaining <= 0}
            className="px-3 py-1.5 rounded-xl text-xs font-bold font-['Cinzel',serif] bg-amber-500 text-slate-950 shrink-0 disabled:opacity-40"
          >
            {dailyChallenge.claimed ? 'CLAIMED' : 'CLAIM'}
          </button>
        </div>

        {/* Spin Wheel Button */}
        <div 
          onClick={() => {
            sound.playClick();
            setIsWheelOpen(true);
          }}
          className="p-4 rounded-2xl bg-gradient-to-r from-purple-950/60 to-slate-900 border border-purple-500/40 flex items-center justify-between gap-3 cursor-pointer hover:border-purple-300 transition-all group"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-300 flex items-center justify-center shrink-0 group-hover:rotate-45 transition-transform">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-[10px] font-mono text-purple-300 uppercase font-bold">Luck Engine</span>
              <h4 className="text-xs font-bold text-white">Spin Chaos Wheel</h4>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-purple-400 group-hover:translate-x-1 transition-transform" />
        </div>

        {/* Mystery Box Button */}
        <div 
          onClick={() => {
            sound.playClick();
            setIsMysteryBoxOpen(true);
          }}
          className="p-4 rounded-2xl bg-gradient-to-r from-cyan-950/60 to-slate-900 border border-cyan-500/40 flex items-center justify-between gap-3 cursor-pointer hover:border-cyan-300 transition-all group"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/20 text-cyan-300 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
              <Gift className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-[10px] font-mono text-cyan-300 uppercase font-bold">Mystery Drop</span>
              <h4 className="text-xs font-bold text-white">Open Delphic Vault</h4>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-cyan-400 group-hover:translate-x-1 transition-transform" />
        </div>

      </div>

      {/* 5. Squad Favorite Daily Posters */}
      <PartyPostersGallery 
        title="TODAY'S TOP SQUAD POSTERS & DARES" 
        subtitle="Classical inquiries and hilarious trials evolving daily with fresh philosophical twists!" 
        limit={4} 
      />

      {/* 6. Bottom Game Previews: 100+ Levels & Virtues */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div 
          onClick={() => handleNav('levels')}
          className="p-5 rounded-3xl bg-slate-900/85 border border-amber-500/30 cursor-pointer flex items-center justify-between shadow-md hover:border-amber-400 transition-all"
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <Layers className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white font-['Cinzel',serif]">
                100+ LEVELS & ASCENSION TIERS
              </h3>
              <p className="text-xs text-slate-400">
                Current: Zone {currentLevelData.zoneId} ({currentLevelData.zoneName})
              </p>
            </div>
          </div>
          <ArrowRight className="w-5 h-5 text-amber-400" />
        </div>

        <div 
          onClick={() => handleNav('achievements')}
          className="p-5 rounded-3xl bg-slate-900/85 border border-amber-500/30 cursor-pointer flex items-center justify-between shadow-md hover:border-amber-400 transition-all"
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white font-['Cinzel',serif]">
                HALL OF SOCRATIC VIRTUES
              </h3>
              <p className="text-xs text-slate-400">
                Unlock badges, frames, and milestones.
              </p>
            </div>
          </div>
          <ArrowRight className="w-5 h-5 text-amber-400" />
        </div>
      </div>

      {/* Modals */}
      <ChaosWheelModal isOpen={isWheelOpen} onClose={() => setIsWheelOpen(false)} />
      <MysteryBoxModal isOpen={isMysteryBoxOpen} onClose={() => setIsMysteryBoxOpen(false)} />
      <ConsentModal
        isOpen={isConsentOpen}
        onConfirm={() => {
          setIsConsentOpen(false);
          createRoom({
            name: `${user.username}'s Couple Suite`,
            mode: 'couple',
            selectedLevel: user.level || 1,
            categories: ['Couples & Romance', 'Love'],
            maxPlayers: 2,
            turnDuration: 90
          });
        }}
        onCancel={() => setIsConsentOpen(false)}
      />
    </div>
  );
};
