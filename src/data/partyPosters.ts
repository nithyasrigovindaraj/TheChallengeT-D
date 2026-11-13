export interface PartyPosterItem {
  id: string;
  type: 'truth' | 'dare';
  badge: string;
  category: string;
  title: string;
  content: string;
  difficulty: 'Mild' | 'Spicy' | 'Insane';
  squadRating: string;
  penaltyOrProof: string;
  theme: 'pink' | 'cyan' | 'purple' | 'amber' | 'emerald';
  tilt: string;
  xpBonus: number;
  dailyDate?: string;
  dailyNuance?: string;
}

export const POSTER_MASTER_CATALOG: Omit<PartyPosterItem, 'id' | 'tilt'>[] = [
  {
    type: 'truth',
    badge: '🔥 SPICY TRUTH',
    category: 'Deep & Personal',
    title: 'Incognito Confession',
    content: "What is the most utterly embarrassing or ridiculous thing you've searched in incognito mode at 3 AM?",
    difficulty: 'Spicy',
    squadRating: '94% Squad Blush Rate',
    penaltyOrProof: 'Forfeit: 15 frog jumps while making ribbit sounds',
    theme: 'pink',
    xpBonus: 35
  },
  {
    type: 'dare',
    badge: '🤪 WILD DARE',
    category: 'Performance',
    title: 'The Banana Sock Protocol',
    content: "Put clean socks over both of your hands and try to peel an imaginary banana with deadpan seriousness for 30 seconds.",
    difficulty: 'Insane',
    squadRating: 'Unanimous 10/10 Comedy',
    penaltyOrProof: 'Proof: Live Webcam or Quick Video Note',
    theme: 'cyan',
    xpBonus: 45
  },
  {
    type: 'truth',
    badge: '😂 AWKWARD MOMENT',
    category: 'Friendship',
    title: 'Screenshot Disaster',
    content: "Have you ever accidentally sent a screenshot of a conversation back to the EXACT person you took the screenshot from? How did you survive?",
    difficulty: 'Mild',
    squadRating: 'Peak Panic Relatable',
    penaltyOrProof: 'Forfeit: Send a heart emoji to your 5th contact',
    theme: 'purple',
    xpBonus: 25
  },
  {
    type: 'dare',
    badge: '🎭 DRAMA DARE',
    category: 'Performance',
    title: 'Shakespearean Melodrama',
    content: "Speak in an over-the-top dramatic British Shakespearean accent for the next 2 full rounds, or profess your undying love to a nearby shoe.",
    difficulty: 'Spicy',
    squadRating: 'Oscar-Worthy Laughs',
    penaltyOrProof: 'Proof: Live Mic / Speaker Active',
    theme: 'amber',
    xpBonus: 40
  },
  {
    type: 'truth',
    badge: '🤫 SECRET TRUTH',
    category: 'Funny & Weird',
    title: 'The Mastermind Bluff',
    content: "What is the biggest or most bizarre white lie you told with complete confidence that everyone actually believed without questioning?",
    difficulty: 'Spicy',
    squadRating: '88% Mastermind Approval',
    penaltyOrProof: 'Forfeit: Reveal your secret guilty pleasure song',
    theme: 'emerald',
    xpBonus: 30
  },
  {
    type: 'dare',
    badge: '📱 CHAOS DARE',
    category: 'Social Media',
    title: 'Opera Birthday Call',
    content: "Send a 10-second voice memo to your 3rd recent chat singing 'Happy Birthday' in dramatic high-pitch opera vibrato with zero context.",
    difficulty: 'Insane',
    squadRating: 'Squad Chaos Level 99',
    penaltyOrProof: 'Proof: Voice Memo Submission',
    theme: 'pink',
    xpBonus: 50
  },
  {
    type: 'truth',
    badge: '❤️ ROMANTIC TRUTH',
    category: 'Couples & Romance',
    title: 'Cringe Pickup Line',
    content: "What is the cheesiest or most horribly cringe pickup line someone ever used on you that unexpectedly made you laugh out loud?",
    difficulty: 'Mild',
    squadRating: '96% Butter Melt Rating',
    penaltyOrProof: 'Forfeit: 20 jumping jacks with a smile',
    theme: 'pink',
    xpBonus: 30
  },
  {
    type: 'dare',
    badge: '🧊 EPIC DARE',
    category: 'Creative Action',
    title: 'Titanic Ice Reenactment',
    content: "Hold a cold drink or ice cube in your hand and dramatically whisper: 'I'll never let go, Jack... I'll never let go' to the squad with genuine tears.",
    difficulty: 'Spicy',
    squadRating: 'Crying from Laughter',
    penaltyOrProof: 'Proof: Live Camera or Audio Clip',
    theme: 'cyan',
    xpBonus: 40
  },
  {
    type: 'truth',
    badge: '🏛️ SOCRATIC INQUIRY',
    category: 'Deep & Personal',
    title: 'The Mask of Athens',
    content: "If everyone in this room could hear your internal thoughts for just 60 seconds, which opinion would surprise them the most?",
    difficulty: 'Spicy',
    squadRating: 'Philosophical Hot Seat',
    penaltyOrProof: 'Forfeit: Declare Socrates was right and drink a cup of water',
    theme: 'amber',
    xpBonus: 35
  },
  {
    type: 'dare',
    badge: '⚔️ GLADIATOR DARE',
    category: 'Performance',
    title: 'The Athenian Robot',
    content: "Do the classic 80s robot dance while narrating what you ate for breakfast in a robotic monotone voice for 25 seconds.",
    difficulty: 'Mild',
    squadRating: '100% Crowd Pleaser',
    penaltyOrProof: 'Proof: Video note or Webcam',
    theme: 'emerald',
    xpBonus: 35
  },
  {
    type: 'truth',
    badge: '🔮 DELPHIC TRUTH',
    category: 'Friendship',
    title: 'First Impression Verdict',
    content: "What was your very first impression of the person to your left (or the host), and how wrong or right were you?",
    difficulty: 'Mild',
    squadRating: 'Wholesome & Spicy',
    penaltyOrProof: 'Forfeit: Pay a 10 Drachma compliment',
    theme: 'purple',
    xpBonus: 25
  },
  {
    type: 'dare',
    badge: '👑 OLYMPIAN TRIAL',
    category: 'Creative Action',
    title: 'The Dramatic Statue',
    content: "Freeze in the most heroic or absurd classical Greek sculpture pose you can muster and hold it without blinking or moving for 30 full seconds.",
    difficulty: 'Spicy',
    squadRating: 'Peak Sculpture Art',
    penaltyOrProof: 'Proof: Room camera verification',
    theme: 'amber',
    xpBonus: 40
  }
];

