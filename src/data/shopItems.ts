import { ShopItem } from '../types/game';

export const SHOP_ITEMS: ShopItem[] = [
  // Avatars
  {
    id: 'avatar_neon_cyber',
    name: 'Cyberpunk Neon Pilot',
    type: 'avatar',
    price: 300,
    rarity: 'Rare',
    preview: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=150&auto=format&fit=crop&q=80',
    description: 'Equip an augmented cyber helmet with violet HUD visors.'
  },
  {
    id: 'avatar_samurai',
    name: 'Neo Ronin',
    type: 'avatar',
    price: 500,
    rarity: 'Epic',
    preview: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=150&auto=format&fit=crop&q=80',
    description: 'A digitized blade master with glowing electric katana.'
  },
  {
    id: 'avatar_cosmic_deity',
    name: 'Cosmic Truth Deity',
    type: 'avatar',
    price: 1200,
    rarity: 'Legendary',
    preview: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
    description: 'An ethereal celestial being radiating stellar stardust.'
  },
  {
    id: 'avatar_retro_synth',
    name: 'Synthwave Runner',
    type: 'avatar',
    price: 250,
    rarity: 'Common',
    preview: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=150&auto=format&fit=crop&q=80',
    description: 'A retro-futuristic arcade enthusiast from 1984.'
  },

  // Frames
  {
    id: 'frame_neon_pulse',
    name: 'Electric Neon Pulse',
    type: 'frame',
    price: 200,
    rarity: 'Common',
    preview: 'border-cyan-400 shadow-[0_0_15px_#22d3ee]',
    description: 'A pulsating cyan border that crackles with electricity.'
  },
  {
    id: 'frame_cyber_glitch',
    name: 'Quantum Glitch',
    type: 'frame',
    price: 450,
    rarity: 'Rare',
    preview: 'border-fuchsia-500 shadow-[0_0_20px_#d946ef]',
    description: 'A chromatic-aberration animated border.'
  },
  {
    id: 'frame_golden_crown',
    name: 'Truthverse Sovereign Crown',
    type: 'frame',
    price: 1500,
    rarity: 'Legendary',
    preview: 'border-amber-400 shadow-[0_0_25px_#fbbf24]',
    description: 'Pure 24K digitized gold trim reserved for arena monarchs.'
  },

  // Card Skins
  {
    id: 'card_synthwave_grid',
    name: 'Synthwave Neon Grid',
    type: 'card_skin',
    price: 350,
    rarity: 'Rare',
    preview: 'from-purple-900 via-indigo-950 to-pink-900',
    description: 'Cards boast a deep retro 80s wireframe grid with neon sunset.'
  },
  {
    id: 'card_cosmic_nebula',
    name: 'Interstellar Nebula',
    type: 'card_skin',
    price: 600,
    rarity: 'Epic',
    preview: 'from-violet-950 via-slate-950 to-cyan-950',
    description: 'Swirling star clusters and deep space galaxies adorn each card back.'
  },
  {
    id: 'card_obsidian_gold',
    name: 'Obsidian & Gold Leaf',
    type: 'card_skin',
    price: 1000,
    rarity: 'Legendary',
    preview: 'from-neutral-950 via-amber-950 to-stone-900',
    description: 'Ultra-luxurious dark obsidian infused with molten gold circuits.'
  },

  // Room Themes
  {
    id: 'theme_dark_matrix',
    name: 'Dark Matrix Cyberdeck',
    type: 'room_theme',
    price: 400,
    rarity: 'Rare',
    preview: 'bg-[#050b09] border-emerald-500/30',
    description: 'Rain of green cipher symbols and dark terminal panels.'
  },
  {
    id: 'theme_twilight_romance',
    name: 'Twilight Cherry Blossom',
    type: 'room_theme',
    price: 500,
    rarity: 'Epic',
    preview: 'bg-[#150a1b] border-pink-500/30',
    description: 'Soft neon petals drifting over deep midnight violet velvet.'
  },

  // Sound Packs
  {
    id: 'sound_scifi_hud',
    name: 'Holographic Sci-Fi HUD',
    type: 'sound_pack',
    price: 300,
    rarity: 'Rare',
    preview: 'sound_scifi',
    description: 'Crisp digital chimes, warp sweeps, and futuristic tactile feedback.'
  },
  {
    id: 'sound_arcade_retro',
    name: '8-Bit Retro Arcade',
    type: 'sound_pack',
    price: 300,
    rarity: 'Rare',
    preview: 'sound_8bit',
    description: 'Classic arcade bleeps, 8-bit fanfares, and retro coin dings.'
  }
];

