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
}

export const RANDOM_PARTY_POSTERS: PartyPosterItem[] = [
  {
    id: 'post-1',
    type: 'truth',
    badge: '🔥 SPICY TRUTH',
    category: 'Deep & Personal',
    title: 'Incognito Confession',
    content: "What is the most utterly embarrassing or ridiculous thing you've searched in incognito mode at 3 AM?",
    difficulty: 'Spicy',
    squadRating: '94% Squad Blush Rate',
    penaltyOrProof: 'Forfeit: 15 frog jumps while making ribbit sounds',
    theme: 'pink',
    tilt: '-rotate-1',
    xpBonus: 35
  },
  {
    id: 'post-2',
    type: 'dare',
    badge: '🤪 WILD DARE',
    category: 'Performance',
    title: 'The Banana Sock Protocol',
    content: "Put clean socks over both of your hands and try to peel an imaginary banana with deadpan seriousness for 30 seconds.",
    difficulty: 'Insane',
    squadRating: 'Unanimous 10/10 Comedy',
    penaltyOrProof: 'Proof: Live Webcam or Quick Video Note',
    theme: 'cyan',
    tilt: 'rotate-2',
    xpBonus: 45
  },
  {
    id: 'post-3',
    type: 'truth',
    badge: '😂 AWKWARD MOMENT',
    category: 'Friendship',
    title: 'Screenshot Disaster',
    content: "Have you ever accidentally sent a screenshot of a conversation back to the EXACT person you took the screenshot from? How did you survive?",
    difficulty: 'Mild',
    squadRating: 'Peak Panic Relatable',
    penaltyOrProof: 'Forfeit: Send a heart emoji to your 5th contact',
    theme: 'purple',
    tilt: '-rotate-2',
    xpBonus: 25
  },
  {
    id: 'post-4',
    type: 'dare',
    badge: '🎭 DRAMA DARE',
    category: 'Performance',
    title: 'Shakespearean Melodrama',
    content: "Speak in an over-the-top dramatic British Shakespearean accent for the next 2 full rounds, or profess your undying love to a nearby shoe.",
    difficulty: 'Spicy',
    squadRating: 'Oscar-Worthy Laughs',
    penaltyOrProof: 'Proof: Live Mic / Speaker Active',
    theme: 'amber',
    tilt: 'rotate-1',
    xpBonus: 40
  },
  {
    id: 'post-5',
    type: 'truth',
    badge: '🤫 SECRET TRUTH',
    category: 'Funny & Weird',
    title: 'The Job Interview Lie',
    content: "What is the biggest or most bizarre white lie you told with complete confidence that everyone actually believed?",
    difficulty: 'Spicy',
    squadRating: '88% Mastermind Approval',
    penaltyOrProof: 'Forfeit: Reveal your secret guilty pleasure song',
    theme: 'emerald',
    tilt: '-rotate-1',
    xpBonus: 30
  },
  {
    id: 'post-6',
    type: 'dare',
    badge: '📱 CHAOS DARE',
    category: 'Social Media',
    title: 'Opera Birthday Call',
    content: "Send a 10-second voice memo to your 3rd recent chat singing 'Happy Birthday' in dramatic high-pitch opera vibrato with zero context.",
    difficulty: 'Insane',
    squadRating: 'Squad Chaos Level 99',
    penaltyOrProof: 'Proof: Voice Memo Submission',
    theme: 'pink',
    tilt: 'rotate-2',
    xpBonus: 50
  },
  {
    id: 'post-7',
    type: 'truth',
    badge: '❤️ ROMANTIC TRUTH',
    category: 'Couples & Romance',
    title: 'Cringe Pickup Line',
    content: "What is the cheesiest or most horribly cheesy pickup line someone ever used on you that unexpectedly made you laugh?",
    difficulty: 'Mild',
    squadRating: '96% Butter Melt Rating',
    penaltyOrProof: 'Forfeit: 20 jumping jacks',
    theme: 'pink',
    tilt: '-rotate-2',
    xpBonus: 30
  },
  {
    id: 'post-8',
    type: 'dare',
    badge: '🧊 EPIC DARE',
    category: 'Creative Action',
    title: 'Titanic Ice Reenactment',
    content: "Hold a cold drink or ice cube in your hand and dramatically whisper: 'I'll never let go, Jack... I'll never let go' to the squad with tears.",
    difficulty: 'Spicy',
    squadRating: 'Crying from Laughter',
    penaltyOrProof: 'Proof: Live Camera or Audio Clip',
    theme: 'cyan',
    tilt: 'rotate-1',
    xpBonus: 40
  }
];

