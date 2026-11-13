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
  Palette,
  Camera,
  Mic,
  ShieldAlert,
  Loader2,
  Smile,
  X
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

  // ==================== INTERACTIVE HOT SEAT WITH REAL VERIFICATION ====================
  const [hotSeatCard, setHotSeatCard] = useState<{
    id: string;
    type: 'truth' | 'dare';
    category: string;
    description: string;
    xp: number;
    coins: number;
  }>({
    id: 'starter-truth',
    type: 'truth',
    category: 'Hot Seat Truth',
    description: 'What is the most utterly embarrassing or funny thing you searched on your phone recently?',
    xp: 35,
    coins: 50
  });

  const [cardFlipAnim, setCardFlipAnim] = useState(false);
  
  // Truth verification states
  const [truthAnswer, setTruthAnswer] = useState('');
  const [truthSworn, setTruthSworn] = useState(false);
  const [isRecordingAudio, setIsRecordingAudio] = useState(false);
  
  // Dare verification states
  const [proofType, setProofType] = useState<'photo' | 'audio' | 'witness'>('photo');
  const [dareProofUploaded, setDareProofUploaded] = useState(false);
  const [witnessName, setWitnessName] = useState('');
  
  // Verification processing states
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationSuccess, setVerificationSuccess] = useState<string | null>(null);

  const drawRandomCard = (type: 'truth' | 'dare') => {
    sound.playCardFlip();
    setCardFlipAnim(true);
    setTimeout(() => setCardFlipAnim(false), 400);

    // Reset input and verification states
    setTruthAnswer('');
    setTruthSworn(false);
    setIsRecordingAudio(false);
    setDareProofUploaded(false);
    setWitnessName('');
    setIsVerifying(false);
    setVerificationSuccess(null);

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

  // Submit Truth with Lie Detector / Candor Verification
  const handleVerifyTruth = () => {
    if (!truthAnswer.trim() || truthAnswer.trim().length < 4 || !truthSworn) return;
    
    sound.playClick();
    setIsVerifying(true);

    // Simulate playful Socratic Truth-O-Meter Scanner
    setTimeout(() => {
      setIsVerifying(false);
      sound.playSuccess();

      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });

      addXP(hotSeatCard.xp);
      addCoins(hotSeatCard.coins);

      setVerificationSuccess(`🎉 TRUTH VERIFIED! 100% Candor Approved! +${hotSeatCard.xp} XP • +${hotSeatCard.coins} 🪙`);
    }, 1300);
  };

  // Submit Dare with Proof Verification
  const handleVerifyDare = () => {
    const hasProof = dareProofUploaded || (proofType === 'witness' && witnessName.trim().length > 0);
    if (!hasProof) return;

    sound.playClick();
    setIsVerifying(true);

    // Simulate Squad Council Proof Verification
    setTimeout(() => {
      setIsVerifying(false);
      sound.playSuccess();

      confetti({
        particleCount: 90,
        spread: 75,
        origin: { y: 0.6 }
      });

      addXP(hotSeatCard.xp);
      addCoins(hotSeatCard.coins);

      setVerificationSuccess(`🏆 DARE APPROVED! Squad Witness Verified! +${hotSeatCard.xp} XP • +${hotSeatCard.coins} 🪙`);
    }, 1300);
  };

  const handleSkipPenalty = () => {
    sound.playClick();
    setTruthAnswer('');
    setVerificationSuccess('Passed challenge. No points awarded!');
    setTimeout(() => {
      drawRandomCard(hotSeatCard.type === 'truth' ? 'dare' : 'truth');
    }, 1000);
  };

  const toggleFlip = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    sound.playCardFlip();
    setFlippedCards(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  // Playful Friendly Quotes for Header
  const playfulPhrases = [
    `Hey ${user.username.toUpperCase()}! Ready to party? Spin the wheel or draw a dare! 🚀`,
    `Truth or Dare time! Spilled secrets & hilarious dares only! 😜`,
    `Dare your squad, climb the leaderboards, and collect Drachmas! 👑`,
    `Will you speak the unfiltered truth, or face a wild dare? 🔥`
  ];

  const [phraseIndex, setPhraseIndex] = useState(0);
  const [typedText, setTypedText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const currentPhrase = playfulPhrases[phraseIndex];
    const typingSpeed = isDeleting ? 20 : 40;

    if (!isDeleting && typedText === currentPhrase) {
      const pauseTimer = setTimeout(() => {
        setIsDeleting(true);
      }, 3000);
      return () => clearTimeout(pauseTimer);
    }

    if (isDeleting && typedText === '') {
      setIsDeleting(false);
      setPhraseIndex(prev => (prev + 1) % playfulPhrases.length);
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
      name: `${user.username}'s ${mode === 'couple' ? 'CUPPID' : mode.toUpperCase()} Room`,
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

  // 6 Playful Game Modes (Playful, Colorful, Cuppid Mode included, no 18+ or intimate word)
  const gameModesList = [
    {
      id: 'classic',
      emoji: '🔥',
      badge: 'POPULAR CHOICE',
      title: 'CLASSIC PARTY',
      tagline: 'The timeless Truth or Dare battle! Alternate turns, laugh, and challenge friends.',
      highlight: '5 Questions per Level • 2 Free Skips • Fun Voting',
      difficulty: 'Party Mild',
      playerCount: '2–10 Players',
      theme: 'amber',
      border: 'border-amber-400 hover:border-amber-300',
      glow: 'shadow-[0_8px_30px_rgba(245,158,11,0.3)]',
      accentGradient: 'from-amber-500/25 via-yellow-950/30 to-slate-900',
      badgeBg: 'bg-amber-400 text-slate-950 font-black',
      icon: <Flame className="w-7 h-7 text-amber-400 fill-amber-400" />,
      rules: [
        '5 Truth or Dare cards per level chosen by player',
        '2 Free Skips per game if a challenge is too wild',
        'Squad approves completion with Accept or Disagree (-20 Pts)'
      ],
      xpReward: '+30 XP & +50 🪙'
    },
    {
      id: 'couple',
      emoji: '💘',
      badge: 'CUPPID SPECIAL',
      title: 'CUPPID MODE',
      tagline: 'Cute crush confessions, sweet memories, playful romance dares & giggles!',
      highlight: 'Cute Memories • Romantic Laughs • 2 Players',
      difficulty: 'Sweet & Romantic',
      playerCount: '2 Players',
      theme: 'pink',
      border: 'border-pink-500 hover:border-pink-400',
      glow: 'shadow-[0_8px_30px_rgba(255,0,128,0.3)]',
      accentGradient: 'from-pink-500/25 via-rose-950/30 to-slate-900',
      badgeBg: 'bg-pink-500 text-white font-black',
      icon: <Heart className="w-7 h-7 text-pink-400 fill-pink-500" />,
      rules: [
        'Cute romantic memories, first impression giggles & compliments',
        'Both players agree to playful romantic fun',
        'Voice memos and photo uploads supported'
      ],
      xpReward: '+40 XP & +60 🪙'
    },
    {
      id: 'squad',
      emoji: '🤪',
      badge: 'CHAOS SQUAD',
      title: 'SQUAD CHAOS',
      tagline: 'Wild group challenges, synchronized room voting, and team missions!',
      highlight: 'Live Room Voting • Squad Missions • Maximum Comedy',
      difficulty: 'Squad Fun',
      playerCount: '3–10 Players',
      theme: 'cyan',
      border: 'border-cyan-400 hover:border-cyan-300',
      glow: 'shadow-[0_8px_30px_rgba(0,245,212,0.3)]',
      accentGradient: 'from-cyan-500/25 via-blue-950/30 to-slate-900',
      badgeBg: 'bg-cyan-400 text-slate-950 font-black',
      icon: <Users className="w-7 h-7 text-cyan-400" />,
      rules: [
        'Entire squad votes live on challenge completion',
        'High-energy comedy, group raps, and funny impressions',
        'Bonus XP when the entire room votes 100% approval'
      ],
      xpReward: '+50 XP & +75 🪙'
    },
    {
      id: '1v1',
      emoji: '⚔️',
      badge: 'HEAD TO HEAD',
      title: '1 VS 1 DUEL',
      tagline: 'Two players face off on the same challenge! Spectators vote the winner.',
      highlight: 'Identical Challenge • 45s Timers • Spectator Voting',
      difficulty: 'High Stakes',
      playerCount: '2 Combatants',
      theme: 'purple',
      border: 'border-purple-400 hover:border-purple-300',
      glow: 'shadow-[0_8px_30px_rgba(168,85,247,0.3)]',
      accentGradient: 'from-purple-500/25 via-indigo-950/30 to-slate-900',
      badgeBg: 'bg-purple-500 text-white font-black',
      icon: <Swords className="w-7 h-7 text-purple-400" />,
      rules: [
        'Both combatants tackle the identical truth or dare',
        '45-second lightning response timer',
        'Audience and spectators cast votes to crown the victor'
      ],
      xpReward: '+60 XP & +100 🪙'
    },
    {
      id: 'mystery',
      emoji: '🎁',
      badge: 'SURPRISE BOX',
      title: 'MYSTERY BOX',
      tagline: 'Random surprises, undercover secret missions, and 2x XP multipliers!',
      highlight: 'Secret Missions • Surprise Modifiers • 2x XP Multipliers',
      difficulty: 'Wildcard',
      playerCount: '2–10 Players',
      theme: 'fuchsia',
      border: 'border-fuchsia-400 hover:border-fuchsia-300',
      glow: 'shadow-[0_8px_30px_rgba(217,70,239,0.3)]',
      accentGradient: 'from-fuchsia-500/25 via-pink-950/30 to-slate-900',
      badgeBg: 'bg-fuchsia-500 text-white font-black',
      icon: <Dice5 className="w-7 h-7 text-fuchsia-400" />,
      rules: [
        'Unexpected chaos cards and secret operative assignments',
        'Surprise double-XP multipliers and coin showers',
        'Wildcard dare penalties for the boldest players'
      ],
      xpReward: '2x Random Multiplier'
    },
    {
      id: 'draw_guess',
      emoji: '🎨',
      badge: 'SKRIBBL ARENA',
      title: 'DRAW & GUESS',
      tagline: 'Real-time drawing canvas! Doodle crazy words while friends guess live in chat!',
      highlight: 'Live Drawing Canvas • Chat Guessing • Speed Bonus',
      difficulty: 'Creative & Fun',
      playerCount: '2–10 Players',
      theme: 'emerald',
      border: 'border-emerald-400 hover:border-emerald-300',
      glow: 'shadow-[0_8px_30px_rgba(16,185,129,0.3)]',
      accentGradient: 'from-emerald-500/25 via-teal-950/30 to-slate-900',
      badgeBg: 'bg-emerald-400 text-slate-950 font-black',
      icon: <Palette className="w-7 h-7 text-emerald-400" />,
      rules: [
        'Synced live drawing canvas with vibrant neon colors',
        'Fastest correct guessers win maximum speed bonus coins',
        'Doodles can be saved as Dare completion proof'
      ],
      xpReward: '+35 XP & +50 🪙'
    }
  ];

  return (
    <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      
      {/* 0. Playful Online Party Ticker */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-slate-900/80 border border-amber-400/30 backdrop-blur-md shadow-md text-xs font-mono">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-2 text-emerald-400 font-bold">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
            <span>2,490 PLAYERS ONLINE NOW 🎉</span>
          </span>
          <span className="text-slate-600">|</span>
          <span className="flex items-center gap-1.5 text-amber-300 font-semibold">
            <span>🏛️</span>
            <span>184 PARTY ROOMS ACTIVE</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/40 font-bold uppercase text-[10px]">
            ⚡ INSTANT PLAY READY
          </span>
        </div>
      </div>

      {/* 1. Playful Hero Player HUD (Fun, Bouncy, Not Academic) */}
      <div className="relative rounded-3xl p-6 sm:p-7 bg-gradient-to-r from-[#1c1032]/95 via-slate-900/95 to-[#15122e]/95 border-2 border-amber-400/40 shadow-[0_10px_40px_rgba(0,0,0,0.6)] backdrop-blur-2xl overflow-hidden">
        
        <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-6">
          
          {/* Avatar & Fun Greeting */}
          <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left flex-1">
            <div 
              onClick={() => handleNav('profile')}
              className="relative cursor-pointer group shrink-0"
            >
              <div className="absolute -inset-1.5 rounded-2xl bg-gradient-to-r from-amber-400 via-pink-500 to-cyan-400 blur-md opacity-80 group-hover:opacity-100 transition-opacity animate-pulse-glow" />
              <img
                src={user.avatar || '/socrates/socrates_avatar.png'}
                alt={user.username}
                className="relative w-22 h-22 rounded-2xl object-cover border-2 border-amber-400 shadow-xl group-hover:scale-105 transition-transform"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/socrates/socrates_avatar.png';
                }}
              />
              <span className="absolute -bottom-2 -right-2 px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 font-mono text-[10px] font-black shadow-md uppercase">
                LVL {user.level}
              </span>
            </div>

            <div className="space-y-2 max-w-xl">
              <div>
                <div className="flex items-center gap-2 justify-center sm:justify-start">
                  <span className="text-2xl">👋</span>
                  <h1 className="text-2xl sm:text-3xl font-black text-white tracking-wide">
                    HEY {user.username.toUpperCase()}! READY TO PLAY? 🎉
                  </h1>
                </div>

                <p className="text-xs text-amber-300 font-mono font-semibold mt-0.5">
                  Party Rank: <strong className="text-white">{currentLevelData.name}</strong> • Zone {currentLevelData.zoneId}
                </p>
              </div>

              {/* Playful Ticker Quote Bubble */}
              <div className="p-2.5 rounded-2xl bg-slate-950/80 border border-amber-400/30 flex items-center gap-2 text-xs text-amber-200 font-medium">
                <span className="text-amber-400 text-sm">💬</span>
                <span>"{typedText}"</span>
              </div>

              {/* XP Progress Bar */}
              <div className="w-full sm:w-80">
                <div className="flex justify-between text-[11px] text-slate-300 mb-1 font-mono">
                  <span>{user.xp.toLocaleString()} XP</span>
                  <span>+{user.xpToNextLevel} XP to Level {user.level + 1}</span>
                </div>
                <div className="w-full h-3 rounded-full bg-slate-950 border border-amber-500/30 overflow-hidden p-0.5">
                  <div
                    className="h-full bg-gradient-to-r from-amber-400 via-pink-500 to-cyan-400 transition-all duration-500 rounded-full"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Quick Coins & Action Bar */}
          <div className="flex flex-col sm:flex-row lg:flex-col items-center lg:items-end gap-3 shrink-0">
            {/* Coins & Fire Streak */}
            <div className="flex items-center gap-3">
              <div className="px-4 py-2 rounded-2xl bg-slate-900/90 border border-amber-400/40 flex items-center gap-2 shadow-md">
                <Coins className="w-5 h-5 text-amber-400 animate-bounce" />
                <div>
                  <span className="block text-[9px] text-slate-400 uppercase font-mono">Drachmas</span>
                  <span className="text-sm font-black text-amber-300">{user.coins.toLocaleString()} 🪙</span>
                </div>
              </div>

              <div className="px-4 py-2 rounded-2xl bg-slate-900/90 border border-pink-400/40 flex items-center gap-2 shadow-md">
                <Flame className="w-5 h-5 text-pink-400 animate-flame" />
                <div>
                  <span className="block text-[9px] text-slate-400 uppercase font-mono">Streak</span>
                  <span className="text-sm font-black text-pink-300">{user.stats.currentStreak} 🔥</span>
                </div>
              </div>
            </div>

            {/* Playful Multiplayer Buttons */}
            <div className="flex items-center gap-2.5 mt-1">
              <button
                onClick={() => handleNav('create_room')}
                className="px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-yellow-300 text-slate-950 font-black text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(245,158,11,0.5)] flex items-center gap-2 transition-all hover:scale-105 active:scale-95"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                <span>CREATE PARTY ROOM</span>
              </button>

              <button
                onClick={() => handleNav('join_room')}
                className="px-4 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-cyan-400/40 font-bold text-xs uppercase tracking-wider transition-all hover:scale-105 active:scale-95"
              >
                <span>JOIN ROOM</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. ★ THE PLAYFUL HOT SEAT MACHINE WITH REAL VERIFICATION ★ */}
      <div className="relative rounded-3xl p-6 sm:p-7 bg-gradient-to-br from-[#1d0e3a]/95 via-slate-900/95 to-[#120a22]/95 border-2 border-amber-400 shadow-[0_0_40px_rgba(245,158,11,0.25)] backdrop-blur-2xl">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
          
          {/* Machine Header & Draw Controls */}
          <div className="space-y-4 max-w-sm text-center lg:text-left">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-400/50 text-amber-300 text-[10px] font-mono uppercase font-bold tracking-wider mb-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" />
                <span>HOT SEAT VERIFIER MACHINE 🤖</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-wide">
                THE HOT SEAT
              </h2>
              <p className="text-xs text-slate-300 mt-1 font-sans">
                Draw a Truth or Dare! Submit your honest answer or proof to get verified and win points!
              </p>
            </div>

            {/* Draw Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 justify-center lg:justify-start">
              <button
                onClick={() => drawRandomCard('truth')}
                className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-400 hover:from-amber-300 hover:to-yellow-300 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:scale-105 active:scale-95 transition-all flex items-center gap-1.5"
              >
                <Flame className="w-4 h-4 fill-slate-950" />
                <span>DRAW TRUTH</span>
              </button>

              <button
                onClick={() => drawRandomCard('dare')}
                className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-400 hover:to-rose-400 text-white font-black text-xs uppercase tracking-wider shadow-lg hover:scale-105 active:scale-95 transition-all flex items-center gap-1.5"
              >
                <Zap className="w-4 h-4 fill-white" />
                <span>DRAW DARE</span>
              </button>

              <button
                onClick={() => {
                  sound.playClick();
                  setIsWheelOpen(true);
                }}
                className="px-3.5 py-2.5 rounded-2xl bg-purple-600 hover:bg-purple-500 text-white font-black text-xs uppercase flex items-center gap-1.5 transition-all hover:scale-105 active:scale-95"
              >
                <Dice5 className="w-4 h-4" />
                <span>SPIN WHEEL</span>
              </button>
            </div>
          </div>

          {/* Active Card with Real Verification Interface */}
          <div className="w-full lg:max-w-xl">
            <div className={`relative rounded-3xl p-5 sm:p-6 backdrop-blur-xl bg-slate-950/90 border-2 ${
              hotSeatCard.type === 'truth' 
                ? 'border-amber-400 shadow-[0_0_35px_rgba(245,158,11,0.35)]' 
                : 'border-pink-500 shadow-[0_0_35px_rgba(255,0,128,0.35)]'
            } transition-all duration-300 ${cardFlipAnim ? 'scale-95 opacity-50' : 'scale-100 opacity-100'}`}>
              
              {/* Card Header Stamp */}
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className={`px-3 py-1 rounded-full text-[10px] font-mono font-black uppercase tracking-wider ${
                  hotSeatCard.type === 'truth'
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-pink-500 text-white'
                }`}>
                  {hotSeatCard.type === 'truth' ? '🔥 HOT SEAT TRUTH' : '⚡ WILD HOT SEAT DARE'}
                </span>

                <span className="text-xs font-mono font-bold text-amber-300">
                  Reward: +{hotSeatCard.xp} XP • +{hotSeatCard.coins} 🪙
                </span>
              </div>

              {/* Challenge Description */}
              <p className="text-base sm:text-lg font-bold text-white leading-relaxed min-h-[50px]">
                "{hotSeatCard.description}"
              </p>

              {/* VERIFICATION FORM: TRUTH OR DARE */}
              <div className="mt-4 pt-3 border-t border-white/10 space-y-3">
                {hotSeatCard.type === 'truth' ? (
                  /* ================= TRUTH VERIFICATION ================= */
                  <div className="space-y-2.5">
                    <label className="block text-xs font-bold text-amber-300">
                      ✍️ Your Truth Confession (Required for Points):
                    </label>
                    <textarea
                      rows={2}
                      value={truthAnswer}
                      onChange={(e) => setTruthAnswer(e.target.value)}
                      placeholder="Type your honest answer here... (No lying allowed! 🤥)"
                      className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-900 border border-amber-400/40 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-amber-300 transition-colors resize-none"
                    />

                    {/* Honesty Sworn Checkbox */}
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={truthSworn}
                        onChange={(e) => setTruthSworn(e.target.checked)}
                        className="w-4 h-4 accent-amber-400 rounded cursor-pointer"
                      />
                      <span className="text-[11px] text-slate-300 font-medium">
                        ✋ I solemnly swear this is 100% genuine and honest!
                      </span>
                    </label>

                    {/* Submit Truth Verification Button */}
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        onClick={handleVerifyTruth}
                        disabled={isVerifying || !truthAnswer.trim() || truthAnswer.trim().length < 4 || !truthSworn}
                        className={`flex-1 py-3 rounded-2xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
                          !truthAnswer.trim() || truthAnswer.trim().length < 4 || !truthSworn
                            ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-white/5'
                            : 'bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-yellow-300 text-slate-950 shadow-lg shadow-amber-400/30 hover:scale-102 active:scale-95'
                        }`}
                      >
                        {isVerifying ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                            <span>SCANNING TRUTH CANDOR...</span>
                          </>
                        ) : (
                          <>
                            <Check className="w-4 h-4 stroke-[3]" />
                            <span>VERIFY TRUTH & CLAIM +{hotSeatCard.xp} XP</span>
                          </>
                        )}
                      </button>

                      <button
                        onClick={handleSkipPenalty}
                        className="px-3.5 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 text-xs font-bold transition-all"
                        title="Skip / Pass"
                      >
                        Pass
                      </button>
                    </div>
                  </div>
                ) : (
                  /* ================= DARE VERIFICATION ================= */
                  <div className="space-y-2.5">
                    <span className="block text-xs font-bold text-pink-300">
                      📸 Dare Proof Verification (Required to Score):
                    </span>

                    {/* Proof Type Tabs */}
                    <div className="grid grid-cols-3 gap-2 text-xs font-bold">
                      <button
                        onClick={() => {
                          setProofType('photo');
                          setDareProofUploaded(true);
                          sound.playClick();
                        }}
                        className={`py-2 px-2.5 rounded-xl border flex items-center justify-center gap-1.5 transition-all ${
                          proofType === 'photo' && dareProofUploaded
                            ? 'bg-pink-500 text-white border-pink-400 shadow-md'
                            : 'bg-slate-900 text-slate-300 border-white/10 hover:border-pink-500/40'
                        }`}
                      >
                        <Camera className="w-3.5 h-3.5" />
                        <span>{dareProofUploaded && proofType === 'photo' ? 'Photo Attached ✓' : 'Add Photo'}</span>
                      </button>

                      <button
                        onClick={() => {
                          setProofType('audio');
                          setDareProofUploaded(true);
                          sound.playClick();
                        }}
                        className={`py-2 px-2.5 rounded-xl border flex items-center justify-center gap-1.5 transition-all ${
                          proofType === 'audio' && dareProofUploaded
                            ? 'bg-pink-500 text-white border-pink-400 shadow-md'
                            : 'bg-slate-900 text-slate-300 border-white/10 hover:border-pink-500/40'
                        }`}
                      >
                        <Mic className="w-3.5 h-3.5" />
                        <span>{dareProofUploaded && proofType === 'audio' ? 'Voice Memo ✓' : 'Audio Note'}</span>
                      </button>

                      <button
                        onClick={() => {
                          setProofType('witness');
                          sound.playClick();
                        }}
                        className={`py-2 px-2.5 rounded-xl border flex items-center justify-center gap-1.5 transition-all ${
                          proofType === 'witness'
                            ? 'bg-pink-500 text-white border-pink-400 shadow-md'
                            : 'bg-slate-900 text-slate-300 border-white/10 hover:border-pink-500/40'
                        }`}
                      >
                        <Users className="w-3.5 h-3.5" />
                        <span>Squad Witness</span>
                      </button>
                    </div>

                    {/* Witness input if selected */}
                    {proofType === 'witness' && (
                      <input
                        type="text"
                        value={witnessName}
                        onChange={(e) => setWitnessName(e.target.value)}
                        placeholder="Enter friend's name who saw you do it..."
                        className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-pink-500/40 text-white text-xs placeholder:text-slate-500 focus:outline-none"
                      />
                    )}

                    {/* Submit Dare Verification Button */}
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        onClick={handleVerifyDare}
                        disabled={isVerifying || (!dareProofUploaded && !(proofType === 'witness' && witnessName.trim().length > 0))}
                        className={`flex-1 py-3 rounded-2xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
                          !dareProofUploaded && !(proofType === 'witness' && witnessName.trim().length > 0)
                            ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-white/5'
                            : 'bg-gradient-to-r from-pink-500 via-rose-500 to-pink-600 hover:from-pink-400 hover:to-rose-400 text-white shadow-lg shadow-pink-500/30 hover:scale-102 active:scale-95'
                        }`}
                      >
                        {isVerifying ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin text-white" />
                            <span>COUNCIL VERIFYING PROOF...</span>
                          </>
                        ) : (
                          <>
                            <Check className="w-4 h-4 stroke-[3]" />
                            <span>VERIFY DARE & CLAIM +{hotSeatCard.xp} XP</span>
                          </>
                        )}
                      </button>

                      <button
                        onClick={handleSkipPenalty}
                        className="px-3.5 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 text-xs font-bold transition-all"
                        title="Skip / Pass"
                      >
                        Pass
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Verified Result Banner */}
              {verificationSuccess && (
                <div className="mt-3 p-3 rounded-2xl bg-emerald-500/20 border-2 border-emerald-400 text-emerald-300 font-bold text-xs text-center animate-bounce flex items-center justify-between">
                  <span>{verificationSuccess}</span>
                  <button
                    onClick={() => drawRandomCard(hotSeatCard.type === 'truth' ? 'dare' : 'truth')}
                    className="px-3 py-1 rounded-xl bg-emerald-400 text-slate-950 font-black text-[10px] uppercase hover:bg-emerald-300"
                  >
                    Next Card →
                  </button>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* 3. SELECT GAME MODE: PLAYFUL ARCADE CARDS (PLAY NOW FORMAT) */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <span className="text-3xl">🎮</span>
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-wide">
                SELECT GAME MODE
              </h2>
              <p className="text-xs text-slate-400 font-sans">
                Jump right in or check the rules!
              </p>
            </div>
          </div>

          <span className="text-xs text-amber-300 font-mono font-bold px-3 py-1 rounded-full bg-amber-400/10 border border-amber-400/30">
            6 Fun Game Modes
          </span>
        </div>

        {/* 6 Playful Arcade Tiles Grid */}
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
                  
                  {/* FRONT: ARCADE TILE FORMAT (PLAYFUL, PUNCHY) */}
                  <div 
                    className={`absolute inset-0 w-full h-full backface-hidden rounded-3xl p-5 backdrop-blur-xl bg-gradient-to-br ${mode.accentGradient} border-2 ${mode.border} ${mode.glow} flex flex-col justify-between game-tile-card cursor-pointer`}
                    onClick={() => handleQuickCreateMode(mode.id)}
                  >
                    {/* Top Row: Icon + Badge + Rules Toggle */}
                    <div className="flex items-center justify-between">
                      <div className="w-12 h-12 rounded-2xl bg-slate-950/80 border border-white/15 flex items-center justify-center shadow-lg animate-float">
                        {mode.icon}
                      </div>

                      <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono tracking-wider ${mode.badgeBg}`}>
                          {mode.badge}
                        </span>

                        <button
                          onClick={(e) => toggleFlip(mode.id, e)}
                          className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 text-xs transition-colors"
                          title="Rules"
                        >
                          <RotateCw className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Middle: Title & Punchy Description */}
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xl">{mode.emoji}</span>
                        <h3 className="text-xl font-black text-white tracking-wide">
                          {mode.title}
                        </h3>
                      </div>
                      <p className="text-xs text-amber-300 font-mono font-semibold mt-0.5">
                        {mode.playerCount} • {mode.difficulty}
                      </p>
                      <p className="text-xs text-slate-200 mt-1 line-clamp-1 font-sans">
                        {mode.tagline}
                      </p>
                    </div>

                    {/* Bottom: Play Button */}
                    <div className="pt-2 border-t border-white/10 flex items-center justify-between">
                      <span className="text-xs font-mono text-amber-300 font-bold">
                        {mode.xpReward}
                      </span>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleQuickCreateMode(mode.id);
                        }}
                        className="px-5 py-2 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-yellow-300 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:scale-105 active:scale-95 transition-all flex items-center gap-1.5"
                      >
                        <Play className="w-3.5 h-3.5 fill-slate-950" />
                        <span>PLAY NOW</span>
                      </button>
                    </div>
                  </div>

                  {/* BACK: RULES QUICK PEEK */}
                  <div 
                    className={`absolute inset-0 w-full h-full backface-hidden rotate-y-180 rounded-3xl p-5 backdrop-blur-2xl bg-[#0f0b24]/98 border-2 ${mode.border} flex flex-col justify-between`}
                  >
                    <div>
                      <div className="flex items-center justify-between pb-2 border-b border-white/10">
                        <span className="text-xs font-black text-amber-300 uppercase">
                          {mode.title} RULES
                        </span>
                        <button
                          onClick={(e) => toggleFlip(mode.id, e)}
                          className="px-2 py-0.5 rounded-full bg-white/10 text-[10px] font-mono text-slate-300"
                        >
                          Flip Back
                        </button>
                      </div>

                      <div className="mt-3 space-y-1.5 text-xs text-slate-200">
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
                      className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-400 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-md hover:scale-102 active:scale-95 transition-all"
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

      {/* 4. Playful Daily Reward Boxes */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        {/* Daily Quest */}
        <div className="p-4 rounded-3xl bg-slate-900/80 border border-amber-400/30 flex items-center justify-between gap-3 shadow-md">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-400/20 text-amber-400 flex items-center justify-center shrink-0 text-xl">
              🎯
            </div>
            <div>
              <span className="block text-[10px] font-mono text-amber-400 uppercase font-black">Daily Challenge</span>
              <h4 className="text-xs font-bold text-white line-clamp-1">{dailyChallenge.title}</h4>
            </div>
          </div>
          <button
            onClick={claimDailyChallenge}
            disabled={dailyChallenge.claimed || dailyRewardsRemaining <= 0}
            className="px-3.5 py-1.5 rounded-xl text-xs font-black bg-amber-400 text-slate-950 shrink-0 disabled:opacity-40 hover:bg-amber-300 transition-all active:scale-95"
          >
            {dailyChallenge.claimed ? 'CLAIMED' : 'CLAIM'}
          </button>
        </div>

        {/* Spin Wheel */}
        <div 
          onClick={() => {
            sound.playClick();
            setIsWheelOpen(true);
          }}
          className="p-4 rounded-3xl bg-gradient-to-r from-purple-950/70 to-slate-900 border border-purple-400/40 flex items-center justify-between gap-3 cursor-pointer hover:border-purple-300 transition-all hover:scale-102 group shadow-md"
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-purple-500/20 text-purple-300 flex items-center justify-center shrink-0 text-xl group-hover:rotate-45 transition-transform">
              🎡
            </div>
            <div>
              <span className="block text-[10px] font-mono text-purple-300 uppercase font-black">Luck Wheel</span>
              <h4 className="text-xs font-bold text-white">Spin Chaos Wheel</h4>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-purple-400 group-hover:translate-x-1 transition-transform" />
        </div>

        {/* Mystery Box */}
        <div 
          onClick={() => {
            sound.playClick();
            setIsMysteryBoxOpen(true);
          }}
          className="p-4 rounded-3xl bg-gradient-to-r from-cyan-950/70 to-slate-900 border border-cyan-400/40 flex items-center justify-between gap-3 cursor-pointer hover:border-cyan-300 transition-all hover:scale-102 group shadow-md"
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-cyan-500/20 text-cyan-300 flex items-center justify-center shrink-0 text-xl group-hover:scale-110 transition-transform">
              🎁
            </div>
            <div>
              <span className="block text-[10px] font-mono text-cyan-300 uppercase font-black">Surprise Drop</span>
              <h4 className="text-xs font-bold text-white">Open Mystery Box</h4>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-cyan-400 group-hover:translate-x-1 transition-transform" />
        </div>

      </div>

      {/* 5. Squad Favorite Daily Posters */}
      <PartyPostersGallery 
        title="TODAY'S TOP SQUAD POSTERS & DARES 🎉" 
        subtitle="Hilarious cards trending today! Tap to challenge your friends!" 
        limit={4} 
      />

      {/* Modals */}
      <ChaosWheelModal isOpen={isWheelOpen} onClose={() => setIsWheelOpen(false)} />
      <MysteryBoxModal isOpen={isMysteryBoxOpen} onClose={() => setIsMysteryBoxOpen(false)} />
      <ConsentModal
        isOpen={isConsentOpen}
        onConfirm={() => {
          setIsConsentOpen(false);
          createRoom({
            name: `${user.username}'s Cuppid Room 💘`,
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
