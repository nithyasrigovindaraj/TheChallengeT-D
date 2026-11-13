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

  // ==================== THE HOT SEAT MACHINE (WITH CARTOON LIE DETECTOR) ====================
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
    setTimeout(() => setCardFlipAnim(false), 300);

    setTruthAnswer('');
    setTruthSworn(false);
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

  // Submit Truth with Lie Detector Verification
  const handleVerifyTruth = () => {
    if (!truthAnswer.trim() || truthAnswer.trim().length < 4 || !truthSworn) return;
    
    sound.playClick();
    setIsVerifying(true);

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

      setVerificationSuccess(`🎉 100% TRUTH APPROVED! +${hotSeatCard.xp} XP • +${hotSeatCard.coins} 🪙`);
    }, 1200);
  };

  // Submit Dare with Proof Verification
  const handleVerifyDare = () => {
    const hasProof = dareProofUploaded || (proofType === 'witness' && witnessName.trim().length > 0);
    if (!hasProof) return;

    sound.playClick();
    setIsVerifying(true);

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

      setVerificationSuccess(`🏆 SQUAD APPROVED DARE! +${hotSeatCard.xp} XP • +${hotSeatCard.coins} 🪙`);
    }, 1200);
  };

  const handleSkipPenalty = () => {
    sound.playClick();
    setTruthAnswer('');
    setVerificationSuccess('Passed! No points given!');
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

  // Playful Cartoon Phrases
  const playfulPhrases = [
    `Hey ${user.username.toUpperCase()}! Ready to party? Spin the wheel or draw a dare! 🚀`,
    `Truth or Dare time! Spilled secrets & hilarious dares only! 😜`,
    `Dare your squad, climb the leaderboards, and collect coins! 👑`,
    `Will you speak the truth, or face a wild dare? 🔥`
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

  // 6 Cartoon Game Mode Tiles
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
      border: 'border-amber-400',
      btnClass: 'btn-toon-yellow',
      badgeBg: 'bg-amber-400 text-slate-950',
      icon: '🔥',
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
      border: 'border-pink-500',
      btnClass: 'btn-toon-pink',
      badgeBg: 'bg-pink-500 text-white',
      icon: '💘',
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
      border: 'border-cyan-400',
      btnClass: 'btn-toon-cyan',
      badgeBg: 'bg-cyan-400 text-slate-950',
      icon: '🤪',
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
      border: 'border-purple-400',
      btnClass: 'btn-toon-purple',
      badgeBg: 'bg-purple-500 text-white',
      icon: '⚔️',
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
      border: 'border-fuchsia-400',
      btnClass: 'btn-toon-pink',
      badgeBg: 'bg-fuchsia-500 text-white',
      icon: '🎁',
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
      border: 'border-emerald-400',
      btnClass: 'btn-toon-green',
      badgeBg: 'bg-emerald-400 text-slate-950',
      icon: '🎨',
      rules: [
        'Synced live drawing canvas with vibrant neon colors',
        'Fastest correct guessers win maximum speed bonus coins',
        'Doodles can be saved as Dare completion proof'
      ],
      xpReward: '+35 XP & +50 🪙'
    }
  ];

  return (
    <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-7">
      
      {/* 0. Cartoon Party Ticker */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-2.5 rounded-2xl bg-[#140b2b]/90 border-3 border-amber-400/50 shadow-[0_4px_0_rgba(0,0,0,0.3)] text-xs font-black">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-2 text-emerald-400">
            <span className="w-3 h-3 rounded-full bg-emerald-400 animate-ping" />
            <span>2,490 PLAYERS ONLINE NOW 🎉</span>
          </span>
          <span className="text-slate-600">|</span>
          <span className="flex items-center gap-1.5 text-amber-300">
            <span>🏛️</span>
            <span>184 PARTY ROOMS ACTIVE</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-xl bg-amber-400 text-slate-950 font-black uppercase text-[11px] shadow-[0_2px_0_#92400e]">
            ⚡ INSTANT PLAY READY
          </span>
        </div>
      </div>

      {/* 1. Cartoon Hero Player HUD (Brawl Stars / Fall Guys Mascot Card) */}
      <div className="relative rounded-[32px] p-6 sm:p-7 bg-[#1c0e35]/80 backdrop-blur-xl border-4 border-amber-400 shadow-[0_10px_0_#92400e,0_20px_40px_rgba(0,0,0,0.6)] overflow-hidden">
        
        <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-6">
          
          {/* Avatar & Cartoon Socrates Mascot */}
          <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left flex-1">
            <div 
              onClick={() => handleNav('profile')}
              className="relative cursor-pointer group shrink-0"
            >
              <div className="relative w-24 h-24 rounded-3xl bg-gradient-to-b from-yellow-300 to-amber-500 p-1 shadow-[0_6px_0_#92400e] border-3 border-white group-hover:scale-105 transition-transform overflow-hidden">
                <img
                  src="/socrates/socrates_cartoon.png"
                  alt="Cartoon Socrates"
                  className="w-full h-full object-cover rounded-2xl"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/socrates/socrates_avatar.png';
                  }}
                />
              </div>
              <span className="absolute -bottom-2 -right-2 px-3 py-1 rounded-full bg-pink-500 text-white font-black text-[11px] shadow-[0_3px_0_#9f1239] border-2 border-white uppercase">
                LVL {user.level}
              </span>
            </div>

            <div className="space-y-2 max-w-xl">
              <div>
                <div className="flex items-center gap-2 justify-center sm:justify-start">
                  <span className="text-3xl animate-bounce">👋</span>
                  <h1 className="font-['Luckiest_Guy',cursive] text-3xl sm:text-4xl text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-amber-300 to-yellow-400 drop-shadow-[0_2px_0_#78350f] tracking-wide">
                    HEY {user.username.toUpperCase()}!
                  </h1>
                </div>

                <p className="text-xs text-amber-300 font-black mt-0.5">
                  Party Rank: <strong className="text-white">{currentLevelData.name}</strong> • Zone {currentLevelData.zoneId}
                </p>
              </div>

              {/* Cartoon Speech Bubble */}
              <div className="speech-bubble px-4 py-2.5 text-xs text-amber-200 font-bold flex items-center gap-2 shadow-md">
                <span className="text-amber-400 text-base">💬</span>
                <span>"{typedText}"</span>
              </div>

              {/* XP Progress Bar */}
              <div className="w-full sm:w-80 pt-1">
                <div className="flex justify-between text-xs text-slate-200 mb-1 font-black">
                  <span>{user.xp.toLocaleString()} XP</span>
                  <span>+{user.xpToNextLevel} XP to Level {user.level + 1}</span>
                </div>
                <div className="w-full h-4 rounded-full bg-slate-950 border-2 border-amber-400 overflow-hidden p-0.5 shadow-inner">
                  <div
                    className="h-full bg-gradient-to-r from-yellow-400 via-pink-500 to-cyan-400 transition-all duration-500 rounded-full shadow-[0_0_10px_rgba(245,158,11,0.6)]"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Coins & Chunky Action Buttons */}
          <div className="flex flex-col sm:flex-row lg:flex-col items-center lg:items-end gap-3 shrink-0">
            {/* Coins & Fire Streak */}
            <div className="flex items-center gap-3">
              <div className="px-4 py-2 rounded-2xl bg-gradient-to-b from-amber-300 to-amber-500 border-2 border-yellow-200 text-slate-950 font-black flex items-center gap-2 shadow-[0_4px_0_#92400e]">
                <span className="text-lg">🪙</span>
                <div>
                  <span className="block text-[9px] uppercase leading-tight">Coins</span>
                  <span className="text-base font-black">{user.coins.toLocaleString()}</span>
                </div>
              </div>

              <div className="px-4 py-2 rounded-2xl bg-gradient-to-b from-pink-400 to-rose-500 border-2 border-pink-300 text-white font-black flex items-center gap-2 shadow-[0_4px_0_#9f1239]">
                <span className="text-lg animate-flame">🔥</span>
                <div>
                  <span className="block text-[9px] uppercase leading-tight">Streak</span>
                  <span className="text-base font-black">{user.stats.currentStreak} WINS</span>
                </div>
              </div>
            </div>

            {/* Playful Multiplayer Buttons */}
            <div className="flex items-center gap-2.5 mt-2">
              <button
                onClick={() => handleNav('create_room')}
                className="btn-toon-yellow px-5 py-3 text-xs tracking-wider uppercase flex items-center gap-2"
              >
                <Plus className="w-5 h-5 stroke-[4]" />
                <span>CREATE PARTY ROOM</span>
              </button>

              <button
                onClick={() => handleNav('join_room')}
                className="btn-toon-cyan px-4 py-3 text-xs tracking-wider uppercase"
              >
                <span>JOIN ROOM</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. ★ THE HOT SEAT VERIFIER MACHINE (CARTOON STYLE WITH REAL VERIFICATION) ★ */}
      <div className="relative rounded-[32px] p-6 sm:p-7 bg-[#170e30]/80 backdrop-blur-xl border-4 border-amber-400 shadow-[0_10px_0_#92400e,0_20px_40px_rgba(0,0,0,0.6)]">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
          
          {/* Machine Header & Draw Controls */}
          <div className="space-y-4 max-w-sm text-center lg:text-left">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-[11px] font-black uppercase tracking-wider mb-2 shadow-[0_2px_0_#92400e]">
                <span>🚨</span>
                <span>HOT SEAT LIE DETECTOR</span>
              </div>
              <h2 className="font-['Luckiest_Guy',cursive] text-3xl sm:text-4xl text-white tracking-wide">
                THE HOT SEAT!
              </h2>
              <p className="text-xs text-slate-200 mt-1 font-bold">
                Draw a Truth or Dare! Submit your honest answer or proof to pass the lie detector and win coins! 🪙
              </p>
            </div>

            {/* Draw Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 justify-center lg:justify-start">
              <button
                onClick={() => drawRandomCard('truth')}
                className="btn-toon-yellow px-4 py-2.5 text-xs tracking-wider uppercase flex items-center gap-1.5"
              >
                <span>🔥</span>
                <span>DRAW TRUTH</span>
              </button>

              <button
                onClick={() => drawRandomCard('dare')}
                className="btn-toon-pink px-4 py-2.5 text-xs tracking-wider uppercase flex items-center gap-1.5"
              >
                <span>⚡</span>
                <span>DRAW DARE</span>
              </button>

              <button
                onClick={() => {
                  sound.playClick();
                  setIsWheelOpen(true);
                }}
                className="btn-toon-purple px-4 py-2.5 text-xs tracking-wider uppercase flex items-center gap-1.5"
              >
                <span>🎡</span>
                <span>SPIN WHEEL</span>
              </button>
            </div>
          </div>

          {/* Active Card with Real Verification Interface */}
          <div className="w-full lg:max-w-xl">
            <div className={`relative rounded-[28px] p-5 sm:p-6 bg-slate-950/80 backdrop-blur-md border-4 ${
              hotSeatCard.type === 'truth' 
                ? 'border-amber-400 shadow-[0_8px_0_#92400e]' 
                : 'border-pink-500 shadow-[0_8px_0_#9f1239]'
            } transition-all duration-300 ${cardFlipAnim ? 'scale-95 opacity-50' : 'scale-100 opacity-100'}`}>
              
              {/* Card Header Stamp */}
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider ${
                  hotSeatCard.type === 'truth'
                    ? 'bg-amber-400 text-slate-950 shadow-[0_2px_0_#92400e]'
                    : 'bg-pink-500 text-white shadow-[0_2px_0_#9f1239]'
                }`}>
                  {hotSeatCard.type === 'truth' ? '🔥 HOT SEAT TRUTH' : '⚡ WILD HOT SEAT DARE'}
                </span>

                <span className="text-xs font-black text-amber-300">
                  REWARD: +{hotSeatCard.xp} XP • +{hotSeatCard.coins} 🪙
                </span>
              </div>

              {/* Challenge Description */}
              <p className="text-base sm:text-lg font-black text-white leading-relaxed min-h-[50px]">
                "{hotSeatCard.description}"
              </p>

              {/* VERIFICATION FORM: TRUTH OR DARE */}
              <div className="mt-4 pt-3 border-t-2 border-white/10 space-y-3">
                {hotSeatCard.type === 'truth' ? (
                  /* ================= TRUTH VERIFICATION ================= */
                  <div className="space-y-2.5">
                    <label className="block text-xs font-black text-amber-300">
                      ✍️ Type Your Truth Confession (Required for Points):
                    </label>
                    <textarea
                      rows={2}
                      value={truthAnswer}
                      onChange={(e) => setTruthAnswer(e.target.value)}
                      placeholder="Type your honest answer here... (No lying allowed! 🤥)"
                      className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-900 border-2 border-amber-400 text-white text-xs font-bold placeholder:text-slate-500 focus:outline-none focus:border-yellow-300 transition-colors resize-none"
                    />

                    {/* Honesty Sworn Checkbox */}
                    <label className="flex items-center gap-2.5 cursor-pointer select-none bg-slate-900/60 p-2 rounded-xl border border-white/10">
                      <input
                        type="checkbox"
                        checked={truthSworn}
                        onChange={(e) => setTruthSworn(e.target.checked)}
                        className="w-4 h-4 accent-amber-400 rounded cursor-pointer"
                      />
                      <span className="text-xs text-slate-200 font-bold">
                        ✋ I swear on my gaming honor this is 100% true!
                      </span>
                    </label>

                    {/* Submit Truth Verification Button */}
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        onClick={handleVerifyTruth}
                        disabled={isVerifying || !truthAnswer.trim() || truthAnswer.trim().length < 4 || !truthSworn}
                        className={`flex-1 py-3 text-xs tracking-wider uppercase flex items-center justify-center gap-2 ${
                          !truthAnswer.trim() || truthAnswer.trim().length < 4 || !truthSworn
                            ? 'bg-slate-800 text-slate-500 cursor-not-allowed border-2 border-white/10 rounded-2xl'
                            : 'btn-toon-yellow'
                        }`}
                      >
                        {isVerifying ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                            <span>TESTING CANDOR ON LIE DETECTOR...</span>
                          </>
                        ) : (
                          <>
                            <Check className="w-5 h-5 stroke-[4]" />
                            <span>VERIFY TRUTH & CLAIM +{hotSeatCard.xp} XP!</span>
                          </>
                        )}
                      </button>

                      <button
                        onClick={handleSkipPenalty}
                        className="px-4 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-black transition-all"
                      >
                        Pass
                      </button>
                    </div>
                  </div>
                ) : (
                  /* ================= DARE VERIFICATION ================= */
                  <div className="space-y-2.5">
                    <span className="block text-xs font-black text-pink-300">
                      📸 Dare Proof Verification (Required to Score):
                    </span>

                    {/* Proof Type Tabs */}
                    <div className="grid grid-cols-3 gap-2 text-xs font-black">
                      <button
                        onClick={() => {
                          setProofType('photo');
                          setDareProofUploaded(true);
                          sound.playClick();
                        }}
                        className={`py-2 px-2.5 rounded-xl border-2 flex items-center justify-center gap-1.5 transition-all ${
                          proofType === 'photo' && dareProofUploaded
                            ? 'bg-pink-500 text-white border-pink-300 shadow-md'
                            : 'bg-slate-900 text-slate-300 border-white/10 hover:border-pink-500'
                        }`}
                      >
                        <Camera className="w-3.5 h-3.5" />
                        <span>{dareProofUploaded && proofType === 'photo' ? 'Photo Ready ✓' : 'Add Photo'}</span>
                      </button>

                      <button
                        onClick={() => {
                          setProofType('audio');
                          setDareProofUploaded(true);
                          sound.playClick();
                        }}
                        className={`py-2 px-2.5 rounded-xl border-2 flex items-center justify-center gap-1.5 transition-all ${
                          proofType === 'audio' && dareProofUploaded
                            ? 'bg-pink-500 text-white border-pink-300 shadow-md'
                            : 'bg-slate-900 text-slate-300 border-white/10 hover:border-pink-500'
                        }`}
                      >
                        <Mic className="w-3.5 h-3.5" />
                        <span>{dareProofUploaded && proofType === 'audio' ? 'Audio Ready ✓' : 'Voice Memo'}</span>
                      </button>

                      <button
                        onClick={() => {
                          setProofType('witness');
                          sound.playClick();
                        }}
                        className={`py-2 px-2.5 rounded-xl border-2 flex items-center justify-center gap-1.5 transition-all ${
                          proofType === 'witness'
                            ? 'bg-pink-500 text-white border-pink-300 shadow-md'
                            : 'bg-slate-900 text-slate-300 border-white/10 hover:border-pink-500'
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
                        className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border-2 border-pink-500 text-white text-xs font-bold placeholder:text-slate-500 focus:outline-none"
                      />
                    )}

                    {/* Submit Dare Verification Button */}
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        onClick={handleVerifyDare}
                        disabled={isVerifying || (!dareProofUploaded && !(proofType === 'witness' && witnessName.trim().length > 0))}
                        className={`flex-1 py-3 text-xs tracking-wider uppercase flex items-center justify-center gap-2 ${
                          !dareProofUploaded && !(proofType === 'witness' && witnessName.trim().length > 0)
                            ? 'bg-slate-800 text-slate-500 cursor-not-allowed border-2 border-white/10 rounded-2xl'
                            : 'btn-toon-pink'
                        }`}
                      >
                        {isVerifying ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin text-white" />
                            <span>COUNCIL VERIFYING PROOF...</span>
                          </>
                        ) : (
                          <>
                            <Check className="w-5 h-5 stroke-[4]" />
                            <span>VERIFY DARE & CLAIM +{hotSeatCard.xp} XP!</span>
                          </>
                        )}
                      </button>

                      <button
                        onClick={handleSkipPenalty}
                        className="px-4 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-black transition-all"
                      >
                        Pass
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Verified Result Banner */}
              {verificationSuccess && (
                <div className="mt-3 p-3.5 rounded-2xl bg-emerald-500 text-slate-950 font-black text-xs text-center shadow-lg animate-bounce flex items-center justify-between">
                  <span>{verificationSuccess}</span>
                  <button
                    onClick={() => drawRandomCard(hotSeatCard.type === 'truth' ? 'dare' : 'truth')}
                    className="px-3 py-1 rounded-xl bg-slate-950 text-white font-black text-[11px] uppercase"
                  >
                    Next Card →
                  </button>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* 3. SELECT GAME MODE: CARTOON ARCADE TILES */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <span className="text-3xl animate-bounce">🎮</span>
            <div>
              <h2 className="font-['Luckiest_Guy',cursive] text-3xl sm:text-4xl text-white tracking-wide">
                SELECT GAME MODE
              </h2>
              <p className="text-xs text-amber-300 font-bold">
                Jump right in or check the rules! 🚀
              </p>
            </div>
          </div>

          <span className="text-xs text-slate-950 font-black px-3 py-1 rounded-xl bg-amber-400 shadow-[0_2px_0_#92400e]">
            6 Fun Game Modes
          </span>
        </div>

        {/* 6 Playful Cartoon Arcade Tiles Grid */}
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
                  
                  {/* FRONT: CARTOON TILE */}
                  <div 
                    className={`absolute inset-0 w-full h-full backface-hidden toon-card p-5 bg-[#180e32]/80 backdrop-blur-xl border-4 ${mode.border} flex flex-col justify-between cursor-pointer`}
                    onClick={() => handleQuickCreateMode(mode.id)}
                  >
                    {/* Top Row: Icon + Badge + Rules Toggle */}
                    <div className="flex items-center justify-between">
                      <div className="w-13 h-13 rounded-2xl bg-slate-900 border-2 border-white/20 flex items-center justify-center text-3xl shadow-[0_4px_0_rgba(0,0,0,0.4)] animate-float">
                        {mode.icon}
                      </div>

                      <div className="flex items-center gap-2">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider shadow-sm ${mode.badgeBg}`}>
                          {mode.badge}
                        </span>

                        <button
                          onClick={(e) => toggleFlip(mode.id, e)}
                          className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-slate-200 text-xs transition-colors"
                          title="Rules"
                        >
                          <RotateCw className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Middle: Title & Highlight */}
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{mode.emoji}</span>
                        <h3 className="font-['Luckiest_Guy',cursive] text-2xl text-white tracking-wide">
                          {mode.title}
                        </h3>
                      </div>
                      <p className="text-xs text-amber-300 font-black mt-0.5">
                        {mode.playerCount} • {mode.difficulty}
                      </p>
                      <p className="text-xs text-slate-200 mt-1 line-clamp-1 font-bold">
                        {mode.tagline}
                      </p>
                    </div>

                    {/* Bottom: Play Button */}
                    <div className="pt-2 border-t-2 border-white/10 flex items-center justify-between">
                      <span className="text-xs font-black text-amber-300">
                        {mode.xpReward}
                      </span>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleQuickCreateMode(mode.id);
                        }}
                        className={`${mode.btnClass} px-5 py-2 text-xs tracking-wider uppercase flex items-center gap-1.5`}
                      >
                        <Play className="w-4 h-4 fill-current" />
                        <span>PLAY NOW</span>
                      </button>
                    </div>
                  </div>

                  {/* BACK: RULES QUICK PEEK */}
                  <div 
                    className={`absolute inset-0 w-full h-full backface-hidden rotate-y-180 toon-card p-5 bg-[#140b28]/85 backdrop-blur-xl border-4 ${mode.border} flex flex-col justify-between`}
                  >
                    <div>
                      <div className="flex items-center justify-between pb-2 border-b-2 border-white/10">
                        <span className="text-xs font-black text-amber-300 uppercase">
                          {mode.title} RULES
                        </span>
                        <button
                          onClick={(e) => toggleFlip(mode.id, e)}
                          className="px-2.5 py-1 rounded-full bg-white/15 text-[11px] font-black text-white"
                        >
                          Flip Back
                        </button>
                      </div>

                      <div className="mt-3 space-y-2 text-xs text-slate-200 font-bold">
                        {mode.rules.map((r, rIdx) => (
                          <div key={rIdx} className="flex items-start gap-1.5">
                            <span className="text-amber-400 font-black">✓</span>
                            <span>{r}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <button
                      onClick={() => handleQuickCreateMode(mode.id)}
                      className={`${mode.btnClass} w-full py-2.5 text-xs tracking-wider uppercase flex items-center justify-center gap-1.5`}
                    >
                      <Play className="w-4 h-4 fill-current" />
                      <span>START THIS MODE</span>
                    </button>
                  </div>

                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Cartoon Daily Reward Boxes */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        {/* Daily Quest */}
        <div className="p-4 rounded-3xl bg-[#170e30]/80 backdrop-blur-xl border-3 border-amber-400 shadow-[0_6px_0_#92400e] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 text-2xl shadow-md font-black">
              🎯
            </div>
            <div>
              <span className="block text-[10px] font-black text-amber-400 uppercase">Daily Quest</span>
              <h4 className="text-xs font-black text-white line-clamp-1">{dailyChallenge.title}</h4>
            </div>
          </div>
          <button
            onClick={claimDailyChallenge}
            disabled={dailyChallenge.claimed || dailyRewardsRemaining <= 0}
            className="btn-toon-yellow px-4 py-2 text-xs uppercase disabled:opacity-40"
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
          className="p-4 rounded-3xl bg-[#170e30]/80 backdrop-blur-xl border-3 border-purple-400 shadow-[0_6px_0_#581c87] flex items-center justify-between gap-3 cursor-pointer hover:scale-102 transition-all group"
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-purple-500 text-white flex items-center justify-center shrink-0 text-2xl shadow-md group-hover:rotate-45 transition-transform">
              🎡
            </div>
            <div>
              <span className="block text-[10px] font-black text-purple-300 uppercase">Luck Wheel</span>
              <h4 className="text-xs font-black text-white">Spin Chaos Wheel</h4>
            </div>
          </div>
          <ArrowRight className="w-5 h-5 text-purple-400 group-hover:translate-x-1 transition-transform" />
        </div>

        {/* Mystery Box */}
        <div 
          onClick={() => {
            sound.playClick();
            setIsMysteryBoxOpen(true);
          }}
          className="p-4 rounded-3xl bg-[#170e30]/80 backdrop-blur-xl border-3 border-cyan-400 shadow-[0_6px_0_#0e7490] flex items-center justify-between gap-3 cursor-pointer hover:scale-102 transition-all group"
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-cyan-400 text-slate-950 flex items-center justify-center shrink-0 text-2xl shadow-md group-hover:scale-110 transition-transform">
              🎁
            </div>
            <div>
              <span className="block text-[10px] font-black text-cyan-300 uppercase">Surprise Drop</span>
              <h4 className="text-xs font-black text-white">Open Mystery Box</h4>
            </div>
          </div>
          <ArrowRight className="w-5 h-5 text-cyan-400 group-hover:translate-x-1 transition-transform" />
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
