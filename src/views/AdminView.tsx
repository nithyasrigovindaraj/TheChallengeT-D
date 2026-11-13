import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Users, 
  HelpCircle, 
  Flame, 
  Flag, 
  Plus, 
  Trash2, 
  Edit, 
  Check, 
  X, 
  Search, 
  Layers, 
  Coins, 
  Sliders,
  AlertTriangle,
  Play
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { TRUTH_CARDS } from '../data/truths';
import { DARE_CARDS } from '../data/dares';
import { CardItem, CardType, CardCategory, ReportItem } from '../types/game';
import { sound } from '../services/soundEngine';

type AdminTab = 'cards' | 'reports' | 'users' | 'rooms' | 'config';

export const AdminView: React.FC = () => {
  const { reports, resolveReport, activeRoom, user } = useGame();
  
  const [activeTab, setActiveTab] = useState<AdminTab>('cards');
  const [cardTypeFilter, setCardTypeFilter] = useState<CardType>('truth');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Local editable cards copy
  const [customTruths, setCustomTruths] = useState<CardItem[]>(TRUTH_CARDS);
  const [customDares, setCustomDares] = useState<CardItem[]>(DARE_CARDS);
  
  // New Card Modal / State
  const [isAddingCard, setIsAddingCard] = useState(false);
  const [editingCard, setEditingCard] = useState<CardItem | null>(null);
  
  const [newCardDesc, setNewCardDesc] = useState('');
  const [newCardCategory, setNewCardCategory] = useState<CardCategory>('Funny');
  const [newCardDifficulty, setNewCardDifficulty] = useState<any>('Medium');
  const [newCardXP, setNewCardXP] = useState(25);

  // Managed users
  const [managedUsers, setManagedUsers] = useState([
    { id: 'u_101', username: 'VortexQueen', level: 98, role: 'user', banned: false },
    { id: 'u_102', username: 'QuantumGhost', level: 92, role: 'user', banned: false },
    { id: 'u_103', username: 'NeonShadow', level: 24, role: 'user', banned: false },
    { id: 'bad_user_9', username: 'TrollMaster99', level: 3, role: 'user', banned: true },
  ]);

  const activeCards = cardTypeFilter === 'truth' ? customTruths : customDares;
  const filteredCards = activeCards.filter(c => 
    c.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreateOrUpdateCard = (e: React.FormEvent) => {
    e.preventDefault();
    sound.playSuccess();

    if (editingCard) {
      // Update
      const updated: CardItem = {
        ...editingCard,
        description: newCardDesc.trim(),
        category: newCardCategory,
        difficulty: newCardDifficulty,
        xpReward: newCardXP
      };

      if (editingCard.type === 'truth') {
        setCustomTruths(prev => prev.map(c => c.id === editingCard.id ? updated : c));
      } else {
        setCustomDares(prev => prev.map(c => c.id === editingCard.id ? updated : c));
      }
      setEditingCard(null);
    } else {
      // Create
      const newCard: CardItem = {
        id: `${cardTypeFilter}-${Date.now().toString().slice(-4)}`,
        type: cardTypeFilter,
        category: newCardCategory,
        description: newCardDesc.trim(),
        difficulty: newCardDifficulty,
        suitableModes: ['classic', 'squad', '1v1', 'mystery', 'quick'],
        estimatedTime: 45,
        xpReward: newCardXP,
        minLevel: 1
      };

      if (cardTypeFilter === 'truth') {
        setCustomTruths([newCard, ...customTruths]);
      } else {
        setCustomDares([newCard, ...customDares]);
      }
      setIsAddingCard(false);
    }

    setNewCardDesc('');
  };

  const handleDeleteCard = (cardId: string, type: CardType) => {
    sound.playClick();
    if (confirm(`Delete card ${cardId}?`)) {
      if (type === 'truth') {
        setCustomTruths(prev => prev.filter(c => c.id !== cardId));
      } else {
        setCustomDares(prev => prev.filter(c => c.id !== cardId));
      }
    }
  };

  const handleToggleBan = (userId: string) => {
    sound.playFail();
    setManagedUsers(prev => prev.map(u => u.id === userId ? { ...u, banned: !u.banned } : u));
  };

  return (
    <div className="relative z-10 w-full max-w-6xl mx-auto px-4 py-8 space-y-6">
      
      {/* Top Admin Banner */}
      <div className="p-8 rounded-3xl bg-slate-900/90 border border-rose-500/40 backdrop-blur-xl shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-semibold uppercase mb-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>CENTRAL COMMAND & MODERATION DESK</span>
          </div>
          <h1 className="text-3xl font-black font-['Orbitron'] text-white">
            ADMINISTRATOR DASHBOARD
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Live database management for Truths, Dares, reports, users, and XP economy.
          </p>
        </div>

        {/* Global Metrics Cards */}
        <div className="flex flex-wrap gap-3">
          <div className="p-3.5 rounded-2xl bg-slate-950 border border-white/10 text-center">
            <span className="text-[10px] text-slate-400 uppercase font-mono">Truths</span>
            <div className="text-lg font-black font-['Orbitron'] text-purple-400">
              {customTruths.length}
            </div>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-950 border border-white/10 text-center">
            <span className="text-[10px] text-slate-400 uppercase font-mono">Dares</span>
            <div className="text-lg font-black font-['Orbitron'] text-pink-400">
              {customDares.length}
            </div>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-950 border border-white/10 text-center">
            <span className="text-[10px] text-slate-400 uppercase font-mono">Reports</span>
            <div className="text-lg font-black font-['Orbitron'] text-rose-400">
              {reports.filter(r => r.status === 'pending').length}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex overflow-x-auto gap-2 p-1.5 rounded-2xl bg-slate-950 border border-white/10 text-xs font-['Orbitron']">
        {[
          { id: 'cards', label: 'Truth & Dare Database' },
          { id: 'reports', label: `Moderation Reports (${reports.filter(r => r.status === 'pending').length})` },
          { id: 'users', label: 'User Registry' },
          { id: 'rooms', label: 'Active Rooms Inspector' },
          { id: 'config', label: 'XP & Economy Config' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              sound.playClick();
              setActiveTab(tab.id as AdminTab);
            }}
            className={`px-4 py-2.5 rounded-xl font-bold transition-all whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-rose-600 text-white shadow-[0_0_15px_rgba(244,63,94,0.4)]'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: CARDS MANAGER */}
      {activeTab === 'cards' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-slate-900/60 border border-white/10">
            {/* Type selector */}
            <div className="flex gap-2">
              <button
                onClick={() => {
                  sound.playClick();
                  setCardTypeFilter('truth');
                }}
                className={`px-4 py-2 rounded-xl text-xs font-bold font-['Orbitron'] transition-colors ${
                  cardTypeFilter === 'truth' ? 'bg-purple-600 text-white' : 'bg-slate-800 text-slate-400'
                }`}
              >
                Truths ({customTruths.length})
              </button>
              <button
                onClick={() => {
                  sound.playClick();
                  setCardTypeFilter('dare');
                }}
                className={`px-4 py-2 rounded-xl text-xs font-bold font-['Orbitron'] transition-colors ${
                  cardTypeFilter === 'dare' ? 'bg-pink-600 text-white' : 'bg-slate-800 text-slate-400'
                }`}
              >
                Dares ({customDares.length})
              </button>
            </div>

            {/* Search */}
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by ID, keyword, or category..."
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-950 border border-white/10 text-white text-xs focus:outline-none focus:border-rose-500"
              />
            </div>

            {/* Add Card Button */}
            <button
              onClick={() => {
                sound.playClick();
                setEditingCard(null);
                setNewCardDesc('');
                setIsAddingCard(true);
              }}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-bold font-['Orbitron'] text-xs flex items-center gap-1.5 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>NEW {cardTypeFilter.toUpperCase()}</span>
            </button>
          </div>

          {/* Cards List */}
          <div className="rounded-3xl bg-slate-900/60 border border-white/10 overflow-hidden divide-y divide-white/5">
            {filteredCards.slice(0, 50).map((card) => (
              <div key={card.id} className="p-4 sm:px-6 flex items-start justify-between gap-4 hover:bg-white/5">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] text-cyan-400 font-bold">
                      {card.id}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-purple-500/20 text-purple-300">
                      {card.category}
                    </span>
                    <span className="text-[10px] text-amber-400 font-mono">
                      {card.difficulty} • +{card.xpReward} XP
                    </span>
                  </div>
                  <p className="text-xs text-white font-medium">
                    "{card.description}"
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => {
                      sound.playClick();
                      setEditingCard(card);
                      setNewCardDesc(card.description);
                      setNewCardCategory(card.category);
                      setNewCardDifficulty(card.difficulty);
                      setNewCardXP(card.xpReward);
                      setIsAddingCard(true);
                    }}
                    className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
                    title="Edit Card"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteCard(card.id, card.type)}
                    className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-rose-400"
                    title="Delete Card"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: REPORTS & MODERATION */}
      {activeTab === 'reports' && (
        <div className="space-y-3">
          {reports.length === 0 ? (
            <div className="p-12 text-center text-slate-500 text-xs rounded-3xl bg-slate-900/40 border border-white/5">
              Zero pending safety reports. All players behaving honorably.
            </div>
          ) : (
            reports.map((rep) => (
              <div
                key={rep.id}
                className="p-5 rounded-2xl bg-slate-900/70 border border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                      rep.status === 'pending' ? 'bg-rose-500/20 text-rose-300' : 'bg-emerald-500/20 text-emerald-300'
                    }`}>
                      {rep.status}
                    </span>
                    <span className="text-xs font-bold text-white font-['Orbitron']">
                      Report: {rep.reportedName} ({rep.reportedId})
                    </span>
                  </div>

                  <p className="text-xs text-rose-200 mt-1 font-medium">
                    Reason: {rep.reason}
                  </p>

                  {rep.cardContent && (
                    <p className="text-[11px] text-slate-400 font-mono mt-1 italic">
                      Context: "{rep.cardContent}"
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {rep.status === 'pending' && (
                    <>
                      <button
                        onClick={() => {
                          sound.playSuccess();
                          resolveReport(rep.id, 'resolve');
                        }}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-bold font-['Orbitron'] text-xs flex items-center gap-1"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Resolve</span>
                      </button>
                      <button
                        onClick={() => {
                          sound.playClick();
                          resolveReport(rep.id, 'dismiss');
                        }}
                        className="px-3 py-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white font-bold font-['Orbitron'] text-xs"
                      >
                        Dismiss
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 3: USER REGISTRY */}
      {activeTab === 'users' && (
        <div className="rounded-3xl bg-slate-900/60 border border-white/10 overflow-hidden divide-y divide-white/5">
          {managedUsers.map((u) => (
            <div key={u.id} className="p-4 sm:px-6 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold font-['Orbitron'] text-white">
                    {u.username}
                  </span>
                  {u.banned && (
                    <span className="px-2 py-0.5 rounded text-[10px] bg-rose-500/20 text-rose-300 font-mono font-bold">
                      BANNED
                    </span>
                  )}
                </div>
                <span className="text-[11px] text-slate-400 font-mono">
                  Level {u.level} • Role: {u.role}
                </span>
              </div>

              <button
                onClick={() => handleToggleBan(u.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold font-['Orbitron'] ${
                  u.banned
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                }`}
              >
                {u.banned ? 'UNBAN USER' : 'BAN USER'}
              </button>
            </div>
          ))}
        </div>
      )}

      {/* TAB 4: ROOMS INSPECTOR */}
      {activeTab === 'rooms' && (
        <div className="p-6 rounded-3xl bg-slate-900/60 border border-white/10 space-y-4">
          <h3 className="text-xs font-bold font-['Orbitron'] text-slate-300">
            CURRENT LIVE ROOMS
          </h3>
          {activeRoom ? (
            <div className="p-4 rounded-2xl bg-slate-950 border border-cyan-500/40 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold font-['Orbitron'] text-white">
                  {activeRoom.name} ({activeRoom.code})
                </span>
                <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                  Mode: {activeRoom.mode} • Round {activeRoom.currentRound}/{activeRoom.totalRounds} • {activeRoom.players.length} Players
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono bg-emerald-500/20 text-emerald-300">
                ACTIVE
              </span>
            </div>
          ) : (
            <p className="text-xs text-slate-500">No rooms currently active.</p>
          )}
        </div>
      )}

      {/* TAB 5: XP & REWARD CONFIG */}
      {activeTab === 'config' && (
        <div className="p-6 rounded-3xl bg-slate-900/60 border border-white/10 space-y-4 text-xs">
          <h3 className="text-sm font-bold font-['Orbitron'] text-white">
            XP & REWARDS CALIBRATION
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-slate-950 border border-white/5 space-y-2">
              <span className="text-slate-400">Base Truth XP Payout:</span>
              <p className="text-xl font-bold font-['Orbitron'] text-purple-400">20 XP</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-950 border border-white/5 space-y-2">
              <span className="text-slate-400">Base Dare XP Payout:</span>
              <p className="text-xl font-bold font-['Orbitron'] text-pink-400">30 XP</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-950 border border-white/5 space-y-2">
              <span className="text-slate-400">Squad Mission Bonus:</span>
              <p className="text-xl font-bold font-['Orbitron'] text-cyan-400">50 XP</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-950 border border-white/5 space-y-2">
              <span className="text-slate-400">Free Skips Allowed:</span>
              <p className="text-xl font-bold font-['Orbitron'] text-amber-400">2 Skips/Game</p>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Card Modal */}
      {isAddingCard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-md p-6 rounded-3xl bg-slate-900 border border-purple-500/40 shadow-2xl">
            <button
              onClick={() => setIsAddingCard(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold font-['Orbitron'] text-white mb-4">
              {editingCard ? 'EDIT CARD' : `NEW ${cardTypeFilter.toUpperCase()} CARD`}
            </h3>

            <form onSubmit={handleCreateOrUpdateCard} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Card Text
                </label>
                <textarea
                  required
                  rows={3}
                  value={newCardDesc}
                  onChange={(e) => setNewCardDesc(e.target.value)}
                  placeholder="Enter the question or dare prompt..."
                  className="w-full p-3 rounded-xl bg-slate-950 border border-white/10 text-white text-xs focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Category
                  </label>
                  <select
                    value={newCardCategory}
                    onChange={(e) => setNewCardCategory(e.target.value as any)}
                    className="w-full p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white text-xs"
                  >
                    <option value="Funny">Funny</option>
                    <option value="Friendship">Friendship</option>
                    <option value="Love">Love</option>
                    <option value="Deep and Personal">Deep and Personal</option>
                    <option value="Couple Special">Couple Special</option>
                    <option value="Creative">Creative</option>
                    <option value="Performance">Performance</option>
                    <option value="Social Media">Social Media</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    XP Reward
                  </label>
                  <input
                    type="number"
                    min={10}
                    max={100}
                    value={newCardXP}
                    onChange={(e) => setNewCardXP(parseInt(e.target.value))}
                    className="w-full p-2.5 rounded-xl bg-slate-950 border border-white/10 text-white text-xs"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 text-white font-bold font-['Orbitron'] text-xs tracking-wider"
              >
                {editingCard ? 'SAVE EDITS' : 'SAVE TO DATABASE'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

