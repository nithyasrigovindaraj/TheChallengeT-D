import { CardItem, CardCategory } from '../types/game';
import { TRUTH_CARDS } from './truths';
import { DARE_CARDS } from './dares';

export interface LevelQuestionPair {
  questionNumber: number; // 1 to 5
  truth: CardItem;
  dare: CardItem;
}

// Generates 5 distinct Truths and 5 distinct Dares for any Level (1 to 100)
export function getLevelQuestionPairs(level: number): LevelQuestionPair[] {
  const safeLevel = Math.max(1, Math.min(100, level));

  // Determine zone theme based on level (1-10)
  const zoneIndex = Math.min(Math.floor((safeLevel - 1) / 10), 9);
  const zoneNames = [
    'Newbie Zone', 'Fun Factory', 'Friendship Zone', 'Memory Lane', 'Connection Zone',
    'Mystery Mode', 'Creative Chaos', 'Challenge Arena', 'Couple & Bond', 'Legendary Zone'
  ];
  const zoneName = zoneNames[zoneIndex];

  // Base categories based on level zone
  const truthCategories: CardCategory[] = 
    zoneIndex === 0 ? ['Funny', 'Friendship', 'Funny', 'Deep and Personal', 'Friendship'] :
    zoneIndex === 1 ? ['Funny', 'Funny', 'Friendship', 'Deep and Personal', 'Funny'] :
    zoneIndex === 2 ? ['Friendship', 'Friendship', 'Deep and Personal', 'Funny', 'Friendship'] :
    zoneIndex === 3 ? ['Deep and Personal', 'Deep and Personal', 'Friendship', 'Funny', 'Deep and Personal'] :
    zoneIndex === 4 ? ['Deep and Personal', 'Love', 'Friendship', 'Deep and Personal', 'Love'] :
    zoneIndex === 5 ? ['Deep and Personal', 'Funny', 'Friendship', 'Deep and Personal', 'Funny'] :
    zoneIndex === 6 ? ['Funny', 'Creative', 'Friendship', 'Deep and Personal', 'Funny'] :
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
    // Offset calculation ensuring 5 completely unique questions per level and distinct truth/dare pairs
    const truthOffset = ((safeLevel - 1) * 5 + (q - 1)) % TRUTH_CARDS.length;
    const dareOffset = ((safeLevel - 1) * 5 + (q - 1) + 23) % DARE_CARDS.length;

    const baseTruth = TRUTH_CARDS[truthOffset];
    const baseDare = DARE_CARDS[dareOffset];

    const isBossQuestion = safeLevel === 100 && q === 5;

    const truthCard: CardItem = {
      id: `lvl-${safeLevel}-q${q}-truth`,
      type: 'truth',
      category: isBossQuestion ? 'Couples & Romance' : (truthCategories[q - 1] || baseTruth.category),
      description: isBossQuestion 
        ? 'ULTIMATE LEVEL 100 BOSS TRUTH: Speak directly from your soul. What is the most profound, unfiltered truth you have ever hesitated to reveal, and what does this journey mean to you?'
        : baseTruth.description,
      difficulty: isBossQuestion ? 'Legendary' : q === 5 ? 'Hard' : q >= 3 ? 'Medium' : 'Easy',
      suitableModes: ['classic', 'couple', 'squad', '1v1', 'mystery', 'quick'],
      estimatedTime: 45 + q * 5,
      xpReward: isBossQuestion ? 100 : 20 + q * 5,
      minLevel: safeLevel,
      levelNumber: safeLevel,
      questionNumber: q,
      isBoss: isBossQuestion
    };

    const dareCard: CardItem = {
      id: `lvl-${safeLevel}-q${q}-dare`,
      type: 'dare',
      category: isBossQuestion ? 'Couples & Romance' : (dareCategories[q - 1] || baseDare.category),
      description: isBossQuestion
        ? 'ULTIMATE LEVEL 100 BOSS DARE: Perform the crowning celebratory champion ritual! Deliver a 45-second triumphant victory speech, raise a toast to everyone present, and declare yourself the Ultimate Truthverse Legend!'
        : baseDare.description,
      difficulty: isBossQuestion ? 'Legendary' : q === 5 ? 'Hard' : q >= 3 ? 'Medium' : 'Easy',
      suitableModes: ['classic', 'couple', 'squad', '1v1', 'mystery', 'quick'],
      estimatedTime: 50 + q * 5,
      xpReward: isBossQuestion ? 120 : 30 + q * 5,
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
