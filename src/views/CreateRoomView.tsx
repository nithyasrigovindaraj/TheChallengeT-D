import React, { useState } from 'react';
import { 
  Users, 
  Flame, 
  Heart, 
  Swords, 
  Dice5, 
  Timer, 
  Check, 
  Sparkles, 
  Clock, 
  ArrowRight,
  ShieldCheck 
} from 'lucide-react';
import { useGame, ViewType } from '../context/GameContext';
import { GameMode, CardCategory } from '../types/game';
import { sound } from '../services/soundEngine';

export const CreateRoomView: React.FC = () => {
  const { user, createRoom, setCurrentView } = useGame();

  const [roomName, setRoomName] = useState(`${user.username}'s Arena`);
  const [selectedMode, setSelectedMode] = useState<GameMode>('classic');
  const [maxPlayers, setMaxPlayers] = useState(6);
  const [rounds, setRounds] = useState(10);
  const [turnDuration, setTurnDuration] = useState(60);
  const [selectedCategories, setSelectedCategories] = useState<CardCategory[]>([
    'Funny',
    'Friendship',
    'Performance',
    'Creative'
  ]);
  const [coupleConsent, setCoupleConsent] = useState(true);

  const allCategories: CardCategory[] = [
    'Funny',
    'Friendship',
    'Love',
    'Deep and Personal',
    'Couple Special',
    'Creative',
    'Social Media',
    'Performance'
  ];

  const handleToggleCategory = (cat: CardCategory) => {
    sound.playClick();
    if (selectedCategories.includes(cat)) {
      if (selectedCategories.length > 1) {
        setSelectedCategories(selectedCategories.filter(c => c !== cat));
      }
    } else {
      setSelectedCategories([...selectedCategories, cat]);
    }
  };

  const handleModeChange = (mode: GameMode) => {
    sound.playClick();
    setSelectedMode(mode);
    if (mode === 'couple') {
      setMaxPlayers(2);
      setSelectedCategories(['Couple Special', 'Love', 'Deep and Personal']);
    } else if (mode === '1v1') {
      setMaxPlayers(2);
    } else if (mode === 'quick') {
      setRounds(5);
      setTurnDuration(30);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedMode === 'couple' && !coupleConsent) {
      alert("Both participants must be 18+ and consent to Couple Mode.");
      return;
    }

    createRoom({
      name: roomName.trim() || `${user.username}'s Arena`,
      mode: selectedMode,
      categories: selectedCategories,
      maxPlayers,
      rounds,
      turnDuration
    });
  };

  return (
    <div className="relative z-10 w-full max-w-3xl mx-auto px-4 py-8">
      <div className="p-8 rounded-3xl bg-slate-900/80 border border-purple-500/30 backdrop-blur-2xl shadow-2xl">
        
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-300 text-xs font-semibold uppercase mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>ROOM CREATION ENGINE</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black font-['Orbitron'] text-white">
            CONFIGURE PRIVATE ROOM
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Customize room mode, player capacity, categories, and timers.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Room Name */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Room Title
            </label>
            <input
              type="text"
              required
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white text-xs focus:outline-none focus:border-purple-500"
            />
          </div>

          {/* Mode Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">
              Select Game Mode
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { id: 'classic', name: 'Classic', icon: <Flame className="w-4 h-4 text-amber-400" /> },
                { id: 'couple', name: 'Couple (18+)', icon: <Heart className="w-4 h-4 text-pink-400 fill-pink-500" /> },
                { id: 'squad', name: 'Squad Mode', icon: <Users className="w-4 h-4 text-cyan-400" /> },
                { id: '1v1', name: '1 vs 1 Battle', icon: <Swords className="w-4 h-4 text-purple-400" /> },
                { id: 'mystery', name: 'Mystery Mode', icon: <Dice5 className="w-4 h-4 text-fuchsia-400" /> },
                { id: 'quick', name: 'Quick Play (5 Rnds)', icon: <Timer className="w-4 h-4 text-emerald-400" /> },
              ].map((m) => {
                const isSelected = selectedMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleModeChange(m.id as GameMode)}
                    className={`p-3 rounded-2xl border text-left flex items-center gap-2.5 transition-all ${
                      isSelected
                        ? 'border-purple-400 bg-purple-600/20 text-white shadow-[0_0_15px_rgba(168,85,247,0.4)]'
                        : 'border-white/10 bg-slate-950/60 text-slate-400 hover:text-white'
                    }`}
                  >
                    {m.icon}
                    <span className="text-xs font-bold font-['Orbitron']">{m.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Couple Mode Consent Notice */}
          {selectedMode === 'couple' && (
            <div className="p-4 rounded-2xl bg-pink-950/40 border border-pink-500/30 text-xs space-y-2">
              <div className="flex items-center gap-2 text-pink-300 font-bold font-['Orbitron']">
                <Heart className="w-4 h-4 fill-pink-500" />
                <span>18+ Adult Consent Required</span>
              </div>
              <label className="flex items-start gap-2 text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={coupleConsent}
                  onChange={(e) => setCoupleConsent(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-pink-500 rounded"
                />
                <span>
                  Both participants are 18+ and voluntarily consent to couple romance challenges.
                </span>
              </label>
            </div>
          )}

          {/* Categories Filter */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">
              Active Card Categories
            </label>
            <div className="flex flex-wrap gap-2">
              {allCategories.map((cat) => {
                const isSelected = selectedCategories.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleToggleCategory(cat)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-all ${
                      isSelected
                        ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50 shadow-[0_0_10px_rgba(6,182,212,0.3)]'
                        : 'bg-slate-950 border-white/10 text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5" />}
                    <span>{cat}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sliders: Max Players & Total Rounds */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            
            {/* Max Players */}
            <div className="p-4 rounded-2xl bg-slate-950 border border-white/10">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs text-slate-400 font-mono">Max Capacity</span>
                <span className="text-xs font-black font-['Orbitron'] text-cyan-400">
                  {maxPlayers} Players
                </span>
              </div>
              <input
                type="range"
                min={2}
                max={10}
                value={maxPlayers}
                disabled={selectedMode === 'couple' || selectedMode === '1v1'}
                onChange={(e) => setMaxPlayers(parseInt(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            {/* Rounds */}
            <div className="p-4 rounded-2xl bg-slate-950 border border-white/10">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs text-slate-400 font-mono">Rounds</span>
                <span className="text-xs font-black font-['Orbitron'] text-purple-400">
                  {rounds} Rounds
                </span>
              </div>
              <input
                type="range"
                min={5}
                max={25}
                step={5}
                value={rounds}
                onChange={(e) => setRounds(parseInt(e.target.value))}
                className="w-full accent-purple-400 cursor-pointer"
              />
            </div>

            {/* Turn Timer */}
            <div className="p-4 rounded-2xl bg-slate-950 border border-white/10">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs text-slate-400 font-mono">Turn Limit</span>
                <span className="text-xs font-black font-['Orbitron'] text-amber-400">
                  {turnDuration}s
                </span>
              </div>
              <input
                type="range"
                min={30}
                max={120}
                step={15}
                value={turnDuration}
                onChange={(e) => setTurnDuration(parseInt(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer"
              />
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-purple-600 via-pink-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 text-white font-bold font-['Orbitron'] text-xs tracking-wider uppercase shadow-glow-neon flex items-center justify-center gap-2 active:scale-95 transition-all"
          >
            <Users className="w-4 h-4" />
            <span>CREATE MULTIPLAYER LOBBY</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
