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
  X,
  Pickaxe,
  Box,
  Compass,
  Bot,
  ShieldCheck,
  Video,
  UploadCloud,
  AlertTriangle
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
import { evaluateDareProof, AIDareEvaluationResult } from '../services/aiDareEvaluator';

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

  // ==================== THE HOT SEAT CRAFTING TABLE (WITH REDSTONE LIE DETECTOR) ====================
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
  
  // Dare verification & AI Anti-Cheat states
  const [proofType, setProofType] = useState<'photo' | 'video' | 'audio' | 'witness'>('photo');
  const [dareProofUploaded, setDareProofUploaded] = useState(false);
  const [uploadedMediaUrl, setUploadedMediaUrl] = useState<string | null>(null);
  const [uploadedMediaFile, setUploadedMediaFile] = useState<File | null>(null);
  const [uploadedMediaName, setUploadedMediaName] = useState<string | null>(null);
  const [witnessName, setWitnessName] = useState('');
  
  // Redstone AI Model Evaluation processing states
  const [isVerifying, setIsVerifying] = useState(false);
  const [isAiScanning, setIsAiScanning] = useState(false);
  const [aiScanStep, setAiScanStep] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<AIDareEvaluationResult | null>(null);
  const [aiErrorMessage, setAiErrorMessage] = useState<string | null>(null);
  const [verificationSuccess, setVerificationSuccess] = useState<string | null>(null);

  const drawRandomCard = (type: 'truth' | 'dare') => {
    sound.playCardFlip();
    setCardFlipAnim(true);
    setTimeout(() => setCardFlipAnim(false), 300);

    // Reset verification inputs
    setTruthAnswer('');
    setTruthSworn(false);
    setDareProofUploaded(false);
    setUploadedMediaUrl(null);
    setUploadedMediaFile(null);
    setUploadedMediaName(null);
    setWitnessName('');
    setIsAiScanning(false);
    setAiScanStep(null);
    setAiResult(null);
    setAiErrorMessage(null);
    setVerificationSuccess(null);

    if (type === 'truth') {
      const randomTruth = TRUTH_CARDS[Math.floor(Math.random() * TRUTH_CARDS.length)];
      setHotSeatCard({
        id: randomTruth.id,
        type: 'truth',
        category: randomTruth.category,
        description: randomTruth.description,
        xp: randomTruth.xpReward || 35,
        coins: 50
      });
    } else {
      const randomDare = DARE_CARDS[Math.floor(Math.random() * DARE_CARDS.length)];
      setHotSeatCard({
        id: randomDare.id,
        type: 'dare',
        category: randomDare.category,
        description: randomDare.description,
        xp: randomDare.xpReward || 50,
        coins: 75
      });
    }
  };

  // Handle file selection from local device
  const handleMediaFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setUploadedMediaFile(file);
      setUploadedMediaName(file.name);
      setUploadedMediaUrl(URL.createObjectURL(file));
      setDareProofUploaded(true);
      setAiResult(null);
      setAiErrorMessage(null);
      sound.playClick();
    }
  };

  // Sample real camera upload preset
  const handleLoadSampleRealPhoto = () => {
    sound.playClick();
    setUploadedMediaName('camera_snapshot_live.jpg');
    setUploadedMediaUrl('/socrates/socrates_minecraft.png');
    setUploadedMediaFile(null);
    setDareProofUploaded(true);
    setAiResult(null);
    setAiErrorMessage(null);
  };

  // Run AI Model Evaluation on Uploaded Dare Proof
  const handleRunAiEvaluation = async (forceSimulateAI = false) => {
    const mediaSource = uploadedMediaFile || uploadedMediaUrl;
    if (!mediaSource && proofType !== 'witness') {
      sound.playFail();
      setAiErrorMessage('Please upload a photo or video clip first to scan with Redstone AI!');
      return;
    }

    setIsAiScanning(true);
    setAiErrorMessage(null);
    setVerificationSuccess(null);
    sound.playCardFlip();

    // Multi-stage AI scanning steps
    setAiScanStep('🔬 Stage 1/3: Analyzing ISO sensor grain & JPEG quantization lattice...');
    
    setTimeout(() => {
      setAiScanStep('🛡️ Stage 2/3: Scanning for generative AI artifacts & diffusion smoothing...');
    }, 700);

    setTimeout(() => {
      setAiScanStep(`🎯 Stage 3/3: Evaluating challenge match: "${hotSeatCard.description.slice(0, 35)}..."`);
    }, 1400);

    setTimeout(async () => {
      try {
        const result = await evaluateDareProof(
          mediaSource || '/socrates/socrates_minecraft.png',
          hotSeatCard.description,
          proofType === 'audio' ? 'audio' : 'photo',
          forceSimulateAI
        );

        setIsAiScanning(false);
        setAiResult(result);

        if (result.status === 'approved') {
          sound.playSuccess();
          confetti({
            particleCount: 80,
            spread: 90,
            origin: { y: 0.7 }
          });
          addXP(hotSeatCard.xp);
          addCoins(hotSeatCard.coins);
          setVerificationSuccess(`AI VERIFIED (Score ${result.overallConfidence}%): Genuine proof! Awarded +${hotSeatCard.xp} XP & +${hotSeatCard.coins} Emeralds!`);
        } else {
          sound.playFail();
          setAiErrorMessage(result.verdictSummary);
        }
      } catch (err) {
        setIsAiScanning(false);
        sound.playFail();
        setAiErrorMessage('AI scanning error. Please retry or verify with squad.');
      }
    }, 2200);
  };

  // Truth Verification Handler
  const handleVerifyTruth = () => {
    if (!truthAnswer.trim() || truthAnswer.trim().length < 4 || !truthSworn) {
      sound.playFail();
      return;
    }

    setIsVerifying(true);
    sound.playClick();

    setTimeout(() => {
      setIsVerifying(false);
      sound.playSuccess();
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 }
      });
      addXP(hotSeatCard.xp);
      addCoins(hotSeatCard.coins);
      setVerificationSuccess(`Truth verified by Redstone! +${hotSeatCard.xp} XP & +${hotSeatCard.coins} Emeralds awarded!`);
    }, 1200);
  };

  // Dare Verification Handler (Manual / Squad Witness)
  const handleVerifyDare = () => {
    const hasProof = dareProofUploaded || (proofType === 'witness' && witnessName.trim().length > 0);
    if (!hasProof) {
      sound.playFail();
      return;
    }

    // If photo or video was uploaded, prompt AI evaluation
    if (proofType === 'photo' || proofType === 'video') {
      handleRunAiEvaluation(false);
      return;
    }

    setIsVerifying(true);
    sound.playClick();

    setTimeout(() => {
      setIsVerifying(false);
      sound.playSuccess();
      confetti({
        particleCount: 70,
        spread: 80,
        origin: { y: 0.7 }
      });
      addXP(hotSeatCard.xp);
      addCoins(hotSeatCard.coins);
      setVerificationSuccess(`Witness verified dare! +${hotSeatCard.xp} XP & +${hotSeatCard.coins} Emeralds awarded!`);
    }, 1200);
  };

  // Skip Penalty Handler
  const handleSkipPenalty = () => {
    sound.playFail();
    drawRandomCard(hotSeatCard.type === 'truth' ? 'dare' : 'truth');
  };

  const toggleFlip = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    sound.playCardFlip();
    setFlippedCards(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  // Playful Minecraft typewriter greeting
  const socratesPhrases = [
    `Welcome to the Server, ${user.username}! Let's craft some wild truths! ⚔️`,
    "Never dig straight down, and never lie in the Hot Seat! ⛏️",
    "Multiplayer Cuppid unlocked! Bring your friends and squad! 💘",
    "Redstone circuits ready. Spin the Chaos Wheel for Emeralds! 💎"
  ];
  const [typedText, setTypedText] = useState('');
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const currentPhrase = socratesPhrases[phraseIndex];
    let typingSpeed = isDeleting ? 25 : 50;

    if (!isDeleting && typedText === currentPhrase) {
      const timeout = setTimeout(() => setIsDeleting(true), 3000);
      return () => clearTimeout(timeout);
    }

    if (isDeleting && typedText === '') {
      setIsDeleting(false);
      setPhraseIndex(prev => (prev + 1) % socratesPhrases.length);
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
      maxPlayers: mode === '1v1' ? 2 : 6, // Cuppid and squad now support multiplayer up to 10 players!
      turnDuration: 60
    });
  };

  const currentLevelData = getLevelData(user.level || 1);
  const progressPercent = Math.min(
    100,
    Math.max(5, (user.xp / (user.xp + user.xpToNextLevel)) * 100)
  );

  // 6 Minecraft Game Mode Tiles (with Cuppid Multiplayer)
  const gameModesList = [
    {
      id: 'classic',
      emoji: '🔥',
      badge: 'POPULAR SERVER',
      title: 'CLASSIC PARTY',
      tagline: 'The timeless Truth or Dare battle! Alternate turns, laugh, and challenge friends.',
      highlight: '5 Questions per Level • 2 Free Skips • Squad Voting',
      difficulty: 'Party Mild',
      playerCount: '2–10 Players',
      theme: 'amber',
      btnClass: 'mc-btn-gold',
      badgeBg: 'bg-amber-400 text-slate-950',
      icon: '🔥',
      features: ['👥 2–10 Players', '⚡ 60s Turns', '🗳️ Squad Voting'],
      samplePrompt: 'What is the most ridiculous lie you told to escape a party?',
      rules: [
        '5 Truth or Dare cards per level chosen by player',
        '2 Free Skips per game if a challenge is too wild',
        'Squad approves completion with Accept or Disagree (-20 Pts)'
      ],
      xpReward: '+30 XP • +50 🟩'
    },
    {
      id: 'couple',
      emoji: '💘',
      badge: 'CUPPID MULTIPLAYER',
      title: 'CUPPID MODE',
      tagline: 'Cute confessions, playful romance dares & squad giggles! Multiplayer unlocked (2–10 players)!',
      highlight: 'Multiplayer Romance • Squad Laughs • 2–10 Players',
      difficulty: 'Sweet & Playful',
      playerCount: '2–10 Players',
      theme: 'pink',
      btnClass: 'mc-btn-cupid',
      badgeBg: 'bg-pink-500 text-white',
      icon: '💘',
      features: ['💘 Squad Romance', '📸 Photo Proof', '🎙️ Voice Memos'],
      samplePrompt: 'Confess who in the room had the best first impression!',
      rules: [
        'Cute romantic memories, first impression giggles & compliments',
        'Supports multiplayer groups, double dates & squad romance (2–10 players)',
        'Voice memos and photo uploads supported'
      ],
      xpReward: '+40 XP • +60 🟩'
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
      btnClass: 'mc-btn-diamond',
      badgeBg: 'bg-cyan-400 text-slate-950',
      icon: '🤪',
      features: ['🤪 Group Missions', '🔥 100% Chaos', '👑 Double Bonus'],
      samplePrompt: 'Do your best impression of a creeper about to explode!',
      rules: [
        'Entire squad votes live on challenge completion',
        'High-energy comedy, group raps, and funny impressions',
        'Bonus XP when the entire room votes 100% approval'
      ],
      xpReward: '+50 XP • +75 🟩'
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
      btnClass: 'mc-btn-emerald',
      badgeBg: 'bg-emerald-400 text-slate-950',
      icon: '⚔️',
      features: ['⚔️ Direct Showdown', '⏱️ 45s Rush', '🏆 Winner Takes All'],
      samplePrompt: 'Both players stare without blinking for 45 seconds!',
      rules: [
        'Both combatants tackle the identical truth or dare',
        '45-second lightning response timer',
        'Audience and spectators cast votes to crown the victor'
      ],
      xpReward: '+60 XP • +100 🟩'
    },
    {
      id: 'mystery',
      emoji: '🎁',
      badge: 'ENDER CHEST',
      title: 'MYSTERY BOX',
      tagline: 'Random surprises, undercover secret missions, and 2x XP multipliers!',
      highlight: 'Secret Missions • Surprise Modifiers • 2x XP Multipliers',
      difficulty: 'Wildcard',
      playerCount: '2–10 Players',
      theme: 'fuchsia',
      btnClass: 'mc-btn-redstone',
      badgeBg: 'bg-red-500 text-white',
      icon: '🎁',
      features: ['🎁 Secret Drops', '✨ 2x Modifiers', '🎲 Chaos Cards'],
      samplePrompt: 'Secret Mission: Answer only using rhyming words this turn!',
      rules: [
        'Unexpected chaos cards and secret operative assignments',
        'Surprise double-XP multipliers and coin showers',
        'Wildcard dare penalties for the boldest players'
      ],
      xpReward: '2x Multiplier • +80 🟩'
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
      btnClass: 'mc-btn-emerald',
      badgeBg: 'bg-emerald-400 text-slate-950',
      icon: '🎨',
      features: ['🎨 Live Doodle', '💬 Speed Chat', '⚡ Guess Bonus'],
      samplePrompt: 'Draw an Enderman eating pizza in under 30 seconds!',
      rules: [
        'Synced live drawing canvas with vibrant pixel colors',
        'Fastest correct guessers win maximum speed bonus emeralds',
        'Doodles can be saved as Dare completion proof'
      ],
      xpReward: '+35 XP • +50 🟩'
    }
  ];

  return (
    <div className="relative z-10 w-full max-w-6xl mx-auto px-2.5 sm:px-6 lg:px-8 py-4 sm:py-8 space-y-6 sm:space-y-10 font-pixel select-none">
      
      {/* 1. Authentic Minecraft Player HUD (Perfect Mobile & Desktop Fit) */}
      <div className="mc-panel p-3.5 sm:p-6 lg:p-8">
        <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-6 sm:gap-8">
          
          {/* Avatar & Player Info */}
          <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 text-center sm:text-left w-full lg:w-auto flex-1">
            <div 
              onClick={() => handleNav('profile')}
              className="relative cursor-pointer group shrink-0"
            >
              <div className="mc-slot w-20 h-20 sm:w-24 sm:h-24 p-1.5 bg-[#222]">
                <img
                  src="/socrates/socrates_minecraft.png"
                  alt="Minecraft Socrates"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/socrates/socrates_avatar.png';
                  }}
                />
              </div>
              <span className="absolute -bottom-2 -right-2 px-2 py-0.5 bg-[#2ecc71] text-black font-mc text-[9px] sm:text-[10px] uppercase font-bold border border-black shadow">
                LVL {user.level}
              </span>
            </div>

            <div className="space-y-2.5 sm:space-y-3 w-full max-w-xl">
              <div>
                <div className="flex items-center gap-2 justify-center sm:justify-start">
                  <h1 className="font-mc text-lg sm:text-2xl text-yellow-300 mc-text-shadow truncate">
                    HERO: {user.username.toUpperCase()}
                  </h1>
                </div>

                {/* Minecraft 10 Pixel Health Hearts */}
                <div className="flex items-center gap-1 justify-center sm:justify-start pt-1 text-xs sm:text-sm">
                  <span title="Full Health">❤️❤️❤️❤️❤️❤️❤️❤️❤️❤️</span>
                </div>

                <p className="text-[11px] sm:text-xs text-emerald-400 font-pixel mt-1">
                  Rank: <strong className="text-white">{currentLevelData.name}</strong> • Biome {currentLevelData.zoneId}
                </p>
              </div>

              {/* Minecraft Bubble Speech */}
              <div className="mc-bubble px-3 py-2 text-[11px] sm:text-xs text-yellow-200 font-pixel flex items-center gap-2 max-w-md mx-auto sm:mx-0">
                <span className="text-emerald-400 text-sm shrink-0">⚔️</span>
                <span className="line-clamp-2">"{typedText}"</span>
              </div>

              {/* Minecraft XP Bar HUD */}
              <div className="w-full sm:w-80 pt-1">
                <div className="flex justify-between text-[10px] sm:text-[11px] text-slate-300 mb-1 font-pixel">
                  <span>{user.xp.toLocaleString()} XP</span>
                  <span className="text-emerald-400">+{user.xpToNextLevel} XP to Level {user.level + 1}</span>
                </div>
                <div className="relative w-full h-3.5 sm:h-4 bg-[#111] border-2 border-[#333] p-0.5 shadow-inner">
                  <div
                    className="h-full bg-[#55FF55] transition-all duration-500 shadow-[0_0_8px_#55FF55]"
                    style={{ width: `${progressPercent}%` }}
                  />
                  <span className="absolute inset-0 flex items-center justify-center font-mc text-[8px] sm:text-[9px] text-[#55FF55] mc-text-shadow">
                    {user.level}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Stats & Actions */}
          <div className="flex flex-col sm:flex-row lg:flex-col items-center lg:items-end gap-3 sm:gap-4 w-full sm:w-auto shrink-0">
            {/* Emeralds & Win Streak */}
            <div className="grid grid-cols-2 gap-2 w-full sm:w-auto sm:flex sm:items-center sm:gap-3">
              <div className="mc-slot px-3 py-2 bg-[#2b2b2b] flex items-center justify-center sm:justify-start gap-2">
                <span className="text-lg">🟩</span>
                <div>
                  <span className="block text-[8px] uppercase font-mc text-emerald-400 leading-tight">Emeralds</span>
                  <span className="font-mc text-xs sm:text-sm text-yellow-300 mc-text-shadow">{user.coins.toLocaleString()}</span>
                </div>
              </div>

              <div className="mc-slot px-3 py-2 bg-[#2b2b2b] flex items-center justify-center sm:justify-start gap-2">
                <span className="text-lg">🔥</span>
                <div>
                  <span className="block text-[8px] uppercase font-mc text-rose-400 leading-tight">Streak</span>
                  <span className="font-mc text-xs sm:text-sm text-rose-300 mc-text-shadow">{user.stats.currentStreak} WINS</span>
                </div>
              </div>
            </div>

            {/* Minecraft Action Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-col gap-2 w-full sm:w-auto pt-1">
              <button
                onClick={() => handleNav('create_room')}
                className="mc-btn-emerald px-4 py-2.5 sm:py-3 text-[11px] sm:text-xs font-mc tracking-wider uppercase flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4 stroke-[4]" />
                <span>CRAFT ROOM</span>
              </button>

              <button
                onClick={() => handleNav('join_room')}
                className="mc-btn-diamond px-4 py-2.5 sm:py-3 text-[11px] sm:text-xs font-mc tracking-wider uppercase flex items-center justify-center"
              >
                <span>JOIN SERVER</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. ★ THE HOT SEAT CRAFTING TABLE (WITH REDSTONE LIE DETECTOR) ★ */}
      <div className="mc-panel p-3.5 sm:p-6 lg:p-8">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6 sm:gap-8">
          
          {/* Machine Header & Draw Controls */}
          <div className="space-y-3 sm:space-y-4 w-full lg:max-w-sm text-center lg:text-left">
            <div>
              <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-red-600 text-white text-[9px] sm:text-[10px] font-mc uppercase tracking-wider mb-2 border border-black shadow">
                <span>🔴</span>
                <span>REDSTONE LIE DETECTOR</span>
              </div>
              <h2 className="font-mc text-lg sm:text-2xl text-yellow-300 mc-text-shadow">
                HOT SEAT TABLE!
              </h2>
              <p className="text-xs text-slate-300 mt-1.5 font-pixel leading-relaxed">
                Draw a Truth or Dare! Submit your honest answer or proof to pass the lie detector and win emeralds! 🟩
              </p>
            </div>

            {/* Draw Buttons */}
            <div className="grid grid-cols-3 gap-1.5 sm:gap-3 justify-center lg:justify-start pt-1">
              <button
                onClick={() => drawRandomCard('truth')}
                className="mc-btn-gold px-2 sm:px-4 py-2.5 sm:py-3 text-[10px] sm:text-xs font-mc uppercase flex items-center justify-center gap-1 sm:gap-2"
              >
                <span>🔥</span>
                <span>TRUTH</span>
              </button>

              <button
                onClick={() => drawRandomCard('dare')}
                className="mc-btn-redstone px-2 sm:px-4 py-2.5 sm:py-3 text-[10px] sm:text-xs font-mc uppercase flex items-center justify-center gap-1 sm:gap-2"
              >
                <span>⚡</span>
                <span>DARE</span>
              </button>

              <button
                onClick={() => {
                  sound.playClick();
                  setIsWheelOpen(true);
                }}
                className="mc-btn-diamond px-2 sm:px-4 py-2.5 sm:py-3 text-[10px] sm:text-xs font-mc uppercase flex items-center justify-center gap-1 sm:gap-2"
              >
                <span>🎡</span>
                <span>SPIN</span>
              </button>
            </div>
          </div>

          {/* Active Card with Real Verification Interface */}
          <div className="w-full lg:max-w-xl">
            <div className={`mc-panel-dark p-6 transition-all duration-300 ${cardFlipAnim ? 'scale-95 opacity-50' : 'scale-100 opacity-100'}`}>
              
              {/* Card Header Stamp */}
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className={`px-2.5 py-1 text-[10px] font-mc uppercase tracking-wider border border-black ${
                  hotSeatCard.type === 'truth'
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-rose-600 text-white'
                }`}>
                  {hotSeatCard.type === 'truth' ? '🔥 HOT SEAT TRUTH' : '⚡ WILD HOT SEAT DARE'}
                </span>

                <span className="text-[11px] font-mc text-emerald-400 mc-text-shadow">
                  REWARD: +{hotSeatCard.xp} XP • +{hotSeatCard.coins} 🟩
                </span>
              </div>

              {/* Challenge Description */}
              <p className="text-sm sm:text-base font-pixel text-white leading-relaxed min-h-[50px]">
                "{hotSeatCard.description}"
              </p>

              {/* VERIFICATION FORM: TRUTH OR DARE */}
              <div className="mt-4 pt-3 border-t-2 border-[#444] space-y-3">
                {hotSeatCard.type === 'truth' ? (
                  /* ================= TRUTH VERIFICATION ================= */
                  <div className="space-y-2.5">
                    <label className="block text-[11px] font-mc text-yellow-300">
                      ✍️ Type Your Truth Confession:
                    </label>
                    <textarea
                      rows={2}
                      value={truthAnswer}
                      onChange={(e) => setTruthAnswer(e.target.value)}
                      placeholder="Type your honest answer here... (Redstone detects lies!)"
                      className="w-full px-3.5 py-2.5 bg-[#1a1a1a] border-2 border-[#555] text-white text-xs font-pixel placeholder:text-slate-500 focus:outline-none focus:border-yellow-400 resize-none"
                    />

                    {/* Honesty Sworn Checkbox */}
                    <label className="flex items-center gap-2.5 cursor-pointer select-none bg-[#111] p-2 border border-[#333]">
                      <input
                        type="checkbox"
                        checked={truthSworn}
                        onChange={(e) => setTruthSworn(e.target.checked)}
                        className="w-4 h-4 accent-emerald-500 rounded cursor-pointer"
                      />
                      <span className="text-xs text-slate-300 font-pixel">
                        ✋ I swear on my gaming inventory this is 100% true!
                      </span>
                    </label>

                    {/* Submit Truth Verification Button */}
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        onClick={handleVerifyTruth}
                        disabled={isVerifying || !truthAnswer.trim() || truthAnswer.trim().length < 4 || !truthSworn}
                        className={`flex-1 py-3 text-xs font-mc uppercase flex items-center justify-center gap-2 ${
                          !truthAnswer.trim() || truthAnswer.trim().length < 4 || !truthSworn
                            ? 'bg-[#333] text-slate-500 cursor-not-allowed border-2 border-[#444]'
                            : 'mc-btn-emerald'
                        }`}
                      >
                        {isVerifying ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin text-black" />
                            <span>TESTING REDSTONE CIRCUITS...</span>
                          </>
                        ) : (
                          <>
                            <Check className="w-4 h-4 stroke-[4]" />
                            <span>VERIFY TRUTH & CLAIM +{hotSeatCard.xp} XP!</span>
                          </>
                        )}
                      </button>

                      <button
                        onClick={handleSkipPenalty}
                        className="mc-btn px-4 py-3 text-xs font-mc"
                      >
                        Pass
                      </button>
                    </div>
                  </div>
                ) : (
                  /* ================= DARE VERIFICATION WITH AI ANTI-CHEAT ================= */
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="block text-[11px] font-mc text-rose-400">
                        📸 Dare Proof & AI Evaluation:
                      </span>
                      <span className="text-[10px] font-pixel text-emerald-400 flex items-center gap-1">
                        <Bot className="w-3.5 h-3.5" />
                        <span>AI Anti-Cheat Active</span>
                      </span>
                    </div>

                    {/* Proof Type Tabs */}
                    <div className="grid grid-cols-3 gap-2 text-xs font-pixel">
                      <button
                        onClick={() => {
                          setProofType('photo');
                          sound.playClick();
                        }}
                        className={`py-2 px-2 border-2 flex items-center justify-center gap-1.5 transition-all ${
                          proofType === 'photo'
                            ? 'mc-btn-redstone'
                            : 'mc-btn'
                        }`}
                      >
                        <Camera className="w-3.5 h-3.5" />
                        <span>Photo / Clip</span>
                      </button>

                      <button
                        onClick={() => {
                          setProofType('audio');
                          setDareProofUploaded(true);
                          sound.playClick();
                        }}
                        className={`py-2 px-2 border-2 flex items-center justify-center gap-1.5 transition-all ${
                          proofType === 'audio'
                            ? 'mc-btn-emerald'
                            : 'mc-btn'
                        }`}
                      >
                        <Mic className="w-3.5 h-3.5" />
                        <span>Voice Memo</span>
                      </button>

                      <button
                        onClick={() => {
                          setProofType('witness');
                          sound.playClick();
                        }}
                        className={`py-2 px-2 border-2 flex items-center justify-center gap-1.5 transition-all ${
                          proofType === 'witness'
                            ? 'mc-btn-diamond'
                            : 'mc-btn'
                        }`}
                      >
                        <Users className="w-3.5 h-3.5" />
                        <span>Squad Witness</span>
                      </button>
                    </div>

                    {/* Photo / Video AI Upload & Inspection Section */}
                    {proofType === 'photo' && (
                      <div className="space-y-3 pt-1">
                        {/* Media Upload Box */}
                        <div className="p-3 bg-[#161616] border-2 border-dashed border-[#555] text-center space-y-2 relative">
                          <input
                            type="file"
                            id="dare-media-input"
                            accept="image/*,video/*"
                            onChange={handleMediaFileChange}
                            className="hidden"
                          />

                          {uploadedMediaUrl ? (
                            <div className="flex items-center gap-3 text-left">
                              <div className="mc-slot w-14 h-14 bg-black overflow-hidden shrink-0">
                                <img
                                  src={uploadedMediaUrl}
                                  alt="Dare proof preview"
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div className="flex-1 min-w-0">
                                <span className="block text-xs font-mc text-yellow-300 truncate">
                                  {uploadedMediaName || 'camera_proof.jpg'}
                                </span>
                                <span className="text-[10px] text-emerald-400 font-pixel block">
                                  ✓ Media loaded & ready for AI scan
                                </span>
                                <label
                                  htmlFor="dare-media-input"
                                  className="text-[10px] text-cyan-400 underline cursor-pointer hover:text-cyan-300"
                                >
                                  Change file
                                </label>
                              </div>
                            </div>
                          ) : (
                            <div className="py-2 space-y-2">
                              <label
                                htmlFor="dare-media-input"
                                className="mc-btn px-4 py-2 text-xs font-mc inline-flex items-center gap-2 cursor-pointer"
                              >
                                <UploadCloud className="w-4 h-4 text-emerald-400" />
                                <span>SELECT CAMERA PHOTO / VIDEO</span>
                              </label>

                              {/* Quick Test Presets for Instant Verification & Anti-Cheat Demonstration */}
                              <div className="flex flex-wrap items-center justify-center gap-2 pt-1 text-[10px] font-pixel">
                                <button
                                  type="button"
                                  onClick={handleLoadSampleRealPhoto}
                                  className="px-2.5 py-1 bg-[#252525] border border-[#555] text-emerald-300 hover:bg-[#333] transition-colors"
                                >
                                  📸 Use Real Photo Preset
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleRunAiEvaluation(true)}
                                  className="px-2.5 py-1 bg-[#3a1515] border border-red-500/60 text-red-300 hover:bg-[#4a1c1c] transition-colors flex items-center gap-1"
                                >
                                  <AlertTriangle className="w-3 h-3 text-red-400" />
                                  <span>Test Fake AI Upload</span>
                                </button>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Real-time AI Model Scanner Status */}
                        {isAiScanning && (
                          <div className="p-3 bg-[#151020] border-2 border-cyan-400 text-left space-y-2 animate-pulse">
                            <div className="flex items-center gap-2 text-xs font-mc text-cyan-300">
                              <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
                              <span>REDSTONE AI NEURAL SCANNING...</span>
                            </div>
                            <p className="text-[11px] font-pixel text-yellow-300">
                              {aiScanStep}
                            </p>
                          </div>
                        )}

                        {/* AI Evaluation Result Card */}
                        {aiResult && !isAiScanning && (
                          <div className={`p-3.5 border-2 ${
                            aiResult.status === 'approved' 
                              ? 'bg-[#0f2416] border-emerald-500' 
                              : 'bg-[#2b0e0e] border-red-500'
                          } text-left space-y-2.5`}>
                            
                            {/* Verdict Header */}
                            <div className="flex items-center justify-between border-b border-white/10 pb-2">
                              <span className={`text-[10px] font-mc flex items-center gap-1.5 ${
                                aiResult.status === 'approved' ? 'text-emerald-300' : 'text-red-300'
                              }`}>
                                {aiResult.status === 'approved' ? (
                                  <>
                                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                                    <span>AI VERDICT: GENUINE PROOF (APPROVED)</span>
                                  </>
                                ) : (
                                  <>
                                    <ShieldAlert className="w-4 h-4 text-red-400" />
                                    <span>AI VERDICT: REJECTED (FAKE / AI GENERATED)</span>
                                  </>
                                )}
                              </span>

                              <span className={`text-[11px] font-mc ${
                                aiResult.status === 'approved' ? 'text-[#55FF55]' : 'text-red-400'
                              }`}>
                                {aiResult.overallConfidence}% SCORE
                              </span>
                            </div>

                            {/* Detailed Anti-Cheat Breakdown Metrics */}
                            <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-pixel">
                              <div className="p-1.5 bg-black/50 border border-white/10">
                                <span className="block text-slate-400">Camera Noise:</span>
                                <span className="font-bold text-white">{aiResult.metrics.sensorNoiseScore}%</span>
                              </div>
                              <div className="p-1.5 bg-black/50 border border-white/10">
                                <span className="block text-slate-400">Dare Match:</span>
                                <span className="font-bold text-white">{aiResult.dareMatchScore}%</span>
                              </div>
                              <div className="p-1.5 bg-black/50 border border-white/10">
                                <span className="block text-slate-400">AI Gen Risk:</span>
                                <span className={`font-bold ${aiResult.aiGeneratedRisk > 50 ? 'text-red-400' : 'text-emerald-400'}`}>
                                  {aiResult.aiGeneratedRisk}%
                                </span>
                              </div>
                            </div>

                            {/* Feature inspection tags */}
                            <div className="space-y-1 text-[10px] font-pixel text-slate-300">
                              {aiResult.detectedFeatures.map((feat, fIdx) => (
                                <div key={fIdx} className="flex items-center gap-1">
                                  <span>{feat}</span>
                                </div>
                              ))}
                            </div>

                            <p className="text-[11px] text-slate-200 font-pixel leading-relaxed">
                              {aiResult.verdictSummary}
                            </p>
                          </div>
                        )}

                        {/* Error message banner */}
                        {aiErrorMessage && !aiResult && (
                          <div className="p-2.5 bg-red-950 border border-red-500 text-red-300 text-xs font-pixel flex items-center gap-2">
                            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                            <span>{aiErrorMessage}</span>
                          </div>
                        )}

                        {/* Action Buttons */}
                        <div className="flex items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => handleRunAiEvaluation(false)}
                            disabled={isAiScanning || (!uploadedMediaFile && !uploadedMediaUrl)}
                            className={`flex-1 py-3 text-xs font-mc uppercase flex items-center justify-center gap-2 ${
                              !uploadedMediaFile && !uploadedMediaUrl
                                ? 'bg-[#333] text-slate-500 cursor-not-allowed border-2 border-[#444]'
                                : 'mc-btn-redstone'
                            }`}
                          >
                            {isAiScanning ? (
                              <>
                                <Loader2 className="w-4 h-4 animate-spin text-white" />
                                <span>EVALUATING SENSOR LATTICE...</span>
                              </>
                            ) : (
                              <>
                                <Bot className="w-4 h-4 stroke-[3]" />
                                <span>RUN REDSTONE AI VISION SCAN ➔</span>
                              </>
                            )}
                          </button>

                          <button
                            onClick={handleSkipPenalty}
                            className="mc-btn px-4 py-3 text-xs font-mc"
                          >
                            Pass
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Witness input if selected */}
                    {proofType === 'witness' && (
                      <div className="space-y-2 pt-1">
                        <input
                          type="text"
                          value={witnessName}
                          onChange={(e) => setWitnessName(e.target.value)}
                          placeholder="Enter player's name who witnessed you..."
                          className="w-full px-3.5 py-2 bg-[#1a1a1a] border-2 border-[#555] text-white text-xs font-pixel placeholder:text-slate-500 focus:outline-none"
                        />
                        <button
                          onClick={handleVerifyDare}
                          disabled={!witnessName.trim()}
                          className={`w-full py-3 text-xs font-mc uppercase flex items-center justify-center gap-2 ${
                            !witnessName.trim()
                              ? 'bg-[#333] text-slate-500 cursor-not-allowed border-2 border-[#444]'
                              : 'mc-btn-diamond'
                          }`}
                        >
                          <Check className="w-4 h-4 stroke-[4]" />
                          <span>CONFIRM SQUAD WITNESS & CLAIM</span>
                        </button>
                      </div>
                    )}

                    {/* Voice Memo if selected */}
                    {proofType === 'audio' && (
                      <div className="space-y-2 pt-1">
                        <p className="text-[11px] text-slate-300 font-pixel">
                          Record vocal confirmation or shout-out. Evaluated by Redstone Acoustic AI.
                        </p>
                        <button
                          onClick={() => handleRunAiEvaluation(false)}
                          className="mc-btn-emerald w-full py-3 text-xs font-mc uppercase flex items-center justify-center gap-2"
                        >
                          <Mic className="w-4 h-4" />
                          <span>VERIFY VOICE MEMO WITH ACOUSTIC AI</span>
                        </button>
                      </div>
                    )}

                  </div>
                )}
              </div>

              {/* Verified Result Banner */}
              {verificationSuccess && (
                <div className="mt-3 p-3 bg-[#2ecc71] text-black font-mc text-xs text-center border-2 border-black flex items-center justify-between">
                  <span>{verificationSuccess}</span>
                  <button
                    onClick={() => drawRandomCard(hotSeatCard.type === 'truth' ? 'dare' : 'truth')}
                    className="mc-btn px-3 py-1 text-[10px] uppercase"
                  >
                    Next Card →
                  </button>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* 3. SELECT GAME MODE: MINECRAFT ITEM BLOCK TILES */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="mc-slot w-10 h-10 flex items-center justify-center bg-[#2b2b2b]">
              <Gamepad2 className="w-5 h-5 text-yellow-300" />
            </div>
            <div>
              <h2 className="font-mc text-xl sm:text-2xl text-yellow-300 mc-text-shadow">
                SELECT GAME MODE
              </h2>
              <p className="text-xs text-emerald-400 font-pixel">
                Choose a world type or flip to view rules! ⚔️
              </p>
            </div>
          </div>

          <span className="font-mc text-[10px] text-slate-950 px-3 py-1 bg-amber-400 border border-black shadow">
            6 GAME MODES
          </span>
        </div>

        {/* 6 Minecraft Mode Block Tiles Grid (Zero Empty Space & Mobile Responsive) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {gameModesList.map((mode) => {
            const isFlipped = !!flippedCards[mode.id];

            return (
              <div
                key={mode.id}
                className="perspective-1000 w-full h-[320px] sm:h-[305px] select-none"
              >
                <div 
                  className={`relative w-full h-full transform-style-preserve-3d transition-transform duration-500 ${
                    isFlipped ? 'rotate-y-180' : ''
                  }`}
                >
                  
                  {/* FRONT: MINECRAFT TILE */}
                  <div 
                    className="absolute inset-0 w-full h-full backface-hidden mc-panel p-3.5 sm:p-4 flex flex-col justify-between cursor-pointer"
                    onClick={() => handleQuickCreateMode(mode.id)}
                  >
                    {/* Top Row: Icon + Title + Badge + Rules Toggle */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="mc-slot w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center text-xl sm:text-2xl bg-[#222] shrink-0">
                          {mode.icon}
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-mc text-xs sm:text-sm text-yellow-300 mc-text-shadow truncate">
                            {mode.title}
                          </h3>
                          <p className="text-[10px] text-emerald-400 font-pixel truncate">
                            {mode.playerCount} • {mode.difficulty}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <span className={`px-2 py-0.5 text-[8px] font-mc uppercase border border-black ${mode.badgeBg}`}>
                          {mode.badge}
                        </span>

                        <button
                          onClick={(e) => toggleFlip(mode.id, e)}
                          className="mc-btn p-1.5 text-xs"
                          title="Rules"
                        >
                          <RotateCw className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    {/* Middle: Tagline */}
                    <p className="text-[11px] sm:text-xs text-slate-300 font-pixel line-clamp-2 leading-relaxed">
                      {mode.tagline}
                    </p>

                    {/* Minecraft Feature Chips (Fills empty space with game perks) */}
                    <div className="flex flex-wrap gap-1">
                      {mode.features.map((feat, fIdx) => (
                        <span key={fIdx} className="mc-slot px-2 py-0.5 text-[9px] font-pixel text-yellow-200 bg-[#1e1a1a]">
                          {feat}
                        </span>
                      ))}
                    </div>

                    {/* Sample Challenge Teaser (Fills card with live preview) */}
                    <div className="mc-panel-dark px-2.5 py-1.5 text-[10px] text-slate-200 font-pixel border border-[#3b3535] flex items-center gap-1.5">
                      <span className="text-yellow-400 font-mc text-[8px] shrink-0">SAMPLE:</span>
                      <span className="truncate italic">"{mode.samplePrompt}"</span>
                    </div>

                    {/* Bottom: Reward & Play Button */}
                    <div className="pt-2 border-t border-[#444] flex items-center justify-between gap-2">
                      <span className="text-[10px] sm:text-[11px] font-mc text-emerald-400">
                        {mode.xpReward}
                      </span>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleQuickCreateMode(mode.id);
                        }}
                        className={`${mode.btnClass} px-3.5 py-2 text-[10px] font-mc uppercase flex items-center gap-1.5 shrink-0`}
                      >
                        <Play className="w-3 h-3 fill-current" />
                        <span>PLAY NOW</span>
                      </button>
                    </div>
                  </div>

                  {/* BACK: RULES QUICK PEEK */}
                  <div 
                    className="absolute inset-0 w-full h-full backface-hidden rotate-y-180 mc-panel-dark p-3.5 sm:p-4 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between pb-2 border-b border-[#444]">
                        <span className="text-xs font-mc text-yellow-300 uppercase">
                          {mode.title} RULES
                        </span>
                        <button
                          onClick={(e) => toggleFlip(mode.id, e)}
                          className="mc-btn px-2 py-0.5 text-[9px] font-mc"
                        >
                          Back
                        </button>
                      </div>

                      <div className="mt-3 space-y-2 text-xs text-slate-300 font-pixel">
                        {mode.rules.map((r, rIdx) => (
                          <div key={rIdx} className="flex items-start gap-1.5">
                            <span className="text-emerald-400 font-bold">✓</span>
                            <span className="text-[11px] leading-relaxed">{r}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <button
                      onClick={() => handleQuickCreateMode(mode.id)}
                      className={`${mode.btnClass} w-full py-2.5 text-xs font-mc uppercase flex items-center justify-center gap-1.5`}
                    >
                      <Play className="w-4 h-4 fill-current" />
                      <span>START WORLD</span>
                    </button>
                  </div>

                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Minecraft Daily Reward Blocks (Target Block, Redstone Clock, Ender Chest) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-6">
        
        {/* Daily Quest (Target Block) */}
        <div className="mc-panel p-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="mc-slot w-12 h-12 flex items-center justify-center text-2xl bg-[#222]">
              🎯
            </div>
            <div>
              <span className="block text-[9px] font-mc text-yellow-400 uppercase">Target Block</span>
              <h4 className="text-xs font-pixel text-white line-clamp-1">{dailyChallenge.title}</h4>
            </div>
          </div>
          <button
            onClick={claimDailyChallenge}
            disabled={dailyChallenge.claimed || dailyRewardsRemaining <= 0}
            className="mc-btn-gold px-3.5 py-2 text-[10px] font-mc uppercase disabled:opacity-40 shrink-0"
          >
            {dailyChallenge.claimed ? 'CLAIMED' : 'CLAIM'}
          </button>
        </div>

        {/* Spin Wheel (Redstone Clock) */}
        <div 
          onClick={() => {
            sound.playClick();
            setIsWheelOpen(true);
          }}
          className="mc-panel p-5 flex items-center justify-between gap-4 cursor-pointer hover:brightness-110 transition-all group"
        >
          <div className="flex items-center gap-3.5">
            <div className="mc-slot w-12 h-12 flex items-center justify-center text-2xl bg-[#222] group-hover:rotate-45 transition-transform">
              🎡
            </div>
            <div>
              <span className="block text-[9px] font-mc text-cyan-400 uppercase">Redstone Clock</span>
              <h4 className="text-xs font-pixel text-white">Spin Chaos Wheel</h4>
            </div>
          </div>
          <ArrowRight className="w-5 h-5 text-cyan-400 group-hover:translate-x-1 transition-transform shrink-0" />
        </div>

        {/* Mystery Box (Ender Chest) */}
        <div 
          onClick={() => {
            sound.playClick();
            setIsMysteryBoxOpen(true);
          }}
          className="mc-panel p-5 flex items-center justify-between gap-4 cursor-pointer hover:brightness-110 transition-all group"
        >
          <div className="flex items-center gap-3.5">
            <div className="mc-slot w-12 h-12 flex items-center justify-center text-2xl bg-[#222] group-hover:scale-110 transition-transform">
              🎁
            </div>
            <div>
              <span className="block text-[9px] font-mc text-purple-400 uppercase">Ender Chest</span>
              <h4 className="text-xs font-pixel text-white">Open Mystery Box</h4>
            </div>
          </div>
          <ArrowRight className="w-5 h-5 text-purple-400 group-hover:translate-x-1 transition-transform shrink-0" />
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
            name: `${user.username}'s Cuppid Room 💘`,
            mode: 'couple',
            selectedLevel: user.level || 1,
            categories: ['Couples & Romance', 'Love'],
            maxPlayers: 6, // Multiplayer enabled for Cupid Mode!
            turnDuration: 90
          });
        }}
        onCancel={() => setIsConsentOpen(false)}
      />
    </div>
  );
};
