import React, { useState, useEffect, useRef } from 'react';
import { RoomPlayer } from '../types/game';
import { sound } from '../services/soundEngine';
import confetti from 'canvas-confetti';

interface PlayerSpinWheelProps {
  players: RoomPlayer[];
  onSelectPlayer: (selectedPlayer: RoomPlayer) => void;
  canSpin: boolean;
  spinningPlayerName?: string;
  excludePlayerId?: string | null;
  syncedSpinEvent?: {
    isSpinning: boolean;
    targetPlayerId: string;
    targetPlayerName: string;
    finalAngle: number;
    startTime: number;
    duration: number;
  } | null;
  onTriggerSpin?: (targetPlayer: RoomPlayer, finalAngle: number) => void;
}

export const PlayerSpinWheel: React.FC<PlayerSpinWheelProps> = ({
  players,
  onSelectPlayer,
  canSpin,
  spinningPlayerName = 'Active Player',
  excludePlayerId,
  syncedSpinEvent,
  onTriggerSpin
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [currentAngle, setCurrentAngle] = useState(0);
  const [selectedResult, setSelectedResult] = useState<RoomPlayer | null>(null);

  // 1. Exclude the spinner (Player 1) so they NEVER get their own name!
  const eligiblePlayers = excludePlayerId && players.length > 1
    ? players.filter(p => p.id !== excludePlayerId)
    : players;

  // Ensure minimum slices for visual wheel balance without fictional mock names
  const effectivePlayers = eligiblePlayers.length >= 2 
    ? eligiblePlayers 
    : eligiblePlayers.length === 1
    ? [eligiblePlayers[0], { ...eligiblePlayers[0], id: `${eligiblePlayers[0].id}_2` }]
    : [];

  const sliceColors = [
    { bg: '#00F5D4', text: '#0B0716' }, // Electric Cyan
    { bg: '#FF007F', text: '#FFFFFF' }, // Hot Magenta
    { bg: '#8B5CF6', text: '#FFFFFF' }, // Soft Violet
    { bg: '#F59E0B', text: '#0B0716' }, // Amber Gold
    { bg: '#10B981', text: '#FFFFFF' }, // Emerald
    { bg: '#3B82F6', text: '#FFFFFF' }, // Electric Blue
  ];

  // Draw the wheel onto canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || effectivePlayers.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = canvas.width;
    const center = size / 2;
    const radius = center - 15;
    const numSlices = effectivePlayers.length;
    const sliceAngle = (Math.PI * 2) / numSlices;

    ctx.clearRect(0, 0, size, size);

    // Outer frosted glow ring
    ctx.beginPath();
    ctx.arc(center, center, radius + 8, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Draw Slices
    for (let i = 0; i < numSlices; i++) {
      const p = effectivePlayers[i];
      const startAngle = currentAngle + i * sliceAngle;
      const endAngle = startAngle + sliceAngle;
      const colorScheme = sliceColors[i % sliceColors.length];

      ctx.beginPath();
      ctx.moveTo(center, center);
      ctx.arc(center, center, radius, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = colorScheme.bg;
      ctx.fill();

      // Hairline slice border
      ctx.strokeStyle = 'rgba(11, 7, 22, 0.4)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Player Name Text
      ctx.save();
      ctx.translate(center, center);
      ctx.rotate(startAngle + sliceAngle / 2);
      ctx.textAlign = 'right';
      ctx.fillStyle = colorScheme.text;
      ctx.font = 'bold 14px -apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif';
      ctx.fillText(p.username.slice(0, 14), radius - 30, 5);
      ctx.restore();
    }

    // Center Hub
    ctx.beginPath();
    ctx.arc(center, center, 38, 0, Math.PI * 2);
    ctx.fillStyle = '#0B0716';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(center, center, 28, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fill();
  }, [currentAngle, effectivePlayers]);

  // Synchronized animation: When ANY player or host initiates spinEvent, ALL clients spin!
  useEffect(() => {
    if (!syncedSpinEvent || !syncedSpinEvent.isSpinning) return;

    setIsSpinning(true);
    setSelectedResult(null);

    const startTime = syncedSpinEvent.startTime;
    const duration = syncedSpinEvent.duration || 3800;
    const finalAngle = syncedSpinEvent.finalAngle;
    const startAngle = currentAngle % (Math.PI * 2);
    const numSlices = effectivePlayers.length || 1;
    const sliceAngle = (Math.PI * 2) / numSlices;

    let lastTickAngle = startAngle;
    let animId: number;

    const animate = () => {
      const now = Date.now();
      const elapsed = Math.max(0, now - startTime);
      const progress = Math.min(1, elapsed / duration);

      // Apple-style smooth cubic ease-out deceleration
      const easeOut = 1 - Math.pow(1 - progress, 3.5);
      const angle = startAngle + (finalAngle - startAngle) * easeOut;

      setCurrentAngle(angle);

      // Play tick sound synchronized on all clients
      if (Math.abs(angle - lastTickAngle) >= sliceAngle * 0.7) {
        sound.playCountdownTick(false);
        lastTickAngle = angle;
      }

      if (progress < 1) {
        animId = requestAnimationFrame(animate);
      } else {
        setIsSpinning(false);
        const winner = effectivePlayers.find(p => p.id === syncedSpinEvent.targetPlayerId) || effectivePlayers[0];
        setSelectedResult(winner);
        sound.playLevelUp();
        confetti({
          particleCount: 70,
          spread: 80,
          origin: { y: 0.6 }
        });

        // Trigger transition if this player is authorized
        if (canSpin) {
          setTimeout(() => {
            onSelectPlayer(winner);
          }, 1400);
        }
      }
    };

    animId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animId);
  }, [syncedSpinEvent?.startTime, syncedSpinEvent?.isSpinning]);

  // Spinner initiates spin
  const handleInitiateSpin = () => {
    if (isSpinning || !canSpin || effectivePlayers.length === 0) return;
    sound.playClick();

    const numSlices = effectivePlayers.length;
    const sliceAngle = (Math.PI * 2) / numSlices;

    // Pick a random target slice from eligible candidates (excluding spinner!)
    const targetIndex = Math.floor(Math.random() * numSlices);
    const selectedPlayer = effectivePlayers[targetIndex];

    // Compute pointer target alignment
    const pointerAngle = (3 * Math.PI) / 2;
    const sliceCenterAngle = targetIndex * sliceAngle + sliceAngle / 2;
    const calculatedFinalAngle = 5 * Math.PI * 2 + (pointerAngle - sliceCenterAngle);

    if (onTriggerSpin) {
      // Broadcast synchronized spin to everyone in the room!
      onTriggerSpin(selectedPlayer, calculatedFinalAngle);
    } else {
      // Local fallback
      setIsSpinning(true);
      setSelectedResult(null);
      const startAngle = currentAngle % (Math.PI * 2);
      const startTime = performance.now();
      const duration = 3800;

      const anim = (currentTime: number) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(1, elapsed / duration);
        const easeOut = 1 - Math.pow(1 - progress, 3.5);
        const angle = startAngle + (calculatedFinalAngle - startAngle) * easeOut;
        setCurrentAngle(angle);

        if (progress < 1) {
          requestAnimationFrame(anim);
        } else {
          setIsSpinning(false);
          setSelectedResult(selectedPlayer);
          sound.playLevelUp();
          confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
          setTimeout(() => onSelectPlayer(selectedPlayer), 1200);
        }
      };
      requestAnimationFrame(anim);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center space-y-6">
      
      {/* Top Status Callout */}
      <div className="text-center space-y-1">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-medium tracking-wide bg-white/[0.06] border border-white/10 text-cyan-300">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping inline-block" />
          CHALLENGE WHEEL (LIVE SYNCED)
        </span>
        <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
          {selectedResult 
            ? `🎯 The Wheel Selected ${selectedResult.username}!` 
            : isSpinning
            ? `🎡 Spinning live for everyone in the room...`
            : `${spinningPlayerName} spins to pick who takes the hot seat!`}
        </h3>
        <p className="text-xs text-slate-400 max-w-md mx-auto">
          {isSpinning
            ? 'Watch the wheel live as it chooses who faces the Socratic hot seat!'
            : canSpin 
            ? 'The wheel selected you to spin! Tap the center button to pick the challenger!' 
            : `Access Restricted: Only ${spinningPlayerName} has access to spin the wheel for this round.`}
        </p>
      </div>

      {/* Wheel Stage with Apple Glass Bezel */}
      <div className="relative p-5 rounded-full backdrop-blur-3xl bg-white/[0.04] border border-white/[0.12] shadow-[0_20px_60px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.2)]">
        
        {/* Top Pointer Indicator */}
        <div className="absolute top-1 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center filter drop-shadow-[0_4px_10px_rgba(255,0,127,0.8)]">
          <div className="w-6 h-7 bg-gradient-to-b from-pink-400 to-rose-600 rounded-b-full shadow-lg" style={{ clipPath: 'polygon(50% 100%, 0 0, 100% 0)' }} />
          <div className="w-2 h-2 rounded-full bg-white -mt-5" />
        </div>

        {/* Wheel Canvas */}
        <canvas
          ref={canvasRef}
          width={360}
          height={360}
          onClick={handleInitiateSpin}
          className={`cursor-pointer max-w-[290px] max-h-[290px] sm:max-w-[360px] sm:max-h-[360px] rounded-full transition-transform ${
            canSpin && !isSpinning ? 'hover:scale-[1.02] active:scale-[0.98]' : 'opacity-90 cursor-not-allowed'
          }`}
        />

        {/* Center Spin Action Button - ONLY Designated Player Has Access */}
        <button
          onClick={handleInitiateSpin}
          disabled={!canSpin || isSpinning}
          className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full flex flex-col items-center justify-center font-['Orbitron'] font-black text-[10px] uppercase tracking-wider transition-all z-20 ${
            canSpin && !isSpinning
              ? 'bg-gradient-to-tr from-cyan-400 via-purple-500 to-pink-500 text-slate-950 shadow-[0_0_25px_rgba(0,245,212,0.6)] hover:scale-105 active:scale-95 cursor-pointer'
              : 'bg-white/[0.06] text-slate-500 cursor-not-allowed border border-white/10'
          }`}
        >
          <span>{isSpinning ? 'SPINNING' : !canSpin ? 'LOCKED' : 'SPIN'}</span>
        </button>
      </div>

      {/* Selected Announcement Pill */}
      {selectedResult && (
        <div className="animate-fadeIn p-4 rounded-2xl backdrop-blur-2xl bg-white/[0.08] border border-cyan-400/40 text-center shadow-[0_0_30px_rgba(0,245,212,0.3)]">
          <span className="text-xs font-mono text-cyan-300 block">PLAYER ON THE HOT SEAT:</span>
          <span className="text-xl font-black text-white">{selectedResult.username}</span>
          <span className="text-xs text-purple-200 block mt-0.5">Preparing Challenge Screen...</span>
        </div>
      )}
    </div>
  );
};
