import React, { useState, useEffect, useRef } from 'react';
import { RoomPlayer } from '../types/game';
import { sound } from '../services/soundEngine';
import confetti from 'canvas-confetti';

interface PlayerSpinWheelProps {
  players: RoomPlayer[];
  onSelectPlayers: (targetPlayer: RoomPlayer, giverPlayer: RoomPlayer) => void;
  canSpin: boolean;
  hostName?: string;
  syncedSpinEvent?: {
    isSpinning: boolean;
    giverPlayerId?: string;
    giverPlayerName?: string;
    targetPlayerId: string;
    targetPlayerName: string;
    finalAngle: number;
    startTime: number;
    duration: number;
  } | null;
  onTriggerSpin?: (targetPlayer: RoomPlayer, giverPlayer: RoomPlayer, finalAngle: number) => void;
}

export const PlayerSpinWheel: React.FC<PlayerSpinWheelProps> = ({
  players,
  onSelectPlayers,
  canSpin,
  hostName = 'Host',
  syncedSpinEvent,
  onTriggerSpin
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [currentAngle, setCurrentAngle] = useState(0);
  const [selectedPair, setSelectedPair] = useState<{ target: RoomPlayer; giver: RoomPlayer } | null>(null);

  // ALL connected players' names appear on the wheel!
  const effectivePlayers =
    players.length >= 2
      ? players
      : players.length === 1
      ? [players[0], { ...players[0], id: `${players[0].id}_2` }]
      : [];

  const sliceColors = [
    { bg: '#00F5D4', text: '#0B0716' },
    { bg: '#FF007F', text: '#FFFFFF' },
    { bg: '#8B5CF6', text: '#FFFFFF' },
    { bg: '#F59E0B', text: '#0B0716' },
    { bg: '#10B981', text: '#FFFFFF' },
    { bg: '#3B82F6', text: '#FFFFFF' },
  ];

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

    ctx.beginPath();
    ctx.arc(center, center, radius + 8, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.lineWidth = 4;
    ctx.stroke();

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

      ctx.strokeStyle = 'rgba(11, 7, 22, 0.4)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.save();
      ctx.translate(center, center);
      ctx.rotate(startAngle + sliceAngle / 2);
      ctx.textAlign = 'right';
      ctx.fillStyle = colorScheme.text;
      ctx.font = 'bold 14px -apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif';
      ctx.fillText(p.username.slice(0, 14), radius - 30, 5);
      ctx.restore();
    }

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

  useEffect(() => {
    if (!syncedSpinEvent || !syncedSpinEvent.isSpinning) return;

    setIsSpinning(true);
    setSelectedPair(null);

    const startTime = syncedSpinEvent.startTime;
    const duration = syncedSpinEvent.duration || 3600;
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

      const easeOut = 1 - Math.pow(1 - progress, 3.5);
      const angle = startAngle + (finalAngle - startAngle) * easeOut;

      setCurrentAngle(angle);

      if (Math.abs(angle - lastTickAngle) >= sliceAngle * 0.7) {
        sound.playCountdownTick(false);
        lastTickAngle = angle;
      }

      if (progress < 1) {
        animId = requestAnimationFrame(animate);
      } else {
        setIsSpinning(false);
        const winner = players.find(p => p.id === syncedSpinEvent.targetPlayerId) || players[0];
        const asker =
          players.find(p => p.id === syncedSpinEvent.giverPlayerId) ||
          players.find(p => p.id !== winner.id) ||
          winner;

        setSelectedPair({ target: winner, giver: asker });
        sound.playLevelUp();
        confetti({ particleCount: 70, spread: 80, origin: { y: 0.6 } });

        if (canSpin) {
          setTimeout(() => {
            onSelectPlayers(winner, asker);
          }, 1400);
        }
      }
    };

    animId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animId);
  }, [syncedSpinEvent?.startTime, syncedSpinEvent?.isSpinning]);

  const handleInitiateSpin = () => {
    if (isSpinning || !canSpin || effectivePlayers.length === 0) return;
    sound.playClick();

    const numSlices = effectivePlayers.length;
    const sliceAngle = (Math.PI * 2) / numSlices;

    // 1. Pick Member B (Responder on the hot seat) from ALL players on the wheel
    const targetIndex = Math.floor(Math.random() * numSlices);
    const targetRaw = effectivePlayers[targetIndex];
    const targetPlayer = players.find(p => p.id === targetRaw.id) || players[0];

    // 2. Pick Member A (Asker / T/F Judge) as a second distinct member
    const others = players.filter(p => p.id !== targetPlayer.id);
    const giverPlayer =
      others.length > 0
        ? others[Math.floor(Math.random() * others.length)]
        : targetPlayer;

    const pointerAngle = (3 * Math.PI) / 2;
    const sliceCenterAngle = targetIndex * sliceAngle + sliceAngle / 2;
    const calculatedFinalAngle = 5 * Math.PI * 2 + (pointerAngle - sliceCenterAngle);

    if (onTriggerSpin) {
      onTriggerSpin(targetPlayer, giverPlayer, calculatedFinalAngle);
    } else {
      setIsSpinning(true);
      setSelectedPair(null);
      const startAngle = currentAngle % (Math.PI * 2);
      const startTime = performance.now();
      const duration = 3600;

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
          setSelectedPair({ target: targetPlayer, giver: giverPlayer });
          sound.playLevelUp();
          confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
          setTimeout(() => onSelectPlayers(targetPlayer, giverPlayer), 1200);
        }
      };
      requestAnimationFrame(anim);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center space-y-5">
      <div className="text-center space-y-1">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-mono bg-white/[0.06] border border-white/10 text-cyan-300">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping inline-block" />
          ALL SQUAD ON WHEEL • HOST SPINS
        </span>
        <h3 className="text-lg sm:text-2xl font-bold text-white tracking-tight">
          {selectedPair
            ? `🎯 ${selectedPair.giver.username} & ${selectedPair.target.username} Picked!`
            : isSpinning
            ? '🎡 Picking 2 players...'
            : canSpin
            ? 'Tap SPIN to pick 2 players'
            : `Waiting for Host (${hostName}) to spin`}
        </h3>
      </div>

      <div className="relative p-4 sm:p-5 rounded-full backdrop-blur-3xl bg-white/[0.04] border border-white/[0.12] shadow-[0_20px_60px_rgba(0,0,0,0.6)]">
        <div className="absolute top-1 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center filter drop-shadow-[0_4px_10px_rgba(255,0,127,0.8)]">
          <div className="w-6 h-7 bg-gradient-to-b from-pink-400 to-rose-600 rounded-b-full shadow-lg" style={{ clipPath: 'polygon(50% 100%, 0 0, 100% 0)' }} />
          <div className="w-2 h-2 rounded-full bg-white -mt-5" />
        </div>

        <canvas
          ref={canvasRef}
          width={360}
          height={360}
          onClick={handleInitiateSpin}
          className={`cursor-pointer max-w-[260px] max-h-[260px] sm:max-w-[340px] sm:max-h-[340px] rounded-full transition-transform ${
            canSpin && !isSpinning ? 'hover:scale-[1.02] active:scale-[0.98]' : 'opacity-90 cursor-not-allowed'
          }`}
        />

        <button
          onClick={handleInitiateSpin}
          disabled={!canSpin || isSpinning}
          className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full flex flex-col items-center justify-center font-['Orbitron'] font-black text-[10px] uppercase tracking-wider transition-all z-20 ${
            canSpin && !isSpinning
              ? 'bg-gradient-to-tr from-cyan-400 via-purple-500 to-pink-500 text-slate-950 shadow-[0_0_25px_rgba(0,245,212,0.6)] hover:scale-105 active:scale-95 cursor-pointer'
              : 'bg-white/[0.06] text-slate-500 cursor-not-allowed border border-white/10'
          }`}
        >
          <span>{isSpinning ? 'SPIN...' : !canSpin ? 'HOST' : 'SPIN'}</span>
        </button>
      </div>

      {selectedPair && (
        <div className="animate-fadeIn p-3.5 rounded-2xl bg-white/[0.08] border border-cyan-400/40 text-center space-y-1 max-w-sm w-full">
          <div className="flex items-center justify-center gap-2 text-sm font-bold text-white">
            <span className="text-purple-300">{selectedPair.giver.username}</span>
            <span className="text-xs text-slate-400">asks (T/F)</span>
            <span className="text-cyan-300">{selectedPair.target.username}</span>
          </div>
          <span className="text-[10px] text-slate-300 block">
            {selectedPair.giver.username} challenges & judges • {selectedPair.target.username} answers/does it
          </span>
        </div>
      )}
    </div>
  );
};
