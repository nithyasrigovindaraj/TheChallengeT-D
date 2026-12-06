import React from 'react';
import { ShieldCheck, Heart, Zap, Sparkles, Swords, Pickaxe, Bot, Settings, Layers, Trophy } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { sound } from '../services/soundEngine';

export const Footer: React.FC = () => {
  const { setCurrentView } = useGame();

  const handleNav = (view: any) => {
    sound.playClick();
    setCurrentView(view);
  };

  return (
    <footer className="relative z-10 mt-4 sm:mt-6 w-full border-t-4 border-[#333] mc-panel-dark text-slate-200 text-xs py-6 sm:py-8 px-3 sm:px-6 lg:px-8 font-pixel select-none">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 sm:gap-8">
        
        {/* Brand & Voxel Socrates Motto */}
        <div className="flex flex-col items-center md:items-start text-center md:text-left gap-2">
          <div className="flex items-center gap-3">
            <div className="mc-slot w-10 h-10 p-0.5 bg-[#222]">
              <img 
                src="/socrates/socrates_minecraft.png" 
                alt="Minecraft Socrates" 
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/socrates/socrates_avatar.png';
                }}
              />
            </div>
            <div>
              <span className="font-mc text-sm sm:text-base text-yellow-300 mc-text-shadow tracking-wider block">
                SOCRATES CRAFT
              </span>
              <span className="text-[10px] text-emerald-400 font-pixel">
                v1.20 MULTIPLAYER PARTY SERVER
              </span>
            </div>
          </div>
          <p className="text-slate-300 max-w-sm text-[11px] font-pixel leading-relaxed">
            "The unexamined life is not craftable!" Mine truths, submit wild dare proofs, and conquer the Redstone Hot Seat with your squad.
          </p>
        </div>

        {/* Minecraft Server Feature Badges */}
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 mc-panel bg-[#222] text-[10px] text-yellow-300 font-pixel">
            <Swords className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>Accept (+Pts) / Disagree (-Pts)</span>
          </div>

          <div className="flex items-center gap-1.5 px-2.5 py-1.5 mc-panel bg-[#222] text-[10px] text-rose-300 font-pixel">
            <Bot className="w-3.5 h-3.5 text-rose-400 shrink-0" />
            <span>Redstone AI Deepfake Anti-Cheat</span>
          </div>

          <div className="flex items-center gap-1.5 px-2.5 py-1.5 mc-panel bg-[#222] text-[10px] text-pink-300 font-pixel">
            <Heart className="w-3.5 h-3.5 text-pink-400 shrink-0" />
            <span>Cuppid Multiplayer (2–10 Players)</span>
          </div>
        </div>

        {/* Quick Links with Minecraft Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-xs font-mc">
          <button 
            onClick={() => handleNav('settings')} 
            className="mc-btn px-3 py-1.5 text-[10px] flex items-center gap-1.5"
          >
            <Settings className="w-3 h-3 text-yellow-300" />
            <span>Settings</span>
          </button>
          <button 
            onClick={() => handleNav('levels')} 
            className="mc-btn px-3 py-1.5 text-[10px] flex items-center gap-1.5"
          >
            <Layers className="w-3 h-3 text-emerald-400" />
            <span>100 Levels</span>
          </button>
          <button 
            onClick={() => handleNav('achievements')} 
            className="mc-btn px-3 py-1.5 text-[10px] flex items-center gap-1.5"
          >
            <Trophy className="w-3 h-3 text-cyan-400" />
            <span>Badges</span>
          </button>
        </div>
      </div>

      {/* Bottom Minecraft Server Status */}
      <div className="max-w-6xl mx-auto mt-6 pt-4 border-t border-[#333] flex flex-col sm:flex-row items-center justify-between gap-2 text-slate-400 text-[10px] font-pixel text-center sm:text-left">
        <span className="text-emerald-400">
          ● SERVER ONLINE • PING 12ms • SUPABASE REALTIME SYNC
        </span>
        <span>© 2026 SOCRATES CRAFT. ALL RIGHTS RESERVED.</span>
      </div>
    </footer>
  );
};
