import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX, ArrowRight, Sparkles } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { sound } from '../services/soundEngine';

export const IntroView: React.FC = () => {
  const { setCurrentView, user } = useGame();
  const [secondsRemaining, setSecondsRemaining] = useState(5);
  const [isMuted, setIsMuted] = useState(sound.getMuted());
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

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

    // 1-second interval for countdown counter
    intervalRef.current = setInterval(() => {
      setSecondsRemaining(prev => Math.max(0, prev - 1));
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

  const progressPercent = ((5 - secondsRemaining) / 5) * 100;

  return (
    <div 
      onClick={handleSkip}
      className="fixed inset-0 w-full h-full min-h-screen bg-[#0e0922] text-slate-100 overflow-y-auto z-50 flex flex-col items-center justify-between p-4 sm:p-8 cursor-pointer select-none"
    >
      {/* Playful Floating Glowing Orbs & Confetti Particles in BG */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[15%] left-[20%] w-80 h-80 rounded-full bg-amber-400/20 blur-[90px] animate-pulse" />
        <div className="absolute bottom-[20%] right-[15%] w-96 h-96 rounded-full bg-pink-500/20 blur-[110px] animate-pulse" style={{ animationDuration: '6s' }} />
        <div className="absolute top-[50%] right-[30%] w-72 h-72 rounded-full bg-cyan-400/20 blur-[90px] animate-pulse" style={{ animationDuration: '8s' }} />

        {/* Floating Cartoon Emojis */}
        <span className="absolute top-[15%] left-[10%] text-4xl animate-float" style={{ animationDuration: '6s' }}>🎉</span>
        <span className="absolute top-[25%] right-[12%] text-4xl animate-float" style={{ animationDuration: '8s', animationDelay: '1s' }}>🔥</span>
        <span className="absolute bottom-[25%] left-[15%] text-4xl animate-float" style={{ animationDuration: '7s', animationDelay: '2s' }}>🤪</span>
        <span className="absolute bottom-[20%] right-[18%] text-4xl animate-float" style={{ animationDuration: '9s', animationDelay: '0.5s' }}>💘</span>
      </div>

      {/* Top Header: Cute Controls */}
      <div className="relative z-30 w-full max-w-4xl flex items-center justify-between gap-3 shrink-0 py-2">
        <div className="flex items-center gap-2.5">
          <span className="text-3xl animate-bounce">🏛️</span>
          <div>
            <span className="font-['Luckiest_Guy',cursive] text-lg text-amber-300 tracking-wide">
              SOCRATES' PARTY!
            </span>
            <p className="text-xs text-pink-300 font-bold -mt-1">
              Truth or Dare with Friends! 🚀
            </p>
          </div>
        </div>

        {/* Sound & Skip Controls */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={toggleSound}
            className="px-3.5 py-1.5 rounded-2xl bg-slate-800/80 border-2 border-white/20 text-white text-xs font-black flex items-center gap-1.5 shadow-md active:scale-95"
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
            className="btn-toon-yellow px-4 py-1.5 text-xs tracking-wider uppercase flex items-center gap-1.5"
          >
            <span>Skip ({secondsRemaining}s)</span>
            <ArrowRight className="w-4 h-4 stroke-[3]" />
          </button>
        </div>
      </div>

      {/* Center Showcase: Cute 3D Cartoon Socrates Mascot */}
      <div className="relative z-30 flex flex-col items-center text-center max-w-2xl my-6 animate-fade-in shrink-0">
        
        {/* Animated Cartoon Socrates Mascot */}
        <div className="relative mb-3 group animate-float">
          <div className="absolute -inset-4 rounded-full bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 blur-2xl opacity-70 animate-pulse pointer-events-none" />
          
          <div className="relative w-36 h-36 sm:w-44 sm:h-44 rounded-[36px] p-2 bg-gradient-to-b from-yellow-300 to-amber-500 shadow-[0_10px_0_#92400e,0_20px_40px_rgba(0,0,0,0.6)] border-4 border-white overflow-hidden">
            <img
              src="/socrates/socrates_cartoon.png"
              alt="Cartoon Socrates"
              className="w-full h-full object-cover rounded-[28px]"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/socrates/socrates_avatar.png';
              }}
            />
          </div>

          {/* Bubbly Comic Badge */}
          <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-pink-500 text-white font-black text-xs shadow-[0_4px_0_#9f1239] border-2 border-white flex items-center gap-1 whitespace-nowrap">
            <span>✨</span>
            <span>CHIEF MASTER OF FUN</span>
            <span>✨</span>
          </div>
        </div>

        {/* Cartoon Title */}
        <div className="mt-4">
          <h1 className="font-['Luckiest_Guy',cursive] text-4xl sm:text-6xl text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-amber-300 to-yellow-400 drop-shadow-[0_4px_0_#78350f] tracking-wide">
            SOCRATES' PARTY!
          </h1>
          <p className="text-sm sm:text-base font-black text-pink-300 mt-1">
            "The unexamined life is no fun at all!" 🤪
          </p>
        </div>

        {/* Comic Speech Bubble */}
        <div className="mt-4 p-4 rounded-3xl bg-slate-900/90 border-3 border-amber-400 shadow-[0_8px_0_rgba(0,0,0,0.4)] max-w-md">
          <p className="text-sm font-black text-amber-200">
            "Welcome to the wildest multiplayer party game! Spin the wheel, dare your friends, and spill the funniest truths!"
          </p>
          <span className="block text-[11px] font-bold text-amber-400 mt-1 uppercase">
            — CARTOON SOCRATES 🏛️
          </span>
        </div>
      </div>

      {/* Bottom Footer: 5-Second Progress & Chunky 3D Cartoon Button */}
      <div className="relative z-30 w-full max-w-md flex flex-col items-center gap-3 pt-2 pb-6 shrink-0">
        
        {/* Progress Bar */}
        <div className="w-full space-y-1.5 text-center">
          <div className="flex items-center justify-between text-xs font-black text-amber-300">
            <span>Joining the party automatically...</span>
            <span className="font-mono text-sm">{secondsRemaining}s</span>
          </div>
          
          <div className="w-full h-3.5 rounded-full bg-slate-950 border-2 border-amber-400/60 overflow-hidden p-0.5 shadow-inner">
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
          className="btn-toon-yellow w-full py-4 text-base tracking-wide flex items-center justify-center gap-2"
        >
          <span>ENTER THE PARTY NOW (SKIP)</span>
          <ArrowRight className="w-5 h-5 stroke-[3]" />
        </button>

        {/* Bottom Shortcut */}
        <div className="text-xs text-amber-200/80 font-bold text-center flex items-center gap-1.5 justify-center">
          <span>Press</span>
          <kbd className="px-2 py-0.5 rounded-lg bg-slate-900 text-amber-300 border border-amber-400/40 text-[11px] font-mono">Esc</kbd>
          <span>or</span>
          <kbd className="px-2 py-0.5 rounded-lg bg-slate-900 text-amber-300 border border-amber-400/40 text-[11px] font-mono">Space</kbd>
          <span>to jump right in! 🚀</span>
        </div>
      </div>
    </div>
  );
};
