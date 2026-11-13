import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX, ArrowRight, Sparkles, Compass, Shield } from 'lucide-react';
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
      className="fixed inset-0 w-screen h-screen bg-[#07050d] text-slate-100 overflow-hidden z-50 flex flex-col items-center justify-between p-6 sm:p-12 cursor-pointer select-none"
    >
      {/* Background Classical Marble / Agora Atmosphere */}
      <div 
        className="absolute inset-0 bg-cover bg-center opacity-25 mix-blend-screen scale-105 pointer-events-none filter blur-[1px]"
        style={{ backgroundImage: `url('/socrates/socrates_painting.jpg')` }}
      />
      
      {/* Golden Vignette & Radial Light */}
      <div className="absolute inset-0 bg-radial-gradient from-amber-500/10 via-purple-950/40 to-[#07050d] pointer-events-none" />

      {/* Top Header: Greek Laurel & Apple-style Controls */}
      <div className="relative z-30 w-full max-w-5xl flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300 shadow-[0_0_20px_rgba(245,158,11,0.3)]">
            🏛️
          </div>
          <div>
            <span className="text-[11px] font-mono tracking-widest text-amber-400 uppercase font-bold">
              ATHENIAN AGORA • SOCRATES SYMPOSIUM
            </span>
            <p className="text-xs text-slate-400 font-serif italic">
              Classical Philosophy & The Trials of Dialectic
            </p>
          </div>
        </div>

        {/* Top-Right Pill Controls */}
        <div className="flex items-center gap-3">
          {/* Sound Toggle */}
          <button
            onClick={toggleSound}
            className="px-4 py-2 rounded-full backdrop-blur-2xl bg-black/50 hover:bg-black/70 border border-white/20 text-white text-xs font-medium flex items-center gap-2 transition-all shadow-lg active:scale-95"
            title="Toggle Sound"
          >
            {isMuted ? (
              <>
                <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                <span className="text-[11px] font-mono text-slate-300">Sound Off</span>
              </>
            ) : (
              <>
                <Volume2 className="w-3.5 h-3.5 text-amber-400" />
                <span className="text-[11px] font-mono text-amber-300">Sound On</span>
              </>
            )}
          </button>

          {/* Skip Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleSkip();
            }}
            className="px-5 py-2 rounded-full backdrop-blur-2xl bg-gradient-to-r from-amber-500/30 to-purple-600/30 hover:from-amber-500/50 hover:to-purple-600/50 border border-amber-400/40 text-amber-200 font-bold text-xs tracking-wider uppercase flex items-center gap-2 shadow-[0_4px_24px_rgba(245,158,11,0.3)] hover:scale-105 active:scale-95 transition-all"
          >
            <span>Skip ({secondsRemaining}s)</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Center Showcase: Socrates Hero Bust & Inscription */}
      <div className="relative z-30 flex flex-col items-center text-center max-w-3xl my-auto animate-fade-in">
        
        {/* Glowing Laureled Portrait */}
        <div className="relative mb-6 group">
          <div className="absolute -inset-4 rounded-full bg-gradient-to-r from-amber-500/30 via-purple-500/20 to-amber-500/30 blur-2xl animate-pulse pointer-events-none" />
          
          <div className="relative w-36 h-36 sm:w-44 sm:h-44 rounded-full p-1 bg-gradient-to-tr from-amber-400 via-amber-200 to-amber-500 shadow-[0_0_50px_rgba(245,158,11,0.4)]">
            <img
              src="/socrates/socrates_hero.png"
              alt="Socrates"
              className="w-full h-full object-cover rounded-full filter contrast-110"
              onError={(e) => {
                // Fallback to avatar if hero load issues
                (e.target as HTMLImageElement).src = '/socrates/socrates_avatar.png';
              }}
            />
          </div>

          {/* Laurel Wreath Badge */}
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-slate-950/90 border border-amber-400/50 shadow-lg flex items-center gap-1.5 text-amber-300 text-[11px] font-mono font-bold tracking-wider uppercase">
            <span>🌿</span>
            <span>ATHENS • 399 BC</span>
            <span>🌿</span>
          </div>
        </div>

        {/* Title */}
        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-amber-500/10 border border-amber-400/30 text-amber-300 text-xs font-mono tracking-widest uppercase mb-4">
          <Sparkles className="w-3 h-3 text-amber-400" />
          <span>ENTERING THE PHILOSOPHICAL ARENA</span>
        </div>

        <h1 className="text-3xl sm:text-5xl md:text-6xl font-black font-['Cinzel',serif] tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-amber-100 via-amber-300 to-amber-500 drop-shadow-[0_2px_15px_rgba(245,158,11,0.4)]">
          SOCRATES' AGORA
        </h1>

        {/* Famous Philosophical Dictum */}
        <div className="mt-4 p-5 rounded-2xl bg-slate-950/60 border border-amber-500/30 backdrop-blur-md max-w-xl shadow-xl">
          <p className="text-base sm:text-lg font-serif italic text-amber-200 leading-relaxed">
            "The unexamined life is not worth living."
          </p>
          <span className="block text-[11px] font-mono text-slate-400 mt-2 tracking-widest uppercase">
            — SOCRATES • APOLOGY OF PLATO
          </span>
        </div>

        <p className="text-xs sm:text-sm text-slate-300 mt-4 max-w-md font-sans">
          Convene with friends, examine your deepest truths, and dare to test your courage in the supreme multiplayer symposium.
        </p>
      </div>

      {/* Bottom Footer: 5-Second Automatic Progress Bar & Action */}
      <div className="relative z-30 w-full max-w-md flex flex-col items-center gap-3">
        {/* Countdown & Progress bar */}
        <div className="w-full space-y-1.5 text-center">
          <div className="flex items-center justify-between text-xs font-mono text-amber-300/90">
            <span>Entering Agora automatically...</span>
            <span className="font-bold">{secondsRemaining}s</span>
          </div>
          
          <div className="w-full h-2 rounded-full bg-slate-900 border border-white/10 overflow-hidden shadow-inner p-0.5">
            <div 
              className="h-full bg-gradient-to-r from-amber-500 via-amber-300 to-cyan-400 rounded-full transition-all duration-1000 ease-linear shadow-[0_0_12px_rgba(245,158,11,0.6)]"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Enter Agora Action Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleSkip();
          }}
          className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black font-['Cinzel',serif] text-sm tracking-wider uppercase shadow-[0_0_30px_rgba(245,158,11,0.5)] hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2"
        >
          <span>ENTER THE AGORA NOW (SKIP)</span>
          <ArrowRight className="w-4 h-4" />
        </button>

        <span className="text-[10px] text-slate-400 font-mono">
          Press <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-200 border border-white/10">Esc</kbd> or <kbd className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-200 border border-white/10">Space</kbd> or click anywhere to skip
        </span>
      </div>
    </div>
  );
};
