import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX, ArrowRight, Pickaxe, Shield, Sparkles, Swords, Zap } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { sound } from '../services/soundEngine';

export const IntroView: React.FC = () => {
  const { setCurrentView, user } = useGame();
  const [secondsRemaining, setSecondsRemaining] = useState(5);
  const [isMuted, setIsMuted] = useState(sound.getMuted());
  const [tipIndex, setTipIndex] = useState(0);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Minecraft-style splash texts
  const splashTexts = [
    "Multiplayer Cuppid unlocked! ⚔️",
    "The unexamined life is not craftable! ✨",
    "Beware of Creepers in the Hot Seat! 💥",
    "Emeralds accepted, diamonds respected! 💎",
    "Lie Detector 3000 powered by Redstone! 🔴"
  ];

  // Dynamic Minecraft world loading hints
  const loadingTips = [
    "Generating 500+ Truth & Dare biomes...",
    "Redstone wiring the Hot Seat Lie Detector...",
    "Brewing Cuppid romance potions (Multiplayer 2-10)...",
    "Enchanting Discord voice & video channels...",
    "Spawning Socrates NPC... Entering Socrates Craft!"
  ];

  const transitionToNext = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (intervalRef.current) clearInterval(intervalRef.current);
    try {
      localStorage.setItem('truthverse_intro_completed', 'true');
    } catch {
      // ignore
    }
    if (user.username && user.username.trim().length > 0) {
      setCurrentView('dashboard');
    } else {
      setCurrentView('landing');
    }
  };

  const handleSkip = () => {
    sound.playClick();
    transitionToNext();
  };

  const toggleSound = (e: React.MouseEvent) => {
    e.stopPropagation();
    const next = sound.toggleMute();
    setIsMuted(next);
    if (!next) {
      sound.playSuccess();
    }
  };

  useEffect(() => {
    // 5-second auto transition
    timerRef.current = setTimeout(() => {
      sound.playSuccess();
      transitionToNext();
    }, 5000);

    // 1-second interval for countdown counter and cycling tips
    intervalRef.current = setInterval(() => {
      setSecondsRemaining(prev => Math.max(0, prev - 1));
      setTipIndex(prev => (prev + 1) % loadingTips.length);
    }, 1000);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        handleSkip();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      if (intervalRef.current) clearInterval(intervalRef.current);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const progressPercent = Math.min(100, Math.round(((5 - secondsRemaining) / 5) * 100));

  return (
    <div 
      onClick={handleSkip}
      className="relative w-full min-h-screen bg-[#110e1a] text-slate-100 overflow-x-hidden z-50 flex flex-col items-center justify-between px-3 py-4 sm:p-8 cursor-pointer select-none font-pixel"
    >
      {/* Minecraft Voxel Canvas Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        {/* Pixel grid pattern */}
        <div 
          className="absolute inset-0 opacity-25"
          style={{
            backgroundImage: `
              linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)
            `,
            backgroundSize: '32px 32px'
          }}
        />

        {/* Biome Glow */}
        <div className="absolute top-1/4 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-none bg-[#2ecc71]/15 blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[450px] h-[450px] rounded-none bg-[#00e5ff]/15 blur-[120px]" />
      </div>

      {/* Top Header: Minecraft Server Status */}
      <div className="relative z-30 w-full max-w-4xl flex flex-wrap items-center justify-between gap-2.5 shrink-0 py-1">
        <div className="flex items-center gap-2 min-w-0">
          <div className="mc-slot w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center bg-[#2b2b2b] shrink-0">
            <Swords className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-400" />
          </div>
          <div className="min-w-0">
            <span className="font-mc text-xs sm:text-base text-yellow-300 mc-text-shadow block truncate">
              SOCRATES CRAFT
            </span>
            <p className="text-[9px] sm:text-[10px] text-emerald-400 font-pixel tracking-wider uppercase truncate">
              ● SERVER ONLINE
            </p>
          </div>
        </div>

        {/* Sound & Skip Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={toggleSound}
            className="mc-btn px-2.5 sm:px-3 py-1.5 sm:py-2 text-[10px] sm:text-xs flex items-center gap-1.5"
            title="Toggle Sound"
          >
            {isMuted ? (
              <>
                <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                <span className="hidden sm:inline">Muted</span>
              </>
            ) : (
              <>
                <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-300 hidden sm:inline">Sound: ON</span>
              </>
            )}
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              handleSkip();
            }}
            className="mc-btn-emerald px-3 sm:px-4 py-1.5 sm:py-2 text-[10px] sm:text-xs font-mc uppercase flex items-center gap-1.5"
          >
            <span>SKIP ({secondsRemaining}s)</span>
            <ArrowRight className="w-3.5 h-3.5 stroke-[3]" />
          </button>
        </div>
      </div>

      {/* Center Showcase: Minecraft Title Screen & 3D Voxel Socrates */}
      <div className="relative z-30 w-full flex flex-col items-center text-center max-w-xl my-auto py-3 sm:py-6 animate-fade-in shrink-0">
        
        {/* Minecraft 3D Voxel Socrates Mascot */}
        <div className="relative mb-4 sm:mb-6">
          <div className="mc-slot w-28 h-28 sm:w-40 sm:h-40 p-2 bg-[#1b1b1b] shadow-2xl relative">
            <img
              src="/socrates/socrates_minecraft.png"
              alt="Minecraft Socrates"
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/socrates/socrates_avatar.png';
              }}
            />
          </div>

          {/* Minecraft Name Tag floating over head */}
          <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-3 py-1 bg-black/80 border border-white/30 text-white font-mc text-[10px] tracking-wider uppercase whitespace-nowrap mc-text-shadow">
            [NPC] SOCRATES
          </div>

          <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-[#2ecc71] text-black font-mc text-[10px] uppercase font-bold tracking-wider whitespace-nowrap shadow-md border-2 border-black">
            WORLD MASTER
          </div>
        </div>

        {/* Minecraft Title & Splash Text */}
        <div className="space-y-2 relative w-full max-w-full px-2">
          <h1 className="font-mc text-xl sm:text-5xl text-yellow-300 mc-text-shadow tracking-wider break-words">
            SOCRATES CRAFT
          </h1>

          {/* Iconic Yellow Minecraft Splash Text (bouncing at -15 deg) */}
          <div className="inline-block sm:transform sm:-rotate-3 animate-pulse max-w-full">
            <span className="inline-block font-mc text-[10px] sm:text-sm text-yellow-300 mc-text-shadow bg-black/60 px-2.5 sm:px-3 py-1 border border-yellow-400/50 break-words">
              {splashTexts[tipIndex % splashTexts.length]}
            </span>
          </div>

          <p className="font-pixel text-xs sm:text-sm text-slate-300 max-w-md mx-auto pt-3">
            Mine truths, craft wild dares, and conquer the multiplayer hot seat with your squad!
          </p>
        </div>

        {/* Minecraft World Generation Box */}
        <div className="mt-6 w-full max-w-md p-4 mc-panel-dark text-left space-y-2">
          <div className="flex items-center justify-between text-xs font-mc">
            <span className="text-yellow-400 flex items-center gap-1.5">
              <Pickaxe className="w-4 h-4 text-emerald-400" />
              <span>BUILDING TERRAIN</span>
            </span>
            <span className="text-[#55FF55]">{progressPercent}%</span>
          </div>

          <p className="text-xs text-slate-300 truncate">
            {loadingTips[tipIndex]}
          </p>
        </div>
      </div>

      {/* Bottom Footer: Minecraft XP Level Bar & Big Minecraft Button */}
      <div className="relative z-30 w-full max-w-md flex flex-col items-center gap-3 pt-2 pb-6 shrink-0">
        
        {/* Authentic Minecraft XP Level Bar */}
        <div className="w-full space-y-1 text-center">
          <div className="relative w-full h-4 bg-[#111] border-2 border-[#333] p-0.5 shadow-inner">
            <div 
              className="h-full bg-[#55FF55] transition-all duration-1000 ease-linear shadow-[0_0_8px_#55FF55]"
              style={{ width: `${progressPercent}%` }}
            />
            {/* XP Level number centered over the bar */}
            <span className="absolute inset-0 flex items-center justify-center font-mc text-[10px] text-[#55FF55] mc-text-shadow">
              LEVEL 100
            </span>
          </div>
        </div>

        {/* Big Minecraft Emerald Enter Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleSkip();
          }}
          className="mc-btn-emerald w-full py-4 font-mc text-xs sm:text-sm tracking-wider uppercase flex items-center justify-center gap-2"
        >
          <span>JOIN WORLD [SKIP]</span>
          <ArrowRight className="w-4 h-4 stroke-[3]" />
        </button>

        {/* Hotkey Hint */}
        <div className="text-[11px] text-slate-400 font-pixel text-center flex flex-wrap items-center gap-1.5 justify-center">
          <span>Press</span>
          <kbd className="px-2 py-0.5 bg-black border border-white/20 text-yellow-300 font-mono text-[10px]">ESC</kbd>
          <span>or</span>
          <kbd className="px-2 py-0.5 bg-black border border-white/20 text-yellow-300 font-mono text-[10px]">SPACE</kbd>
          <span>to spawn instantly</span>
        </div>
      </div>
    </div>
  );
};
