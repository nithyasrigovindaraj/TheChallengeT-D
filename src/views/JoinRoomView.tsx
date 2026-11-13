import React, { useState, useEffect } from 'react';
import { ArrowRight, KeyRound, User, AlertCircle, Link as LinkIcon, Check, Copy } from 'lucide-react';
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
      setError('Please enter your player name');
      return;
    }

    if (!roomCodeOrUrl.trim()) {
      setError('Please enter a room code or paste the invite link');
      return;
    }

    const success = joinRoom(roomCodeOrUrl.trim(), playerName.trim());
    if (!success) {
      setError('Could not connect to room. Please check the code or invite link.');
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
      <div className="w-full max-w-md p-6 sm:p-8 rounded-3xl backdrop-blur-3xl bg-slate-950/70 border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.6)] text-center space-y-6">
        
        {/* Header */}
        <div>
          <div className="w-14 h-14 mx-auto rounded-3xl bg-gradient-to-tr from-cyan-400/20 to-pink-500/20 border border-cyan-400/30 text-cyan-300 flex items-center justify-center mb-3 shadow-[0_0_25px_rgba(0,245,212,0.3)]">
            <KeyRound className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Join Multiplayer Room
          </h1>
          <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
            Type your player name and enter the room code to join the squad.
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2 text-left">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleJoin} className="space-y-4 text-left">
          
          {/* 1. Player Name */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-cyan-400" />
              <span>Your Player Name</span>
            </label>
            <input
              type="text"
              required
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="Enter your name (e.g. Maya, Chris)..."
              className="w-full px-4 py-3 rounded-2xl bg-white/[0.04] border border-white/10 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 transition-colors"
            />
          </div>

          {/* 2. Room Code or Paste Link */}
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                <LinkIcon className="w-3.5 h-3.5 text-purple-400" />
                <span>Room Code or Invite Link</span>
              </label>
              <button
                type="button"
                onClick={handlePasteClipboard}
                className="text-[11px] font-mono text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
              >
                <span>Paste</span>
              </button>
            </div>
            <input
              type="text"
              required
              value={roomCodeOrUrl}
              onChange={(e) => setRoomCodeOrUrl(e.target.value.toUpperCase())}
              placeholder="e.g. TV-8492 or paste invite link..."
              className="w-full px-4 py-3 rounded-2xl bg-white/[0.04] border border-white/10 text-white text-xs font-mono placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 transition-colors"
            />
          </div>

          {/* Join Button */}
          <button
            type="submit"
            className="w-full py-4 rounded-full bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 hover:from-cyan-300 hover:to-pink-400 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-[0_4px_24px_rgba(0,245,212,0.4)] flex items-center justify-center gap-2 active:scale-95 transition-all mt-2"
          >
            <span>JOIN ROOM & ENTER LOBBY</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};