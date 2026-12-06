import React, { useState } from 'react';
import { User, Check, ShieldCheck, Sparkles } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { sound } from '../services/soundEngine';

const STARTER_AVATARS = [
  {
    name: 'Voxel Socrates',
    url: '/socrates/socrates_minecraft.png',
    tag: 'Minecraft'
  },
  {
    name: 'Cyber Viper',
    url: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=150&auto=format&fit=crop&q=80',
    tag: 'Neon'
  },
  {
    name: 'Neo Ronin',
    url: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=150&auto=format&fit=crop&q=80',
    tag: 'Stealth'
  },
  {
    name: 'Synthwave',
    url: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=150&auto=format&fit=crop&q=80',
    tag: 'Retro'
  },
  {
    name: 'Digital Rebel',
    url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    tag: 'Party'
  },
  {
    name: 'Tactical Hero',
    url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    tag: 'Hero'
  }
];

export const OnboardingView: React.FC = () => {
  const { user, updateProfile, setCurrentView } = useGame();
  const [selectedAvatar, setSelectedAvatar] = useState(user.avatar || STARTER_AVATARS[0].url);
  const [username, setUsername] = useState(user.username || '');
  const [is18Plus, setIs18Plus] = useState(true);
  const [error, setError] = useState('');

  const handleFinish = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = username.trim();
    if (!cleanName) {
      sound.playFail();
      setError('Please enter your player name.');
      return;
    }
    sound.playSuccess();
    updateProfile({
      username: cleanName,
      avatar: selectedAvatar,
      is18Plus,
      ageConfirmed: true
    });
    setCurrentView('dashboard');
  };

  return (
    <div className="relative z-10 min-h-[80vh] flex items-center justify-center px-4 py-10 font-pixel select-none">
      <div className="w-full max-w-xl mc-panel p-6 sm:p-8 space-y-6">
        
        {/* Header */}
        <div className="text-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#222] border border-[#444] text-emerald-400 text-[10px] font-mc uppercase mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>PLAYER CALIBRATION</span>
          </div>
          <h2 className="font-mc text-lg sm:text-2xl text-yellow-300 mc-text-shadow">
            CUSTOMIZE YOUR IDENTITY
          </h2>
          <p className="text-xs text-slate-300 mt-1">
            Pick your avatar and enter your real player name before entering the arena.
          </p>
        </div>

        {error && (
          <div className="p-3 bg-red-950/80 border-2 border-red-500 text-red-200 text-xs text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleFinish} className="space-y-6">
          {/* Avatar Grid */}
          <div>
            <label className="block text-[11px] font-mc text-yellow-300 mb-3 text-center sm:text-left">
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
                    className={`group relative flex flex-col items-center cursor-pointer p-1.5 border-2 transition-all ${
                      isSelected
                        ? 'border-yellow-400 bg-[#252018] scale-105'
                        : 'border-[#444] bg-[#161616] hover:border-emerald-400/60'
                    }`}
                  >
                    <img
                      src={av.url}
                      alt={av.name}
                      className="w-12 h-12 object-cover"
                    />
                    <span className="text-[9px] text-slate-300 mt-1 truncate max-w-[60px]">
                      {av.name}
                    </span>
                    {isSelected && (
                      <div className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-[#2ecc71] text-black flex items-center justify-center border border-black">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Username */}
          <div>
            <label className="block text-[11px] font-mc text-yellow-300 mb-1.5">
              Your Player Name *
            </label>
            <div className="relative">
              <User className="absolute left-3 top-3 w-4 h-4 text-emerald-400" />
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-[#1a1a1a] border-2 border-[#555] text-white text-xs focus:outline-none focus:border-yellow-400"
                placeholder="Enter your player name..."
              />
            </div>
          </div>

          {/* Safety Consent */}
          <div className="p-4 mc-panel-dark border border-[#444] space-y-2.5">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span className="text-[11px] font-mc text-yellow-300">
                COMMUNITY SAFETY & FAIR PLAY
              </span>
            </div>
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={is18Plus}
                onChange={(e) => setIs18Plus(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-emerald-500 rounded cursor-pointer"
              />
              <span className="text-xs text-slate-300">
                I agree to the Community Safety Guidelines and voluntary multiplayer game rules.
              </span>
            </label>
          </div>

          {/* Action */}
          <button
            type="submit"
            className="mc-btn-emerald w-full py-3.5 text-xs font-mc tracking-wider uppercase"
          >
            CONFIRM PROFILE & ENTER
          </button>
        </form>
      </div>
    </div>
  );
};
