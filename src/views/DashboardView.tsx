import React, { useState } from 'react';
import { 
  Zap, 
  Flame, 
  Heart, 
  Users, 
  Swords, 
  Dice5, 
  Timer, 
  Trophy, 
  Sparkles, 
  Coins, 
  Play, 
  Plus, 
  ArrowRight, 
  Gift, 
  CheckCircle2, 
  Layers,
  HelpCircle,
  Clock
} from 'lucide-react';
import { useGame, ViewType } from '../context/GameContext';
import { ChaosWheelModal } from '../components/ChaosWheelModal';
import { MysteryBoxModal } from '../components/MysteryBoxModal';
import { ConsentModal } from '../components/ConsentModal';
import { sound } from '../services/soundEngine';
import { LEVELS } from '../data/levels';

export const DashboardView: React.FC = () => {
  const { 
    user, 
    setCurrentView, 
    activeRoom, 
    dailyChallenge, 
    claimDailyChallenge,
    createRoom
  } = useGame();

  const [isWheelOpen, setIsWheelOpen] = useState(false);
  const [isMysteryBoxOpen, setIsMysteryBoxOpen] = useState(false);
  const [isConsentOpen, setIsConsentOpen] = useState(false);
  const [dashboardLevel, setDashboardLevel] = useState<number>(user.level || 1);

  const handleNav = (view: ViewType) => {
    sound.playClick();
    setCurrentView(view);
  };

  const handleQuickCreateMode = (mode: any) => {
    sound.playClick();
    if (mode === 'couple') {
      setIsConsentOpen(true);
      return;
    }
    createRoom({
      name: `${user.username}'s ${mode.toUpperCase()} Arena`,
      mode,
      selectedLevel: user.level || 1,
      categories: mode === 'couple' ? ['Couples & Romance', 'Love'] : ['Funny', 'Friendship', 'Performance', 'Creative'],
      maxPlayers: mode === 'couple' ? 2 : mode === '1v1' ? 2 : 6,
      turnDuration: 60
    });
  };

  const currentLevelData = LEVELS[user.level - 1] || LEVELS[0];
  const nextLevelData = LEVELS[user.level] || LEVELS[99];
  const progressPercent = Math.min(
    100,
    Math.max(5, (user.xp / (user.xp + user.xpToNextLevel)) * 100)
  );

  return (
    <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* 1. Welcome & Player Status Hero Banner */}
      <div className="relative rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-purple-950/70 via-slate-900/80 to-cyan-950/70 border border-purple-500/30 shadow-2xl backdrop-blur-xl overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-6">
          
          {/* Avatar & Greetings */}
          <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
            <div className="relative cursor-pointer group" onClick={() => handleNav('profile')}>
              <img
                src={user.avatar}
                alt={user.username}
                className={`w-20 h-20 rounded-2xl object-cover border-2 border-purple-400 shadow-glow-purple group-hover:scale-105 transition-transform ${user.frame || ''}`}
              />
              <span className="absolute -bottom-2 -right-2 px-2 py-0.5 rounded-full bg-slate-950 text-cyan-400 border border-cyan-400 font-mono text-[10px] font-bold">
                ZONE {currentLevelData.zoneId}
              </span>
            </div>

            <div>
              <div className="flex items-center gap-2 justify-center sm:justify-start">
                <h1 className="text-2xl sm:text-3xl font-black font-['Orbitron'] text-white">
                  WELCOME BACK, {user.username.toUpperCase()}
                </h1>
                <span className="text-xl">{currentLevelData.icon}</span>
              </div>
              <p className="text-xs text-purple-300 font-mono mt-0.5">
                Current Title: <strong className="text-white">{currentLevelData.name}</strong> • {currentLevelData.zoneName}
              </p>

              {/* XP Progress Bar */}
              <div className="mt-4 w-full sm:w-80">
                <div className="flex justify-between text-[11px] text-slate-300 mb-1 font-mono">
                  <span>Level {user.level} ({user.xp.toLocaleString()} XP)</span>
                  <span>Next: Lvl {user.level + 1} ({user.xpToNextLevel} to go)</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-950 border border-white/10 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-purple-500 via-pink-500 to-cyan-400 transition-all duration-500 rounded-full"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Top Right Quick Stats / Continue Button */}
          <div className="flex flex-wrap sm:flex-col items-center sm:items-end gap-3 shrink-0">
            {activeRoom && (
              <button
                onClick={() => handleNav(activeRoom.status === 'waiting' ? 'waiting_room' : 'game_room')}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-bold font-['Orbitron'] text-xs tracking-wider shadow-lg shadow-emerald-500/20 flex items-center gap-2 animate-bounce"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>CONTINUE MATCH ({activeRoom.code})</span>
              </button>
            )}

            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-slate-900/80 border border-amber-500/30 flex items-center gap-2.5">
                <Coins className="w-5 h-5 text-amber-400" />
                <div>
                  <span className="block text-[10px] text-slate-400 uppercase font-mono">Coins</span>
                  <span className="text-sm font-bold font-['Orbitron'] text-amber-300">{user.coins.toLocaleString()}</span>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-slate-900/80 border border-purple-500/30 flex items-center gap-2.5">
                <Flame className="w-5 h-5 text-purple-400" />
                <div>
                  <span className="block text-[10px] text-slate-400 uppercase font-mono">Win Streak</span>
                  <span className="text-sm font-bold font-['Orbitron'] text-purple-300">{user.stats.currentStreak} 🔥</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Interactive Special Features: Daily Challenge & Chaos Wheel & Mystery Box */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Daily Challenge Card */}
        <div className="p-6 rounded-3xl bg-slate-900/70 backdrop-blur-xl border border-cyan-500/30 glass-card-hover flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono uppercase bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                Daily Protocol
              </span>
              <span className="text-xs text-amber-400 font-bold font-['Orbitron']">
                +{dailyChallenge.rewardCoins} Coins • +{dailyChallenge.rewardXp} XP
              </span>
            </div>

            <h3 className="text-base font-bold text-white font-['Orbitron']">
              {dailyChallenge.title}
            </h3>
            <p className="text-xs text-slate-300 mt-1">
              {dailyChallenge.description}
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between">
            <span className="text-xs text-slate-400 font-mono">
              Status: {dailyChallenge.claimed ? 'Claimed' : `${user.stats.daresCompleted >= 2 ? 'Completed' : '1/2 Active'}`}
            </span>
            <button
              onClick={() => {
                if (!dailyChallenge.claimed) {
                  claimDailyChallenge();
                }
              }}
              disabled={dailyChallenge.claimed}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold font-['Orbitron'] transition-all ${
                dailyChallenge.claimed
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-md shadow-cyan-500/30'
              }`}
            >
              {dailyChallenge.claimed ? 'CLAIMED' : 'CLAIM REWARD'}
            </button>
          </div>
        </div>

        {/* Spin the Chaos Wheel Card */}
        <div 
          onClick={() => {
            sound.playClick();
            setIsWheelOpen(true);
          }}
          className="p-6 rounded-3xl bg-gradient-to-br from-purple-950/60 to-slate-900/70 border border-purple-500/40 glass-card-hover cursor-pointer flex flex-col justify-between group"
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono uppercase bg-purple-500/20 text-purple-300 border border-purple-500/30">
                LUCK ENGINE
              </span>
              <Sparkles className="w-4 h-4 text-pink-400 group-hover:rotate-12 transition-transform" />
            </div>

            <h3 className="text-base font-bold text-white font-['Orbitron'] group-hover:text-purple-300 transition-colors">
              SPIN THE CHAOS WHEEL
            </h3>
            <p className="text-xs text-slate-300 mt-1">
              Take a chance for 250 Coins, double XP modifiers, and free turn skips!
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-xs text-purple-400 font-semibold font-mono">
            <span>Spin Free Today</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* Mystery Box Card */}
        <div 
          onClick={() => {
            sound.playClick();
            setIsMysteryBoxOpen(true);
          }}
          className="p-6 rounded-3xl bg-gradient-to-br from-cyan-950/60 to-slate-900/70 border border-cyan-500/40 glass-card-hover cursor-pointer flex flex-col justify-between group"
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono uppercase bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                CYBER VAULT
              </span>
              <Gift className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
            </div>

            <h3 className="text-base font-bold text-white font-['Orbitron'] group-hover:text-cyan-300 transition-colors">
              OPEN MYSTERY BOX
            </h3>
            <p className="text-xs text-slate-300 mt-1">
              Crack open an encrypted supply drop to collect surprise rewards.
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-xs text-cyan-400 font-semibold font-mono">
            <span>Crack Vault</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>
      </div>

      {/* Level Selection Match Launcher (5 Questions Per Level) */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-purple-950/80 via-slate-900 to-cyan-950/80 border border-cyan-500/30 backdrop-blur-xl shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-1 text-center md:text-left">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono font-bold uppercase">
            <Layers className="w-3.5 h-3.5" />
            <span>PROGRESSIVE LEVEL SYSTEM • 5 QUESTIONS PER LEVEL</span>
          </div>
          <h2 className="text-xl font-black font-['Orbitron'] text-white">
            SELECT LEVEL TO PLAY (1 TO 100)
          </h2>
          <p className="text-xs text-slate-300 max-w-xl">
            Select your level (e.g. Level 5). Each level delivers exactly <strong>5 distinct questions</strong> where players choose Truth or Dare with distinct challenges.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
          <div className="flex items-center gap-2 bg-slate-950 px-3 py-2 rounded-2xl border border-white/10">
            <span className="text-xs text-slate-400 font-mono">Level:</span>
            <input
              type="number"
              min={1}
              max={100}
              value={dashboardLevel}
              onChange={(e) => {
                const val = parseInt(e.target.value);
                if (!isNaN(val)) setDashboardLevel(Math.max(1, Math.min(100, val)));
              }}
              className="w-16 text-center font-['Orbitron'] font-black text-cyan-300 bg-transparent border-b border-cyan-400 focus:outline-none text-base"
            />
          </div>

          <div className="flex gap-1.5">
            {[1, 5, 10, 25, 50, 100].map(lvl => (
              <button
                key={lvl}
                type="button"
                onClick={() => {
                  sound.playClick();
                  setDashboardLevel(lvl);
                }}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-mono font-bold transition-all ${
                  dashboardLevel === lvl
                    ? 'bg-cyan-500 text-slate-950 shadow-[0_0_10px_#22d3ee]'
                    : 'bg-slate-950 border border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                Lvl {lvl}
              </button>
            ))}
          </div>

          <button
            onClick={() => {
              sound.playClick();
              createRoom({
                name: `${user.username}'s Level ${dashboardLevel} Arena`,
                mode: 'classic',
                selectedLevel: dashboardLevel,
                categories: ['Funny', 'Friendship', 'Performance', 'Creative'],
                maxPlayers: 6,
                turnDuration: 60
              });
            }}
            className="px-5 py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black font-['Orbitron'] text-xs tracking-wider uppercase flex items-center gap-2 shadow-lg shadow-cyan-500/25 active:scale-95 transition-all"
          >
            <span>START LEVEL {dashboardLevel}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 3. Multiplayer Action Bar */}
      <div className="p-6 rounded-3xl bg-slate-900/80 border border-white/10 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold font-['Orbitron'] text-white">
            MULTIPLAYER ROOM ACTIONS
          </h2>
          <p className="text-xs text-slate-400">
            Host private gaming sessions, invite squad members, or join using a room code.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => handleNav('create_room')}
            className="px-5 py-3 rounded-2xl bg-gradient-to-r from-purple-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 text-white font-bold font-['Orbitron'] text-xs tracking-wider shadow-lg shadow-purple-600/20 flex items-center gap-2 active:scale-95 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>CREATE ROOM</span>
          </button>

          <button
            onClick={() => handleNav('join_room')}
            className="px-5 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-white/10 font-bold font-['Orbitron'] text-xs tracking-wider flex items-center gap-2 transition-colors"
          >
            <span>JOIN ROOM CODE</span>
          </button>

          <button
            onClick={() => handleNav('friends')}
            className="px-4 py-3 rounded-2xl bg-slate-800/60 hover:bg-slate-700 text-cyan-300 border border-cyan-500/20 font-bold font-['Orbitron'] text-xs tracking-wider flex items-center gap-2 transition-colors"
          >
            <Users className="w-4 h-4" />
            <span>PLAY WITH FRIENDS</span>
          </button>
        </div>
      </div>

      {/* 4. Game Modes Selection Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-black font-['Orbitron'] text-white">
            SELECT GAME MODE
          </h2>
          <span className="text-xs text-slate-400 font-mono">
            6 Specialized Modes Available
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          {/* Classic */}
          <div 
            onClick={() => handleQuickCreateMode('classic')}
            className="p-6 rounded-3xl bg-slate-900/60 border border-amber-500/30 glass-card-hover cursor-pointer text-left flex flex-col justify-between group"
          >
            <div>
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center mb-3">
                <Flame className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white font-['Orbitron'] group-hover:text-amber-400 transition-colors">
                CLASSIC MODE
              </h3>
              <p className="text-xs text-slate-300 mt-1">
                Alternate choosing Truth or Dare with 2 free skips and host management.
              </p>
            </div>
            <div className="mt-6 flex items-center justify-between text-xs font-semibold text-amber-400 font-mono">
              <span>Start Classic (2-10 Players)</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* Couple Mode */}
          <div 
            onClick={() => handleQuickCreateMode('couple')}
            className="p-6 rounded-3xl bg-slate-900/60 border border-pink-500/30 glass-card-hover cursor-pointer text-left flex flex-col justify-between group"
          >
            <div>
              <div className="w-10 h-10 rounded-xl bg-pink-500/20 text-pink-400 flex items-center justify-center mb-3">
                <Heart className="w-5 h-5 fill-pink-500" />
              </div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white font-['Orbitron'] group-hover:text-pink-400 transition-colors">
                  COUPLE MODE
                </h3>
                <span className="px-1.5 py-0.5 rounded text-[9px] bg-pink-500/20 text-pink-300 font-mono font-bold">Romance</span>
              </div>
              <p className="text-xs text-slate-300 mt-1">
                Intimate romantic memories, appreciation challenges, and couple bonding.
              </p>
            </div>
            <div className="mt-6 flex items-center justify-between text-xs font-semibold text-pink-400 font-mono">
              <span>Enter Partner Arena (2 Players)</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* Squad Mode */}
          <div 
            onClick={() => handleQuickCreateMode('squad')}
            className="p-6 rounded-3xl bg-slate-900/60 border border-cyan-500/30 glass-card-hover cursor-pointer text-left flex flex-col justify-between group"
          >
            <div>
              <div className="w-10 h-10 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center mb-3">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white font-['Orbitron'] group-hover:text-cyan-400 transition-colors">
                SQUAD MODE
              </h3>
              <p className="text-xs text-slate-300 mt-1">
                Group challenges, team missions, and synchronized room voting.
              </p>
            </div>
            <div className="mt-6 flex items-center justify-between text-xs font-semibold text-cyan-400 font-mono">
              <span>Launch Squad (3-10 Players)</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* 1 vs 1 Battle */}
          <div 
            onClick={() => handleQuickCreateMode('1v1')}
            className="p-6 rounded-3xl bg-slate-900/60 border border-purple-500/30 glass-card-hover cursor-pointer text-left flex flex-col justify-between group"
          >
            <div>
              <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center mb-3">
                <Swords className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white font-['Orbitron'] group-hover:text-purple-400 transition-colors">
                ONE VS ONE BATTLE
              </h3>
              <p className="text-xs text-slate-300 mt-1">
                Both players take on the same challenge; spectators crown the victor.
              </p>
            </div>
            <div className="mt-6 flex items-center justify-between text-xs font-semibold text-purple-400 font-mono">
              <span>Enter Duel (2 Combatants)</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* Mystery Mode */}
          <div 
            onClick={() => handleQuickCreateMode('mystery')}
            className="p-6 rounded-3xl bg-slate-900/60 border border-fuchsia-500/30 glass-card-hover cursor-pointer text-left flex flex-col justify-between group"
          >
            <div>
              <div className="w-10 h-10 rounded-xl bg-fuchsia-500/20 text-fuchsia-400 flex items-center justify-center mb-3">
                <Dice5 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white font-['Orbitron'] group-hover:text-fuchsia-400 transition-colors">
                MYSTERY MODE
              </h3>
              <p className="text-xs text-slate-300 mt-1">
                Random surprise challenges, double XP multipliers, and secret operatives.
              </p>
            </div>
            <div className="mt-6 flex items-center justify-between text-xs font-semibold text-fuchsia-400 font-mono">
              <span>Unleash Chaos (2-10 Players)</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* Quick Play */}
          <div 
            onClick={() => handleQuickCreateMode('quick')}
            className="p-6 rounded-3xl bg-slate-900/60 border border-emerald-500/30 glass-card-hover cursor-pointer text-left flex flex-col justify-between group"
          >
            <div>
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-3">
                <Timer className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white font-['Orbitron'] group-hover:text-emerald-400 transition-colors">
                QUICK PLAY
              </h3>
              <p className="text-xs text-slate-300 mt-1">
                Fast 5-round blitz with 30s timers for instant spontaneous fun.
              </p>
            </div>
            <div className="mt-6 flex items-center justify-between text-xs font-semibold text-emerald-400 font-mono">
              <span>Play Fast (5 Rounds)</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </div>
      </div>

      {/* 5. Bottom Previews: 100 Levels, Leaderboard & Achievements */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Level Progression Preview */}
        <div 
          onClick={() => handleNav('levels')}
          className="p-6 rounded-3xl bg-slate-900/80 border border-white/10 glass-card-hover cursor-pointer flex items-center justify-between"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-purple-500/20 text-purple-400 flex items-center justify-center">
              <Layers className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white font-['Orbitron']">
                100 PROGRESSIVE LEVELS
              </h3>
              <p className="text-xs text-slate-400">
                You are currently in Zone {currentLevelData.zoneId}: {currentLevelData.zoneName}.
              </p>
            </div>
          </div>
          <ArrowRight className="w-5 h-5 text-slate-400" />
        </div>

        {/* Leaderboard & Achievements Preview */}
        <div 
          onClick={() => handleNav('leaderboard')}
          className="p-6 rounded-3xl bg-slate-900/80 border border-white/10 glass-card-hover cursor-pointer flex items-center justify-between"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <Trophy className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white font-['Orbitron']">
                GLOBAL LEADERBOARDS
              </h3>
              <p className="text-xs text-slate-400">
                View top players across Daily, Weekly, and All-Time rankings.
              </p>
            </div>
          </div>
          <ArrowRight className="w-5 h-5 text-slate-400" />
        </div>
      </div>

      {/* Modals */}
      <ChaosWheelModal isOpen={isWheelOpen} onClose={() => setIsWheelOpen(false)} />
      <MysteryBoxModal isOpen={isMysteryBoxOpen} onClose={() => setIsMysteryBoxOpen(false)} />
      <ConsentModal
        isOpen={isConsentOpen}
        onConfirm={() => {
          setIsConsentOpen(false);
          createRoom({
            name: `${user.username}'s Couple Suite`,
            mode: 'couple',
            selectedLevel: user.level || 1,
            categories: ['Couples & Romance', 'Love'],
            maxPlayers: 2,
            turnDuration: 90
          });
        }}
        onCancel={() => setIsConsentOpen(false)}
      />
    </div>
  );
};

