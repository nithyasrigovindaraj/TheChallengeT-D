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
  User,
  Home,
  Palette,
  ShieldCheck 
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { GameMode, CardCategory } from '../types/game';
import { getLevelData } from '../data/levels';
import { sound } from '../services/soundEngine';

export const CreateRoomView: React.FC = () => {
  const { user, createRoom } = useGame();

  const [adminName, setAdminName] = useState(user.username || '');
  const [roomName, setRoomName] = useState('');
  const [selectedMode, setSelectedMode] = useState<GameMode>('classic');
  const [selectedLevel, setSelectedLevel] = useState<number>(user.level || 1);
  const [maxPlayers, setMaxPlayers] = useState(6);
  const [turnDuration, setTurnDuration] = useState(60);
  const [error, setError] = useState('');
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
    setError('');

    if (!adminName.trim()) {
      setError('Please enter your name as the game admin');
      return;
    }

    if (!roomName.trim()) {
      setError('Please enter a name for your private room');
      return;
    }

    createRoom({
      adminName: adminName.trim(),
      name: roomName.trim(),
      mode: selectedMode,
      selectedLevel,
      categories: selectedCategories,
      maxPlayers,
      turnDuration
    });
  };

  const levelInfo = getLevelData(selectedLevel);

  return (
    <div className="relative z-10 w-full max-w-3xl mx-auto px-4 py-8 animate-fadeIn">
      <div className="p-6 sm:p-8 rounded-3xl backdrop-blur-3xl bg-slate-950/70 border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.6)] space-y-6">
        
        {/* Header */}
        <div className="text-center space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-400/30 text-amber-300 text-xs font-mono font-medium tracking-wide mb-2">
            <span>🏛️</span>
            <span>ATHENIAN AGORA ASSEMBLY</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black font-['Cinzel',serif] text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-400 tracking-tight">
            CONVENE A PRIVATE AGORA
          </h1>
          <p className="text-xs text-slate-300 max-w-md mx-auto font-sans">
            Name your assembly, select an inquiry level with 5 progressive questions, and invite fellow philosophers.
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Dual Inputs: Admin Name & Room Name (Per User Instruction #5) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* 1. Admin's Name */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-cyan-400" />
                <span>Your Name (Admin / Host)</span>
              </label>
              <input
                type="text"
                required
                value={adminName}
                onChange={(e) => setAdminName(e.target.value)}
                placeholder="Enter your name (e.g. Alex, Sam)..."
                className="w-full px-4 py-3 rounded-2xl bg-white/[0.04] border border-white/10 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 transition-colors"
              />
            </div>

            {/* 2. Room Name */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5 flex items-center gap-1.5">
                <Home className="w-3.5 h-3.5 text-purple-400" />
                <span>Room Name</span>
              </label>
              <input
                type="text"
                required
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
                placeholder="Enter room name (e.g. Friday Squad, Truth Vault)..."
                className="w-full px-4 py-3 rounded-2xl bg-white/[0.04] border border-white/10 text-white text-xs placeholder:text-slate-500 focus:outline-none focus:border-purple-400 transition-colors"
              />
            </div>
          </div>

          {/* LEVEL SELECTOR (5 distinct questions per level) */}
          <div className="p-5 rounded-2xl backdrop-blur-xl bg-white/[0.03] border border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-cyan-400" />
                <div>
                  <span className="block text-xs font-bold text-white tracking-wide">
                    SELECT LEVEL TO CONQUER
                  </span>
                  <span className="text-[11px] text-purple-300 font-mono">
                    Each level delivers <strong>5 distinct questions</strong> (Truth or Dare per round).
                  </span>
                </div>
              </div>

              <div className="px-3.5 py-1 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 font-mono font-bold text-xs">
                LEVEL {selectedLevel}
              </div>
            </div>

            {/* Slider & Quick Labels */}
            <div className="space-y-2">
              <div className="flex justify-between text-[11px] text-slate-400 font-mono">
                <span>{levelInfo.name}</span>
                <span>Zone {levelInfo.zoneId}: {levelInfo.zoneName} ({levelInfo.difficulty})</span>
              </div>
              <input
                type="range"
                min={1}
                max={150}
                value={selectedLevel}
                onChange={(e) => {
                  sound.playClick();
                  setSelectedLevel(parseInt(e.target.value));
                }}
                className="w-full accent-amber-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                <span>Lvl 1</span>
                <span>Lvl 50</span>
                <span>Lvl 100 (Final Boss)</span>
                <span className="text-amber-400 font-bold">Lvl 101–150 (Ascension)</span>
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
                { id: 'classic', name: 'Classic Party', icon: <Flame className="w-4 h-4 text-amber-400" /> },
                { id: 'couple', name: 'Cuppid Mode 💘', icon: <Heart className="w-4 h-4 text-pink-400 fill-pink-500" /> },
                { id: 'squad', name: 'Squad Chaos', icon: <Users className="w-4 h-4 text-cyan-400" /> },
                { id: '1v1', name: '1 vs 1 Duel', icon: <Swords className="w-4 h-4 text-purple-400" /> },
                { id: 'mystery', name: 'Mystery Box', icon: <Dice5 className="w-4 h-4 text-fuchsia-400" /> },
                { id: 'quick', name: 'Quick Play', icon: <Timer className="w-4 h-4 text-emerald-400" /> },
                { id: 'draw_guess', name: 'Draw & Guess (Skribbl)', icon: <Palette className="w-4 h-4 text-cyan-300" /> },
              ].map((m) => {
                const isSelected = selectedMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleModeChange(m.id as GameMode)}
                    className={`p-3 rounded-2xl border text-left flex items-center gap-2.5 transition-all ${
                      isSelected
                        ? 'border-cyan-400/50 bg-cyan-400/10 text-white shadow-[0_0_15px_rgba(0,245,212,0.25)]'
                        : 'border-white/10 bg-white/[0.03] text-slate-400 hover:text-white'
                    }`}
                  >
                    {m.icon}
                    <span className="text-xs font-bold font-['Plus_Jakarta_Sans']">{m.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Max Players & Turn Duration */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
              <div className="flex justify-between items-center mb-1 text-xs">
                <span className="text-slate-300 flex items-center gap-1.5 font-medium">
                  <Users className="w-3.5 h-3.5 text-cyan-400" /> Max Players
                </span>
                <span className="font-mono text-cyan-400 font-bold">{maxPlayers} Players</span>
              </div>
              <input
                type="range"
                min={2}
                max={10}
                value={maxPlayers}
                disabled={selectedMode === 'couple' || selectedMode === '1v1'}
                onChange={(e) => setMaxPlayers(parseInt(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg mt-2"
              />
            </div>

            <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
              <div className="flex justify-between items-center mb-1 text-xs">
                <span className="text-slate-300 flex items-center gap-1.5 font-medium">
                  <Clock className="w-3.5 h-3.5 text-purple-400" /> Turn Duration
                </span>
                <span className="font-mono text-purple-300 font-bold">{turnDuration}s</span>
              </div>
              <input
                type="range"
                min={30}
                max={120}
                step={15}
                value={turnDuration}
                onChange={(e) => setTurnDuration(parseInt(e.target.value))}
                className="w-full accent-purple-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg mt-2"
              />
            </div>
          </div>

          {/* Categories Filter */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">
              Deck Categories Included
            </label>
            <div className="flex flex-wrap gap-2">
              {allCategories.map((cat) => {
                const isSelected = selectedCategories.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleToggleCategory(cat)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 transition-all ${
                      isSelected
                        ? 'bg-purple-600/30 border border-purple-400/50 text-white shadow-sm'
                        : 'bg-white/[0.03] border border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    {isSelected && <Check className="w-3 h-3 text-cyan-300" />}
                    <span>{cat}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black font-['Cinzel',serif] text-xs uppercase tracking-wider shadow-[0_4px_24px_rgba(245,158,11,0.4)] flex items-center justify-center gap-2 active:scale-95 transition-all"
          >
            <span>CONVENE AGORA & GENERATE ROOM CODE</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};