import React, { useState, useEffect } from 'react';
import { ArrowRight, KeyRound, User, Sparkles, AlertCircle, Link as LinkIcon, Check } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { sound } from '../services/soundEngine';

export const JoinRoomView: React.FC = () => {
  const { user, joinRoom } = useGame();
  
  const [playerName, setPlayerName] = useState(user.username || '');
  const [roomCodeOrUrl, setRoomCodeOrUrl] = useState('');
  const [error, setError] = useState('');
  const [activeCatalogRooms, setActiveCatalogRooms] = useState<string[]>([]);

  // Check URL query param ?room=CODE or ?join=CODE
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const roomParam = params.get('room') || params.get('join');
    if (roomParam) {
      setRoomCodeOrUrl(roomParam.trim().toUpperCase());
    }

    try {
      const listRaw = localStorage.getItem('truthverse_rooms_catalog');
      if (listRaw) {
        const list = JSON.parse(listRaw);
        if (Array.isArray(list) && list.length > 0) {
          setActiveCatalogRooms(list.slice(-4).reverse());
        }
      }
    } catch {
      // ignore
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
    <div className="relative z-10 min-h-[75vh] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md p-8 rounded-3xl bg-slate-900/85 border border-cyan-500/40 backdrop-blur-2xl shadow-2xl text-center space-y-6">
        
        {/* Header */}
        <div>
          <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-tr from-cyan-500/20 to-blue-500/20 border border-cyan-500/40 text-cyan-400 flex items-center justify-center mb-3 shadow-[0_0_20px_rgba(6,182,212,0.3)]">
            <KeyRound className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-black font-['Orbitron'] text-white">
            JOIN MULTIPLAYER ROOM
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Enter your display name and paste your squad's room code or invite link.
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
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-cyan-400" />
              <span>Your Player Name</span>
            </label>
            <input
              type="text"
              required
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="e.g. NeonPhantom"
              className="w-full px-4 py-3 rounded-2xl bg-slate-950 border border-white/10 text-white text-xs placeholder:text-slate-600 focus:outline-none focus:border-cyan-400 transition-colors"
            />
          </div>

          {/* 2. Room Code or Paste Link */}
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <LinkIcon className="w-3.5 h-3.5 text-purple-400" />
                <span>Room Code or Paste Invite Link</span>
              </label>
              <button
                type="button"
                onClick={handlePasteClipboard}
                className="text-[10px] text-cyan-400 hover:text-cyan-300 font-mono underline"
              >
                Paste from Clipboard
              </button>
            </div>
            <input
              type="text"
              required
              value={roomCodeOrUrl}
              onChange={(e) => setRoomCodeOrUrl(e.target.value)}
              placeholder="e.g. TV-8472 or https://truthverse.io/?room=TV-8472"
              className="w-full px-4 py-3 rounded-2xl bg-slate-950 border border-cyan-500/40 text-cyan-300 text-xs font-mono placeholder:text-slate-600 focus:outline-none focus:border-cyan-400 transition-colors shadow-[0_0_15px_rgba(6,182,212,0.15)]"
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black font-['Orbitron'] text-xs tracking-wider uppercase shadow-lg shadow-cyan-500/30 flex items-center justify-center gap-2 active:scale-95 transition-all mt-4"
          >
            <span>CONNECT TO ARENA</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Quick presets / Active local rooms for rapid testing */}
        <div className="pt-4 border-t border-white/10 text-left space-y-2">
          {activeCatalogRooms.length > 0 ? (
            <div>
              <span className="block text-[10px] text-cyan-400 font-mono uppercase mb-1.5 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping inline-block" />
                Active Open Rooms:
              </span>
              <div className="flex flex-wrap gap-2">
                {activeCatalogRooms.map((roomCode) => (
                  <button
                    key={roomCode}
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setRoomCodeOrUrl(roomCode);
                    }}
                    className={`px-3 py-1.5 rounded-xl font-mono text-xs border transition-colors ${
                      roomCodeOrUrl === roomCode
                        ? 'bg-cyan-500 text-slate-950 font-bold border-cyan-400 shadow-[0_0_10px_#22d3ee]'
                        : 'bg-slate-950 text-cyan-300 hover:text-white border-cyan-500/40'
                    }`}
                  >
                    {roomCode}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div>
              <span className="block text-[10px] text-slate-500 font-mono uppercase mb-1.5">
                Instant Test Rooms:
              </span>
              <div className="flex flex-wrap gap-2">
                {['TV-9021', 'TV-4482', 'TV-7719'].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setRoomCodeOrUrl(preset);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-slate-950 text-slate-300 hover:text-cyan-300 font-mono text-xs border border-white/10 transition-colors"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
