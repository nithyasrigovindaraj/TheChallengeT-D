import React from 'react';
import { Award, ArrowRight, CheckCircle2, Crown, Sparkles } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { sound } from '../services/soundEngine';

export const ResultsView: React.FC = () => {
  const { activeRoom, nextTurn, setCurrentView } = useGame();

  if (!activeRoom) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center text-center p-4">
        <p className="text-slate-400 mb-4">No active results to display.</p>
        <button
          onClick={() => setCurrentView('dashboard')}
          className="px-6 py-2.5 rounded-xl bg-purple-600 text-white font-['Orbitron'] text-xs font-bold"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="relative z-10 w-full max-w-xl mx-auto px-4 py-8 text-center space-y-6">
      <div className="p-8 rounded-3xl bg-gradient-to-b from-purple-950/80 to-slate-900 border border-purple-500/40 backdrop-blur-2xl shadow-2xl space-y-6">
        <div className="w-16 h-16 mx-auto rounded-3xl bg-amber-400/20 text-amber-400 flex items-center justify-center border border-amber-400/40 shadow-glow-neon">
          <Award className="w-8 h-8" />
        </div>

        <div>
          <h2 className="text-2xl font-black font-['Orbitron'] text-white">
            ROUND RESULTS & STANDINGS
          </h2>
          <p className="text-xs text-purple-300 font-mono mt-1">
            Round {activeRoom.currentRound} of {activeRoom.totalRounds}
          </p>
        </div>

        {/* Players Standings */}
        <div className="p-4 rounded-2xl bg-slate-950 border border-white/10 text-left space-y-2">
          {activeRoom.players.map((p, idx) => (
            <div key={p.id} className="flex items-center justify-between text-xs py-1.5 border-b border-white/5">
              <div className="flex items-center gap-3">
                <span className="font-mono text-slate-500">#{idx + 1}</span>
                <img src={p.avatar} alt={p.username} className="w-7 h-7 rounded-lg object-cover" />
                <span className="font-bold text-white">{p.username}</span>
              </div>
              <span className="font-mono text-cyan-400 font-bold">{p.score} pts</span>
            </div>
          ))}
        </div>

        <button
          onClick={() => {
            sound.playClick();
            nextTurn();
            setCurrentView('game_room');
          }}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-purple-600 via-pink-600 to-cyan-500 text-white font-bold font-['Orbitron'] text-xs tracking-wider uppercase shadow-glow-neon flex items-center justify-center gap-2"
        >
          <span>CONTINUE TO NEXT TURN</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

