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
  HelpCircle,
  Clock,
  Palette,
  RotateCw,
  Scroll,
  ShieldCheck,
  Award,
  Star
} from 'lucide-react';
import { useGame, ViewType } from '../context/GameContext';
import { ChaosWheelModal } from '../components/ChaosWheelModal';
import { MysteryBoxModal } from '../components/MysteryBoxModal';
import { ConsentModal } from '../components/ConsentModal';
import { PartyPostersGallery } from '../components/PartyPostersGallery';
import { sound } from '../services/soundEngine';
import { getLevelData } from '../data/levels';

export const DashboardView: React.FC = () => {
  const { 
    user, 
    setCurrentView, 
    activeRoom, 
    dailyChallenge, 
    claimDailyChallenge,
    dailyRewardsRemaining,
    maxDailyRewards,
    createRoom
  } = useGame();

  const [isWheelOpen, setIsWheelOpen] = useState(false);
  const [isMysteryBoxOpen, setIsMysteryBoxOpen] = useState(false);
  const [isConsentOpen, setIsConsentOpen] = useState(false);

  // 3D Flip Card state for Game Modes: stores which card IDs are currently flipped
  const [flippedCards, setFlippedCards] = useState<Record<string, boolean>>({});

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
    `No opinion is immune from inquiry. Are you prepared to face the Hot Seat?`,
    `To know, is to know that you know nothing. That is the essence of true wisdom.`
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
  const nextLevelData = getLevelData((user.level || 1) + 1);
  const progressPercent = Math.min(
    100,
    Math.max(5, (user.xp / (user.xp + user.xpToNextLevel)) * 100)
  );

  // 6 Game Modes configured as Rich Posters (No empty space, filled with Socratic dialogues, bullets, ratings)
  const gameModesList = [
    {
      id: 'classic',
      roman: 'I. DIALECTIC',
      badge: 'CLASSICAL FORUM',
      title: 'CLASSIC MODE',
      tagline: 'Alternate choosing Truth or Dare with host management, Socratic refutations, and 2 free skips.',
      quote: '"The unexamined life is not worth living. Take the Hot Seat or dare the Agora!"',
      difficulty: 'Philosophical Mild',
      rating: '⭐⭐⭐⭐⭐ 98% Approval',
      playerCount: '2–10 Philosophers',
      border: 'border-amber-500/40 hover:border-amber-400',
      glow: 'shadow-[0_8px_30px_rgba(245,158,11,0.25)]',
      accentGradient: 'from-amber-500/20 via-yellow-950/20 to-slate-950',
      badgeBg: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
      icon: <Flame className="w-6 h-6 text-amber-400" />,
      features: [
        '5 Socratic Questions per level (Choice of Truth or Dare)',
        '2 Free Skips per session for uncomfortable trials',
        'Inquisitors review with Accept or Disagree (-20 Pts penalty)'
      ],
      rules: [
        '5 Socratic Questions per level (Choice of Truth or Dare)',
        '2 Free Skips per session for uncomfortable trials',
        'Inquisitors review submissions with Accept or Disagree (-20 Pts)',
        'Host manages turn rotations and Agora pacing'
      ],
      xpReward: '+30 XP & +50 Drachmas per completed inquiry'
    },
    {
      id: 'couple',
      roman: 'II. EROS',
      badge: 'INTIMATE 18+',
      title: 'COUPLE MODE',
      tagline: 'Intimate romantic memories, appreciation challenges, first kisses, and profound partner sparks.',
      quote: '"Love is composed of a single soul inhabiting two bodies." — Aristotle',
      difficulty: 'Spicy & Romantic',
      rating: '⭐⭐⭐⭐⭐ 99% Chemistry',
      playerCount: '2 Consenting Partners',
      border: 'border-pink-500/40 hover:border-pink-400',
      glow: 'shadow-[0_8px_30px_rgba(255,0,128,0.25)]',
      accentGradient: 'from-pink-500/20 via-purple-950/20 to-slate-950',
      badgeBg: 'bg-pink-500/20 text-pink-300 border-pink-500/40',
      icon: <Heart className="w-6 h-6 text-pink-400 fill-pink-500/30" />,
      features: [
        'Mutual consent confirmation required before convening',
        'Heartfelt appreciation and romantic memories',
        'Private submissions and audio recordings supported'
      ],
      rules: [
        'Mutual consent confirmation required before convening',
        'Heartfelt appreciation and romantic memories',
        'Deep emotional vulnerability and connection questions',
        'Optional private submissions and voice responses'
      ],
      xpReward: '+40 XP & +60 Drachmas per completed trial'
    },
    {
      id: 'squad',
      roman: 'III. SENATE',
      badge: 'ATHENIAN COUNCIL',
      title: 'SQUAD MODE',
      tagline: 'Group challenges, collective voting, synchronized room inquiries, and heroic squad missions.',
      quote: '"True friendship is a single mind in many souls. Unanimous voting awaits!"',
      difficulty: 'Squad Chaos',
      rating: '⭐⭐⭐⭐⭐ 10/10 Laughs',
      playerCount: '3–10 Councilors',
      border: 'border-cyan-500/40 hover:border-cyan-400',
      glow: 'shadow-[0_8px_30px_rgba(0,245,212,0.25)]',
      accentGradient: 'from-cyan-500/20 via-blue-950/20 to-slate-950',
      badgeBg: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
      icon: <Users className="w-6 h-6 text-cyan-400" />,
      features: [
        'Room-wide synchronized voting on player answers',
        'High-energy hilarious performances and impressions',
        'Bonus XP when the entire council approves the feat'
      ],
      rules: [
        'Room-wide synchronized voting on player answers',
        'High-energy hilarious performances and impressions',
        'Squad loyalty tests and group confessions',
        'Bonus XP when the entire council approves the feat'
      ],
      xpReward: '+50 XP & +75 Drachmas per team conquest'
    },
    {
      id: '1v1',
      roman: 'IV. DUEL',
      badge: 'DIALECTIC BATTLE',
      title: 'ONE VS ONE BATTLE',
      tagline: 'Both players take on the same inquiry or dare; spectators and the Agora vote the champion.',
      quote: '"He who conquers himself in dialogue is the mightiest warrior." — Plato',
      difficulty: 'High Stakes',
      rating: '⭐⭐⭐⭐⭐ 96% Intensity',
      playerCount: '2 Combatants',
      border: 'border-purple-500/40 hover:border-purple-400',
      glow: 'shadow-[0_8px_30px_rgba(168,85,247,0.25)]',
      accentGradient: 'from-purple-500/20 via-indigo-950/20 to-slate-950',
      badgeBg: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
      icon: <Swords className="w-6 h-6 text-purple-400" />,
      features: [
        'Head-to-head identical question face-off',
        'Rapid response timers (45s per turn)',
        'Spectators cast votes to crown the duel victor'
      ],
      rules: [
        'Head-to-head identical question face-off',
        'Rapid response timers (45 seconds per turn)',
        'Spectators cast votes to determine the duel victor',
        'Double win-streak multiplier on victory'
      ],
      xpReward: '+60 XP & +100 Drachmas to the Victor'
    },
    {
      id: 'mystery',
      roman: 'V. ORACLE',
      badge: 'DELPHIC ORACLE',
      title: 'MYSTERY MODE',
      tagline: 'Unpredictable chaos modifiers, secret missions, double XP multipliers, and surprise cards.',
      quote: '"The only true wisdom is in knowing you know nothing. Expect surprises!"',
      difficulty: 'Chaotic Enigma',
      rating: '⭐⭐⭐⭐⭐ Wildcard 100',
      playerCount: '2–10 Seekers',
      border: 'border-fuchsia-500/40 hover:border-fuchsia-400',
      glow: 'shadow-[0_8px_30px_rgba(217,70,239,0.25)]',
      accentGradient: 'from-fuchsia-500/20 via-pink-950/20 to-slate-950',
      badgeBg: 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/40',
      icon: <Dice5 className="w-6 h-6 text-fuchsia-400" />,
      features: [
        'Randomized modifiers applied to each turn',
        'Secret undercover missions assigned to players',
        'Surprise double-XP multipliers and Drachma drops'
      ],
      rules: [
        'Randomized modifiers applied to each turn',
        'Secret undercover missions assigned to players',
        'Surprise double-XP multipliers and Drachma drops',
        'Never know whether truth or dare will be mandated'
      ],
      xpReward: '2x Random Multiplier (Up to +120 XP)'
    },
    {
      id: 'draw_guess',
      roman: 'VI. SKRIBBL',
      badge: 'AGORA PICTIONARY',
      title: 'DRAW & GUESS',
      tagline: 'Real-time drawing canvas arena! Doodle secret words live while your friends guess in chat.',
      quote: '"Painting is silent poetry, and poetry is painting that speaks." — Simonides',
      difficulty: 'Creative & Fun',
      rating: '⭐⭐⭐⭐⭐ 100% Fun',
      playerCount: '2–10 Artists',
      border: 'border-emerald-500/40 hover:border-emerald-400',
      glow: 'shadow-[0_8px_30px_rgba(16,185,129,0.25)]',
      accentGradient: 'from-emerald-500/20 via-teal-950/20 to-slate-950',
      badgeBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
      icon: <Palette className="w-6 h-6 text-emerald-400" />,
      features: [
        'Synced real-time canvas strokes via broadcast channel',
        'Word picker with 3 difficulty options per round',
        'Fastest correct guesses earn maximum points'
      ],
      rules: [
        'Synced real-time canvas strokes via broadcast channel',
        'Word picker with 3 difficulty options per round',
        'Fastest correct guesses earn maximum points',
        'Drawings can be submitted as Dare proof'
      ],
      xpReward: '+35 XP & +50 Drachmas for correct guesses'
    }
  ];

  return (
    <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* 1. Welcome & Player Status Hero Banner with LIVE SOCRATIC TYPEWRITER */}
      <div className="relative rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-[#140b2b]/95 via-slate-950/95 to-[#160d26]/95 border border-amber-500/40 shadow-[0_12px_45px_rgba(0,0,0,0.65)] backdrop-blur-2xl overflow-hidden">
        {/* Greek Meander Golden Background Watermark */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/8 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-80 h-80 bg-yellow-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-center md:items-start justify-between gap-6">
          
          {/* Avatar & Greetings with Socratic Typewriter */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left flex-1">
            {/* Laureled Socrates Bust / Avatar */}
            <div className="relative cursor-pointer group shrink-0" onClick={() => handleNav('profile')}>
              <div className="absolute -inset-1 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 blur-sm opacity-70 group-hover:opacity-100 transition-opacity" />
              <img
                src={user.avatar || '/socrates/socrates_avatar.png'}
                alt={user.username}
                className="relative w-24 h-24 rounded-2xl object-cover border-2 border-amber-400/80 shadow-[0_0_25px_rgba(245,158,11,0.35)] group-hover:scale-105 transition-transform"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/socrates/socrates_avatar.png';
                }}
              />
              <span className="absolute -bottom-2 -right-2 px-2.5 py-0.5 rounded-full bg-slate-950 text-amber-300 border border-amber-400 font-mono text-[10px] font-bold shadow-md">
                ZONE {currentLevelData.zoneId}
              </span>
            </div>

            {/* Title & Live Typewriter Banner */}
            <div className="space-y-3 max-w-2xl">
              <div>
                <div className="flex items-center gap-2 justify-center sm:justify-start">
                  <span className="text-xl">🏛️</span>
                  <span className="text-[11px] font-mono tracking-widest text-amber-400 font-bold uppercase">
                    ATHENIAN AGORA • SOCRATIC FORUM
                  </span>
                  <span className="text-xl">{currentLevelData.icon}</span>
                </div>

                <h1 className="text-2xl sm:text-3xl font-black font-['Cinzel',serif] text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-400 tracking-tight mt-0.5">
                  SALVE, {user.username.toUpperCase()}
                </h1>

                <p className="text-xs text-amber-300/90 font-mono mt-0.5">
                  Philosophical Title: <strong className="text-white">{currentLevelData.name}</strong> • Socratic Symposium
                </p>
              </div>

              {/* Dynamic Socratic Typewriter Quote Card */}
              <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-amber-500/35 backdrop-blur-md shadow-inner flex items-start gap-2.5">
                <span className="text-amber-400 text-sm mt-0.5 shrink-0">🪶</span>
                <div className="min-h-[42px] flex items-center">
                  <p className="text-xs sm:text-sm font-serif italic text-amber-100 leading-relaxed">
                    "{typedText}"
                    <span className="inline-block w-1.5 h-4 ml-1 bg-amber-400 animate-pulse align-middle" />
                  </p>
                </div>
              </div>

              {/* XP Progress Bar with Level Progression */}
              <div className="w-full sm:w-96">
                <div className="flex justify-between text-[11px] text-slate-300 mb-1 font-mono">
                  <span>Level {user.level} ({user.xp.toLocaleString()} XP)</span>
                  <span>Next: Lvl {user.level + 1} ({user.xpToNextLevel} XP needed)</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-950 border border-amber-500/20 overflow-hidden shadow-inner p-0.5">
                  <div
                    className="h-full bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-300 transition-all duration-500 rounded-full"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Top Right Quick Stats / Continue Match Button */}
          <div className="flex flex-wrap sm:flex-col items-center sm:items-end gap-3 shrink-0">
            {activeRoom && (
              <button
                onClick={() => handleNav(activeRoom.status === 'waiting' ? 'waiting_room' : 'game_room')}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black font-['Cinzel',serif] text-xs tracking-wider shadow-lg shadow-amber-500/25 flex items-center gap-2 animate-bounce"
              >
                <Play className="w-4 h-4 fill-slate-950" />
                <span>CONTINUE MATCH ({activeRoom.code})</span>
              </button>
            )}

            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-slate-900/85 border border-amber-500/35 flex items-center gap-2.5 shadow-md">
                <Coins className="w-5 h-5 text-amber-400" />
                <div>
                  <span className="block text-[10px] text-slate-400 uppercase font-mono">Drachmas</span>
                  <span className="text-sm font-bold font-['Cinzel',serif] text-amber-300">{user.coins.toLocaleString()} 🪙</span>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-slate-900/85 border border-amber-500/35 flex items-center gap-2.5 shadow-md">
                <Flame className="w-5 h-5 text-amber-400" />
                <div>
                  <span className="block text-[10px] text-slate-400 uppercase font-mono">Win Streak</span>
                  <span className="text-sm font-bold font-['Cinzel',serif] text-amber-300">{user.stats.currentStreak} 🔥</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Interactive Special Features: Daily Socratic Protocol & Fortuna's Wheel & Delphic Mystery Vault */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Daily Socratic Inquest Card */}
        <div className="p-6 rounded-3xl bg-slate-900/80 backdrop-blur-xl border border-amber-500/35 glass-card-hover flex flex-col justify-between shadow-lg">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono uppercase bg-amber-500/15 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                <Clock className="w-3 h-3 text-amber-400" />
                DAILY SOCRATIC PROTOCOL
              </span>
              <span className="text-xs text-amber-400 font-bold font-['Cinzel',serif]">
                +{dailyChallenge.rewardCoins} 🪙 • +{dailyChallenge.rewardXp} XP
              </span>
            </div>

            <h3 className="text-base font-bold text-white font-['Cinzel',serif]">
              {dailyChallenge.title}
            </h3>
            <p className="text-xs text-slate-300 mt-1 font-sans">
              {dailyChallenge.description}
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-amber-500/15 flex items-center justify-between">
            <span className="text-xs text-amber-300/80 font-mono">
              Limit: {dailyRewardsRemaining}/{maxDailyRewards} Left Today
            </span>
            <button
              onClick={() => {
                if (!dailyChallenge.claimed && dailyRewardsRemaining > 0) {
                  claimDailyChallenge();
                }
              }}
              disabled={dailyChallenge.claimed || dailyRewardsRemaining <= 0}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold font-['Cinzel',serif] transition-all ${
                dailyChallenge.claimed
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  : dailyRewardsRemaining <= 0
                    ? 'bg-amber-950/40 text-amber-500/60 border border-amber-500/20 cursor-not-allowed'
                    : 'bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 shadow-md shadow-amber-500/30'
              }`}
            >
              {dailyChallenge.claimed 
                ? 'CLAIMED' 
                : dailyRewardsRemaining <= 0 
                  ? 'DAILY LIMIT (2/2)' 
                  : 'CLAIM REWARD'}
            </button>
          </div>
        </div>

        {/* Fortuna's Wheel of Athens */}
        <div 
          onClick={() => {
            sound.playClick();
            setIsWheelOpen(true);
          }}
          className="p-6 rounded-3xl bg-gradient-to-br from-[#160d24]/90 to-slate-900/85 border border-amber-500/35 glass-card-hover cursor-pointer flex flex-col justify-between group shadow-lg"
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono uppercase bg-amber-500/15 text-amber-300 border border-amber-500/30">
                FORTUNA'S WHEEL
              </span>
              <Sparkles className="w-4 h-4 text-amber-400 group-hover:rotate-12 transition-transform" />
            </div>

            <h3 className="text-base font-bold text-white font-['Cinzel',serif] group-hover:text-amber-300 transition-colors">
              SPIN THE CHAOS WHEEL
            </h3>
            <p className="text-xs text-slate-300 mt-1 font-sans">
              Test your fortune for 250 Drachmas, double XP multipliers, and free skips!
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-amber-500/15 flex items-center justify-between text-xs font-semibold font-mono">
            <span className={dailyRewardsRemaining > 0 ? "text-amber-300" : "text-slate-500"}>
              {dailyRewardsRemaining > 0 ? `${dailyRewardsRemaining}/${maxDailyRewards} Spins Available` : 'Limit Reached (2/2)'}
            </span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform text-amber-400" />
          </div>
        </div>

        {/* Delphic Mystery Vault */}
        <div 
          onClick={() => {
            sound.playClick();
            setIsMysteryBoxOpen(true);
          }}
          className="p-6 rounded-3xl bg-gradient-to-br from-[#0e1628]/90 to-slate-900/85 border border-amber-500/35 glass-card-hover cursor-pointer flex flex-col justify-between group shadow-lg"
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono uppercase bg-amber-500/15 text-amber-300 border border-amber-500/30">
                DELPHIC VAULT
              </span>
              <Gift className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
            </div>

            <h3 className="text-base font-bold text-white font-['Cinzel',serif] group-hover:text-amber-300 transition-colors">
              OPEN DELPHIC MYSTERY BOX
            </h3>
            <p className="text-xs text-slate-300 mt-1 font-sans">
              Unlock an ancient Spartan supply drop to discover surprise Athenian rewards.
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-amber-500/15 flex items-center justify-between text-xs font-semibold font-mono">
            <span className={dailyRewardsRemaining > 0 ? "text-amber-300" : "text-slate-500"}>
              {dailyRewardsRemaining > 0 ? `${dailyRewardsRemaining}/${maxDailyRewards} Boxes Available` : 'Limit Reached (2/2)'}
            </span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform text-amber-400" />
          </div>
        </div>
      </div>

      {/* 3. Multiplayer Agora Action Bar */}
      <div className="p-6 rounded-3xl bg-slate-900/85 border border-amber-500/30 flex flex-wrap items-center justify-between gap-4 shadow-xl">
        <div>
          <h2 className="text-lg font-bold font-['Cinzel',serif] text-white">
            ATHENIAN AGORA ROOM ACTIONS
          </h2>
          <p className="text-xs text-slate-400 font-sans">
            Host private gaming sessions, invite fellow philosophers, or enter using a room code.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => handleNav('create_room')}
            className="px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black font-['Cinzel',serif] text-xs tracking-wider shadow-lg shadow-amber-500/25 flex items-center gap-2 active:scale-95 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>CONVENE AGORA ROOM</span>
          </button>

          <button
            onClick={() => handleNav('join_room')}
            className="px-5 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-amber-200 border border-amber-400/30 font-bold font-['Cinzel',serif] text-xs tracking-wider flex items-center gap-2 transition-colors"
          >
            <span>JOIN ROOM CODE</span>
          </button>

          <button
            onClick={() => handleNav('friends')}
            className="px-4 py-3 rounded-2xl bg-slate-800/70 hover:bg-slate-700 text-amber-300 border border-amber-500/25 font-bold font-['Cinzel',serif] text-xs tracking-wider flex items-center gap-2 transition-colors"
          >
            <Users className="w-4 h-4" />
            <span>PLAY WITH FRIENDS</span>
          </button>
        </div>
      </div>

      {/* 4. Game Modes Selection Section — 3D FLIP CARDS (RICH POSTER STYLE - NO EMPTY SPACE) */}
      <div>
        <div className="flex items-center justify-between mb-5">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-400/30 text-amber-300 text-[10px] font-mono tracking-widest uppercase mb-1">
              <span>🏛️</span>
              <span>INTERACTIVE FLIP POSTERS</span>
            </div>
            <h2 className="text-2xl font-black font-['Cinzel',serif] text-white">
              SELECT GAME MODE
            </h2>
            <p className="text-xs text-slate-400 font-sans mt-0.5">
              Tap any poster or click the flip button to inspect Socratic Dialectic rules and convene the symposium.
            </p>
          </div>

          <span className="hidden sm:inline-block text-xs text-amber-400 font-mono px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/30">
            6 Specialized Athenian Modes
          </span>
        </div>

        {/* 3D FLIP CARD GRID: PROPORTIONATE & FILLED WITH RICH CONTENT */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {gameModesList.map((mode) => {
            const isFlipped = !!flippedCards[mode.id];

            return (
              <div 
                key={mode.id}
                className="perspective-1000 w-full min-h-[310px] h-[325px] cursor-pointer"
                onClick={() => toggleFlip(mode.id)}
              >
                {/* 3D Flipping Card Container */}
                <div 
                  className={`relative w-full h-full transform-style-preserve-3d transition-transform duration-700 ${
                    isFlipped ? 'rotate-y-180' : ''
                  }`}
                >
                  
                  {/* FRONT FACE (RICH POSTER AESTHETIC - NO EMPTY VOID) */}
                  <div 
                    className={`absolute inset-0 w-full h-full backface-hidden rounded-3xl p-5 backdrop-blur-2xl bg-gradient-to-br ${mode.accentGradient} border ${mode.border} ${mode.glow} flex flex-col justify-between group overflow-hidden select-none`}
                  >
                    {/* Corner Hellenic Stamp */}
                    <div className="absolute -top-3 left-6 px-3 py-0.5 rounded-full bg-slate-950/95 border border-amber-400/40 text-[9px] font-mono text-amber-300 tracking-widest uppercase shadow-md flex items-center gap-1">
                      <span>🏛️</span>
                      <span>{mode.roman}</span>
                    </div>

                    {/* Top Row: Icon + Badge + Flip Button */}
                    <div className="relative z-10">
                      <div className="flex items-center justify-between gap-2 mb-2 mt-0.5">
                        <div className="w-10 h-10 rounded-2xl bg-slate-950/70 border border-amber-400/30 flex items-center justify-center shadow-md">
                          {mode.icon}
                        </div>

                        <div className="flex items-center gap-2">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold tracking-wider border ${mode.badgeBg}`}>
                            {mode.badge}
                          </span>
                          <button
                            onClick={(e) => toggleFlip(mode.id, e)}
                            className="p-1 rounded-full bg-white/10 hover:bg-white/20 text-slate-200 text-xs transition-colors"
                            title="Flip to view rules"
                          >
                            <RotateCw className="w-3.5 h-3.5 group-hover:rotate-180 transition-transform duration-500" />
                          </button>
                        </div>
                      </div>

                      {/* Title & Category */}
                      <h3 className="text-lg font-bold font-['Cinzel',serif] text-white group-hover:text-amber-300 transition-colors">
                        {mode.title}
                      </h3>

                      <div className="text-[10px] font-mono text-amber-400/90 mb-2">
                        {mode.difficulty} • <span className="font-semibold text-slate-200">{mode.playerCount}</span>
                      </div>

                      {/* Philosophical Dialogue Quote Banner (Fills the space beautifully) */}
                      <div className="p-2.5 rounded-xl bg-slate-950/70 border border-amber-500/20 text-[11px] font-serif italic text-amber-100/90 leading-tight">
                        {mode.quote}
                      </div>

                      {/* 2 Key Feature Highlights */}
                      <div className="mt-2.5 space-y-1">
                        {mode.features.slice(0, 2).map((feat, fIdx) => (
                          <div key={fIdx} className="flex items-center gap-1.5 text-[11px] text-slate-300">
                            <span className="text-amber-400 text-xs">✦</span>
                            <span className="line-clamp-1">{feat}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Front Footer: Rating + Flip Action */}
                    <div className="relative z-10 pt-2 border-t border-amber-500/20 flex items-center justify-between text-xs font-mono">
                      <span className="text-[10px] text-amber-300 font-semibold flex items-center gap-1">
                        <RotateCw className="w-3 h-3" />
                        <span>Flip for Rules</span>
                      </span>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleQuickCreateMode(mode.id);
                        }}
                        className="px-3 py-1 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 font-bold text-[11px] tracking-wider flex items-center gap-1 transition-all"
                      >
                        <span>Start</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>

                  {/* BACK FACE (DIALECTIC RULES & FAST CONVENE) */}
                  <div 
                    className={`absolute inset-0 w-full h-full backface-hidden rotate-y-180 rounded-3xl p-5 backdrop-blur-2xl bg-[#0e0a1f]/95 border ${mode.border} ${mode.glow} flex flex-col justify-between overflow-hidden select-none`}
                  >
                    {/* Back Header */}
                    <div>
                      <div className="flex items-center justify-between pb-2 border-b border-amber-500/20">
                        <div className="flex items-center gap-2">
                          <Scroll className="w-4 h-4 text-amber-400" />
                          <h4 className="text-xs font-mono font-bold text-amber-300 uppercase tracking-wider">
                            RULES • {mode.title}
                          </h4>
                        </div>

                        <button
                          onClick={(e) => toggleFlip(mode.id, e)}
                          className="px-2 py-0.5 rounded-full bg-white/10 hover:bg-white/20 text-[10px] font-mono text-slate-300 flex items-center gap-1 transition-colors"
                        >
                          <RotateCw className="w-3 h-3" />
                          <span>Flip Back</span>
                        </button>
                      </div>

                      {/* Rules List */}
                      <div className="mt-3 space-y-1.5">
                        {mode.rules.slice(0, 3).map((rule, idx) => (
                          <div key={idx} className="flex items-start gap-1.5 text-[11px] text-slate-200">
                            <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                            <span>{rule}</span>
                          </div>
                        ))}
                      </div>

                      {/* Reward Badge */}
                      <div className="mt-3 p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center gap-1.5 text-[11px] text-amber-300 font-mono">
                        <Award className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        <span>{mode.xpReward}</span>
                      </div>
                    </div>

                    {/* Back Action: Convene Mode Button */}
                    <div className="pt-2 border-t border-amber-500/20">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleQuickCreateMode(mode.id);
                        }}
                        className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black font-['Cinzel',serif] text-xs tracking-wider uppercase shadow-[0_0_20px_rgba(245,158,11,0.4)] flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-95"
                      >
                        <span>CONVENE THIS AGORA NOW</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 5. Squad Favorite Daily Posters Showcase */}
      <PartyPostersGallery 
        title="TODAY'S TOP SQUAD POSTERS & DARES" 
        subtitle="Classical inquiries and hilarious trials evolving daily with fresh philosophical twists!" 
        limit={4} 
      />

      {/* 6. Bottom Previews: 100 Levels & Achievements */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Level Progression Preview */}
        <div 
          onClick={() => handleNav('levels')}
          className="p-6 rounded-3xl bg-slate-900/85 border border-amber-500/30 glass-card-hover cursor-pointer flex items-center justify-between shadow-lg"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <Layers className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white font-['Cinzel',serif]">
                100+ PROGRESSIVE LEVELS (ENDLESS AGORA)
              </h3>
              <p className="text-xs text-slate-400">
                You are currently in Zone {currentLevelData.zoneId}: {currentLevelData.zoneName}.
              </p>
            </div>
          </div>
          <ArrowRight className="w-5 h-5 text-amber-400" />
        </div>

        {/* Achievements Showcase */}
        <div 
          onClick={() => handleNav('achievements')}
          className="p-6 rounded-3xl bg-slate-900/85 border border-amber-500/30 glass-card-hover cursor-pointer flex items-center justify-between shadow-lg"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white font-['Cinzel',serif]">
                HALL OF SOCRATIC VIRTUES
              </h3>
              <p className="text-xs text-slate-400">
                Unlock badges, rare laurel frames, and legendary Socratic milestones.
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
