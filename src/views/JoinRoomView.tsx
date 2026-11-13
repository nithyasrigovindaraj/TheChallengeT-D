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
      setError('Please enter your philosopher name');
      return;
    }

    if (!roomCodeOrUrl.trim()) {
      setError('Please enter an Agora code or paste the symposium invite link');
      return;
    }

    const success = joinRoom(roomCodeOrUrl.trim(), playerName.trim());
    if (!success) {
      setError('Could not connect to the Agora room. Please check the code or invite link.');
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
      <div className="w-full max-w-md p-6 sm:p-8 rounded-3xl backdrop-blur-3xl bg-slate-950/85 border border-amber-500/35 shadow-[0_20px_60px_rgba(0,0,0,0.7)] text-center space-y-6">
        
        {/* Socratic Header */}
        <div>
          <div className="w-14 h-14 mx-auto rounded-3xl bg-amber-500/15 border border-amber-400/40 text-amber-300 flex items-center justify-center mb-3 shadow-[0_0_25px_rgba(245,158,11,0.3)]">
            🏛️
          </div>
          <h1 className="text-2xl font-black font-['Cinzel',serif] text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-400 tracking-tight">
            ENTER THE AGORA
          </h1>
          <p className="text-xs text-slate-300 mt-1 max-w-xs mx-auto font-sans">
            Type your philosopher name and enter the Agora room code to join the symposium.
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
            <label className="block text-xs font-medium text-amber-200/90 mb-1.5 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-amber-400" />
              <span>Your Philosopher Name</span>
            </label>
            <input
              type="text"
              required
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="Enter your name (e.g. Socrates, Plato)..."
              className="w-full px-4 py-3 rounded-2xl bg-white/[0.04] border border-amber-500/25 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-amber-400 transition-colors"
            />
          </div>

          {/* 2. Room Code or Paste Link */}
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-xs font-medium text-amber-200/90 flex items-center gap-1.5">
                <LinkIcon className="w-3.5 h-3.5 text-amber-400" />
                <span>Agora Room Code or Invite Link</span>
              </label>
              <button
                type="button"
                onClick={handlePasteClipboard}
                className="text-[11px] font-mono text-amber-400 hover:text-amber-300 flex items-center gap-1"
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
              className="w-full px-4 py-3 rounded-2xl bg-white/[0.04] border border-amber-500/25 text-white text-xs font-mono placeholder:text-slate-500 focus:outline-none focus:border-amber-400 transition-colors"
            />
          </div>

          {/* Join Button */}
          <button
            type="submit"
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black font-['Cinzel',serif] text-xs uppercase tracking-wider shadow-[0_4px_24px_rgba(245,158,11,0.4)] flex items-center justify-center gap-2 active:scale-95 transition-all mt-2"
          >
            <span>ENTER SYMPOSIUM & JOIN AGORA</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
