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
      <div className="relative w-full max-w-md p-6 sm:p-7 mc-panel text-slate-100">
        
        {/* Close Button */}
        <button
          onClick={() => {
            sound.playClick();
            onCancel();
          }}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded bg-[#1e1b1b] border border-[#555] active:translate-y-0.5"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 mb-3">
          <div className="p-2.5 rounded bg-pink-500/20 text-pink-400 border border-pink-500/40">
            <Heart className="w-6 h-6 fill-pink-500" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-mc text-pink-300 mc-text-shadow">
              CUPPID ARENA 💘
            </h3>
            <p className="text-[10px] font-pixel text-pink-200 mt-1">Multiplayer Romance • 2 to 10 Players</p>
          </div>
        </div>

        <div className="p-4 mc-slot text-xs text-slate-200 space-y-2 mb-4 leading-relaxed font-pixel">
          <p className="flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>
              Cuppid Mode supports <strong>multiplayer gameplay (2 to 10 players)</strong>! Play with couples, double dates, party squads, or best friends! Sweet confessions, crush laughs, and group love appreciation!
            </span>
          </p>
          <p className="text-pink-300">
            • 100% voluntary & wholesome — pass or skip anytime with 2 free skips.
          </p>
          <p className="text-slate-300">
            • Everyone in the squad agrees to keep challenges sweet, romantic, and fun!
          </p>
        </div>

        {/* Checkboxes */}
        <div className="space-y-3 mb-6 font-pixel text-xs">
          <label className="flex items-start gap-3 p-3 mc-slot cursor-pointer hover:border-pink-500 transition-colors">
            <input
              type="checkbox"
              checked={agreedMutual}
              onChange={(e) => setAgreedMutual(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-pink-500 rounded cursor-pointer"
            />
            <span className="text-xs text-slate-200">
              Our squad is excited to play multiplayer Cuppid Mode and have fun with romantic and sweet challenges!
            </span>
          </label>

          <label className="flex items-start gap-3 p-3 mc-slot cursor-pointer hover:border-pink-500 transition-colors">
            <input
              type="checkbox"
              checked={agreedComfort}
              onChange={(e) => setAgreedComfort(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-pink-500 rounded cursor-pointer"
            />
            <span className="text-xs text-slate-200">
              We agree any player can pass or skip any challenge whenever they feel like it.
            </span>
          </label>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 py-3 mc-btn text-[10px] uppercase"
          >
            Cancel
          </button>
          <button
            onClick={handleProceed}
            disabled={!canProceed}
            className={`flex-1 py-3 text-[10px] tracking-wider flex items-center justify-center gap-2 uppercase ${
              canProceed
                ? 'mc-btn-cupid'
                : 'mc-btn opacity-40 cursor-not-allowed'
            }`}
          >
            <Check className="w-4 h-4 stroke-[3]" />
            <span>ENTER CUPPID 💘</span>
          </button>
        </div>
      </div>
    </div>
  );
};
