import { CardItem, CardCategory } from '../types/game';
import { TRUTH_CARDS } from './truths';
import { DARE_CARDS } from './dares';

export interface LevelQuestionPair {
  questionNumber: number; // 1 to 5
  truth: CardItem;
  dare: CardItem;
}

// Compute deterministic daily seed for daily question modification
export function getDailySeed(): { dayOfYear: number; dateString: string; hash: number } {
  const now = new Date();
  const dateString = now.toISOString().slice(0, 10); // YYYY-MM-DD
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - start.getTime();
  const oneDay = 1000 * 60 * 60 * 24;
  const dayOfYear = Math.floor(diff / oneDay);
  
  let hash = 0;
  for (let i = 0; i < dateString.length; i++) {
    hash = (hash * 31 + dateString.charCodeAt(i)) & 0xffffffff;
  }
  return { dayOfYear, dateString, hash: Math.abs(hash) };
}

// Daily Socratic Nuance Prefixes (changes daily based on day seed)
const DAILY_TRUTH_PREFIXES = [
  "🏛️ [Today's Socratic Examination]: Speak with virtue and zero evasion — ",
  "📜 [Athenian Dialectic Inquest]: In the sacred assembly of minds — ",
  "⚖️ [Today's Agora Inquest]: Under direct cross-examination — ",
  "🌿 [Delphic Oracle Query]: Looking inward to know thyself — ",
  "✨ [Symposium Revelation of the Day]: Unfilter your candor for the squad — ",
  "🔥 [Philosopher's Hot Seat]: Answer with total sincerity — ",
  "🏺 [Athenian Scroll of Truth]: Reveal what lies unexamined — "
];

const DAILY_DARE_PREFIXES = [
  "⚡ [Today's Agora Trial]: For the supreme amusement of the council — ",
  "🎭 [Heroic Demonstration of the Day]: With theatrical Greek majesty — ",
  "🏛️ [Socratic Challenge of Virtue]: Prove your audacious courage — ",
  "👑 [Olympian Feat of the Day]: In pursuit of highest symposium glory — ",
  "🏺 [Symposium Dare of the Day]: Without hesitating for a single moment — ",
  "🔥 [Daily Ordeal of Courage]: Step into the arena and — ",
  "⚔️ [Athenian Gladiator Challenge]: With full dramatic flair — "
];

