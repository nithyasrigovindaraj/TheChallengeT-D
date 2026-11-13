import { LevelData, ZoneInfo } from '../types/game';

export const ZONES: ZoneInfo[] = [
  {
    id: 1,
    name: 'Newbie Zone',
    levelStart: 1,
    levelEnd: 10,
    themeColor: 'from-blue-500 to-cyan-400',
    badge: '🌱',
    description: 'First steps into the cyber truth arena. Master the basics and break the ice.'
  },
  {
    id: 2,
    name: 'Fun Factory',
    levelStart: 11,
    levelEnd: 20,
    themeColor: 'from-purple-500 to-indigo-500',
    badge: '🎉',
    description: 'High-energy antics, ridiculous impressions, and infectious laughter.'
  },
  {
    id: 3,
    name: 'Friendship Zone',
    levelStart: 21,
    levelEnd: 30,
    themeColor: 'from-emerald-400 to-teal-500',
    badge: '🤝',
    description: 'Test group loyalty, uncover squad secrets, and cement lifelong bonds.'
  },
  {
    id: 4,
    name: 'Memory Lane',
    levelStart: 31,
    levelEnd: 40,
    themeColor: 'from-amber-400 to-orange-500',
    badge: '🎞️',
    description: 'Revisit nostalgic moments, childhood dreams, and past adventures.'
  },
  {
    id: 5,
    name: 'Connection Zone',
    levelStart: 41,
    levelEnd: 50,
    themeColor: 'from-rose-500 to-pink-500',
    badge: '🔮',
    description: 'Deep emotional empathy, heartfelt revelations, and genuine closeness.'
  },
  {
    id: 6,
    name: 'Mystery Mode',
    levelStart: 51,
    levelEnd: 60,
    themeColor: 'from-violet-600 to-fuchsia-600',
    badge: '🌀',
    description: 'Unpredictable chaos modifiers, secret missions, and sudden surprises.'
  },
  {
    id: 7,
    name: 'Creative Chaos',
    levelStart: 61,
    levelEnd: 70,
    themeColor: 'from-yellow-400 to-rose-400',
    badge: '🎨',
    description: 'Neon sketches, improvised raps, performance art, and comedic genius.'
  },
  {
    id: 8,
    name: 'Challenge Arena',
    levelStart: 71,
    levelEnd: 80,
    themeColor: 'from-red-500 to-orange-600',
    badge: '⚡',
    description: 'High-stakes 1v1 duels, rapid response rounds, and endurance tests.'
  },
  {
    id: 9,
    name: 'Couple & Bond',
    levelStart: 81,
    levelEnd: 90,
    themeColor: 'from-pink-500 to-rose-600',
    badge: '💖',
    description: 'Intimate romance, cherished memories, appreciation, and partner sparks.'
  },
  {
    id: 10,
    name: 'Legendary Zone',
    levelStart: 91,
    levelEnd: 100,
    themeColor: 'from-amber-300 via-yellow-400 to-yellow-600',
    badge: '👑',
    description: 'The pinnacle of Truthverse mastery. Level 100 Final Boss showdown.'
  },
  // Iterative Prestige Zones beyond level 100
  {
    id: 11,
    name: 'Archons of Wisdom',
    levelStart: 101,
    levelEnd: 120,
    themeColor: 'from-amber-400 via-purple-500 to-cyan-400',
    badge: '🏛️',
    description: 'Ascended Socratic dialecticians. Endless philosophical trials with daily evolving inquiries.'
  },
  {
    id: 12,
    name: 'The Olympian Council',
    levelStart: 121,
    levelEnd: 150,
    themeColor: 'from-yellow-300 via-amber-500 to-rose-500',
    badge: '🔱',
    description: 'Infinite iterative mastery. Mythic truth-seekers who have transcended the mortal Agora.'
  }
];

