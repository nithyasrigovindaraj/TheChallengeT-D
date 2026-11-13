import React, { useState } from 'react';
import { X, ShieldAlert, Flag } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { sound } from '../services/soundEngine';

interface ReportModalProps {
  isOpen: boolean;
  reportedUser?: { id: string; name: string };
  cardContent?: string;
  onClose: () => void;
}

export const ReportModal: React.FC<ReportModalProps> = ({
  isOpen,
  reportedUser,
  cardContent,
  onClose,
}) => {
  const { submitReport } = useGame();
  const [reason, setReason] = useState('Inappropriate challenge or behavior');
  const [details, setDetails] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sound.playClick();
    submitReport(
      reportedUser?.id || 'unknown_player',
      reportedUser?.name || 'Player',
      `${reason}${details ? `: ${details}` : ''}`,
      cardContent
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
      <div className="relative w-full max-w-md p-6 rounded-3xl bg-slate-900 border border-rose-500/40 shadow-[0_0_40px_rgba(244,63,94,0.3)] text-left">
        <button
          onClick={() => {
            sound.playClick();
            onClose();
          }}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-full bg-slate-800/60"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 mb-3">
          <div className="p-2 rounded-xl bg-rose-500/20 text-rose-400">
            <Flag className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-black text-white font-['Orbitron']">
              SAFETY REPORT & BLOCK
            </h3>
            <p className="text-xs text-rose-300">TRUTHVERSE Player Safety Desk</p>
          </div>
        </div>

        <p className="text-xs text-slate-400 mb-4">
          Truthverse enforces a zero-tolerance policy against bullying, non-consensual behavior, and harassment.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Violating Subject
            </label>
            <div className="p-2.5 rounded-xl bg-slate-800/80 border border-white/10 text-xs text-white">
              {reportedUser ? `${reportedUser.name} (${reportedUser.id})` : 'Room Content / Game Session'}
            </div>
          </div>

          {cardContent && (
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Active Card Reference
              </label>
              <div className="p-2.5 rounded-xl bg-slate-800/60 border border-white/5 text-xs text-slate-400 italic">
                "{cardContent}"
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Reason for Report
            </label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-slate-800 border border-white/10 text-xs text-white focus:outline-none focus:border-rose-500"
            >
              <option value="Inappropriate challenge or behavior">Inappropriate challenge or behavior</option>
              <option value="Non-consensual interaction">Non-consensual interaction</option>
              <option value="Bullying or aggressive conduct">Bullying or aggressive conduct</option>
              <option value="Offensive speech or audio spam">Offensive speech or audio spam</option>
              <option value="Uncomfortable content for age bracket">Uncomfortable content for age bracket</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Additional Details (Optional)
            </label>
            <textarea
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Provide any additional context for the moderation team..."
              rows={3}
              className="w-full p-2.5 rounded-xl bg-slate-800 border border-white/10 text-xs text-white focus:outline-none focus:border-rose-500 resize-none"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold font-['Orbitron'] text-xs tracking-wider shadow-lg shadow-rose-600/30"
            >
              SUBMIT REPORT
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

