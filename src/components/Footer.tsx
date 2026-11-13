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
    <footer className="mt-20 border-t border-cyan-500/20 bg-[#0B0716]/95 backdrop-blur-md text-slate-400 text-xs py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        
        {/* Brand & Safety */}
        <div className="flex flex-col items-center md:items-start text-center md:text-left gap-1">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-cyan-400 to-pink-500 p-0.5 shadow-[0_0_10px_rgba(0,245,212,0.4)]">
              <div className="w-full h-full bg-[#0B0716] rounded-[6px] flex items-center justify-center">
                <Zap className="w-3.5 h-3.5 text-cyan-300" />
              </div>
            </div>
            <span className="font-['Orbitron'] font-black text-white tracking-wider bg-clip-text text-transparent bg-gradient-to-r from-cyan-300 via-pink-400 to-purple-400">
              TRUTHVERSE
            </span>
          </div>
          <p className="text-slate-500 max-w-sm">
            "100 Levels. 100 Truths. 100 Dares. Unlimited Memories." Built for unforgettable social moments, partner bonding, and squad parties.
          </p>
        </div>

        {/* Safety Badges */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#12092B] border border-cyan-500/20 text-[11px] text-slate-300">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>2 Free Skips Per Game</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#12092B] border border-pink-500/20 text-[11px] text-slate-300">
            <Heart className="w-3.5 h-3.5 text-pink-400" />
            <span>Mutual Consent Protocol</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#12092B] border border-cyan-500/20 text-[11px] text-slate-300">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>Real-time Multiplayer</span>
          </div>
        </div>

        {/* Quick Links */}
        <div className="flex items-center gap-4 text-slate-400 font-mono text-xs">
          <button 
            onClick={() => handleNav('intro')} 
            className="hover:text-pink-400 transition-colors flex items-center gap-1"
          >
            <Film className="w-3 h-3 text-pink-400" />
            <span>Watch Intro</span>
          </button>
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
