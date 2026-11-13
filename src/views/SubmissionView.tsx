import React, { useState } from 'react';
import { ArrowLeft, Check, Sparkles, Mic, Palette } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { DrawingCanvas } from '../components/DrawingCanvas';
import { sound } from '../services/soundEngine';

export const SubmissionView: React.FC = () => {
  const { activeRoom, submitChallenge, setCurrentView } = useGame();
  const [text, setText] = useState('');
  const [mode, setMode] = useState<'text' | 'draw'>('text');

  const card = activeRoom?.currentCard;

  const handleSubmit = (type: any, content: string) => {
    sound.playSuccess();
    submitChallenge(type, content, false);
    setCurrentView('game_room');
  };

  return (
    <div className="relative z-10 w-full max-w-3xl mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <button
          onClick={() => {
            sound.playClick();
            setCurrentView('game_room');
          }}
          className="px-4 py-2 rounded-xl bg-slate-900 border border-white/10 text-xs font-semibold text-slate-300 hover:text-white flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Game Room</span>
        </button>
        <span className="text-xs font-bold font-['Orbitron'] text-cyan-400">
          CHALLENGE SUBMISSION TERMINAL
        </span>
      </div>

      <div className="p-8 rounded-3xl bg-slate-900/80 border border-cyan-500/30 backdrop-blur-2xl shadow-2xl space-y-6">
        {card && (
          <div className="p-4 rounded-2xl bg-slate-950 border border-white/10">
            <span className="text-[10px] text-cyan-400 font-mono font-bold uppercase">
              Target Challenge ({card.type})
            </span>
            <p className="text-sm font-semibold text-white mt-1">
              "{card.description}"
            </p>
          </div>
        )}

        <div className="flex gap-2">
          <button
            onClick={() => setMode('text')}
            className={`px-4 py-2 rounded-xl text-xs font-bold font-['Orbitron'] ${
              mode === 'text' ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800 text-slate-400'
            }`}
          >
            Text Response
          </button>
          <button
            onClick={() => setMode('draw')}
            className={`px-4 py-2 rounded-xl text-xs font-bold font-['Orbitron'] ${
              mode === 'draw' ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800 text-slate-400'
            }`}
          >
            Neon Drawing
          </button>
        </div>

        {mode === 'text' ? (
          <div className="space-y-4">
            <textarea
              rows={4}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Enter your revelation or explanation..."
              className="w-full p-4 rounded-2xl bg-slate-950 border border-white/10 text-white text-xs focus:outline-none focus:border-cyan-400"
            />
            <button
              onClick={() => handleSubmit('text', text || 'Answer confirmed.')}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-bold font-['Orbitron'] text-xs uppercase shadow-lg shadow-cyan-500/20"
            >
              TRANSMIT SUBMISSION
            </button>
          </div>
        ) : (
          <DrawingCanvas
            onSaveDrawing={(dataUrl) => {
              handleSubmit('drawing', dataUrl);
            }}
          />
        )}
      </div>
    </div>
  );
};

