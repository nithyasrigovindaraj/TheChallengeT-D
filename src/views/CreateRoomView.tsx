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
  Layers,
  ArrowRight,
  ShieldCheck 
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { GameMode, CardCategory } from '../types/game';
import { LEVELS } from '../data/levels';
import { sound } from '../services/soundEngine';

export const CreateRoomView: React.FC = () => {
  const { user, createRoom } = useGame();

  const [roomName, setRoomName] = useState(`${user.username}'s Arena`);
  const [selectedMode, setSelectedMode] = useState<GameMode>('classic');
  const [selectedLevel, setSelectedLevel] = useState<number>(user.level || 1);
  const [maxPlayers, setMaxPlayers] = useState(6);
  const [turnDuration, setTurnDuration] = useState(60);
  const [selectedCategories, setSelectedCategories] = useState<CardCategory[]>([
    'Funny',
    'Friendship',
    'Performance',
    'Creative'
  ]);

  const allCategories: CardCategory[] = [
    'Funny',
    'Friendship',
    'Love',
    'Deep and Personal',
    'Couples & Romance',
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
      setSelectedCategories(['Couples & Romance', 'Love', 'Deep and Personal']);
    } else if (mode === '1v1') {
      setMaxPlayers(2);
    } else if (mode === 'quick') {
      setTurnDuration(30);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createRoom({
      name: roomName.trim() || `${user.username}'s Arena`,
      mode: selectedMode,
      selectedLevel,
      categories: selectedCategories,
      maxPlayers,
      turnDuration
    });
  };

  const levelInfo = LEVELS[selectedLevel - 1] || LEVELS[0];

  return (
    <div className="relative z-10 w-full max-w-3xl mx-auto px-4 py-8">
      <div className="p-8 rounded-3xl bg-slate-900/80 border border-purple-500/30 backdrop-blur-2xl shadow-2xl space-y-6">
        
        {/* Header */}
        <div className="text-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-300 text-xs font-semibold uppercase mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>ROOM CREATION ENGINE</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black font-['Orbitron'] text-white">
            CONFIGURE MULTIPLAYER MATCH
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Choose your level (5 distinct questions per level), mode, and room options.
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

          {/* LEVEL SELECTOR (Key feature requested by user!) */}
          <div className="p-5 rounded-2xl bg-gradient-to-r from-purple-950/40 via-slate-950 to-cyan-950/40 border border-purple-500/40 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-cyan-400" />
                <div>
                  <span className="block text-xs font-bold font-['Orbitron'] text-white">
                    SELECT LEVEL TO CONQUER
                  </span>
                  <span className="text-[11px] text-purple-300">
                    Each level delivers <strong>5 distinct questions</strong> (Truth or Dare per round).
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400 font-mono">Jump to:</span>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={selectedLevel}
                  onChange={(e) => {
                    const val = parseInt(e.target.value);
                    if (!isNaN(val)) setSelectedLevel(Math.max(1, Math.min(100, val)));
                  }}
                  className="w-16 px-2 py-1 rounded-xl bg-slate-950 border border-purple-500/50 text-center font-['Orbitron'] font-black text-white text-sm focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            {/* Slider & Quick Buttons */}
            <div className="space-y-3">
              <div className="flex justify-between text-[11px] text-slate-400 font-mono">
                <span className="text-cyan-300 font-semibold">{levelInfo.name}</span>
                <span>Zone {levelInfo.zoneId}: {levelInfo.zoneName} ({levelInfo.difficulty})</span>
              </div>
              <input
                type="range"
                min={1}
                max={100}
                value={selectedLevel}
                onChange={(e) => {
                  sound.playClick();
                  setSelectedLevel(parseInt(e.target.value));
                }}
                className="w-full accent-cyan-400 cursor-pointer h-2.5 bg-slate-800 rounded-lg"
              />
              <div className="flex flex-wrap gap-2 pt-1">
                {[
                  { lvl: 1, label: 'Lvl 1 (Start)' },
                  { lvl: 5, label: 'Lvl 5 (Party)' },
                  { lvl: 10, label: 'Lvl 10' },
                  { lvl: 25, label: 'Lvl 25' },
                  { lvl: 50, label: 'Lvl 50' },
                  { lvl: 100, label: 'Lvl 100 (Final Boss)' },
                ].map((preset) => (
                  <button
                    key={preset.lvl}
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setSelectedLevel(preset.lvl);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-mono transition-all ${
                      selectedLevel === preset.lvl
                        ? 'bg-cyan-500 text-slate-950 font-bold shadow-[0_0_10px_#22d3ee]'
                        : 'bg-slate-900 border border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Mode Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">
              Select Game Mode
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { id: 'classic', name: 'Classic', icon: <Flame className="w-4 h-4 text-amber-400" /> },
                { id: 'couple', name: 'Couple Mode', icon: <Heart className="w-4 h-4 text-pink-400 fill-pink-500" /> },
                { id: 'squad', name: 'Squad Mode', icon: <Users className="w-4 h-4 text-cyan-400" /> },
                { id: '1v1', name: '1 vs 1 Battle', icon: <Swords className="w-4 h-4 text-purple-400" /> },
                { id: 'mystery', name: 'Mystery Mode', icon: <Dice5 className="w-4 h-4 text-fuchsia-400" /> },
                { id: 'quick', name: 'Quick Play', icon: <Timer className="w-4 h-4 text-emerald-400" /> },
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

          {/* Categories Filter */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">
              Theme Categories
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

          {/* Sliders: Max Players & Turn Timer */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Max Players */}
            <div className="p-4 rounded-2xl bg-slate-950 border border-white/10">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs text-slate-400 font-mono">Max Players</span>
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
