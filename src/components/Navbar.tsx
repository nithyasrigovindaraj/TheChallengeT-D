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
    <header className="sticky top-0 z-40 w-full pt-2 sm:pt-3 px-2 sm:px-6 pointer-events-none">
      <nav className="max-w-5xl mx-auto mc-panel px-2.5 sm:px-5 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-3 pointer-events-auto transition-all">
        
        {/* Socrates Minecraft Voxel Mascot & Logo */}
        <div 
          onClick={() => handleNav('dashboard')}
          className="flex items-center gap-2 cursor-pointer group min-w-0"
        >
          <div className="mc-slot w-9 h-9 sm:w-11 sm:h-11 p-0.5 group-hover:scale-105 transition-transform overflow-hidden shrink-0">
            <img
              src="/socrates/socrates_minecraft.png"
              alt="Minecraft Socrates"
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/socrates/socrates_avatar.png';
              }}
            />
          </div>
          <div className="flex flex-col text-left min-w-0">
            <span className="font-mc text-[10px] sm:text-sm text-[#facc15] mc-text-shadow-gold tracking-wide truncate">
              SOCRATES CRAFT
            </span>
            <span className="hidden sm:block text-[9px] font-pixel text-[#86efac] tracking-wider uppercase">
              ★ PIXEL PARTY ARENA
            </span>
          </div>
        </div>

        {/* Desktop Nav Links - Minecraft Hotbar Slots */}
        <div className="hidden md:flex items-center gap-1.5 p-1 mc-slot bg-[#141111]">
          {navItems.map((item) => {
            const isActive = currentView === item.view;
            return (
              <button
                key={item.view}
                onClick={() => handleNav(item.view)}
                className={`relative px-3 py-1.5 text-[11px] font-pixel flex items-center gap-1.5 transition-all ${
                  isActive
                    ? 'bg-[#3b3535] border-t-2 border-l-2 border-white/50 border-b-2 border-r-2 border-black text-[#55FF55] mc-text-shadow'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Right Utility Island */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {/* Active Room Indicator */}
          {activeRoom && currentView !== 'game_room' && currentView !== 'waiting_room' && (
            <button
              onClick={() => handleNav(activeRoom.status === 'waiting' ? 'waiting_room' : 'game_room')}
              className="mc-btn-emerald px-2 sm:px-3 py-1 sm:py-1.5 text-[9px] sm:text-[10px] flex items-center gap-1 animate-pulse"
            >
              <span>⚔️</span>
              <span className="max-w-[56px] sm:max-w-none truncate">{activeRoom.code}</span>
            </button>
          )}

          {/* Sound Toggle */}
          <button
            onClick={toggleMute}
            className={`mc-btn p-1.5 sm:p-2 text-xs transition-all ${
              isMuted ? 'opacity-50' : 'text-[#facc15]'
            }`}
            title={isMuted ? 'Muted' : 'Sound Active'}
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
          </button>

          {/* Minecraft Emerald Bank */}
          <div 
            onClick={() => handleNav('shop')}
            className="mc-slot flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 cursor-pointer hover:bg-[#282222] transition-colors"
            title="Emeralds"
          >
            <span className="text-[11px] sm:text-xs">🟩</span>
            <span className="font-mc text-[9px] sm:text-[10px] text-[#55FF55] mc-text-shadow">
              {user.coins.toLocaleString()}
            </span>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden mc-btn p-1.5 text-xs"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden max-w-5xl mx-auto mt-2 p-3 mc-panel flex flex-col gap-1.5 pointer-events-auto">
          {navItems.map((item) => (
            <button
              key={item.view}
              onClick={() => handleNav(item.view)}
              className="px-3 py-2 text-left text-xs font-mc text-yellow-300 hover:bg-[#333] flex items-center gap-2.5 transition-colors"
            >
              <span className="text-sm">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      )}
    </header>
  );
};
