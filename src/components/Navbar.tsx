import React, { useState } from 'react';
import { 
  Zap, 
  Coins, 
  Layers, 
  Users, 
  ShoppingBag, 
  Volume2, 
  VolumeX, 
  Menu, 
  X,
  Sparkles,
  Gamepad2,
  Trophy
} from 'lucide-react';
import { useGame, ViewType } from '../context/GameContext';
import { sound } from '../services/soundEngine';

export const Navbar: React.FC = () => {
  const { 
    user, 
    currentView, 
    setCurrentView, 
    isMuted, 
    toggleMute, 
    activeRoom 
  } = useGame();
  
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Crisp, modern game navigation items
  const navItems: { label: string; view: ViewType; icon: React.ReactNode }[] = [
    { label: 'Party Hub', view: 'dashboard', icon: <Gamepad2 className="w-3.5 h-3.5" /> },
    { label: '100 Levels', view: 'levels', icon: <Layers className="w-3.5 h-3.5" /> },
    { label: 'Badges', view: 'achievements', icon: <Trophy className="w-3.5 h-3.5" /> },
    { label: 'Friends', view: 'friends', icon: <Users className="w-3.5 h-3.5" /> },
    { label: 'Shop', view: 'shop', icon: <ShoppingBag className="w-3.5 h-3.5" /> },
  ];

  const handleNav = (view: ViewType) => {
    sound.playClick();
    setCurrentView(view);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full pt-3 px-3 sm:px-6 pointer-events-none">
      <nav className="max-w-5xl mx-auto rounded-3xl backdrop-blur-xl bg-[#140b2b]/80 border-3 border-amber-400/50 shadow-[0_8px_0_rgba(0,0,0,0.4),0_15px_30px_rgba(0,0,0,0.6)] px-4 sm:px-6 h-16 flex items-center justify-between gap-3 pointer-events-auto transition-all">
        
        {/* Socrates Cartoon Mascot & Logo */}
        <div 
          onClick={() => handleNav('dashboard')}
          className="flex items-center gap-2.5 cursor-pointer group shrink-0"
        >
          <div className="relative w-11 h-11 rounded-2xl bg-gradient-to-tr from-amber-400 to-yellow-300 p-0.5 shadow-[0_4px_0_#b45309] group-hover:scale-110 transition-transform overflow-hidden border-2 border-white/40">
            <img
              src="/socrates/socrates_cartoon.png"
              alt="Cartoon Socrates"
              className="w-full h-full object-cover rounded-2xl"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/socrates/socrates_avatar.png';
              }}
            />
          </div>
          <div className="flex flex-col text-left">
            <span className="font-['Luckiest_Guy',cursive] font-black text-xl tracking-wide bg-clip-text text-transparent bg-gradient-to-r from-yellow-300 via-amber-300 to-yellow-400 drop-shadow-[0_2px_0_#78350f]">
              SOCRATES!
            </span>
            <span className="text-[10px] font-bold text-amber-300 tracking-wider uppercase -mt-0.5 hidden sm:block">
              Party Arena
            </span>
          </div>
        </div>

        {/* Desktop Nav Links - Bouncy Cartoon Buttons */}
        <div className="hidden md:flex items-center gap-1.5 bg-black/40 p-1.5 rounded-2xl border border-white/10">
          {navItems.map((item) => {
            const isActive = currentView === item.view;
            return (
              <button
                key={item.view}
                onClick={() => handleNav(item.view)}
                className={`relative px-3.5 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all duration-150 ${
                  isActive
                    ? 'bg-amber-400 text-slate-950 shadow-[0_3px_0_#b45309] translate-y-[-1px]'
                    : 'text-slate-200 hover:text-white hover:bg-white/10'
                }`}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Right Utility Island */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Active Room Indicator */}
          {activeRoom && currentView !== 'game_room' && currentView !== 'waiting_room' && (
            <button
              onClick={() => handleNav(activeRoom.status === 'waiting' ? 'waiting_room' : 'game_room')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500 text-slate-950 text-xs font-black shadow-[0_3px_0_#065f46] animate-bounce"
            >
              <span className="w-2 h-2 rounded-full bg-white animate-ping" />
              <span>ROOM: {activeRoom.code}</span>
            </button>
          )}

          {/* Sound Toggle */}
          <button
            onClick={toggleMute}
            className={`p-2.5 rounded-2xl border-2 text-xs transition-all ${
              isMuted
                ? 'bg-rose-500/20 border-rose-500/40 text-rose-300'
                : 'bg-slate-800 border-white/15 text-slate-200 hover:scale-105 active:scale-95'
            }`}
            title={isMuted ? 'Muted' : 'Sound Active'}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-amber-400" />}
          </button>

          {/* Chunky Cartoon Coin Purse */}
          <div 
            onClick={() => handleNav('shop')}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-2xl bg-gradient-to-b from-amber-300 to-amber-500 border-2 border-yellow-200 text-slate-950 text-xs font-black cursor-pointer shadow-[0_3px_0_#b45309] hover:scale-105 active:scale-95 transition-all"
            title="Coins"
          >
            <span className="text-sm">🪙</span>
            <span>{user.coins.toLocaleString()}</span>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-2xl bg-slate-800 border border-white/15 text-slate-200"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden max-w-5xl mx-auto mt-2 p-4 rounded-3xl backdrop-blur-2xl bg-[#140b2b]/95 border-3 border-amber-400/40 shadow-2xl flex flex-col gap-2 pointer-events-auto">
          {navItems.map((item) => (
            <button
              key={item.view}
              onClick={() => handleNav(item.view)}
              className="px-4 py-3 rounded-2xl text-left text-sm font-black text-slate-100 hover:bg-amber-400 hover:text-slate-950 flex items-center gap-3 transition-colors"
            >
              <span className="text-lg">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      )}
    </header>
  );
};