export const ZONE_NAMES = [
  'Newbie Zone', 'Fun Factory', 'Friendship Zone', 'Memory Lane', 'Connection Zone',
  'Mystery Mode', 'Creative Chaos', 'Challenge Arena', 'Couple & Bond', 'Legendary Zone'
];

export const PRESTIGE_ZONE_NAMES = [
  'Archons of Wisdom',
  'The Olympian Council',
  'Oracles of Delphi',
  'The Platonic Realm',
  'Masters of Syllogism',
  'Ascended Dialecticians',
  'Gods of the Hot Seat'
];

export const LEVEL_TITLES = [
  // 1-10
  'First Spark', 'Icebreaker', 'Warming Up', 'Truth Seeker', 'Dare Rookie', 
  'Curious Mind', 'Party Starter', 'Neon Spark', 'Rising Star', 'Zone Novice',
  // 11-20
  'Laugh Riot', 'Comedy Cadet', 'Giggle Master', 'Chuckle Knight', 'Jester King',
  'Fun Enthusiast', 'Prankster Pro', 'Witty Whiz', 'Energy Dynamo', 'Factory Foreman',
  // 21-30
  'Squad Scout', 'Trust Builder', 'Secret Keeper', 'Loyalty Pledge', 'Bond Maker',
  'Circle Guardian', 'Alliance Chief', 'True Comrade', 'Vibe Harmonizer', 'Pact Master',
  // 31-40
  'Retro Echo', 'Nostalgia Wanderer', 'Vintage Soul', 'Time Traveler', 'Memory Keeper',
  'Story Weaver', 'Past Reliver', 'Chronicle Keeper', 'Sentiment Guide', 'Archive Master',
  // 41-50
  'Heart Whisperer', 'Empathy Seeker', 'Soul Searcher', 'Vulnerability Champ', 'Open Book',
  'Resonance Walker', 'Intuition Guru', 'Deep Listener', 'Affinity Keeper', 'Connection Anchor',
  // 51-60
  'Chaos Apprentice', 'Riddle Solver', 'Twist Explorer', 'Enigma Walker', 'Surprise Pilot',
  'Secret Operative', 'Wildcard', 'Cipher Breaker', 'Pandora Warden', 'Mystery Overlord',
  // 61-70
  'Color Rebel', 'Sketch Pioneer', 'Beat Dropper', 'Improv Master', 'Artistic Storm',
  'Drama Duke', 'Vocal Dynamo', 'Cyber Sculptor', 'Creative Maverick', 'Chaos Artisan',
  // 71-80
  'Duelist', 'Gladiator', 'Rapid Fire', 'Stare Champion', 'Reflex Titan',
  'Arena Contender', 'Focus Sentinel', 'Clash Conqueror', 'High Stakes Pro', 'Arena Champion',
  // 81-90
  'Romantic Spark', 'Affection Seeker', 'Gentle Whispers', 'Sweet Devotion', 'Harmony Pair',
  'Tender Heart', 'Adoration Star', 'Bond Alchemist', 'Cherished Soul', 'Soulmate Vanguard',
  // 91-100
  'Mythic Voyager', 'Grandmaster', 'Cosmic Pillar', 'Astral Pioneer', 'Truth Titan',
  'Dare Sovereign', 'Eternal Icon', 'Omniscient Player', 'Immortal Gamer', 'Ultimate Truthverse Champion'
];

