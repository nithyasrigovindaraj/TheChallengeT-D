import React, { useState, useEffect } from 'react';
import { ArrowRight, KeyRound, User, AlertCircle, Link as LinkIcon } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { sound } from '../services/soundEngine';

export const JoinRoomView: React.FC = () => {
  const { user, joinRoom } = useGame();
  
  const [playerName, setPlayerName] = useState(user.username || '');
  const [roomCodeOrUrl, setRoomCodeOrUrl] = useState('');
  const [error, setError] = useState('');

  // Check URL query param ?room=CODE
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const roomParam = params.get('room');
    if (roomParam) {
      setRoomCodeOrUrl(roomParam.trim().toUpperCase());
    }
  }, []);

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!playerName.trim()) {
      setError('Please enter your player nickname!');
      return;
    }

    if (!roomCodeOrUrl.trim()) {
      setError('Please enter a room code or paste the link!');
      return;
    }

    const success = joinRoom(roomCodeOrUrl.trim(), playerName.trim());
    if (!success) {
      setError('Could not find that room. Check the code and try again!');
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
    <div className="relative z-10 min-h-[75vh] flex items-center justify-center px-4 py-8 animate-fadeIn">
      <div className="w-full max-w-md p-6 sm:p-8 rounded-[32px] bg-[#160d2e]/80 backdrop-blur-xl border-4 border-amber-400 shadow-[0_12px_0_#92400e,0_20px_40px_rgba(0,0,0,0.6)] text-center space-y-6">
        
        {/* Cartoon Header */}
        <div>
          <div className="w-16 h-16 mx-auto rounded-3xl bg-amber-400 p-1 shadow-[0_4px_0_#92400e] border-2 border-white flex items-center justify-center mb-3">
            <span className="text-3xl">🎉</span>
          </div>
          <h1 className="font-['Luckiest_Guy',cursive] text-3xl sm:text-4xl text-white tracking-wide">
            JOIN THE PARTY!
          </h1>
          <p className="text-xs text-amber-200 mt-1 font-bold">
            Enter your nickname and the room code to play with friends! 🚀
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-2xl bg-rose-500/20 border-2 border-rose-500 text-rose-200 text-xs font-bold flex items-center gap-2 text-left">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleJoin} className="space-y-4 text-left">
          
          {/* 1. Player Name */}
          <div>
            <label className="block text-xs font-black text-amber-300 mb-1.5 flex items-center gap-1.5">
              <User className="w-4 h-4 text-amber-400" />
              <span>Your Player Nickname</span>
            </label>
            <input
              type="text"
              required
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="Enter cool nickname (e.g. Alex, Sam)..."
              className="w-full px-4 py-3 rounded-2xl bg-slate-900 border-2 border-amber-400 text-white text-xs font-bold placeholder:text-slate-500 focus:outline-none focus:border-yellow-300 transition-colors"
            />
          </div>

          {/* 2. Room Code or Paste Link */}
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-xs font-black text-amber-300 flex items-center gap-1.5">
                <LinkIcon className="w-4 h-4 text-cyan-400" />
                <span>Room Code or Invite Link</span>
              </label>
              <button
                type="button"
                onClick={handlePasteClipboard}
                className="text-xs font-black text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
              >
                <span>Paste</span>
              </button>
            </div>
            <input
              type="text"
              required
              value={roomCodeOrUrl}
              onChange={(e) => setRoomCodeOrUrl(e.target.value.toUpperCase())}
              placeholder="e.g. SOC-8492 or paste invite link..."
              className="w-full px-4 py-3 rounded-2xl bg-slate-900 border-2 border-amber-400 text-white text-xs font-mono font-bold placeholder:text-slate-500 focus:outline-none focus:border-yellow-300 transition-colors"
            />
          </div>

          {/* Join Button (Juicy 3D Cartoon) */}
          <button
            type="submit"
            className="btn-toon-yellow w-full py-4 text-sm tracking-wider uppercase flex items-center justify-center gap-2 mt-2"
          >
            <span>JOIN ROOM & START PLAYING! 🚀</span>
            <ArrowRight className="w-5 h-5 stroke-[3]" />
          </button>
        </form>
      </div>
    </div>
  );
};
