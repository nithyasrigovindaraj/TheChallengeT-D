import React, { useState } from 'react';
import { User, Check, ShieldCheck, Sparkles, Heart } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { sound } from '../services/soundEngine';

const STARTER_AVATARS = [
  {
    name: 'Cyber Viper',
    url: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=150&auto=format&fit=crop&q=80',
    tag: 'Neon Sci-Fi'
  },
  {
    name: 'Neo Ronin',
    url: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=150&auto=format&fit=crop&q=80',
    tag: 'Stealth'
  },
  {
    name: 'Synthwave Runner',
    url: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=150&auto=format&fit=crop&q=80',
    tag: 'Retro 80s'
  },
  {
    name: 'Cosmic Oracle',
    url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
    tag: 'Starlight'
  },
  {
    name: 'Digital Rebel',
    url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    tag: 'Punk'
  },
  {
    name: 'Quantum Pilot',
    url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    tag: 'Tactical'
  }
];

export const OnboardingView: React.FC = () => {
  const { user, updateProfile, setCurrentView } = useGame();
  const [selectedAvatar, setSelectedAvatar] = useState(user.avatar || STARTER_AVATARS[0].url);
  const [username, setUsername] = useState(user.username || 'CyberPilot');
  const [is18Plus, setIs18Plus] = useState(true);

  const handleFinish = (e: React.FormEvent) => {
    e.preventDefault();
    sound.playSuccess();
    updateProfile({
      username: username.trim() || 'CyberPilot',
      avatar: selectedAvatar,
      is18Plus,
      ageConfirmed: true
    });
    setCurrentView('dashboard');
  };

  return (
    <div className="relative z-10 min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-xl p-8 rounded-3xl bg-slate-900/80 backdrop-blur-2xl border border-cyan-500/30 shadow-[0_0_50px_rgba(6,182,212,0.2)]">
        
        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold uppercase mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>PLAYER CALIBRATION</span>
          </div>
          <h2 className="text-2xl font-black font-['Orbitron'] text-white">
            CUSTOMIZE YOUR IDENTITY
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Choose your signature avatar and confirm safety preferences before entering the arena.
          </p>
        </div>

        <form onSubmit={handleFinish} className="space-y-6">
          {/* Avatar Grid */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-3 text-center sm:text-left">
              Select Starting Avatar
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
              {STARTER_AVATARS.map((av) => {
                const isSelected = selectedAvatar === av.url;
                return (
                  <div
                    key={av.name}
                    onClick={() => {
                      sound.playClick();
                      setSelectedAvatar(av.url);
                    }}
                    className={`group relative flex flex-col items-center cursor-pointer p-1.5 rounded-2xl border transition-all ${
                      isSelected
                        ? 'border-cyan-400 bg-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.5)] scale-105'
                        : 'border-white/10 bg-slate-950/60 hover:border-purple-500/40'
                    }`}
                  >
                    <img
                      src={av.url}
                      alt={av.name}
                      className="w-14 h-14 rounded-xl object-cover"
                    />
                    <span className="text-[10px] text-slate-300 font-semibold mt-1 truncate max-w-[60px]">
                      {av.name}
                    </span>
                    {isSelected && (
                      <div className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-cyan-400 text-slate-950 flex items-center justify-center shadow">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Username */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Gamer Handle
            </label>
            <div className="relative">
              <User className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white text-xs focus:outline-none focus:border-cyan-400 transition-colors"
                placeholder="Enter gamer tag..."
              />
            </div>
          </div>

          {/* Age & Consent verification for romantic Couple Mode */}
          <div className="p-4 rounded-2xl bg-slate-950/80 border border-white/10 space-y-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <span className="text-xs font-bold text-white font-['Orbitron']">
                MUTUAL CONSENT & ELIGIBILITY
              </span>
            </div>
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={is18Plus}
                onChange={(e) => setIs18Plus(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-cyan-400 rounded cursor-pointer"
              />
              <span className="text-xs text-slate-300">
                I agree to the Community Safety Guidelines and consent to participating in social party and romantic mode challenges.
              </span>
            </label>
          </div>

          {/* Action */}
          <button
            type="submit"
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-white font-bold font-['Orbitron'] text-xs tracking-wider shadow-lg shadow-cyan-500/20 uppercase transition-all active:scale-95"
          >
            CONFIRM PROFILE & ENTER
          </button>
        </form>
      </div>
    </div>
  );
};