// Base 100 levels
export const LEVELS: LevelData[] = Array.from({ length: 100 }, (_, i) => {
  const level = i + 1;
  const zoneIndex = Math.min(Math.floor(i / 10), 9);
  const zoneId = zoneIndex + 1;
  const zoneName = ZONE_NAMES[zoneIndex];
  
  // Progressive XP formula: starts at 0 for level 1, scales smoothly to ~50,000 XP at lvl 100
  const xpRequired = level === 1 ? 0 : Math.round(50 * Math.pow(level, 1.45));
  
  const difficulty: LevelData['difficulty'] = 
    level <= 15 ? 'Easy' :
    level <= 45 ? 'Medium' :
    level <= 75 ? 'Hard' :
    level <= 95 ? 'Extreme' : 'Legendary';

  let unlockable = '';
  if (level === 1) unlockable = 'Classic & Quick Modes Unlocked';
  else if (level === 5) unlockable = 'Avatar Skin: Neon Viper';
  else if (level === 10) unlockable = 'Title: Icebreaker Master + Squad Mode';
  else if (level === 15) unlockable = 'Profile Frame: Electric Pulse';
  else if (level === 20) unlockable = 'Chaos Wheel: Double XP Slice';
  else if (level === 25) unlockable = 'Card Skin: Synthwave Sunset';
  else if (level === 30) unlockable = 'Title: Loyal Companion + 1v1 Mode';
  else if (level === 40) unlockable = 'Room Theme: Retro Cyber Arcade';
  else if (level === 50) unlockable = 'Mystery Mode Unlocked + Free Daily Spin';
  else if (level === 60) unlockable = 'Profile Frame: Holographic Prism';
  else if (level === 70) unlockable = 'Avatar Skin: Cyber Ronin';
  else if (level === 80) unlockable = 'Sound Pack: Sci-Fi Hologram';
  else if (level === 85) unlockable = 'Title: Heart of Fire + Couple Perks';
  else if (level === 90) unlockable = 'Card Skin: Celestial Nebula';
  else if (level === 99) unlockable = 'Avatar Skin: Cyber Deity';
  else if (level === 100) unlockable = 'Ultimate Truthverse Champion Trophy + Golden Crown Frame + 5,000 Coins';
  else {
    unlockable = `${level % 2 === 0 ? '50 Bonus Coins' : 'Custom Title Tag: ' + LEVEL_TITLES[i]}`;
  }

  const icons = ['⚡', '🔥', '💎', '🌟', '🛡️', '🎭', '🎨', '⚔️', '💖', '👑'];

  return {
    level,
    name: `Level ${level}: ${LEVEL_TITLES[i]}`,
    zoneId,
    zoneName,
    xpRequired,
    unlockable,
    difficulty,
    icon: icons[zoneIndex],
    rewardCoins: level === 100 ? 5000 : level * 15
  };
});

// Dynamic Infinite / Iterative Level Lookup
// Ensures progression continues endlessly past Level 100
export function getLevelData(level: number): LevelData {
  const safeLevel = Math.max(1, Math.round(level));
  
  if (safeLevel <= 100) {
    return LEVELS[safeLevel - 1];
  }

  // Infinite iterative progression beyond 100
  const prestigeCycle = Math.floor((safeLevel - 1) / 100);
  const cycleIndex = (safeLevel - 1) % 100;
  const prestigeZoneIndex = Math.min(Math.floor(cycleIndex / 10), PRESTIGE_ZONE_NAMES.length - 1);
  const zoneId = 10 + prestigeCycle;
  const zoneName = `${PRESTIGE_ZONE_NAMES[prestigeZoneIndex]} (Ascension ${prestigeCycle})`;
  const baseTitle = LEVEL_TITLES[cycleIndex] || 'Ascended Dialectician';
  const xpRequired = Math.round(50 * Math.pow(safeLevel, 1.45));
  
  return {
    level: safeLevel,
    name: `Level ${safeLevel}: ${baseTitle} (Ascension ${prestigeCycle})`,
    zoneId,
    zoneName,
    xpRequired,
    unlockable: `Ascension Tier ${prestigeCycle}: +${prestigeCycle * 15}% Drachma Multiplier & Golden Laurel Aura`,
    difficulty: safeLevel >= 150 ? 'Legendary' : 'Extreme',
    icon: prestigeCycle >= 2 ? '🔱' : '🏛️',
    rewardCoins: safeLevel * 25
  };
}

// Generate extended levels up to any target
export function getExtendedLevels(count = 150): LevelData[] {
  return Array.from({ length: count }, (_, i) => getLevelData(i + 1));
}
