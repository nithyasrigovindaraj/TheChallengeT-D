import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Crown, 
  Copy, 
  Check, 
  Play, 
  Share2, 
  LogOut, 
  Video, 
  Signal, 
  X,
  Layers
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { VideoGrid } from '../components/VideoGrid';
import { sound } from '../services/soundEngine';

export const WaitingRoomView: React.FC = () => {
  const { 
    user, 
    activeRoom, 
    leaveRoom, 
    startGame, 
    kickPlayer,
    setCurrentView 
  } = useGame();

  const [copied, setCopied] = useState(false);
  const [showVideoGrid, setShowVideoGrid] = useState(true);

  // Automatically transition ALL connected players when host commences match
  useEffect(() => {
    if (activeRoom && activeRoom.status !== 'waiting' && activeRoom.status !== 'ended') {
      setCurrentView('game_room');
    }
  }, [activeRoom?.status, setCurrentView]);

  if (!activeRoom) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-4">
        <p className="text-slate-400 mb-4">No active multiplayer room found.</p>
        <button
          onClick={() => setCurrentView('dashboard')}
          className="px-6 py-2.5 rounded-xl bg-purple-600 text-white font-['Orbitron'] text-xs font-bold"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  const isHost = activeRoom.hostId === user.id;

  const handleCopyLink = () => {
    sound.playClick();
    const shareUrl = `${window.location.origin}?room=${activeRoom.code}`;
    navigator.clipboard?.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyCode = () => {
    sound.playClick();
    navigator.clipboard?.writeText(activeRoom.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative z-10 w-full max-w-5xl mx-auto px-4 py-8 space-y-6">
      
      {/* Top Lobby Bar */}
      <div className="p-6 rounded-3xl bg-[#12092B]/90 border-2 border-cyan-400/40 backdrop-blur-xl shadow-[0_0_40px_rgba(0,245,212,0.15)] flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-[10px] text-emerald-400 font-mono uppercase font-bold">
              Multiplayer Lobby Open
            </span>
          </div>
          <h1 className="text-2xl font-black font-['Orbitron'] text-white mt-1">
            {activeRoom.name}
          </h1>
          <div className="flex items-center gap-3 mt-1 text-xs text-purple-300 font-mono">
            <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-bold flex items-center gap-1">
              <Layers className="w-3.5 h-3.5" />
              LEVEL {activeRoom.selectedLevel || 1}
            </span>
            <span>Mode: <strong className="text-white uppercase">{activeRoom.mode}</strong></span>
            <span>• 5 Questions Match</span>
            <span>• {activeRoom.turnDuration}s Limit</span>
          </div>
        </div>

        {/* Code & Share */}
        <div className="flex items-center gap-3">
          <div 
            onClick={handleCopyCode}
            className="p-3 rounded-2xl bg-slate-950 border border-cyan-500/40 text-center cursor-pointer hover:border-cyan-400 transition-colors shadow-sm group"
            title="Click to copy room code"
          >
            <span className="block text-[9px] text-slate-500 font-mono uppercase">Room Code</span>
            <div className="flex items-center gap-1.5 font-['Orbitron'] text-lg font-black text-cyan-400">
              <span>{activeRoom.code}</span>
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-slate-400 group-hover:text-cyan-300" />}
            </div>
          </div>

          <button
            onClick={handleCopyLink}
            className="px-4 py-3 rounded-2xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 hover:bg-cyan-500/30 text-xs font-bold font-['Orbitron'] flex items-center gap-2 transition-colors"
          >
            <Share2 className="w-4 h-4" />
            <span>{copied ? 'COPIED!' : 'INVITE LINK'}</span>
          </button>

          <button
            onClick={leaveRoom}
            className="p-3 rounded-2xl bg-slate-800 hover:bg-rose-500/20 hover:border-rose-500/40 text-slate-400 hover:text-rose-300 border border-white/10 transition-colors"
            title="Leave Lobby"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Waiting Area: Player Cards & Host Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Players List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold font-['Orbitron'] text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-cyan-400" />
              <span>ROSTER ({activeRoom.players.length}/{activeRoom.maxPlayers} PLAYERS)</span>
            </h2>
            <span className="text-xs text-slate-400 font-mono">
              Waiting for host to commence...
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {activeRoom.players.map((p) => {
              const isCurrent = p.id === user.id;
              return (
                <div
                  key={p.id}
                  className={`relative p-4 rounded-2xl bg-slate-900/60 border flex items-center justify-between transition-all ${
                    isCurrent
                      ? 'border-purple-500/50 shadow-[0_0_15px_rgba(168,85,247,0.2)]'
                      : 'border-white/10'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <img
                        src={p.avatar}
                        alt={p.username}
                        className="w-12 h-12 rounded-xl object-cover border border-purple-500/40"
                      />
                      {p.isHost && (
                        <div className="absolute -top-1.5 -left-1.5 p-0.5 rounded-full bg-amber-400 text-slate-950 shadow">
                          <Crown className="w-3.5 h-3.5 fill-slate-950" />
                        </div>
                      )}
                    </div>

                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold font-['Orbitron'] text-white">
                          {p.username}
                        </span>
                        {isCurrent && (
                          <span className="px-1.5 py-0.2 rounded text-[9px] bg-purple-500/20 text-purple-300 font-mono">
                            YOU
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono">
                        Level {p.level} • {p.skipsRemaining} Skips
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="flex items-center gap-1 text-[10px] text-emerald-400 font-mono bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                      <Signal className="w-2.5 h-2.5" /> Ready
                    </span>

                    {/* Host kick option */}
                    {isHost && !isCurrent && (
                      <button
                        onClick={() => kickPlayer(p.id)}
                        className="p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                        title="Remove Player from Lobby"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Host Control Deck & Settings Summary */}
        <div className="space-y-4">
          <div className="p-6 rounded-3xl bg-slate-900/80 border border-white/10 flex flex-col justify-between">
            <div>
              <h3 className="text-xs font-bold font-['Orbitron'] text-slate-400 uppercase tracking-wider mb-4">
                SESSION DETAILS
              </h3>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between py-2 border-b border-white/5">
                  <span className="text-slate-400">Target Level</span>
                  <span className="text-cyan-400 font-bold font-['Orbitron']">Level {activeRoom.selectedLevel || 1}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-white/5">
                  <span className="text-slate-400">Questions in Level</span>
                  <span className="text-white font-semibold">5 Questions</span>
                </div>
                <div className="flex justify-between py-2 border-b border-white/5">
                  <span className="text-slate-400">Turn Timer</span>
                  <span className="text-white font-semibold">{activeRoom.turnDuration}s</span>
                </div>
                <div className="flex justify-between py-2 border-b border-white/5">
                  <span className="text-slate-400">Free Skips Allowed</span>
                  <span className="text-emerald-400 font-semibold">2 Skips / Player</span>
                </div>
              </div>
            </div>

            {/* Launch CTA */}
            <div className="mt-8">
              {isHost ? (
                <button
                  onClick={startGame}
                  className="w-full py-4 rounded-2xl bg-gradient-to-r from-purple-600 via-pink-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 text-white font-black font-['Orbitron'] text-xs tracking-wider uppercase shadow-glow-neon flex items-center justify-center gap-2 active:scale-95 transition-all"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>START LEVEL {activeRoom.selectedLevel || 1} MATCH</span>
                </button>
              ) : (
                <div className="p-3 rounded-2xl bg-slate-950 border border-white/10 text-center text-xs text-purple-300 font-mono">
                  Waiting for host to start Level {activeRoom.selectedLevel || 1}...
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Embedded Video Grid in Lobby */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold font-['Orbitron'] text-slate-300 flex items-center gap-2">
            <Video className="w-4 h-4 text-cyan-400" />
            <span>LIVE VIDEO CALL (OPTIONAL)</span>
          </h3>
          <button
            onClick={() => setShowVideoGrid(!showVideoGrid)}
            className="text-xs text-cyan-400 hover:underline font-mono"
          >
            {showVideoGrid ? 'Hide Video Grid' : 'Show Video Grid'}
          </button>
        </div>
        {showVideoGrid && <VideoGrid />}
      </div>
    </div>
  );
};
