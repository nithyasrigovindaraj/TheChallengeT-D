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
  Gamepad2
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

  // Clean Apple-style navigation without clunky leaderboards or intro buttons
  const navItems: { label: string; view: ViewType; icon: React.ReactNode }[] = [
    { label: 'Party Hub', view: 'dashboard', icon: <Gamepad2 className="w-3.5 h-3.5" /> },
    { label: '100 Levels', view: 'levels', icon: <Layers className="w-3.5 h-3.5" /> },
    { label: 'Achievements', view: 'achievements', icon: <Sparkles className="w-3.5 h-3.5" /> },
    { label: 'Friends', view: 'friends', icon: <Users className="w-3.5 h-3.5" /> },
    { label: 'Shop', view: 'shop', icon: <ShoppingBag className="w-3.5 h-3.5" /> },
  ];

  const handleNav = (view: ViewType) => {
    sound.playClick();
    setCurrentView(view);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full pt-3 px-4 sm:px-6 pointer-events-none">
      <nav className="max-w-5xl mx-auto rounded-full backdrop-blur-2xl bg-[#12092B]/75 border border-white/[0.12] shadow-[0_12px_40px_rgba(0,0,0,0.5),inset_0_1px_1px_rgba(255,255,255,0.15)] px-4 sm:px-6 h-14 flex items-center justify-between gap-4 pointer-events-auto transition-all">
        
        {/* Brand Logo - Minimal Apple Elegance */}
        <div 
          onClick={() => handleNav('dashboard')}
          className="flex items-center gap-2.5 cursor-pointer group shrink-0"
        >
          <div className="relative w-8 h-8 rounded-full bg-gradient-to-tr from-cyan-400 via-purple-500 to-pink-500 p-0.5 shadow-[0_0_15px_rgba(0,245,212,0.4)] group-hover:scale-105 transition-transform">
            <div className="w-full h-full bg-[#0B0716] rounded-full flex items-center justify-center">
              <Zap className="w-4 h-4 text-cyan-300 group-hover:text-pink-300 transition-colors" />
            </div>
          </div>
          <span className="font-['Orbitron'] font-black text-base tracking-wider bg-clip-text text-transparent bg-gradient-to-r from-white via-cyan-200 to-pink-200">
            TRUTHVERSE
          </span>
        </div>

        {/* Desktop Nav Links - Smooth Apple Floating Tabs */}
        <div className="hidden md:flex items-center gap-1 bg-white/[0.04] p-1 rounded-full border border-white/[0.06]">
          {navItems.map((item) => {
            const isActive = currentView === item.view;
            return (
              <button
                key={item.view}
                onClick={() => handleNav(item.view)}
                className={`relative px-3.5 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 transition-all duration-200 ${
                  isActive
                    ? 'text-white bg-white/[0.12] shadow-[0_2px_12px_rgba(0,0,0,0.3)] border border-white/[0.15]'
                    : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                {item.icon}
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
              className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-mono font-medium animate-pulse hover:bg-emerald-500/30 transition-all"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>{activeRoom.code}</span>
            </button>
          )}

          {/* Sound Toggle */}
          <button
            onClick={toggleMute}
            className={`p-2 rounded-full border text-xs transition-all ${
              isMuted
                ? 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                : 'bg-white/[0.05] border-white/10 text-slate-300 hover:text-white hover:bg-white/10'
            }`}
            title={isMuted ? 'Muted' : 'Sound Active'}
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>

          {/* Coins Pill */}
          <div 
            onClick={() => handleNav('shop')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs font-mono font-semibold cursor-pointer hover:bg-amber-500/20 transition-all"
            title="Your Cyber Coins"
          >
            <Coins className="w-3.5 h-3.5 text-amber-400" />
            <span>{user.coins.toLocaleString()}</span>
          </div>

          {/* User Profile Avatar */}
          <button
            onClick={() => handleNav('profile')}
            className="relative flex items-center justify-center p-0.5 rounded-full border border-white/20 hover:scale-105 transition-transform"
          >
            <img
              src={user.avatar}
              alt={user.username}
              className={`w-7 h-7 rounded-full object-cover ${user.frame || ''}`}
            />
          </button>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-full bg-white/[0.05] border border-white/10 text-slate-300 hover:text-white"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden max-w-5xl mx-auto mt-2 p-4 rounded-3xl backdrop-blur-2xl bg-[#12092B]/95 border border-white/15 shadow-2xl flex flex-col gap-2 pointer-events-auto animate-fadeIn">
          {navItems.map((item) => (
            <button
              key={item.view}
              onClick={() => handleNav(item.view)}
              className="px-4 py-2.5 rounded-2xl text-left text-xs font-medium text-slate-200 hover:bg-white/10 flex items-center gap-2.5"
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      )}
    </header>
  );
};
