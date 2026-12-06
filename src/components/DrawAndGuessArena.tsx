import React, { useState, useEffect, useRef } from 'react';
import { 
  Palette, 
  Eraser, 
  RotateCcw, 
  Send, 
  CheckCircle2, 
  Sparkles, 
  Clock, 
  Crown, 
  Users, 
  Award, 
  AlertCircle,
  HelpCircle,
  Flame,
  ArrowRight
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { sound } from '../services/soundEngine';
import { getRandomWordChoices, generateWordHint } from '../data/skribblWords';
import { RoomCommsPanel } from './RoomCommsPanel';
import confetti from 'canvas-confetti';

export const DrawAndGuessArena: React.FC = () => {
  const { 
    user, 
    activeRoom, 
    submitDrawGuess, 
    selectDrawGuessWord, 
    syncCanvasStroke, 
    endDrawGuessRound,
    startDrawGuessRound,
    leaveRoom 
  } = useGame();

  const drawState = activeRoom?.drawGuessState;
  const isDrawer = drawState?.drawerId === user.id;
  const hasGuessed = drawState?.guessedPlayerIds?.includes(user.id) || false;

  // Drawing tools state
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentColor, setCurrentColor] = useState('#00F5D4'); // Electric Cyan
  const [brushSize, setBrushSize] = useState(6);
  const [isEraser, setIsEraser] = useState(false);

  // Guess input state
  const [guessInput, setGuessInput] = useState('');
  const [timeLeft, setTimeLeft] = useState(60);
  const chatBottomRef = useRef<HTMLDivElement | null>(null);

  const colors = [
    { label: 'Cyan', value: '#00F5D4' },
    { label: 'Magenta', value: '#FF007F' },
    { label: 'Purple', value: '#8B5CF6' },
    { label: 'Yellow', value: '#F59E0B' },
    { label: 'Green', value: '#10B981' },
    { label: 'Orange', value: '#F97316' },
    { label: 'Blue', value: '#3B82F6' },
    { label: 'Red', value: '#EF4444' },
    { label: 'White', value: '#FFFFFF' },
    { label: 'Black', value: '#0B0716' }
  ];

  // Auto-scroll chat to bottom
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [drawState?.guesses]);

  // Sync canvas background on mount
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#0B0716';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  // Sync external drawing strokes to Guesser's canvas
  useEffect(() => {
    if (isDrawer || !drawState?.currentStrokes) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    };
    img.src = drawState.currentStrokes;
  }, [drawState?.currentStrokes, isDrawer]);

  // Round countdown timer
  useEffect(() => {
    if (!drawState || drawState.phase !== 'drawing') return;

    const interval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - drawState.roundStartedAt) / 1000);
      const remaining = Math.max(0, drawState.roundDuration - elapsed);
      setTimeLeft(remaining);

      if (remaining <= 5 && remaining > 0) {
        sound.playCountdownTick(true);
      }

      if (remaining === 0) {
        clearInterval(interval);
        if (activeRoom.hostId === user.id) {
          endDrawGuessRound();
        }
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [drawState?.phase, drawState?.roundStartedAt, drawState?.roundDuration, activeRoom?.hostId, user.id]);

  // Canvas drawing helpers
  const getCoordinates = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    let clientX = 0;
    let clientY = 0;

    if ('touches' in e && e.touches.length > 0) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else if ('clientX' in e) {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawer || drawState?.phase !== 'drawing') return;
    setIsDrawing(true);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { x, y } = getCoordinates(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !isDrawer || drawState?.phase !== 'drawing') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { x, y } = getCoordinates(e);
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (isEraser) {
      ctx.strokeStyle = '#0B0716';
      ctx.shadowBlur = 0;
    } else {
      ctx.strokeStyle = currentColor;
      ctx.shadowBlur = 6;
      ctx.shadowColor = currentColor;
    }

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (!isDrawing || !isDrawer) return;
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (ctx) ctx.beginPath();

    // Broadcast updated canvas snapshot to all guessers in real-time
    const dataUrl = canvas.toDataURL('image/webp', 0.5);
    syncCanvasStroke(dataUrl);
  };

  const clearCanvas = () => {
    sound.playClick();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#0B0716';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/webp', 0.5);
    syncCanvasStroke(dataUrl);
  };

  // Submit guess handler
  const handleGuessSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guessInput.trim() || hasGuessed || isDrawer) return;
    submitDrawGuess(guessInput.trim());
    setGuessInput('');
  };

  if (!activeRoom || !drawState) {
    return (
      <div className="py-12 text-center space-y-4">
        <p className="text-slate-400 font-mono">Initializing Draw & Guess Arena...</p>
        <button
          onClick={() => startDrawGuessRound()}
          className="px-6 py-2.5 rounded-full bg-cyan-400 text-slate-950 font-bold text-xs"
        >
          Start Skribbl Round
        </button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-4 space-y-5 animate-fadeIn">
      
      {/* 1. Top Status & Word Hint Bar (Skribbl.io Style) */}
      <div className="p-4 sm:p-5 rounded-3xl backdrop-blur-3xl bg-slate-950/70 border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.6)] flex flex-wrap items-center justify-between gap-4">
        
        {/* Drawer Info */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-400 to-purple-500 p-0.5 shadow-[0_0_15px_rgba(0,245,212,0.4)]">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center font-bold text-cyan-300">
                <Palette className="w-5 h-5" />
              </div>
            </div>
            <span className="absolute -top-1 -right-1 p-0.5 rounded-full bg-cyan-400 text-slate-950">
              <Crown className="w-3 h-3 fill-slate-950" />
            </span>
          </div>

          <div>
            <span className="text-[10px] text-cyan-400 font-mono font-bold uppercase tracking-wider block">
              {isDrawer ? 'YOU ARE DRAWING' : `${drawState.drawerName.toUpperCase()} IS DRAWING`}
            </span>
            <span className="text-xs text-slate-400 font-mono">
              Round {activeRoom.currentRound} of 5
            </span>
          </div>
        </div>

        {/* Secret Word or Underscores Hint */}
        <div className="flex flex-col items-center justify-center text-center">
          {isDrawer ? (
            <div className="space-y-0.5">
              <span className="text-[10px] text-purple-300 font-mono font-bold uppercase">SECRET WORD:</span>
              <div className="px-4 py-1.5 rounded-2xl bg-cyan-400/20 border border-cyan-400/40 text-cyan-300 font-black text-lg sm:text-xl tracking-wider uppercase shadow-[0_0_20px_rgba(0,245,212,0.3)]">
                {drawState.selectedWord || 'Choosing Word...'}
              </div>
            </div>
          ) : (
            <div className="space-y-0.5">
              <span className="text-[10px] text-slate-400 font-mono uppercase">GUESS THE WORD:</span>
              <div className="px-4 py-1.5 rounded-2xl bg-white/[0.04] border border-white/10 text-white font-mono font-black text-lg sm:text-2xl tracking-[0.35em] uppercase">
                {drawState.hintText || '_ _ _ _ _'}
              </div>
            </div>
          )}
        </div>

        {/* Round Timer Clock */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-white/[0.06] border border-white/10 font-mono text-sm">
            <Clock className={`w-4 h-4 ${timeLeft <= 10 ? 'text-rose-400 animate-spin' : 'text-cyan-400'}`} />
            <span className={`font-bold ${timeLeft <= 10 ? 'text-rose-400' : 'text-white'}`}>
              00:{timeLeft < 10 ? `0${timeLeft}` : timeLeft}
            </span>
          </div>

          <button
            onClick={leaveRoom}
            className="p-2.5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.1] text-slate-400 hover:text-white border border-white/10 transition-colors text-xs font-mono"
            title="Exit Match"
          >
            Leave
          </button>
        </div>
      </div>

      {/* 2. Main Arena: Left Canvas & Drawer Tools, Right Guesser Chat & Scoreboard */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        
        {/* Left Column: Interactive Canvas & Drawing Toolbar */}
        <div className="lg:col-span-2 space-y-4">
          
          <div className="relative p-3 rounded-3xl backdrop-blur-3xl bg-slate-950/80 border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.6)] overflow-hidden">
            
            {/* Word Selection Overlay for Drawer */}
            {drawState.phase === 'word_select' && (
              <div className="absolute inset-0 z-30 backdrop-blur-2xl bg-slate-950/90 flex flex-col items-center justify-center p-6 text-center space-y-5 animate-fadeIn">
                {isDrawer ? (
                  <>
                    <div className="w-14 h-14 rounded-3xl bg-cyan-400/20 text-cyan-300 border border-cyan-400/40 flex items-center justify-center shadow-lg">
                      <Sparkles className="w-7 h-7" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white tracking-tight">
                        Choose a Word to Draw
                      </h3>
                      <p className="text-xs text-slate-400 mt-1">
                        Select one secret word. You will have 60 seconds to draw it!
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-3 w-full max-w-md">
                      {drawState.wordChoices.map((word) => (
                        <button
                          key={word}
                          onClick={() => selectDrawGuessWord(word)}
                          className="px-6 py-3 rounded-2xl bg-gradient-to-r from-cyan-400 to-purple-500 hover:from-cyan-300 hover:to-purple-400 text-slate-950 font-bold text-sm uppercase tracking-wider shadow-lg shadow-cyan-400/20 active:scale-95 transition-all"
                        >
                          {word}
                        </button>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="space-y-3">
                    <div className="w-12 h-12 mx-auto rounded-2xl bg-purple-500/20 text-purple-300 flex items-center justify-center animate-pulse">
                      <Palette className="w-6 h-6" />
                    </div>
                    <h3 className="text-lg font-bold text-white">
                      {drawState.drawerName} is choosing a word...
                    </h3>
                    <p className="text-xs text-slate-400">
                      Get your fingers ready on the chat box to guess as soon as they start sketching!
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Canvas Stage */}
            <canvas
              ref={canvasRef}
              width={640}
              height={440}
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              onTouchStart={startDrawing}
              onTouchMove={draw}
              onTouchEnd={stopDrawing}
              className={`w-full h-[320px] sm:h-[420px] rounded-2xl bg-[#0B0716] border border-white/5 transition-all ${
                isDrawer ? 'cursor-crosshair' : 'cursor-default pointer-events-none'
              }`}
            />
          </div>

          {/* Drawer Toolbar (Only visible to active drawer) */}
          {isDrawer && drawState.phase === 'drawing' && (
            <div className="p-4 rounded-2xl backdrop-blur-2xl bg-slate-950/70 border border-white/10 flex flex-wrap items-center justify-between gap-4">
              
              {/* Color Swatches */}
              <div className="flex items-center gap-1.5 flex-wrap">
                {colors.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => {
                      setIsEraser(false);
                      setCurrentColor(c.value);
                    }}
                    className={`w-7 h-7 rounded-full border transition-transform ${
                      currentColor === c.value && !isEraser
                        ? 'scale-125 border-white shadow-[0_0_10px_rgba(255,255,255,0.6)]'
                        : 'border-white/20 hover:scale-110'
                    }`}
                    style={{ backgroundColor: c.value }}
                    title={c.label}
                  />
                ))}
              </div>

              {/* Brush Sizes */}
              <div className="flex items-center gap-2">
                {[
                  { label: 'Fine', size: 3 },
                  { label: 'Medium', size: 8 },
                  { label: 'Bold', size: 16 }
                ].map((b) => (
                  <button
                    key={b.size}
                    type="button"
                    onClick={() => setBrushSize(b.size)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-mono font-medium transition-all ${
                      brushSize === b.size && !isEraser
                        ? 'bg-white/20 text-white border border-white/30'
                        : 'bg-white/[0.04] text-slate-400 hover:text-white'
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>

              {/* Eraser & Clear */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsEraser(!isEraser)}
                  className={`p-2 rounded-xl text-xs border transition-colors flex items-center gap-1.5 ${
                    isEraser
                      ? 'bg-pink-500/20 text-pink-300 border-pink-400/40'
                      : 'bg-white/[0.04] text-slate-300 border-white/10 hover:bg-white/[0.08]'
                  }`}
                  title="Eraser"
                >
                  <Eraser className="w-4 h-4" />
                  <span className="text-xs font-mono">Eraser</span>
                </button>

                <button
                  type="button"
                  onClick={clearCanvas}
                  className="p-2 rounded-xl bg-white/[0.04] hover:bg-rose-500/20 text-slate-300 hover:text-rose-300 border border-white/10 transition-colors flex items-center gap-1.5"
                  title="Clear Canvas"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span className="text-xs font-mono">Clear</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Live Skribbl Chat & Guessing Log */}
        <div className="space-y-4 flex flex-col h-full">
          
          <div className="flex-1 min-h-[380px] p-4 rounded-3xl backdrop-blur-3xl bg-slate-950/80 border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.6)] flex flex-col justify-between space-y-4">
            
            {/* Chat Header & Correct Guesses counter */}
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-cyan-400" />
                <span>LIVE GUESS CHAT</span>
              </span>
              <span className="text-[10px] font-mono text-emerald-400 font-bold">
                {drawState.guessedPlayerIds.length}/{activeRoom.players.length - 1} GUESSED
              </span>
            </div>

            {/* Chat Messages Feed */}
            <div className="flex-1 overflow-y-auto space-y-2 pr-1 max-h-[300px] scrollbar-thin">
              {drawState.guesses.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center text-slate-500 text-xs py-8">
                  <p>No guesses yet.</p>
                  <p className="text-[10px]">Type your guess in the box below!</p>
                </div>
              ) : (
                drawState.guesses.map((g) => (
                  <div
                    key={g.id}
                    className={`p-2.5 rounded-xl text-xs transition-all ${
                      g.isCorrect
                        ? 'bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 font-bold'
                        : 'bg-white/[0.04] border border-white/5 text-slate-300'
                    }`}
                  >
                    {g.isCorrect ? (
                      <span className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span><strong>{g.playerName}</strong> guessed the word!</span>
                      </span>
                    ) : (
                      <p>
                        <strong className="text-white">{g.playerName}:</strong> {g.text}
                      </p>
                    )}
                  </div>
                ))
              )}
              <div ref={chatBottomRef} />
            </div>

            {/* Guess Input Form */}
            {isDrawer ? (
              <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/10 text-center text-xs font-mono text-purple-300">
                You are drawing! Watch your friends guess.
              </div>
            ) : hasGuessed ? (
              <div className="p-3 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 text-center text-xs font-bold text-emerald-300 flex items-center justify-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>You guessed it right! Waiting for next round...</span>
              </div>
            ) : (
              <form onSubmit={handleGuessSubmit} className="flex items-center gap-2 pt-2 border-t border-white/10">
                <input
                  type="text"
                  value={guessInput}
                  onChange={(e) => setGuessInput(e.target.value)}
                  placeholder="Type your guess here..."
                  className="flex-1 px-4 py-2.5 rounded-2xl bg-white/[0.04] border border-white/10 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 transition-colors"
                />
                <button
                  type="submit"
                  disabled={!guessInput.trim()}
                  className="px-4 py-2.5 rounded-2xl bg-cyan-400 hover:bg-cyan-300 disabled:opacity-40 text-slate-950 font-bold text-xs uppercase transition-all"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            )}
          </div>

          {/* Roster Match Scoreboard */}
          <div className="p-4 rounded-3xl backdrop-blur-3xl bg-slate-950/70 border border-white/10 space-y-2">
            <span className="text-[10px] font-mono uppercase text-slate-400 tracking-wider block">
              Match Standings:
            </span>
            {activeRoom.players.slice().sort((a, b) => b.score - a.score).map((p, idx) => {
              const guessedThisRound = drawState.guessedPlayerIds.includes(p.id);
              return (
                <div
                  key={p.id}
                  className="flex items-center justify-between text-xs py-1 border-b border-white/5 last:border-none"
                >
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-slate-500 text-[11px]">#{idx + 1}</span>
                    <img src={p.avatar} alt={p.username} className="w-5 h-5 rounded-full object-cover" />
                    <span className="font-medium text-white">{p.username}</span>
                    {guessedThisRound && (
                      <span className="text-[9px] font-bold text-emerald-400 bg-emerald-500/10 px-1.5 py-0.2 rounded-full border border-emerald-500/20">
                        DONE
                      </span>
                    )}
                  </div>
                  <span className="font-mono text-cyan-400 font-bold">{p.score} pts</span>
                </div>
              );
            })}
          </div>

        </div>
      </div>

      {/* Room Voice Notes & Emoji Reactions */}
      <RoomCommsPanel showEmojiBar={true} compact={true} />

      {/* 3. Round End Modal / Reveal */}
      {drawState.phase === 'round_end' && (
        <div className="fixed inset-0 z-50 backdrop-blur-3xl bg-slate-950/85 flex items-center justify-center p-4 animate-fadeIn">
          <div className="w-full max-w-md p-8 rounded-3xl bg-slate-900 border-2 border-cyan-400/50 text-center space-y-5 shadow-[0_0_50px_rgba(0,245,212,0.3)]">
            
            <div className="w-16 h-16 mx-auto rounded-3xl bg-amber-400/20 text-amber-400 flex items-center justify-center border border-amber-400/40 shadow-lg">
              <Award className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <span className="text-xs font-mono uppercase text-cyan-300 font-bold">
                ROUND {activeRoom.currentRound} CONCLUDED
              </span>
              <h2 className="text-2xl font-bold text-white tracking-tight">
                The Secret Word Was:
              </h2>
              <div className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-pink-400 tracking-wider uppercase mt-2">
                "{drawState.selectedWord}"
              </div>
            </div>

            <p className="text-xs text-slate-300 font-mono">
              {drawState.guessedPlayerIds.length} players guessed correctly!
            </p>

            <button
              onClick={() => startDrawGuessRound()}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-cyan-400 to-purple-500 hover:from-cyan-300 hover:to-purple-400 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-lg shadow-cyan-400/30 flex items-center justify-center gap-2 active:scale-95 transition-all"
            >
              <span>{activeRoom.currentRound >= 5 ? 'COMPLETE MATCH & VIEW WINNERS' : 'NEXT DRAWING ROUND'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

