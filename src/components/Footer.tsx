import React from 'react';
import { ShieldCheck, Heart, Zap, Sparkles, Film } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { sound } from '../services/soundEngine';

export const Footer: React.FC = () => {
  const { setCurrentView } = useGame();

  const handleNav = (view: any) => {
    sound.playClick();
    setCurrentView(view);
  };

  return (
    <footer className="mt-20 border-t border-amber-500/25 bg-[#090818]/95 backdrop-blur-md text-slate-400 text-xs py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        
        {/* Brand & Socratic Motto */}
        <div className="flex flex-col items-center md:items-start text-center md:text-left gap-1">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-amber-400 to-yellow-500 p-0.5 shadow-[0_0_12px_rgba(251,191,36,0.5)] overflow-hidden">
              <img src="/socrates/socrates_avatar.png" alt="Socrates" className="w-full h-full object-cover" />
            </div>
            <span className="font-['Cinzel',serif] font-black text-white tracking-wider bg-clip-text text-transparent bg-gradient-to-r from-amber-200 via-yellow-200 to-amber-400">
              SOCRATES: THE SYMPOSIUM
            </span>
          </div>
          <p className="text-slate-400 max-w-sm">
            "An unexamined life is not worth living." — The Socratic multiplayer party platform designed for genuine bonds, dialectic inquiry, and memorable trials.
          </p>
        </div>

        {/* Safety & Socratic Badges */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#12092B] border border-amber-500/30 text-[11px] text-slate-300">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>2 Free Skips Per Debate</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#12092B] border border-amber-500/30 text-[11px] text-slate-300">
            <Heart className="w-3.5 h-3.5 text-amber-400" />
            <span>Socratic Virtue or Refutation</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#12092B] border border-amber-500/30 text-[11px] text-slate-300">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>Athenian Realtime Agora</span>
          </div>
        </div>

        {/* Quick Links */}
        <div className="flex items-center gap-5 text-slate-400 text-xs">
          <button 
            onClick={() => handleNav('settings')} 
            className="hover:text-cyan-400 transition-colors"
          >
            Settings
          </button>
          <button 
            onClick={() => handleNav('levels')} 
            className="hover:text-purple-400 transition-colors"
          >
            100 Levels
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto mt-6 pt-4 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between text-slate-600 text-[10px]">
        <span>© 2026 TRUTHVERSE. Engineered for genuine multiplayer connections.</span>
        <span>Version 2.5-Production • Supabase Realtime & LiveKit Core</span>
      </div>
    </footer>
  );
};
