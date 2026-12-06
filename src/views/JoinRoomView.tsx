import React, { useState, useEffect } from 'react';
import { ArrowRight, User, AlertCircle, Link as LinkIcon, Swords, Loader2 } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { sound } from '../services/soundEngine';

export const JoinRoomView: React.FC = () => {
  const { user, joinRoom } = useGame();
  
  const [playerName, setPlayerName] = useState(user.username || '');
  const [roomCodeOrUrl, setRoomCodeOrUrl] = useState('');
  const [error, setError] = useState('');
  const [isJoining, setIsJoining] = useState(false);

  // Check URL query param ?room=CODE or ?join=CODE
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const roomParam = params.get('room') || params.get('join');
    if (roomParam) {
      setRoomCodeOrUrl(roomParam.trim().toUpperCase());
    }
  }, []);

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!playerName.trim()) {
      setError('Please enter your own player nickname.');
      return;
    }

    if (!roomCodeOrUrl.trim()) {
      setError('Please enter the room code or paste the invite link.');
      return;
    }

    setIsJoining(true);
    const success = await joinRoom(roomCodeOrUrl.trim(), playerName.trim());
    setIsJoining(false);

    if (!success) {
      sound.playFail();
      setError('Could not find that room or the room is full. Check the room code and try again.');
    }
  };

  const handlePasteClipboard = async () => {
    sound.playClick();
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setRoomCodeOrUrl(text.trim());
      }
    } catch {
      // ignore
    }
  };

  return (
    <div className="relative z-10 min-h-[75vh] flex items-center justify-center px-4 py-8 animate-fadeIn font-pixel select-none">
      <div className="w-full max-w-md p-6 sm:p-8 mc-panel text-center space-y-6">
        
        {/* Minecraft Header */}
        <div>
          <div className="mc-slot w-14 h-14 mx-auto flex items-center justify-center bg-[#222] mb-3">
            <Swords className="w-6 h-6 text-emerald-400" />
          </div>
          <h1 className="font-mc text-xl sm:text-2xl text-yellow-300 mc-text-shadow">
            JOIN SERVER
          </h1>
          <p className="text-xs text-slate-300 mt-1 font-pixel">
            Enter your nickname and the room code shared by your host! ⚔️
          </p>
        </div>

        {error && (
          <div className="p-3 bg-red-950/80 border-2 border-red-500 text-red-200 text-xs font-pixel flex items-center gap-2 text-left">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleJoin} className="space-y-4 text-left">
          
          {/* 1. Player Name */}
          <div>
            <label className="block text-[11px] font-mc text-yellow-300 mb-1.5 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-emerald-400" />
              <span>Your Player Name *</span>
            </label>
            <input
              type="text"
              required
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="Enter your name..."
              className="w-full px-3.5 py-2.5 bg-[#1a1a1a] border-2 border-[#555] text-white text-xs font-pixel placeholder:text-slate-500 focus:outline-none focus:border-yellow-400"
            />
          </div>

          {/* 2. Room Code or Paste Link */}
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-[11px] font-mc text-yellow-300 flex items-center gap-1.5">
                <LinkIcon className="w-3.5 h-3.5 text-cyan-400" />
                <span>Room Code or Invite Link *</span>
              </label>
              <button
                type="button"
                onClick={handlePasteClipboard}
                className="text-[11px] font-mc text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
              >
                <span>Paste</span>
              </button>
            </div>
            <input
              type="text"
              required
              value={roomCodeOrUrl}
              onChange={(e) => setRoomCodeOrUrl(e.target.value.toUpperCase())}
              placeholder="Enter room code or invite URL..."
              className="w-full px-3.5 py-2.5 bg-[#1a1a1a] border-2 border-[#555] text-white text-xs font-mono font-bold placeholder:text-slate-500 focus:outline-none focus:border-yellow-400"
            />
          </div>

          {/* Join Button */}
          <button
            type="submit"
            disabled={isJoining}
            className="mc-btn-emerald w-full py-3.5 text-xs font-mc tracking-wider uppercase flex items-center justify-center gap-2 mt-3"
          >
            {isJoining ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <span>CONNECT TO SERVER</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
