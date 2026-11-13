import { AchievementItem } from '../types/game';

export const ACHIEVEMENTS: AchievementItem[] = [
  {
    id: 'first_step',
    title: 'First Spark',
    description: 'Complete your very first Truth or Dare challenge.',
    category: 'gameplay',
    icon: '⚡',
    xpReward: 50,
    coinReward: 100,
    maxProgress: 1
  },
  {
    id: 'truth_seeker_10',
    title: 'Truth Seeker',
    description: 'Answer 10 Truth questions truthfully.',
    category: 'gameplay',
    icon: '🔮',
    xpReward: 100,
    coinReward: 200,
    maxProgress: 10
  },
  {
    id: 'daredevil_10',
    title: 'Daredevil',
    description: 'Bravely conquer 10 Dare challenges.',
    category: 'gameplay',
    icon: '🔥',
    xpReward: 150,
    coinReward: 250,
    maxProgress: 10
  },
  {
    id: 'epic_moment',
    title: 'Crowd Pleaser',
    description: 'Receive 5 Epic rating votes from fellow players.',
    category: 'social',
    icon: '🌟',
    xpReward: 200,
    coinReward: 300,
    maxProgress: 5
  },
  {
    id: 'wheel_spinner_5',
    title: 'Chaos Gambler',
    description: 'Spin the Chaos Wheel 5 times.',
    category: 'special',
    icon: '🎡',
    xpReward: 100,
    coinReward: 150,
    maxProgress: 5
  },
  {
    id: 'mystery_master',
    title: 'Mystery Cracker',
    description: 'Unlock 3 Mystery Boxes.',
    category: 'special',
    icon: '📦',
    xpReward: 120,
    coinReward: 180,
    maxProgress: 3
  },
  {
    id: 'squad_goals',
    title: 'Squad Commander',
    description: 'Complete 5 Squad Mode group missions.',
    category: 'social',
    icon: '👥',
    xpReward: 250,
    coinReward: 400,
    maxProgress: 5
  },
  {
    id: 'romantic_flame',
    title: 'Soul Connection',
    description: 'Complete 10 Couple Mode challenges with your partner.',
    category: 'social',
    icon: '💖',
    xpReward: 200,
    coinReward: 350,
    maxProgress: 10
  },
  {
    id: 'artist_brush',
    title: 'Cyber Picasso',
    description: 'Submit 5 drawings on the Neon Sketch Canvas.',
    category: 'gameplay',
    icon: '🎨',
    xpReward: 150,
    coinReward: 200,
    maxProgress: 5
  },
  {
    id: 'voice_virtuoso',
    title: 'Vocal Dynamo',
    description: 'Submit 5 voice audio recordings.',
    category: 'gameplay',
    icon: '🎙️',
    xpReward: 150,
    coinReward: 200,
    maxProgress: 5
  },
  {
    id: 'duel_champion',
    title: 'Arena Gladiator',
    description: 'Win 3 One-vs-One Battles.',
    category: 'gameplay',
    icon: '⚔️',
    xpReward: 200,
    coinReward: 300,
    maxProgress: 3
  },
  {
    id: 'streak_3',
    title: 'Unstoppable Momentum',
    description: 'Achieve a 3-game win streak.',
    category: 'streak',
    icon: '🚀',
    xpReward: 150,
    coinReward: 200,
    maxProgress: 3
  },
  {
    id: 'level_10',
    title: 'Rising Star (Lvl 10)',
    description: 'Break through Zone 1 and achieve Level 10.',
    category: 'levels',
    icon: '🥉',
    xpReward: 300,
    coinReward: 500,
    maxProgress: 10
  },
  {
    id: 'level_50',
    title: 'Halfway to Divinity (Lvl 50)',
    description: 'Reach Level 50 in the Connection Zone.',
    category: 'levels',
    icon: '🥈',
    xpReward: 1000,
    coinReward: 1500,
    maxProgress: 50
  },
  {
    id: 'level_100_champion',
    title: 'Ultimate Truthverse Champion',
    description: 'Reach Level 100 and triumph over the Final Boss challenge!',
    category: 'levels',
    icon: '👑',
    xpReward: 5000,
    coinReward: 5000,
    maxProgress: 100
  },
  {
    id: 'coin_hoarder',
    title: 'Cyber Tycoon',
    description: 'Collect a cumulative total of 1,000 Coins.',
    category: 'special',
    icon: '💰',
    xpReward: 200,
    coinReward: 500,
    maxProgress: 1000
  },
  {
    id: 'friendly_face',
    title: 'Network Architect',
    description: 'Add 3 friends to your companion circle.',
    category: 'social',
    icon: '🤝',
    xpReward: 150,
    coinReward: 200,
    maxProgress: 3
  },
  {
    id: 'video_pioneer',
    title: 'Face to Face',
    description: 'Play a game with Live Video or Webcam enabled.',
    category: 'special',
    icon: '📹',
    xpReward: 100,
    coinReward: 150,
    maxProgress: 1
  }
];

