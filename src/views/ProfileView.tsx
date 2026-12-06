import React, { useState } from 'react';
import { 
  User, 
  Coins, 
  Flame, 
  Trophy, 
  Layers, 
  Sparkles, 
  ShieldCheck, 
  CheckCircle2, 
  Clock, 
  Edit3, 
  Share2,
  Calendar,
  Heart,
  LogOut
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { sound } from '../services/soundEngine';
import { LEVELS } from '../data/levels';
import { ACHIEVEMENTS } from '../data/achievements';

export const ProfileView: React.FC = () => {
  const { user, updateProfile, setCurrentView, logout } = useGame();
  const [isEditing, setIsEditing] = useState(false);
  const [newUsername, setNewUsername] = useState(user.username);

  const currentLevelInfo = LEVELS[user.level - 1] || LEVELS[0];
  const nextLevelInfo = LEVELS[user.level] || LEVELS[99];

  const handleSaveUsername = () => {
    sound.playSuccess();
    if (newUsername.trim()) {
      updateProfile({ username: newUsername.trim() });
    }
    setIsEditing(false);
  };

  // Real tracked game sessions for the player (Zero mock / zero random data)
  const realGameSessions = user.gameHistory || [];

  return (
    <div className="relative z-10 w-full max-w-5xl mx-auto px-4 py-8 space-y-8">
      
      {/* Profile Header Card */}
      <div className="relative p-6 sm:p-8 rounded-3xl bg-slate-900/80 border border-purple-500/30 backdrop-blur-xl shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
          {/* Avatar with equipped frame */}
          <div className="relative">
            <img
              src={user.avatar}
              alt={user.username}
              className={`w-24 h-24 rounded-3xl object-cover border-2 border-purple-400 shadow-glow-purple ${user.frame || ''}`}
            />
            <span className="absolute -bottom-2 -right-2 px-2 py-0.5 rounded-full bg-slate-950 text-amber-400 border border-amber-400 font-mono text-xs font-bold">
              LVL {user.level}
            </span>
          </div>

          <div>
            <div className="flex items-center justify-center sm:justify-start gap-2">
              {isEditing ? (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    className="px-3 py-1 rounded-xl bg-slate-950 border border-purple-500 text-white text-sm font-['Orbitron']"
                  />
                  <button
                    onClick={handleSaveUsername}
                    className="px-3 py-1 rounded-xl bg-purple-600 text-white text-xs font-bold"
                  >
                    Save
                  </button>
                </div>
              ) : (
                <>
                  <h1 className="text-2xl font-black font-['Orbitron'] text-white">
                    {user.username}
                  </h1>
                  <button
                    onClick={() => setIsEditing(true)}
                    className="p-1 text-slate-400 hover:text-white"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>

            <p className="text-xs text-purple-300 font-mono mt-1">
              Title: <strong className="text-white">{currentLevelInfo.name}</strong> • Zone {currentLevelInfo.zoneId} ({currentLevelInfo.zoneName})
            </p>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 mt-3 text-xs text-slate-400 font-mono">
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" /> Joined Truthverse
              </span>
              <span className="flex items-center gap-1 text-emerald-400">
                <ShieldCheck className="w-3.5 h-3.5" /> ID: {user.id}
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => {
              sound.playClick();
              navigator.clipboard?.writeText(window.location.origin);
              alert('Profile link copied to clipboard!');
            }}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Share2 className="w-4 h-4" />
            <span>Share Profile</span>
          </button>
          <button
            onClick={() => {
              sound.playClick();
              setCurrentView('shop');
            }}
            className="px-4 py-2 rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 hover:bg-cyan-500/30 text-xs font-bold font-['Orbitron'] transition-colors"
          >
            Cosmetic Shop
          </button>
          <button
            onClick={() => {
              logout();
              setCurrentView('login');
            }}
            className="px-4 py-2 rounded-xl bg-rose-500/20 text-rose-300 border border-rose-500/40 hover:bg-rose-500/30 text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Switch Player / Sign Out</span>
          </button>
        </div>
      </div>

      {/* 2. Player Career Statistics Grid */}
      <div>
        <h2 className="text-lg font-bold font-['Orbitron'] text-white mb-4">
          CAREER COMBAT STATISTICS
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/10 text-center">
            <span className="text-[10px] text-slate-400 uppercase font-mono">Games Played</span>
            <p className="text-2xl font-black font-['Orbitron'] text-white mt-1">
              {user.stats.gamesPlayed}
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/10 text-center">
            <span className="text-[10px] text-slate-400 uppercase font-mono">Victories</span>
            <p className="text-2xl font-black font-['Orbitron'] text-cyan-400 mt-1">
              {user.stats.gamesWon}
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/10 text-center">
            <span className="text-[10px] text-slate-400 uppercase font-mono">Truths Answered</span>
            <p className="text-2xl font-black font-['Orbitron'] text-purple-400 mt-1">
              {user.stats.truthsCompleted}
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/10 text-center">
            <span className="text-[10px] text-slate-400 uppercase font-mono">Dares Conquered</span>
            <p className="text-2xl font-black font-['Orbitron'] text-pink-400 mt-1">
              {user.stats.daresCompleted}
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/10 text-center">
            <span className="text-[10px] text-slate-400 uppercase font-mono">Epic Votes Received</span>
            <p className="text-2xl font-black font-['Orbitron'] text-amber-400 mt-1">
              {user.stats.epicVotesReceived} 🌟
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/10 text-center">
            <span className="text-[10px] text-slate-400 uppercase font-mono">Current Streak</span>
            <p className="text-2xl font-black font-['Orbitron'] text-orange-400 mt-1">
              {user.stats.currentStreak} 🔥
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/10 text-center">
            <span className="text-[10px] text-slate-400 uppercase font-mono">Total Coins</span>
            <p className="text-2xl font-black font-['Orbitron'] text-amber-300 mt-1">
              {user.coins.toLocaleString()} 💰
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/10 text-center">
            <span className="text-[10px] text-slate-400 uppercase font-mono">Total XP</span>
            <p className="text-2xl font-black font-['Orbitron'] text-cyan-300 mt-1">
              {user.xp.toLocaleString()} ⚡
            </p>
          </div>
        </div>
      </div>

      {/* 3. Real Match History */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold font-['Orbitron'] text-white">
            PLAYER GAME SESSIONS ({realGameSessions.length})
          </h2>
          <span className="text-xs font-mono text-cyan-300">
            Real Session Ledger
          </span>
        </div>

        {realGameSessions.length === 0 ? (
          <div className="p-8 rounded-3xl bg-slate-900/40 border border-white/10 text-center space-y-2">
            <span className="text-3xl block">🏛️</span>
            <h4 className="text-sm font-bold text-white font-['Orbitron']">
              NO GAME SESSIONS YET
            </h4>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Real session records will appear here automatically when you complete rounds and matches in Socratic party rooms.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {realGameSessions.map((session) => (
              <div
                key={session.id}
                className="p-4 rounded-2xl bg-slate-900/60 border border-white/10 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{session.badge || '🏛️'}</span>
                  <div>
                    <h4 className="text-xs font-bold font-['Orbitron'] text-white">
                      {session.roomName} ({session.mode.toUpperCase()})
                    </h4>
                    <span className="text-[11px] text-slate-400 font-mono">
                      {session.date} • Code: {session.roomCode} • {session.roundsPlayed} Rounds
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  <div className="text-right">
                    <span className="block text-xs font-semibold text-emerald-400">
                      {session.outcome}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      Score: {session.finalScore} pts
                    </span>
                  </div>
                  <span className="px-2.5 py-1 rounded-xl bg-purple-500/20 text-purple-300 font-mono text-xs font-bold">
                    +{session.xpEarned} XP
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

