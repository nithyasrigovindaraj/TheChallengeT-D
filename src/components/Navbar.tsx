import React, { useState } from 'react';
import { 
  Zap, 
  Coins, 
  Trophy, 
  Layers, 
  Users, 
  ShoppingBag, 
  Volume2, 
  VolumeX, 
  ShieldCheck, 
  Menu, 
  X,
  Compass,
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

  const navItems: { label: string; view: ViewType; icon: React.ReactNode; badge?: string }[] = [
    { label: 'Command Deck', view: 'dashboard', icon: <Gamepad2 className="w-4 h-4" /> },
    { label: '100 Levels', view: 'levels', icon: <Layers className="w-4 h-4" />, badge: '100' },
    { label: 'Leaderboard', view: 'leaderboard', icon: <Trophy className="w-4 h-4" /> },
    { label: 'Achievements', view: 'achievements', icon: <Sparkles className="w-4 h-4" /> },
    { label: 'Friends', view: 'friends', icon: <Users className="w-4 h-4" /> },
    { label: 'Cyber Shop', view: 'shop', icon: <ShoppingBag className="w-4 h-4" /> },
  ];

  if (user.role === 'admin') {
    navItems.push({
      label: 'Admin Desk',
      view: 'admin',
      icon: <ShieldCheck className="w-4 h-4 text-rose-400" />,
      badge: 'PRO'
    });
  }

  const handleNav = (view: ViewType) => {
    sound.playClick();
    setCurrentView(view);
    setMobileMenuOpen(false);
  };

  return (
    <nav className="sticky top-0 z-40 w-full glass-panel border-b border-white/10 bg-[#070913]/85 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        
        {/* Brand Logo */}
        <div 
          onClick={() => handleNav('dashboard')}
          className="flex items-center gap-2 cursor-pointer group shrink-0"
        >
          <div className="relative w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 via-pink-600 to-cyan-400 p-0.5 shadow-glow-purple group-hover:scale-105 transition-transform">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Zap className="w-5 h-5 text-cyan-400 group-hover:text-pink-400 transition-colors" />
            </div>
          </div>
          <div className="flex flex-col">
            <span className="font-['Orbitron'] font-black text-lg tracking-wider bg-clip-text text-transparent bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 drop-shadow">
              TRUTHVERSE
            </span>
            <span className="text-[9px] text-slate-400 tracking-tight -mt-1 hidden sm:block">
              100 Levels • 100 Truths • 100 Dares
            </span>
          </div>
        </div>

        {/* Desktop Nav Links */}
        <div className="hidden lg:flex items-center gap-1">
          {navItems.map((item) => {
            const isActive = currentView === item.view;
            return (
              <button
                key={item.view}
                onClick={() => handleNav(item.view)}
                className={`relative px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  isActive
                    ? 'text-white bg-purple-600/30 border border-purple-500/50 shadow-[0_0_15px_rgba(168,85,247,0.3)]'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
                {item.badge && (
                  <span className="px-1.5 py-0.2 rounded-full text-[9px] font-mono bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* User Balance & Profile Strip */}
        <div className="flex items-center gap-3">
          {/* Active Room Indicator */}
          {activeRoom && currentView !== 'game_room' && currentView !== 'waiting_room' && (
            <button
              onClick={() => handleNav(activeRoom.status === 'waiting' ? 'waiting_room' : 'game_room')}
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-mono animate-pulse hover:bg-emerald-500/30"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span>Room: {activeRoom.code}</span>
            </button>
          )}

          {/* Sound Toggle */}
          <button
            onClick={toggleMute}
            className={`p-2 rounded-xl border text-xs transition-colors ${
              isMuted
                ? 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                : 'bg-slate-800/60 border-white/10 text-slate-300 hover:text-white'
            }`}
            title={isMuted ? 'Sound Muted' : 'Sound Effects Active'}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {/* Coins Display */}
          <div 
            onClick={() => handleNav('shop')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 cursor-pointer hover:bg-amber-500/20 transition-colors shadow-sm"
            title="Cyber Coins"
          >
            <Coins className="w-4 h-4 text-amber-400" />
            <span className="font-['Orbitron'] font-bold text-xs">{user.coins.toLocaleString()}</span>
          </div>

          {/* Level Pill */}
          <div 
            onClick={() => handleNav('levels')}
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-purple-500/10 border border-purple-500/30 cursor-pointer hover:bg-purple-500/20 transition-colors"
            title="Player Level & Progression"
          >
            <span className="text-[10px] text-purple-300 font-bold uppercase font-['Orbitron']">
              LVL {user.level}
            </span>
            <div className="w-16 h-1.5 rounded-full bg-slate-800 overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-purple-500 to-cyan-400" 
                style={{ width: `${Math.min(100, Math.max(10, (user.xp / (user.xp + user.xpToNextLevel)) * 100))}%` }} 
              />
            </div>
          </div>

          {/* Profile Avatar */}
          <button
            onClick={() => handleNav('profile')}
            className="relative flex items-center justify-center p-0.5 rounded-full border border-purple-500/40 hover:scale-105 transition-transform"
          >
            <img
              src={user.avatar}
              alt={user.username}
              className={`w-8 h-8 rounded-full object-cover ${user.frame || ''}`}
            />
          </button>

          {/* Mobile Menu Hamburger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden px-4 pt-2 pb-6 border-t border-white/10 bg-slate-950/95 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.view}
              onClick={() => handleNav(item.view)}
              className={`w-full px-4 py-2.5 rounded-xl text-left text-xs font-semibold flex items-center justify-between ${
                currentView === item.view
                  ? 'bg-purple-600/30 text-white border border-purple-500/50'
                  : 'text-slate-300 hover:bg-white/5'
              }`}
            >
              <div className="flex items-center gap-2">
                {item.icon}
                <span>{item.label}</span>
              </div>
              {item.badge && (
                <span className="px-2 py-0.5 rounded-full text-[10px] bg-cyan-500/20 text-cyan-300 font-mono">
                  {item.badge}
                </span>
              )}
            </button>
          ))}
          <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs text-slate-400 px-2">
            <span>Level {user.level} • {user.xp} XP</span>
            <button
              onClick={() => handleNav('settings')}
              className="text-cyan-400 underline"
            >
              Settings
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};
