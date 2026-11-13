import React, { useState } from 'react';
import { Trophy, Medal, Crown, Flame, Coins, Sparkles, Users } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { MOCK_LEADERBOARD } from '../services/storage';
import { sound } from '../services/soundEngine';

type LeaderboardTab = 'daily' | 'weekly' | 'alltime' | 'friends';

export const LeaderboardView: React.FC = () => {
  const { user } = useGame();
  const [activeTab, setActiveTab] = useState<LeaderboardTab>('alltime');

  let entries = [...MOCK_LEADERBOARD];
  if (activeTab === 'friends') {
    entries = entries.filter(e => e.isFriend || e.userId === user.id);
  }

  // Ensure current user is in leaderboard
  const userEntryIndex = entries.findIndex(e => e.userId === user.id);
  if (userEntryIndex >= 0) {
    entries[userEntryIndex] = {
      ...entries[userEntryIndex],
      username: user.username,
      avatar: user.avatar,
      level: user.level,
      xp: user.xp,
      coins: user.coins
    };
  }

  // Sort descending by XP
  entries.sort((a, b) => b.xp - a.xp);

  return (
    <div className="relative z-10 w-full max-w-4xl mx-auto px-4 py-8 space-y-6">
      
      {/* Header */}
      <div className="p-8 rounded-3xl bg-slate-900/80 border border-amber-500/30 backdrop-blur-xl shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold uppercase mb-2">
            <Trophy className="w-3.5 h-3.5" />
            <span>GLOBAL HALL OF FAME</span>
          </div>
          <h1 className="text-3xl font-black font-['Orbitron'] text-white">
            TRUTHVERSE LEADERBOARD
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Top gladiators ranked by verified challenge mastery and Epic votes.
          </p>
        </div>

        {/* User Rank Card */}
        <div className="p-4 rounded-2xl bg-slate-950/80 border border-white/10 text-center">
          <span className="text-[10px] text-slate-400 font-mono uppercase">Your Position</span>
          <div className="text-2xl font-black font-['Orbitron'] text-cyan-400 mt-0.5">
            RANK #5
          </div>
          <span className="text-xs text-slate-500 font-mono">{user.xp.toLocaleString()} XP</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex p-1 rounded-2xl bg-slate-950 border border-white/10 text-xs">
        {[
          { id: 'daily', label: 'Daily Blitz' },
          { id: 'weekly', label: 'Weekly Tournament' },
          { id: 'alltime', label: 'All-Time Legends' },
          { id: 'friends', label: 'Friends Circle' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              sound.playClick();
              setActiveTab(tab.id as LeaderboardTab);
            }}
            className={`flex-1 py-2.5 rounded-xl font-['Orbitron'] font-bold text-xs transition-all ${
              activeTab === tab.id
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Leaderboard Table */}
      <div className="rounded-3xl bg-slate-900/60 border border-white/10 overflow-hidden backdrop-blur-xl">
        <div className="divide-y divide-white/5">
          {entries.map((entry, idx) => {
            const rank = idx + 1;
            const isUser = entry.userId === user.id;

            return (
              <div
                key={entry.userId}
                className={`p-4 sm:px-6 flex items-center justify-between transition-colors ${
                  isUser ? 'bg-purple-900/20 border-l-4 border-l-purple-500' : 'hover:bg-white/5'
                }`}
              >
                {/* Rank & User Info */}
                <div className="flex items-center gap-4">
                  <div className="w-8 text-center font-['Orbitron'] font-black text-sm">
                    {rank === 1 ? (
                      <Crown className="w-6 h-6 text-amber-400 mx-auto" />
                    ) : rank === 2 ? (
                      <Medal className="w-5 h-5 text-slate-300 mx-auto" />
                    ) : rank === 3 ? (
                      <Medal className="w-5 h-5 text-amber-600 mx-auto" />
                    ) : (
                      <span className="text-slate-500">#{rank}</span>
                    )}
                  </div>

                  <img
                    src={entry.avatar}
                    alt={entry.username}
                    className="w-10 h-10 rounded-xl object-cover border border-white/10"
                  />

                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold font-['Orbitron'] text-white">
                        {entry.username}
                      </span>
                      {isUser && (
                        <span className="px-1.5 py-0.2 rounded text-[9px] bg-purple-500/30 text-purple-200 font-mono">
                          YOU
                        </span>
                      )}
                      {entry.isFriend && !isUser && (
                        <span className="px-1.5 py-0.2 rounded text-[9px] bg-cyan-500/20 text-cyan-300 font-mono">
                          FRIEND
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono">
                      Level {entry.level} • {entry.epicVotes} Epic Ratings
                    </span>
                  </div>
                </div>

                {/* Score */}
                <div className="text-right">
                  <span className="block text-sm font-black font-['Orbitron'] text-cyan-400">
                    {entry.xp.toLocaleString()} XP
                  </span>
                  <span className="text-[10px] text-amber-400 font-mono">
                    {entry.coins.toLocaleString()} Coins
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

