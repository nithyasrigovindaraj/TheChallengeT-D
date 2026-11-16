import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX, ArrowRight, Sparkles, Gamepad2, ShieldCheck, Zap } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { sound } from '../services/soundEngine';

export const IntroView: React.FC = () => {
  const { setCurrentView, user } = useGame();
  const [secondsRemaining, setSecondsRemaining] = useState(5);
  const [isMuted, setIsMuted] = useState(sound.getMuted());
  const [tipIndex, setTipIndex] = useState(0);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Dynamic game loading hints cycling smoothly (NO static emojis!)
  const loadingTips = [
    "Shuffling 500+ Truth & Dare cards...",
    "Calibrating the Hot Seat Lie Detector...",
    "Preparing Cuppid & Scribble mini-games...",
    "Syncing live audio & video multiplayer channels...",
    "Socrates is ready! Entering the Party Arena..."
  ];

  const transitionToNext = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (intervalRef.current) clearInterval(intervalRef.current);
    try {
      localStorage.setItem('truthverse_intro_completed', 'true');
    } catch {
      // ignore
    }
    if (user.username && user.username !== 'CyberPilot') {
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
      className="fixed inset-0 w-full h-full min-h-screen bg-[#0b061c] text-slate-100 overflow-y-auto z-50 flex flex-col items-center justify-between p-4 sm:p-8 cursor-pointer select-none"
    >
      {/* Cinematic Looping Party Video & Radial Ambient Lighting in BG (NO raw static emojis!) */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {/* Soft Looping Party Background Video */}
        <video
          src="/party_sitting.mp4"
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-screen scale-105"
        />

        {/* Ambient Dark Gradient Vignette */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0e0724]/90 via-[#0b061c]/80 to-[#0e0724]/95 backdrop-blur-[1px]" />

        {/* Glowing Central Spotlight */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] rounded-full bg-gradient-to-tr from-amber-500/20 via-pink-500/15 to-purple-600/20 blur-[130px] pointer-events-none animate-pulse" style={{ animationDuration: '4s' }} />
      </div>

      {/* Top Header: Clean Game Controls */}
      <div className="relative z-30 w-full max-w-4xl flex items-center justify-between gap-3 shrink-0 py-2">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-amber-400/20 border border-amber-400/50 flex items-center justify-center text-amber-300">
            <Gamepad2 className="w-4 h-4" />
          </div>
          <div>
            <span className="font-['Luckiest_Guy',cursive] text-lg text-amber-300 tracking-wide block">
              SOCRATES
            </span>
            <p className="text-[10px] text-amber-200/70 font-semibold tracking-widest uppercase -mt-1">
              Multiplayer Party Game
            </p>
          </div>
        </div>

        {/* Sound & Skip Controls */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={toggleSound}
            className="px-3.5 py-1.5 rounded-full bg-slate-900/80 border border-white/20 text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm hover:bg-slate-800 transition-colors"
            title="Toggle Sound"
          >
            {isMuted ? (
              <>
                <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                <span>Muted</span>
              </>
            ) : (
              <>
                <Volume2 className="w-3.5 h-3.5 text-amber-400" />
                <span className="text-amber-300">Sound On</span>
              </>
            )}
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              handleSkip();
            }}
            className="px-4 py-1.5 rounded-full bg-amber-400 hover:bg-yellow-300 text-slate-950 text-xs font-bold tracking-wider uppercase flex items-center gap-1.5 shadow-md active:scale-95 transition-all"
          >
            <span>Skip ({secondsRemaining}s)</span>
            <ArrowRight className="w-3.5 h-3.5 stroke-[3]" />
          </button>
        </div>
      </div>

      {/* Center Showcase: 3D Cartoon Socrates Spotlight (Clean & Elegant) */}
      <div className="relative z-30 flex flex-col items-center text-center max-w-xl my-auto py-6 animate-fade-in shrink-0">
        
        {/* Glowing Circular Mascot Frame */}
        <div className="relative mb-5 group animate-float">
          {/* Animated Glow Aura */}
          <div className="absolute -inset-4 rounded-full bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 blur-2xl opacity-70 animate-pulse pointer-events-none" />
          
          <div className="relative w-36 h-36 sm:w-44 sm:h-44 rounded-full p-1.5 bg-gradient-to-tr from-amber-300 via-yellow-400 to-amber-500 shadow-[0_0_45px_rgba(245,158,11,0.5)] border-2 border-amber-200/60 overflow-hidden">
            <img
              src="/socrates/socrates_cartoon.png"
              alt="Cartoon Socrates"
              className="w-full h-full object-cover rounded-full"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/socrates/socrates_avatar.png';
              }}
            />
          </div>

          {/* Clean Pill Badge */}
          <div className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full bg-slate-950/90 text-amber-300 font-bold text-[10px] tracking-widest uppercase shadow-md border border-amber-400/60 flex items-center gap-1.5 whitespace-nowrap">
            <Sparkles className="w-3 h-3 text-amber-400" />
            <span>PARTY HOST</span>
          </div>
        </div>

        {/* Cinematic Title & Subtitle */}
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-300 text-xs font-semibold tracking-wider uppercase mb-1">
            <Sparkles className="w-3 h-3 text-amber-400" />
            <span>THE ULTIMATE PARTY ARENA</span>
          </div>

          <h1 className="font-['Luckiest_Guy',cursive] text-4xl sm:text-6xl text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-amber-200 to-yellow-400 drop-shadow-[0_3px_0_#78350f] tracking-wide">
            SOCRATES' PARTY
          </h1>

          <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto font-medium leading-relaxed pt-1">
            "The unexamined life is no fun at all!" Dare your friends, uncover truths, and conquer the hot seat!
          </p>
        </div>

        {/* Dynamic Loading Tip Box (Smooth Animated Cycling Text) */}
        <div className="mt-6 w-full max-w-md px-5 py-3 rounded-2xl bg-[#140b2b]/85 border border-amber-400/40 backdrop-blur-md shadow-lg flex items-center gap-3 text-left">
          <div className="w-8 h-8 rounded-xl bg-amber-400/20 text-amber-300 flex items-center justify-center shrink-0">
            <Zap className="w-4 h-4 animate-pulse" />
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block">
              LOADING PARTY ENGINE
            </span>
            <p className="text-xs font-semibold text-slate-200 truncate transition-all duration-300">
              {loadingTips[tipIndex]}
            </p>
          </div>
          <span className="font-mono text-xs font-bold text-amber-300 shrink-0">
            {progressPercent}%
          </span>
        </div>
      </div>

      {/* Bottom Footer: Dynamic Candy Progress Bar & Clean Button */}
      <div className="relative z-30 w-full max-w-md flex flex-col items-center gap-3 pt-2 pb-6 shrink-0">
        
        {/* Progress Bar */}
        <div className="w-full space-y-1.5 text-center">
          <div className="w-full h-3 rounded-full bg-slate-950/80 border border-amber-400/60 overflow-hidden p-0.5 shadow-inner">
            <div 
              className="h-full bg-gradient-to-r from-yellow-400 via-pink-500 to-cyan-400 rounded-full transition-all duration-1000 ease-linear shadow-[0_0_12px_rgba(245,158,11,0.8)]"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Big Juicy 3D Extruded Cartoon Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleSkip();
          }}
          className="btn-toon-yellow w-full py-4 text-sm tracking-wide flex items-center justify-center gap-2"
        >
          <span>ENTER THE PARTY NOW (SKIP)</span>
          <ArrowRight className="w-4 h-4 stroke-[3]" />
        </button>

        {/* Bottom Shortcut */}
        <div className="text-xs text-amber-200/80 font-medium text-center flex items-center gap-1.5 justify-center">
          <span>Press</span>
          <kbd className="px-2 py-0.5 rounded-lg bg-slate-900 text-amber-300 border border-amber-400/40 text-[11px] font-mono">Esc</kbd>
          <span>or</span>
          <kbd className="px-2 py-0.5 rounded-lg bg-slate-900 text-amber-300 border border-amber-400/40 text-[11px] font-mono">Space</kbd>
          <span>to jump right in</span>
        </div>
      </div>
    </div>
  );
};
