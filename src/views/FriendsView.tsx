import React, { useState } from 'react';
import { Users, UserPlus, Play, MessageSquare, Signal, Copy, Check } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { MOCK_FRIENDS } from '../services/storage';
import { sound } from '../services/soundEngine';

export const FriendsView: React.FC = () => {
  const { user, createRoom, setCurrentView } = useGame();
  const [friendsList, setFriendsList] = useState(MOCK_FRIENDS);
  const [friendTag, setFriendTag] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);

  const handleAddFriend = (e: React.FormEvent) => {
    e.preventDefault();
    sound.playSuccess();
    if (!friendTag.trim()) return;

    const newFriend = {
      id: 'friend_' + Date.now(),
      username: friendTag.trim(),
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      level: 1,
      status: 'online',
      currentActivity: 'Just added'
    };

    setFriendsList([newFriend, ...friendsList]);
    setFriendTag('');
    alert(`Friend request sent to ${newFriend.username}!`);
  };

  const handleInviteToGame = (friendName: string) => {
    sound.playClick();
    createRoom({
      name: `${user.username} & ${friendName}'s Room`,
      mode: 'classic',
      selectedLevel: user.level || 1,
      categories: ['Funny', 'Friendship', 'Performance', 'Creative'],
      maxPlayers: 4,
      turnDuration: 60
    });
  };

  const handleCopyUserCode = () => {
    sound.playClick();
    navigator.clipboard?.writeText(`TRUTH-${user.id.slice(-4).toUpperCase()}`);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="relative z-10 w-full max-w-4xl mx-auto px-4 py-8 space-y-6">
      
      {/* Header */}
      <div className="p-8 rounded-3xl bg-slate-900/80 border border-cyan-500/30 backdrop-blur-xl shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold uppercase mb-2">
            <Users className="w-3.5 h-3.5" />
            <span>SQUAD COMPANION SYSTEM</span>
          </div>
          <h1 className="text-3xl font-black font-['Orbitron'] text-white">
            COMPANIONS & FRIENDS
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            See who is online, invite friends into games, and share your player code.
          </p>
        </div>

        {/* User Friend Code Pill */}
        <div 
          onClick={handleCopyUserCode}
          className="p-3.5 rounded-2xl bg-slate-950 border border-cyan-500/40 text-center cursor-pointer hover:border-cyan-400 transition-colors group"
        >
          <span className="block text-[9px] text-slate-500 font-mono uppercase">Your Player Code</span>
          <div className="flex items-center gap-1.5 font-['Orbitron'] text-base font-bold text-cyan-400">
            <span>TRUTH-{user.id.slice(-4).toUpperCase()}</span>
            {copiedCode ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-slate-500 group-hover:text-cyan-300" />}
          </div>
        </div>
      </div>

      {/* Add Friend Form */}
      <form onSubmit={handleAddFriend} className="p-4 rounded-2xl bg-slate-900/60 border border-white/10 flex gap-3">
        <div className="relative flex-1">
          <input
            type="text"
            required
            value={friendTag}
            onChange={(e) => setFriendTag(e.target.value)}
            placeholder="Enter friend username or player code..."
            className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white text-xs focus:outline-none focus:border-cyan-400"
          />
        </div>
        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold font-['Orbitron'] text-xs flex items-center gap-2 active:scale-95 transition-all"
        >
          <UserPlus className="w-4 h-4" />
          <span>ADD FRIEND</span>
        </button>
      </form>

      {/* Friends List */}
      <div className="space-y-3">
        {friendsList.map((friend) => (
          <div
            key={friend.id}
            className="p-4 rounded-2xl bg-slate-900/60 border border-white/10 flex items-center justify-between transition-colors hover:border-cyan-500/30"
          >
            <div className="flex items-center gap-3.5">
              <div className="relative">
                <img
                  src={friend.avatar}
                  alt={friend.username}
                  className="w-12 h-12 rounded-xl object-cover border border-white/10"
                />
                <span
                  className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-slate-900 ${
                    friend.status === 'online'
                      ? 'bg-emerald-400'
                      : friend.status === 'playing'
                      ? 'bg-purple-400 animate-pulse'
                      : 'bg-slate-600'
                  }`}
                />
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-bold font-['Orbitron'] text-white">
                    {friend.username}
                  </h4>
                  <span className="text-[10px] font-mono text-purple-300">
                    Lvl {friend.level}
                  </span>
                </div>
                <span className="text-[11px] text-slate-400 font-mono">
                  {friend.currentActivity}
                </span>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleInviteToGame(friend.username)}
                className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold font-['Orbitron'] text-[11px] flex items-center gap-1.5 transition-colors shadow-sm"
              >
                <Play className="w-3.5 h-3.5 fill-white" />
                <span>Invite to Match</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

