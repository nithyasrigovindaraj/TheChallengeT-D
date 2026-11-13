import React, { useState } from 'react';
import { X, Heart, ShieldCheck, Check } from 'lucide-react';
import { sound } from '../services/soundEngine';

interface ConsentModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConsentModal: React.FC<ConsentModalProps> = ({ isOpen, onConfirm, onCancel }) => {
  const [agreedMutual, setAgreedMutual] = useState(false);
  const [agreedComfort, setAgreedComfort] = useState(false);

  if (!isOpen) return null;

  const canProceed = agreedMutual && agreedComfort;

  const handleProceed = () => {
    if (!canProceed) return;
    sound.playSuccess();
    onConfirm();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-md p-6 sm:p-7 rounded-3xl bg-slate-900 border-2 border-pink-500/50 shadow-[0_0_50px_rgba(255,0,128,0.3)]">
        
        {/* Close Button */}
        <button
          onClick={() => {
            sound.playClick();
            onCancel();
          }}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full bg-slate-800/60"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-3">
          <div className="p-2.5 rounded-2xl bg-pink-500/20 text-pink-400">
            <Heart className="w-6 h-6 fill-pink-500" />
          </div>
          <div>
            <h3 className="text-xl font-black text-white font-['Cinzel',serif]">
              CUPPID LOVE ARENA 💘
            </h3>
            <p className="text-xs text-pink-300 font-sans">Cute Memories, Crush Laughs & Romance</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-pink-950/40 border border-pink-500/30 text-xs text-slate-200 space-y-2 mb-4 leading-relaxed">
          <p className="flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>
              Cuppid Mode is designed for playful partners and close companions. It features sweet confessions, funny first impressions, romantic dares, and joyful appreciation!
            </span>
          </p>
          <p className="text-pink-300/90 font-medium">
            • 100% voluntary & fun — pass or skip anytime with 2 free skips.
          </p>
          <p className="text-slate-300">
            • Pure positive vibes, heartwarming laughter, and cute memories!
          </p>
        </div>

        {/* Checkboxes */}
        <div className="space-y-3 mb-6">
          <label className="flex items-start gap-3 p-3 rounded-2xl bg-slate-800/70 border border-white/10 cursor-pointer hover:border-pink-500/40 transition-colors">
            <input
              type="checkbox"
              checked={agreedMutual}
              onChange={(e) => setAgreedMutual(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-pink-500 rounded cursor-pointer"
            />
            <span className="text-xs text-slate-200">
              We're excited to play Cuppid Mode and have fun with romantic and sweet challenges!
            </span>
          </label>

          <label className="flex items-start gap-3 p-3 rounded-2xl bg-slate-800/70 border border-white/10 cursor-pointer hover:border-pink-500/40 transition-colors">
            <input
              type="checkbox"
              checked={agreedComfort}
              onChange={(e) => setAgreedComfort(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-pink-500 rounded cursor-pointer"
            />
            <span className="text-xs text-slate-200">
              We agree both players can skip or pass any challenge whenever they want.
            </span>
          </label>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleProceed}
            disabled={!canProceed}
            className={`flex-1 py-3 rounded-2xl font-black font-['Cinzel',serif] text-xs tracking-wider flex items-center justify-center gap-2 transition-all ${
              canProceed
                ? 'bg-gradient-to-r from-pink-500 via-rose-500 to-pink-600 hover:from-pink-400 hover:to-rose-400 text-white shadow-lg shadow-pink-500/40 hover:scale-105 active:scale-95'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
            }`}
          >
            <Check className="w-4 h-4" />
            <span>ENTER CUPPID MODE 💘</span>
          </button>
        </div>
      </div>
    </div>
  );
};
