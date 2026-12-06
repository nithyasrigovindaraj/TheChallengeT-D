import React, { useState } from 'react';
import { Users, UserPlus, Play, Copy, Check, Trash2, AlertCircle, Loader2 } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { FriendEntry } from '../types/game';
import { sound } from '../services/soundEngine';
import { isSupabaseConfigured, searchCloudPlayer } from '../services/supabase';

export const FriendsView: React.FC = () => {
  const { user, updateProfile, setCurrentView } = useGame();
  const [friendTag, setFriendTag] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [error, setError] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  const friendsList: FriendEntry[] = user.friendDetails || [];

  const handleAddFriend = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const query = friendTag.trim();
    if (!query) return;

    if (query.toLowerCase() === user.username.toLowerCase()) {
      setError("You cannot add yourself as a friend.");
      return;
    }

    if (friendsList.some(f => f.username.toLowerCase() === query.toLowerCase())) {
      setError(`${query} is already in your friends list.`);
      return;
    }

    // If Supabase Cloud is active, verify real registered player from cloud DB
    if (isSupabaseConfigured) {
      setIsSearching(true);
      const foundCloud = await searchCloudPlayer(query);
      setIsSearching(false);

      if (!foundCloud) {
        sound.playFail();
        setError(`No registered cloud player found with name "${query}".`);
        return;
      }

      sound.playSuccess();
      const updatedDetails = [foundCloud, ...friendsList];
      updateProfile({
        friends: updatedDetails.map(f => f.id),
        friendDetails: updatedDetails
      });
      setFriendTag('');
      return;
    }

    // Local session friend entry (strictly stores what this user added, zero mock avatars)
    sound.playSuccess();
    const newFriend: FriendEntry = {
      id: 'friend_' + Date.now(),
      username: query,
      avatar: '/socrates/socrates_minecraft.png',
      level: 1,
      status: 'online',
      currentActivity: 'Added by you'
    };

    const updatedDetails = [newFriend, ...friendsList];
    updateProfile({
      friends: updatedDetails.map(f => f.id),
      friendDetails: updatedDetails
    });
    setFriendTag('');
  };

  const handleRemoveFriend = (friendId: string) => {
    sound.playClick();
    const updatedDetails = friendsList.filter(f => f.id !== friendId);
    updateProfile({
      friends: updatedDetails.map(f => f.id),
      friendDetails: updatedDetails
    });
  };

  const handleInviteToGame = () => {
    sound.playClick();
    setCurrentView('create_room');
  };

  const myPlayerCode = user.id.slice(-6).toUpperCase();

  const handleCopyUserCode = () => {
    sound.playClick();
    navigator.clipboard?.writeText(myPlayerCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <div className="relative z-10 w-full max-w-4xl mx-auto px-3 sm:px-4 py-6 sm:py-8 space-y-6 font-pixel select-none">
      
      {/* Header */}
      <div className="mc-panel p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#222] border border-[#444] text-emerald-400 text-[10px] font-mc uppercase mb-2">
            <Users className="w-3.5 h-3.5" />
            <span>PLAYER SQUAD LIST</span>
          </div>
          <h1 className="font-mc text-xl sm:text-2xl text-yellow-300 mc-text-shadow">
            YOUR FRIENDS ({friendsList.length})
          </h1>
          <p className="text-xs text-slate-300 mt-1">
            Displays only the real friends added by {user.username || 'you'}.
          </p>
        </div>

        {/* User Friend Code Pill */}
        <div 
          onClick={handleCopyUserCode}
          className="mc-slot p-3.5 bg-[#1a1a1a] text-center cursor-pointer hover:border-yellow-400 transition-colors group"
        >
          <span className="block text-[9px] text-slate-400 font-mc uppercase">Your Player ID</span>
          <div className="flex items-center gap-2 font-mc text-sm text-[#55FF55] mt-1">
            <span>{myPlayerCode}</span>
            {copiedCode ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-slate-400 group-hover:text-yellow-300" />}
          </div>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-950/80 border-2 border-red-500 text-red-200 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Add Friend Form */}
      <form onSubmit={handleAddFriend} className="mc-panel-dark p-3.5 sm:p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <input
            type="text"
            required
            value={friendTag}
            onChange={(e) => setFriendTag(e.target.value)}
            placeholder="Enter friend's exact player name..."
            className="w-full px-4 py-2.5 bg-[#1a1a1a] border-2 border-[#555] text-white text-xs focus:outline-none focus:border-yellow-400"
          />
        </div>
        <button
          type="submit"
          disabled={isSearching}
          className="mc-btn-emerald px-5 py-2.5 font-mc text-xs flex items-center justify-center gap-2"
        >
          {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
          <span>ADD FRIEND</span>
        </button>
      </form>

      {/* Real Friends List (Zero Fake Friends!) */}
      {friendsList.length === 0 ? (
        <div className="mc-panel-dark p-8 text-center space-y-2 border border-[#444]">
          <span className="text-3xl block">👥</span>
          <h4 className="font-mc text-sm text-yellow-300">
            NO FRIENDS ADDED YET
          </h4>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Your friends list only shows real people you add. Enter a player name above or create a room and share your Room Code!
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {friendsList.map((friend) => (
            <div
              key={friend.id}
              className="mc-panel-dark p-4 border-2 border-[#444] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3.5">
                <div className="mc-slot w-11 h-11 p-0.5 bg-[#1a1a1a]">
                  <img
                    src={friend.avatar}
                    alt={friend.username}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-xs font-mc text-yellow-300">
                      {friend.username}
                    </h4>
                    <span className="text-[10px] text-emerald-400">
                      Lvl {friend.level}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400">
                    {friend.currentActivity || 'Friend'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleInviteToGame}
                  className="mc-btn-diamond px-3.5 py-2 font-mc text-[10px] flex items-center gap-1.5"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Craft Room</span>
                </button>
                <button
                  onClick={() => handleRemoveFriend(friend.id)}
                  className="mc-btn p-2 text-rose-400 hover:text-rose-300"
                  title="Remove Friend"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
