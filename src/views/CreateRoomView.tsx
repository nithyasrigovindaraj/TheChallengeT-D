import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Flame, 
  Heart, 
  Swords, 
  Dice5, 
  Clock, 
  Layers,
  ArrowRight,
  User,
  Home,
  Palette,
  Check,
  KeyRound,
  Loader2
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { GameMode, CardCategory } from '../types/game';
import { getLevelData } from '../data/levels';
import { sound } from '../services/soundEngine';

export const CreateRoomView: React.FC = () => {
  const { user, createRoom, preselectedMode, setPreselectedMode } = useGame();

  const [adminName, setAdminName] = useState(user.username || '');
  const [roomName, setRoomName] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [selectedMode, setSelectedMode] = useState<GameMode>(preselectedMode || 'classic');
  const [selectedLevel, setSelectedLevel] = useState<number>(user.level || 1);
  const [maxPlayers, setMaxPlayers] = useState(6);
  const [turnDuration, setTurnDuration] = useState(60);
  const [error, setError] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<CardCategory[]>([
    'Funny',
    'Friendship',
    'Performance',
    'Creative'
  ]);

  useEffect(() => {
    if (preselectedMode) {
      handleModeChange(preselectedMode);
      setPreselectedMode(null);
    }
  }, [preselectedMode]);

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
      setMaxPlayers(4); // Cuppid mode supports multiplayer (2 to 10 players!)
      setSelectedCategories(['Couples & Romance', 'Love', 'Deep and Personal']);
    } else if (mode === '1v1') {
      setMaxPlayers(2);
    } else if (mode === 'quick') {
      setTurnDuration(30);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!adminName.trim()) {
      setError('Please enter your own name as the game host.');
      return;
    }

    if (!roomName.trim()) {
      setError('Please enter a name for your room.');
      return;
    }

    const cleanCode = roomCode.replace(/[^A-Za-z0-9-]/g, '').toUpperCase().trim();
    if (!cleanCode || cleanCode.length < 2) {
      setError('Please enter your Room Code / Number (at least 2 letters or numbers).');
      return;
    }

    setIsCreating(true);
    const createdCode = await createRoom({
      adminName: adminName.trim(),
      name: roomName.trim(),
      customCode: cleanCode,
      mode: selectedMode,
      selectedLevel,
      categories: selectedCategories,
      maxPlayers,
      turnDuration
    });
    setIsCreating(false);

    if (!createdCode) {
      setError('Unable to create room. Verify your host name, room name, and room code.');
    }
  };

  const levelInfo = getLevelData(selectedLevel);

  return (
    <div className="relative z-10 w-full max-w-3xl mx-auto px-2.5 sm:px-6 py-4 sm:py-8 font-pixel select-none animate-fadeIn">
      <div className="mc-panel p-4 sm:p-7 space-y-6">
        
        {/* Minecraft Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#222] border border-[#444] text-[10px] font-mc text-emerald-400 uppercase tracking-wider mb-1">
            <Swords className="w-3.5 h-3.5 text-emerald-400" />
            <span>SERVER HOST CONSOLE</span>
          </div>
          <h1 className="font-mc text-xl sm:text-3xl text-yellow-300 mc-text-shadow tracking-wide">
            CRAFT A PARTY SERVER
          </h1>
          <p className="text-xs text-slate-300 max-w-md mx-auto font-pixel">
            Set your own Room Name, Room Code / Number, game mode, and invite your squad! ⚔️
          </p>
        </div>

        {error && (
          <div className="p-3 bg-red-950/80 border-2 border-red-500 text-red-200 text-xs font-pixel text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          
          {/* Host Name, Room Name & Custom Room No / Code (Zero Default Strings!) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* 1. Host's Name */}
            <div>
              <label className="block text-[11px] font-mc text-yellow-300 mb-1.5 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-emerald-400" />
                <span>Your Name *</span>
              </label>
              <input
                type="text"
                required
                value={adminName}
                onChange={(e) => setAdminName(e.target.value)}
                placeholder="Enter your name..."
                className="w-full px-3.5 py-2.5 bg-[#1a1a1a] border-2 border-[#555] text-white text-xs font-pixel placeholder:text-slate-500 focus:outline-none focus:border-yellow-400"
              />
            </div>

            {/* 2. Room Name */}
            <div>
              <label className="block text-[11px] font-mc text-yellow-300 mb-1.5 flex items-center gap-1.5">
                <Home className="w-3.5 h-3.5 text-cyan-400" />
                <span>Room Name *</span>
              </label>
              <input
                type="text"
                required
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
                placeholder="Enter room name..."
                className="w-full px-3.5 py-2.5 bg-[#1a1a1a] border-2 border-[#555] text-white text-xs font-pixel placeholder:text-slate-500 focus:outline-none focus:border-yellow-400"
              />
            </div>

            {/* 3. Custom Room Code / Number */}
            <div>
              <label className="block text-[11px] font-mc text-yellow-300 mb-1.5 flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-amber-400" />
                <span>Room Code / No. *</span>
              </label>
              <input
                type="text"
                required
                maxLength={16}
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.replace(/[^A-Za-z0-9-]/g, '').toUpperCase())}
                placeholder="Enter your room code..."
                className="w-full px-3.5 py-2.5 bg-[#1a1a1a] border-2 border-[#555] text-white text-xs font-mono font-bold uppercase placeholder:text-slate-500 focus:outline-none focus:border-yellow-400"
              />
            </div>
          </div>

          {/* LEVEL SELECTOR */}
          <div className="mc-panel-dark p-4 space-y-3 border border-[#444]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-emerald-400" />
                <div>
                  <span className="block text-xs font-mc text-yellow-300">
                    TARGET BIOME LEVEL
                  </span>
                  <span className="text-[10px] text-slate-300 font-pixel">
                    Each level delivers <strong>5 distinct questions</strong> per match.
                  </span>
                </div>
              </div>

              <div className="px-2.5 py-1 bg-[#1e1a1a] border border-[#555] text-[#55FF55] font-mc text-xs">
                LEVEL {selectedLevel}
              </div>
            </div>

            {/* Slider & Quick Labels */}
            <div className="space-y-2">
              <div className="flex justify-between text-[10px] text-slate-400 font-pixel">
                <span>{levelInfo.name}</span>
                <span>Biome {levelInfo.zoneId}: {levelInfo.zoneName} ({levelInfo.difficulty})</span>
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
                className="w-full accent-emerald-500 cursor-pointer h-2 bg-[#111]"
              />
              <div className="flex justify-between text-[9px] text-slate-500 font-mc">
                <span>Lvl 1</span>
                <span>Lvl 50</span>
                <span>Lvl 100</span>
                <span className="text-yellow-400">Lvl 150</span>
              </div>
            </div>
          </div>

          {/* Mode Selector */}
          <div>
            <label className="block text-[11px] font-mc text-yellow-300 mb-2">
              Select Game Mode
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {[
                { id: 'classic', name: 'Classic Party', icon: <Flame className="w-3.5 h-3.5 text-amber-400" /> },
                { id: 'couple', name: 'Cuppid Mode 💘', icon: <Heart className="w-3.5 h-3.5 text-pink-400 fill-pink-500" /> },
                { id: 'squad', name: 'Squad Chaos', icon: <Users className="w-3.5 h-3.5 text-cyan-400" /> },
                { id: '1v1', name: '1 vs 1 Duel', icon: <Swords className="w-3.5 h-3.5 text-purple-400" /> },
                { id: 'mystery', name: 'Mystery Box', icon: <Dice5 className="w-3.5 h-3.5 text-fuchsia-400" /> },
                { id: 'draw_guess', name: 'Draw & Guess', icon: <Palette className="w-3.5 h-3.5 text-cyan-300" /> },
              ].map((m) => {
                const isSelected = selectedMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleModeChange(m.id as GameMode)}
                    className={`p-2.5 text-left flex items-center gap-2 transition-all ${
                      isSelected
                        ? 'mc-panel bg-[#2a221b] border-2 border-yellow-400 text-yellow-300'
                        : 'mc-panel-dark text-slate-300 hover:text-white'
                    }`}
                  >
                    {m.icon}
                    <span className="text-[11px] font-pixel truncate">{m.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Max Players & Turn Duration */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="mc-panel-dark p-3.5 border border-[#444]">
              <div className="flex justify-between items-center mb-1 text-xs">
                <span className="text-slate-300 flex items-center gap-1.5 font-pixel text-[11px]">
                  <Users className="w-3.5 h-3.5 text-cyan-400" /> Max Players (Multiplayer)
                </span>
                <span className="font-mc text-xs text-[#55FF55]">{maxPlayers} Players</span>
              </div>
              <input
                type="range"
                min={2}
                max={10}
                value={maxPlayers}
                disabled={selectedMode === '1v1'}
                onChange={(e) => setMaxPlayers(parseInt(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer h-2 bg-[#111] mt-2"
              />
            </div>

            <div className="mc-panel-dark p-3.5 border border-[#444]">
              <div className="flex justify-between items-center mb-1 text-xs">
                <span className="text-slate-300 flex items-center gap-1.5 font-pixel text-[11px]">
                  <Clock className="w-3.5 h-3.5 text-yellow-400" /> Turn Duration
                </span>
                <span className="font-mc text-xs text-yellow-300">{turnDuration}s</span>
              </div>
              <input
                type="range"
                min={30}
                max={120}
                step={15}
                value={turnDuration}
                onChange={(e) => setTurnDuration(parseInt(e.target.value))}
                className="w-full accent-yellow-400 cursor-pointer h-2 bg-[#111] mt-2"
              />
            </div>
          </div>

          {/* Categories Filter */}
          <div>
            <label className="block text-[11px] font-mc text-yellow-300 mb-2">
              Deck Categories Included
            </label>
            <div className="flex flex-wrap gap-1.5">
              {allCategories.map((cat) => {
                const isSelected = selectedCategories.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleToggleCategory(cat)}
                    className={`px-2.5 py-1 text-[10px] font-pixel flex items-center gap-1 transition-all ${
                      isSelected
                        ? 'bg-[#2ecc71] text-black font-bold'
                        : 'mc-panel-dark text-slate-400 hover:text-white'
                    }`}
                  >
                    {isSelected && <Check className="w-3 h-3 text-black" />}
                    <span>{cat}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isCreating}
            className="mc-btn-emerald w-full py-4 text-xs font-mc tracking-wider uppercase flex items-center justify-center gap-2 mt-4"
          >
            {isCreating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <span>CRAFT SERVER & OPEN LOBBY</span>
                <ArrowRight className="w-4 h-4 stroke-[3]" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