// Generates 5 distinct Truths and 5 distinct Dares for ANY Level (Level 1, 5, 100, 105, 150... infinite progression)
// Automatically evolves and modifies questions daily based on the current date!
export function getLevelQuestionPairs(level: number): LevelQuestionPair[] {
  const safeLevel = Math.max(1, Math.round(level));
  const dailySeed = getDailySeed();

  // Zone cycle (each 10 levels is a zone, cycling smoothly)
  const zoneCycle = Math.floor((safeLevel - 1) / 10);
  const zoneIndex = zoneCycle % 10;
  const prestigeCycle = Math.floor((safeLevel - 1) / 100);

  // Base categories based on level zone
  const truthCategories: CardCategory[] = 
    zoneIndex === 0 ? ['Funny', 'Friendship', 'Funny', 'Deep and Personal', 'Friendship'] :
    zoneIndex === 1 ? ['Funny', 'Funny', 'Friendship', 'Deep and Personal', 'Funny'] :
    zoneIndex === 2 ? ['Friendship', 'Friendship', 'Deep and Personal', 'Funny', 'Friendship'] :
    zoneIndex === 3 ? ['Memory Lane' as any, 'Deep and Personal', 'Friendship', 'Funny', 'Deep and Personal'] :
    zoneIndex === 4 ? ['Deep and Personal', 'Love', 'Friendship', 'Deep and Personal', 'Love'] :
    zoneIndex === 5 ? ['Deep and Personal', 'Funny', 'Friendship', 'Deep and Personal', 'Funny'] :
    zoneIndex === 6 ? ['Funny', 'Creative' as any, 'Friendship', 'Deep and Personal', 'Funny'] :
    zoneIndex === 7 ? ['Deep and Personal', 'Funny', 'Friendship', 'Deep and Personal', 'Love'] :
    zoneIndex === 8 ? ['Couples & Romance', 'Love', 'Couples & Romance', 'Love', 'Couples & Romance'] :
    ['Deep and Personal', 'Friendship', 'Couples & Romance', 'Funny', 'Couples & Romance'];

  const dareCategories: CardCategory[] = 
    zoneIndex === 0 ? ['Performance', 'Creative', 'Performance', 'Friendship', 'Creative'] :
    zoneIndex === 1 ? ['Performance', 'Performance', 'Social Media', 'Creative', 'Performance'] :
    zoneIndex === 2 ? ['Friendship', 'Creative', 'Social Media', 'Friendship', 'Performance'] :
    zoneIndex === 3 ? ['Creative', 'Performance', 'Social Media', 'Friendship', 'Creative'] :
    zoneIndex === 4 ? ['Friendship', 'Performance', 'Couples & Romance', 'Creative', 'Friendship'] :
    zoneIndex === 5 ? ['Performance', 'Creative', 'Social Media', 'Performance', 'Friendship'] :
    zoneIndex === 6 ? ['Creative', 'Performance', 'Creative', 'Social Media', 'Creative'] :
    zoneIndex === 7 ? ['Performance', 'Social Media', 'Performance', 'Creative', 'Performance'] :
    zoneIndex === 8 ? ['Couples & Romance', 'Couples & Romance', 'Performance', 'Couples & Romance', 'Couples & Romance'] :
    ['Performance', 'Creative', 'Social Media', 'Friendship', 'Couples & Romance'];

  const pairs: LevelQuestionPair[] = [];

  for (let q = 1; q <= 5; q++) {
    // Dynamic offset with daily rotation and level variation so questions never run out
    const truthOffset = ((safeLevel - 1) * 3 + (q - 1) + dailySeed.dayOfYear) % TRUTH_CARDS.length;
    const dareOffset = ((safeLevel - 1) * 3 + (q - 1) + dailySeed.dayOfYear * 2) % DARE_CARDS.length;

    const baseTruth = TRUTH_CARDS[truthOffset];
    const baseDare = DARE_CARDS[dareOffset];

    const isBossQuestion = safeLevel % 100 === 0 && q === 5;

    // Daily modified prefixes
    const truthPrefix = DAILY_TRUTH_PREFIXES[(dailySeed.hash + q + safeLevel) % DAILY_TRUTH_PREFIXES.length];
    const darePrefix = DAILY_DARE_PREFIXES[(dailySeed.hash + q * 3 + safeLevel) % DAILY_DARE_PREFIXES.length];

    // Build iteratively modified question descriptions
    let truthDesc: string;
    let dareDesc: string;

    if (isBossQuestion) {
      truthDesc = `👑 ULTIMATE LEVEL ${safeLevel} BOSS TRUTH • ${dailySeed.dateString}: Speak directly from your soul. What is the most profound, unfiltered truth you have ever hesitated to reveal, and what does this journey mean to you?`;
      dareDesc = `👑 ULTIMATE LEVEL ${safeLevel} BOSS DARE • ${dailySeed.dateString}: Deliver a 45-second triumphant victory speech, raise a toast to everyone present, and declare yourself the Ultimate Truthverse Champion!`;
    } else if (prestigeCycle > 0) {
      truthDesc = `🔱 [ASCENSION ${prestigeCycle} • LVL ${safeLevel}]: ${truthPrefix}${baseTruth.description} (Defend your answer with Socratic logic!)`;
      dareDesc = `🔱 [ASCENSION ${prestigeCycle} • LVL ${safeLevel}]: ${darePrefix}${baseDare.description} (Deliver with grandiose theatrical flair!)`;
    } else {
      truthDesc = `${truthPrefix}${baseTruth.description}`;
      dareDesc = `${darePrefix}${baseDare.description}`;
    }

    const truthCard: CardItem = {
      id: `lvl-${safeLevel}-q${q}-truth-d${dailySeed.dayOfYear}`,
      type: 'truth',
      category: isBossQuestion ? 'Couples & Romance' : (truthCategories[q - 1] || baseTruth.category),
      description: truthDesc,
      difficulty: isBossQuestion ? 'Legendary' : q === 5 ? 'Hard' : q >= 3 ? 'Medium' : 'Easy',
      suitableModes: ['classic', 'couple', 'squad', '1v1', 'mystery', 'quick'],
      estimatedTime: 45 + q * 5,
      xpReward: isBossQuestion ? 100 : 20 + q * 5 + prestigeCycle * 10,
      minLevel: safeLevel,
      levelNumber: safeLevel,
      questionNumber: q,
      isBoss: isBossQuestion
    };

    const dareCard: CardItem = {
      id: `lvl-${safeLevel}-q${q}-dare-d${dailySeed.dayOfYear}`,
      type: 'dare',
      category: isBossQuestion ? 'Couples & Romance' : (dareCategories[q - 1] || baseDare.category),
      description: dareDesc,
      difficulty: isBossQuestion ? 'Legendary' : q === 5 ? 'Hard' : q >= 3 ? 'Medium' : 'Easy',
      suitableModes: ['classic', 'couple', 'squad', '1v1', 'mystery', 'quick'],
      estimatedTime: 50 + q * 5,
      xpReward: isBossQuestion ? 120 : 30 + q * 5 + prestigeCycle * 10,
      minLevel: safeLevel,
      levelNumber: safeLevel,
      questionNumber: q,
      isBoss: isBossQuestion
    };

    pairs.push({
      questionNumber: q,
      truth: truthCard,
      dare: dareCard
    });
  }

  return pairs;
}

export function getCardForLevel(level: number, questionNumber: number, choice: 'truth' | 'dare'): CardItem {
  const pairs = getLevelQuestionPairs(level);
  const qIdx = Math.max(1, Math.min(5, questionNumber)) - 1;
  const pair = pairs[qIdx] || pairs[0];
  return choice === 'truth' ? pair.truth : pair.dare;
}
