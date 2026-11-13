import React, { useState } from 'react';
import { ShoppingBag, Coins, Sparkles, Check, Lock } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { SHOP_ITEMS } from '../data/shopItems';
import { sound } from '../services/soundEngine';

export const ShopView: React.FC = () => {
  const { user, buyShopItem, equipShopItem } = useGame();
  const [activeCategory, setActiveCategory] = useState<'all' | 'avatar' | 'frame' | 'card_skin' | 'room_theme' | 'sound_pack'>('all');

  const filteredItems = SHOP_ITEMS.filter((item) => {
    if (activeCategory === 'all') return true;
    return item.type === activeCategory;
  });

  return (
    <div className="relative z-10 w-full max-w-5xl mx-auto px-4 py-8 space-y-6">
      
      {/* Header */}
      <div className="p-8 rounded-3xl bg-slate-900/80 border border-purple-500/30 backdrop-blur-xl shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-300 text-xs font-semibold uppercase mb-2">
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>COSMETIC CUSTOMIZATION VAULT</span>
          </div>
          <h1 className="text-3xl font-black font-['Orbitron'] text-white">
            CYBER SHOP
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Spend earned coins on legendary avatars, glowing profile frames, card backs, and sound packs.
          </p>
        </div>

        {/* User Balance */}
        <div className="p-4 rounded-2xl bg-slate-950/80 border border-amber-500/40 flex items-center gap-3">
          <Coins className="w-8 h-8 text-amber-400" />
          <div>
            <span className="block text-[10px] text-slate-400 uppercase font-mono">Available Balance</span>
            <span className="text-xl font-black font-['Orbitron'] text-amber-300">
              {user.coins.toLocaleString()} Coins
            </span>
          </div>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex overflow-x-auto gap-2 pb-2 scrollbar-none">
        {[
          { id: 'all', label: 'All Items' },
          { id: 'avatar', label: 'Avatars' },
          { id: 'frame', label: 'Profile Frames' },
          { id: 'card_skin', label: 'Card Designs' },
          { id: 'room_theme', label: 'Room Themes' },
          { id: 'sound_pack', label: 'Sound FX' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              sound.playClick();
              setActiveCategory(tab.id as any);
            }}
            className={`px-4 py-2 rounded-xl text-xs font-['Orbitron'] font-bold whitespace-nowrap transition-all ${
              activeCategory === tab.id
                ? 'bg-purple-600 text-white shadow-[0_0_15px_rgba(168,85,247,0.4)]'
                : 'bg-slate-900/80 text-slate-400 border border-white/5 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Shop Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredItems.map((item) => {
          const isOwned = user.inventory.includes(item.id);
          const isEquipped = user.avatar === item.preview || user.frame === item.preview;

          return (
            <div
              key={item.id}
              className={`p-6 rounded-3xl border flex flex-col justify-between transition-all ${
                isEquipped
                  ? 'bg-purple-900/30 border-cyan-400 ring-2 ring-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.3)]'
                  : 'bg-slate-900/70 border-white/10 hover:border-purple-500/40'
              }`}
            >
              <div>
                <div className="flex justify-between items-center mb-3">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${
                    item.rarity === 'Legendary' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' :
                    item.rarity === 'Epic' ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40' :
                    item.rarity === 'Rare' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' :
                    'bg-slate-800 text-slate-400'
                  }`}>
                    {item.rarity}
                  </span>

                  <span className="text-xs font-bold font-['Orbitron'] text-amber-400 flex items-center gap-1">
                    <Coins className="w-3.5 h-3.5" />
                    {item.price}
                  </span>
                </div>

                {/* Preview Thumbnail */}
                <div className="h-32 rounded-2xl bg-slate-950 flex items-center justify-center my-3 overflow-hidden border border-white/5">
                  {item.type === 'avatar' ? (
                    <img
                      src={item.preview}
                      alt={item.name}
                      className="w-20 h-20 rounded-2xl object-cover border border-purple-400"
                    />
                  ) : item.type === 'frame' ? (
                    <div className={`w-20 h-20 rounded-2xl border-4 ${item.preview} flex items-center justify-center`}>
                      <span className="text-[10px] text-slate-400">Frame</span>
                    </div>
                  ) : (
                    <div className={`w-full h-full bg-gradient-to-r ${item.preview} flex items-center justify-center`}>
                      <span className="text-xs text-white/80 font-['Orbitron'] font-bold">
                        {item.name}
                      </span>
                    </div>
                  )}
                </div>

                <h3 className="text-sm font-bold font-['Orbitron'] text-white">
                  {item.name}
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  {item.description}
                </p>
              </div>

              {/* Action */}
              <div className="mt-6 pt-3 border-t border-white/5">
                {isEquipped ? (
                  <button
                    disabled
                    className="w-full py-2.5 rounded-xl bg-cyan-500/20 text-cyan-300 font-bold font-['Orbitron'] text-xs flex items-center justify-center gap-1.5 cursor-default"
                  >
                    <Check className="w-4 h-4" />
                    <span>EQUIPPED</span>
                  </button>
                ) : isOwned ? (
                  <button
                    onClick={() => equipShopItem(item.id)}
                    className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold font-['Orbitron'] text-xs transition-colors"
                  >
                    EQUIP NOW
                  </button>
                ) : (
                  <button
                    onClick={() => buyShopItem(item.id)}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-400 hover:to-yellow-500 text-slate-950 font-bold font-['Orbitron'] text-xs transition-all flex items-center justify-center gap-1.5 shadow-md shadow-amber-500/20"
                  >
                    <span>PURCHASE ({item.price} COINS)</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

