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
    <footer className="mt-24 border-t-2 border-amber-400/30 bg-[#120a28]/85 backdrop-blur-xl text-amber-200 text-xs py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
        
        {/* Brand & Cartoon Socrates Motto */}
        <div className="flex flex-col items-center md:items-start text-center md:text-left gap-1">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-amber-400 p-0.5 shadow-[0_3px_0_#92400e] border-2 border-white overflow-hidden">
              <img src="/socrates/socrates_cartoon.png" alt="Socrates" className="w-full h-full object-cover" />
            </div>
            <span className="font-['Luckiest_Guy',cursive] text-xl text-yellow-300 tracking-wide drop-shadow-[0_2px_0_#78350f]">
              SOCRATES' PARTY! 🎉
            </span>
          </div>
          <p className="text-amber-200/80 max-w-sm font-bold text-[11px]">
            "The unexamined life is no fun at all!" — The wildest multiplayer cartoon Truth or Dare game for you and your squad!
          </p>
        </div>

        {/* Playful Badges */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-[#1d1238] border-2 border-amber-400 text-xs font-black text-amber-300 shadow-[0_2px_0_#92400e]">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>2 Free Skips Per Match</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-[#1d1238] border-2 border-pink-500 text-xs font-black text-pink-300 shadow-[0_2px_0_#9f1239]">
            <Heart className="w-4 h-4 text-pink-400" />
            <span>Accept (+Pts) or Disagree (-Pts)</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-[#1d1238] border-2 border-cyan-400 text-xs font-black text-cyan-300 shadow-[0_2px_0_#0e7490]">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span>Live Multiplayer Party</span>
          </div>
        </div>

        {/* Quick Links */}
        <div className="flex items-center gap-4 text-amber-300 text-xs font-black">
          <button 
            onClick={() => handleNav('settings')} 
            className="hover:text-yellow-300 transition-colors"
          >
            ⚙️ Settings
          </button>
          <button 
            onClick={() => handleNav('levels')} 
            className="hover:text-yellow-300 transition-colors"
          >
            🎯 100 Levels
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
