import React, { useState, useEffect } from 'react';
import { Trophy, Medal, Crown, Cloud, RefreshCw } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { LeaderboardEntry } from '../types/game';
import { sound } from '../services/soundEngine';
import { isSupabaseConfigured, fetchCloudLeaderboard } from '../services/supabase';

type LeaderboardTab = 'alltime' | 'friends';

export const LeaderboardView: React.FC = () => {
  const { user } = useGame();
  const [activeTab, setActiveTab] = useState<LeaderboardTab>('alltime');
  const [cloudEntries, setCloudEntries] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const loadLeaderboard = async () => {
    if (!isSupabaseConfigured) return;
    setIsLoading(true);
    const rows = await fetchCloudLeaderboard(50);
    setCloudEntries(rows);
    setIsLoading(false);
  };

  useEffect(() => {
    void loadLeaderboard();
  }, []);

  // Build real leaderboard entries: Cloud profiles + active user (Zero mock players!)
  const realUserEntry: LeaderboardEntry = {
    rank: 1,
    userId: user.id,
    username: user.username || 'Current Player',
    avatar: user.avatar,
    level: user.level,
    xp: user.xp,
    coins: user.coins,
    epicVotes: user.stats.epicVotesReceived
  };

  let entries: LeaderboardEntry[] = [...cloudEntries];

  // Merge current user's live stats so their own row is always up-to-date
  const existingIdx = entries.findIndex(
    e => e.userId === user.id || (user.username && e.username.toLowerCase() === user.username.toLowerCase())
  );
  if (existingIdx >= 0) {
    entries[existingIdx] = realUserEntry;
  } else if (user.username.trim()) {
    entries.push(realUserEntry);
  }

  // Filter by friends if Friends Circle selected
  if (activeTab === 'friends') {
    const friendIds = new Set(user.friends || []);
    const friendNames = new Set((user.friendDetails || []).map(f => f.username.toLowerCase()));
    entries = entries.filter(
      e => e.userId === user.id || friendIds.has(e.userId) || friendNames.has(e.username.toLowerCase())
    );
  }

  // Sort descending by XP
  entries.sort((a, b) => b.xp - a.xp);

  const myRankIndex = entries.findIndex(
    e => e.userId === user.id || (user.username && e.username.toLowerCase() === user.username.toLowerCase())
  );
  const myComputedRank = myRankIndex >= 0 ? myRankIndex + 1 : null;

  return (
    <div className="relative z-10 w-full max-w-4xl mx-auto px-3 sm:px-4 py-6 sm:py-8 space-y-6 font-pixel select-none">
      
      {/* Header */}
      <div className="mc-panel p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#222] border border-[#444] text-yellow-300 text-[10px] font-mc uppercase mb-2">
            <Trophy className="w-3.5 h-3.5 text-yellow-400" />
            <span>REAL PLAYER RANKINGS</span>
          </div>
          <h1 className="font-mc text-xl sm:text-2xl text-yellow-300 mc-text-shadow">
            SOCRATES CRAFT LEADERBOARD
          </h1>
          <p className="text-xs text-slate-300 mt-1 flex items-center justify-center md:justify-start gap-1.5">
            <Cloud className={`w-3.5 h-3.5 ${isSupabaseConfigured ? 'text-emerald-400' : 'text-amber-400'}`} />
            <span>
              {isSupabaseConfigured
                ? 'Synced live from Supabase Cloud profiles.'
                : 'Showing your real local profile only (Zero mock players). Connect Supabase for global cloud rankings.'}
            </span>
          </p>
        </div>

        {/* User Computed Rank Card */}
        <div className="mc-slot p-4 bg-[#1a1a1a] text-center min-w-[140px]">
          <span className="text-[9px] text-slate-400 font-mc uppercase block">Your Position</span>
          <div className="font-mc text-xl text-[#55FF55] mt-1">
            {myComputedRank ? `RANK #${myComputedRank}` : 'UNRANKED'}
          </div>
          <span className="text-xs text-yellow-300">{user.xp.toLocaleString()} XP</span>
        </div>
      </div>

      {/* Tabs & Refresh */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-1 p-1 mc-panel-dark text-xs gap-1">
          {[
            { id: 'alltime', label: isSupabaseConfigured ? 'Global Cloud Rankings' : 'Your Profile Ranking' },
            { id: 'friends', label: 'Your Friends Circle' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                sound.playClick();
                setActiveTab(tab.id as LeaderboardTab);
              }}
              className={`flex-1 py-2.5 font-mc text-[10px] sm:text-xs transition-all ${
                activeTab === tab.id
                  ? 'bg-[#2ecc71] text-black'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {isSupabaseConfigured && (
          <button
            onClick={() => {
              sound.playClick();
              void loadLeaderboard();
            }}
            className="mc-btn p-2.5 text-xs"
            title="Refresh Cloud Leaderboard"
          >
            <RefreshCw className={`w-4 h-4 text-cyan-400 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        )}
      </div>

      {/* Leaderboard Table */}
      <div className="mc-panel-dark border-2 border-[#444] overflow-hidden">
        {entries.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            No player rankings recorded yet. Sign in and earn XP to appear on the leaderboard!
          </div>
        ) : (
          <div className="divide-y divide-[#333]">
            {entries.map((entry, idx) => {
              const rank = idx + 1;
              const isUser = entry.userId === user.id || (user.username && entry.username.toLowerCase() === user.username.toLowerCase());

              return (
                <div
                  key={entry.userId}
                  className={`p-4 sm:px-6 flex items-center justify-between transition-colors ${
                    isUser ? 'bg-[#1a2e20] border-l-4 border-l-[#2ecc71]' : 'hover:bg-white/5'
                  }`}
                >
                  {/* Rank & User Info */}
                  <div className="flex items-center gap-4">
                    <div className="w-8 text-center font-mc text-xs">
                      {rank === 1 ? (
                        <Crown className="w-5 h-5 text-yellow-400 mx-auto" />
                      ) : rank === 2 ? (
                        <Medal className="w-5 h-5 text-slate-300 mx-auto" />
                      ) : rank === 3 ? (
                        <Medal className="w-5 h-5 text-amber-600 mx-auto" />
                      ) : (
                        <span className="text-slate-400">#{rank}</span>
                      )}
                    </div>

                    <div className="mc-slot w-10 h-10 p-0.5 bg-[#1a1a1a]">
                      <img
                        src={entry.avatar}
                        alt={entry.username}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-mc text-white">
                          {entry.username}
                        </span>
                        {isUser && (
                          <span className="px-1.5 py-0.5 text-[9px] bg-[#2ecc71] text-black font-mc">
                            YOU
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400">
                        Level {entry.level} • {entry.epicVotes} Epic Ratings
                      </span>
                    </div>
                  </div>

                  {/* Score */}
                  <div className="text-right">
                    <span className="block text-xs sm:text-sm font-mc text-[#55FF55]">
                      {entry.xp.toLocaleString()} XP
                    </span>
                    <span className="text-[10px] text-yellow-300">
                      {entry.coins.toLocaleString()} 🟩
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
