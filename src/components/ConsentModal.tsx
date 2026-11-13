import React, { useState } from 'react';
import { Heart, ShieldAlert, Check, X } from 'lucide-react';
import { sound } from '../services/soundEngine';

interface ConsentModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConsentModal: React.FC<ConsentModalProps> = ({ isOpen, onConfirm, onCancel }) => {
  const [agreed18, setAgreed18] = useState(false);
  const [agreedMutual, setAgreedMutual] = useState(false);

  if (!isOpen) return null;

  const canProceed = agreed18 && agreedMutual;

  const handleProceed = () => {
    if (!canProceed) return;
    sound.playSuccess();
    onConfirm();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-md p-6 rounded-3xl bg-slate-900 border border-pink-500/40 shadow-[0_0_50px_rgba(236,72,153,0.3)] text-left flex flex-col">
        <button
          onClick={() => {
            sound.playClick();
            onCancel();
          }}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full bg-slate-800/60"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 mb-3">
          <div className="p-2 rounded-xl bg-pink-500/20 text-pink-400">
            <Heart className="w-6 h-6 fill-pink-500" />
          </div>
          <div>
            <h3 className="text-lg font-black text-white font-['Orbitron']">
              COUPLE MODE CONSENT
            </h3>
            <p className="text-xs text-pink-300">Adult Romantic Experience (18+)</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-pink-950/30 border border-pink-500/20 text-xs text-slate-300 space-y-2 mb-4 leading-relaxed">
          <p className="flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <span>
              Couple Mode is designed exclusively for two consenting adult partners (18+). It features intimate questions, first kiss memories, deep romance, and affectionate physical appreciation.
            </span>
          </p>
          <p className="text-slate-400">
            • All challenges are entirely voluntary. Either partner can pass or skip at any point without penalty.
          </p>
          <p className="text-slate-400">
            • Zero forced intimacy, harassment, or uncomfortable pressure is tolerated.
          </p>
        </div>

        {/* Checkboxes */}
        <div className="space-y-3 mb-6">
          <label className="flex items-start gap-3 p-3 rounded-xl bg-slate-800/60 border border-white/5 cursor-pointer hover:border-pink-500/30 transition-colors">
            <input
              type="checkbox"
              checked={agreed18}
              onChange={(e) => setAgreed18(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-pink-500 rounded cursor-pointer"
            />
            <span className="text-xs text-slate-200">
              I confirm that both participants are at least <strong>18 years of age</strong>.
            </span>
          </label>

          <label className="flex items-start gap-3 p-3 rounded-xl bg-slate-800/60 border border-white/5 cursor-pointer hover:border-pink-500/30 transition-colors">
            <input
              type="checkbox"
              checked={agreedMutual}
              onChange={(e) => setAgreedMutual(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-pink-500 rounded cursor-pointer"
            />
            <span className="text-xs text-slate-200">
              We mutually consent to romantic and heartfelt couple challenges.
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
            className={`flex-1 py-3 rounded-2xl font-bold font-['Orbitron'] text-xs tracking-wider flex items-center justify-center gap-2 transition-all ${
              canProceed
                ? 'bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-400 hover:to-rose-500 text-white shadow-lg shadow-pink-500/30'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
            }`}
          >
            <Check className="w-4 h-4" />
            <span>ENTER COUPLE MODE</span>
          </button>
        </div>
      </div>
    </div>
  );
};