// Generates 8 daily posters customized and rotating every single day based on date
export function getDailyPartyPosters(): PartyPosterItem[] {
  const now = new Date();
  const dateString = now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const startOfYear = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - startOfYear.getTime();
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));

  const tilts = ['-rotate-1', 'rotate-2', '-rotate-2', 'rotate-1', '-rotate-1', 'rotate-2', '-rotate-2', 'rotate-1'];
  
  const dailyNuances = [
    `Today's Athenian Twist (${dateString}): Add extra dramatic energy!`,
    `Daily Socratic Nuance: Answer with philosophical conviction.`,
    `Daily Symposium Modifier: The room votes on authenticity.`,
    `Today's High Stakes: Double bonus for full audience reaction.`
  ];

  const totalCatalog = POSTER_MASTER_CATALOG.length;
  const posters: PartyPosterItem[] = [];

  for (let i = 0; i < 8; i++) {
    // Dynamic daily offset so posters rotate every morning
    const catalogIdx = (dayOfYear * 3 + i) % totalCatalog;
    const base = POSTER_MASTER_CATALOG[catalogIdx];

    posters.push({
      ...base,
      id: `daily-poster-${dayOfYear}-${i + 1}`,
      tilt: tilts[i % tilts.length],
      dailyDate: `TODAY'S POSTER • ${dateString}`,
      dailyNuance: dailyNuances[(dayOfYear + i) % dailyNuances.length],
      xpBonus: base.xpBonus + (dayOfYear % 10)
    });
  }

  return posters;
}

export const RANDOM_PARTY_POSTERS: PartyPosterItem[] = getDailyPartyPosters();
