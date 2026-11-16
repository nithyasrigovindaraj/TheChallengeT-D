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
  Layers,
  Swords,
  Timer,
  Plus,
  HelpCircle,
  ShieldCheck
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

  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [showVideoGrid, setShowVideoGrid] = useState(false);

  // Automatically transition ALL connected players when host commences match
  useEffect(() => {
    if (activeRoom && activeRoom.status !== 'waiting' && activeRoom.status !== 'ended') {
      setCurrentView('game_room');
    }
  }, [activeRoom?.status, setCurrentView]);

  if (!activeRoom) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-4 font-pixel select-none">
        <div className="mc-panel p-6 text-center space-y-4 max-w-md">
          <p className="text-slate-300 text-xs">No active multiplayer room found.</p>
          <button
            onClick={() => setCurrentView('dashboard')}
            className="mc-btn-emerald px-5 py-2.5 text-xs font-mc uppercase"
          >
            Return to Server Hub
          </button>
        </div>
      </div>
    );
  }

  const isHost = activeRoom.hostId === user.id;

  const handleCopyLink = () => {
    sound.playClick();
    const shareUrl = `${window.location.origin}?room=${activeRoom.code}`;
    navigator.clipboard?.writeText(shareUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopyCode = () => {
    sound.playClick();
    navigator.clipboard?.writeText(activeRoom.code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  // Generate complete roster array including empty waiting slots
  const totalSlots = activeRoom.maxPlayers || 6;
  const emptySlotsCount = Math.max(0, totalSlots - activeRoom.players.length);
  const emptySlotsArray = Array.from({ length: emptySlotsCount }, (_, i) => activeRoom.players.length + i + 1);

  return (
    <div className="relative z-10 w-full max-w-5xl mx-auto px-2.5 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-6 font-pixel select-none">
      
      {/* 1. Top Minecraft Server Info Header */}
      <div className="mc-panel p-4 sm:p-5 space-y-3">
        {/* Top Status & Controls Row */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-b border-[#3b3535] pb-3">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-[#55FF55] shadow-[0_0_8px_#55FF55] animate-pulse" />
            <span className="text-[10px] text-[#55FF55] font-mc uppercase">
              ● SERVER LOBBY ONLINE • CODE: {activeRoom.code}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Copy Room Code Button */}
            <button
              onClick={handleCopyCode}
              className="mc-btn-gold px-3 py-1.5 text-[10px] font-mc flex items-center gap-1.5"
              title="Copy room code"
            >
              {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedCode ? 'COPIED!' : `CODE: ${activeRoom.code}`}</span>
            </button>

            {/* Invite Link Button */}
            <button
              onClick={handleCopyLink}
              className="mc-btn-diamond px-3 py-1.5 text-[10px] font-mc flex items-center gap-1.5"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>{copiedLink ? 'LINK COPIED!' : 'INVITE LINK'}</span>
            </button>

            {/* Leave Lobby Button */}
            <button
              onClick={leaveRoom}
              className="mc-btn px-2.5 py-1.5 text-[10px] text-rose-400 hover:text-white"
              title="Leave Room"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Room Title & Key Stats */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-1">
          <div>
            <h1 className="font-mc text-base sm:text-xl text-yellow-300 mc-text-shadow">
              {activeRoom.name}
            </h1>
            <div className="flex flex-wrap items-center gap-2 mt-1.5 text-[10px] font-pixel">
              <span className="mc-slot px-2.5 py-0.5 text-yellow-300 bg-[#1e1a1a]">
                👑 Host: {activeRoom.players[0]?.username || 'Leader'}
              </span>
              <span className="mc-slot px-2.5 py-0.5 text-emerald-400 bg-[#1e1a1a]">
                LEVEL {activeRoom.selectedLevel || 1}
              </span>
              <span className="mc-slot px-2.5 py-0.5 text-cyan-300 bg-[#1e1a1a] uppercase">
                {activeRoom.mode} MODE
              </span>
              <span className="mc-slot px-2.5 py-0.5 text-slate-300 bg-[#1e1a1a]">
                ⏱️ {activeRoom.turnDuration}s Turns
              </span>
              <span className="mc-slot px-2.5 py-0.5 text-slate-300 bg-[#1e1a1a]">
                🎯 5 Rounds Match
              </span>
            </div>
          </div>

          <div className="text-right">
            <span className="text-[10px] text-slate-400 font-pixel block">
              Players Joined:
            </span>
            <span className="font-mc text-sm text-[#55FF55]">
              {activeRoom.players.length} / {activeRoom.maxPlayers} SLOTS
            </span>
          </div>
        </div>
      </div>

      {/* 2. Main Lobby Grid (Balanced 2 Columns, No Dead Gaps!) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
        
        {/* Left Column: Player Roster & Slot Matrix (7 Columns) */}
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="font-mc text-xs text-yellow-300 flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-400" />
              <span>ROSTER ({activeRoom.players.length}/{activeRoom.maxPlayers} SLOTS)</span>
            </h2>
            <span className="text-[10px] text-emerald-400 font-pixel">
              ● Ready for match
            </span>
          </div>

          {/* Roster Grid: Filled Players + Empty Slots Matrix (Eliminates empty gaps) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {/* 1. Connected Players */}
            {activeRoom.players.map((p) => {
              const isCurrent = p.id === user.id;
              return (
                <div
                  key={p.id}
                  className={`mc-panel-dark p-3 border-2 flex items-center justify-between transition-all ${
                    isCurrent
                      ? 'border-yellow-400/90 bg-[#252018]'
                      : 'border-[#444]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="mc-slot w-11 h-11 p-0.5 bg-[#1a1a1a] relative shrink-0">
                      <img
                        src={p.avatar}
                        alt={p.username}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = '/socrates/socrates_minecraft.png';
                        }}
                      />
                      {p.isHost && (
                        <div className="absolute -top-1.5 -left-1.5 p-0.5 bg-yellow-400 text-black border border-black shadow">
                          <Crown className="w-3 h-3 fill-black" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mc text-xs text-white truncate">
                          {p.username}
                        </span>
                        {isCurrent && (
                          <span className="px-1 py-0.2 bg-[#2ecc71] text-black text-[8px] font-mc">
                            YOU
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400 font-pixel block truncate">
                        Level {p.level} • {p.skipsRemaining} Skips
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="px-2 py-0.5 bg-[#152e1c] border border-emerald-500/50 text-[9px] text-[#55FF55] font-pixel">
                      ✓ Ready
                    </span>

                    {/* Host kick option */}
                    {isHost && !isCurrent && (
                      <button
                        onClick={() => kickPlayer(p.id)}
                        className="mc-btn p-1 text-slate-400 hover:text-rose-400"
                        title="Remove Player"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

            {/* 2. Empty Waiting Slots (Fills the visual gap intentionally like a Minecraft server!) */}
            {emptySlotsArray.map((slotNum) => (
              <div
                key={`empty-slot-${slotNum}`}
                onClick={handleCopyLink}
                className="mc-panel-dark border-2 border-dashed border-[#3d3838] p-3 flex items-center justify-between gap-2 cursor-pointer hover:border-yellow-400/60 hover:bg-[#1a1717] transition-all group"
                title="Click to copy invite link for this slot"
              >
                <div className="flex items-center gap-2.5">
                  <div className="mc-slot w-10 h-10 flex items-center justify-center text-slate-600 group-hover:text-yellow-400 transition-colors bg-[#161616]">
                    <Plus className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-mc text-[10px] text-slate-500 group-hover:text-yellow-300 transition-colors block">
                      Slot {slotNum}: Empty
                    </span>
                    <span className="text-[9px] text-slate-500 font-pixel">
                      Click to invite player
                    </span>
                  </div>
                </div>

                <span className="text-[9px] text-cyan-400 font-mc border border-[#333] px-2 py-0.5 group-hover:border-cyan-400/60">
                  + INVITE
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Server Configuration & Host Controls Deck (5 Columns) */}
        <div className="lg:col-span-5 space-y-3">
          <div className="mc-panel p-4 sm:p-5 flex flex-col justify-between space-y-4">
            <div>
              <h3 className="font-mc text-xs text-yellow-300 uppercase mb-3 flex items-center gap-2">
                <Swords className="w-4 h-4 text-emerald-400" />
                <span>SERVER CONFIGURATION</span>
              </h3>

              {/* Inset Configuration List */}
              <div className="mc-panel-dark p-3 space-y-2.5 text-[11px] font-pixel border border-[#3b3535]">
                <div className="flex justify-between items-center pb-1.5 border-b border-[#333]">
                  <span className="text-slate-400">Target Level:</span>
                  <span className="font-mc text-xs text-yellow-300">
                    Level {activeRoom.selectedLevel || 1}
                  </span>
                </div>

                <div className="flex justify-between items-center pb-1.5 border-b border-[#333]">
                  <span className="text-slate-400">Questions in Match:</span>
                  <span className="text-white font-bold">5 Questions</span>
                </div>

                <div className="flex justify-between items-center pb-1.5 border-b border-[#333]">
                  <span className="text-slate-400">Turn Timer:</span>
                  <span className="text-white font-bold">{activeRoom.turnDuration}s Limit</span>
                </div>

                <div className="flex justify-between items-center pb-1.5 border-b border-[#333]">
                  <span className="text-slate-400">Free Skips Allowed:</span>
                  <span className="text-emerald-400 font-bold">2 Skips / Player</span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Verification Rule:</span>
                  <span className="text-cyan-300 font-bold">Squad Vote (Accept/Disagree)</span>
                </div>
              </div>
            </div>

            {/* Launch Match Button / Waiting Host State */}
            <div className="pt-2">
              {isHost ? (
                <button
                  onClick={startGame}
                  className="mc-btn-emerald w-full py-4 text-xs sm:text-sm font-mc tracking-wider uppercase flex items-center justify-center gap-2 shadow-lg"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>START LEVEL {activeRoom.selectedLevel || 1} MATCH</span>
                </button>
              ) : (
                <div className="mc-panel-dark p-3 text-center border border-yellow-400/30 text-yellow-300 text-xs font-pixel space-y-1">
                  <span className="block font-bold">⏳ Waiting for Host</span>
                  <p className="text-[10px] text-slate-300">
                    {activeRoom.players[0]?.username || 'Host'} will commence the match shortly...
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

      </div>

      {/* 3. Optional Squad Video Call Deck */}
      <div className="mc-panel p-3 sm:p-4">
        <div className="flex items-center justify-between">
          <h3 className="font-mc text-[11px] text-yellow-300 flex items-center gap-2">
            <Video className="w-3.5 h-3.5 text-cyan-400" />
            <span>LIVE SQUAD VIDEO CALL (OPTIONAL)</span>
          </h3>
          <button
            onClick={() => setShowVideoGrid(!showVideoGrid)}
            className="mc-btn px-2.5 py-1 text-[10px] font-pixel text-cyan-300"
          >
            {showVideoGrid ? 'Hide Video Grid' : 'Show Video Grid'}
          </button>
        </div>
        {showVideoGrid && (
          <div className="pt-3 border-t border-[#333] mt-2">
            <VideoGrid />
          </div>
        )}
      </div>

    </div>
  );
};
