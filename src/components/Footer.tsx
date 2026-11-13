import React from 'react';
import { ShieldCheck, Heart, Zap, Sparkles } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { sound } from '../services/soundEngine';

export const Footer: React.FC = () => {
  const { setCurrentView } = useGame();

  const handleNav = (view: any) => {
    sound.playClick();
    setCurrentView(view);
  };

  return (
    <footer className="mt-20 border-t border-white/10 bg-[#070913]/90 backdrop-blur-md text-slate-400 text-xs py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        
        {/* Brand & Safety */}
        <div className="flex flex-col items-center md:items-start text-center md:text-left gap-1">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-cyan-400" />
            <span className="font-['Orbitron'] font-black text-white tracking-wider">
              TRUTHVERSE
            </span>
          </div>
          <p className="text-slate-500 max-w-sm">
            "100 Levels. 100 Truths. 100 Dares. Unlimited Memories." Built with privacy-first architecture and real-time player consent controls.
          </p>
        </div>

        {/* Safety Badges */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900 border border-white/5 text-[11px] text-slate-300">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>2 Free Skips Per Game</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900 border border-white/5 text-[11px] text-slate-300">
            <Heart className="w-3.5 h-3.5 text-pink-400" />
            <span>18+ Consent Verified</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900 border border-white/5 text-[11px] text-slate-300">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>Encrypted Submissions</span>
          </div>
        </div>

        {/* Quick Links */}
        <div className="flex items-center gap-4 text-slate-400">
          <button 
            onClick={() => handleNav('settings')} 
            className="hover:text-cyan-400 transition-colors"
          >
            Settings
          </button>
          <button 
            onClick={() => handleNav('admin')} 
            className="hover:text-rose-400 transition-colors"
          >
            Admin Desk
          </button>
          <button 
            onClick={() => handleNav('levels')} 
            className="hover:text-purple-400 transition-colors"
          >
            100 Levels Map
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto mt-6 pt-4 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between text-slate-600 text-[10px]">
        <span>© 2026 TRUTHVERSE. Engineered for unforgettable multiplayer moments.</span>
        <span>Version 2.4-Production • Supabase Realtime & LiveKit Core</span>
      </div>
    </footer>
  );
};
