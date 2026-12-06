import { CardItem, CardCategory } from '../types/game';
import { TRUTH_CARDS } from './truths';
import { DARE_CARDS } from './dares';

export interface LevelQuestionPair {
  questionNumber: number; // 1 to 5
  truth: CardItem;
  dare: CardItem;
}

// Compute deterministic daily seed for daily question rotation
export function getDailySeed(): { dayOfYear: number; dateString: string; hash: number } {
  const now = new Date();
  const dateString = now.toISOString().slice(0, 10);
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - start.getTime();
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));

  let hash = 0;
  for (let i = 0; i < dateString.length; i++) {
    hash = (hash * 31 + dateString.charCodeAt(i)) & 0xffffffff;
  }
  return { dayOfYear, dateString, hash: Math.abs(hash) };
}

// Category-specific extra prompts so EVERY category supports Truth, Dare & Rapid T/F strictly on-topic
const EXTRA_CATEGORY_CARDS: Record<CardCategory, { truths: string[]; dares: string[]; tf: string[] }> = {
  Funny: {
    truths: [],
    dares: [
      'Tell a 10-second joke with a straight face — no smiling!',
      'Send a goofy selfie face or pull a funny face for 5 seconds.',
      'Speak like a cartoon villain until the next spin.',
      'Do a 10-second silly victory dance!',
      'Read the last emoji you used out loud in a dramatic voice.'
    ],
    tf: [
      'True or False: You have blamed a weird smell on someone else or a pet.',
      'True or False: You have tripped in public and pretended to stretch.',
      'True or False: You talk to yourself when home alone.',
      'True or False: You have laughed at a serious moment and could not stop.',
      'True or False: You checked the fridge 3 times in 10 minutes expecting new food.'
    ]
  },
  Friendship: {
    truths: [],
    dares: [],
    tf: [
      'True or False: You have kept a secret for a friend here for over a year.',
      'True or False: You would lend your phone unlocked to your best friend for 5 minutes.',
      'True or False: You knew someone in this room within 5 minutes of meeting that you would click.',
      'True or False: You have covered for a friend so they did not get in trouble.',
      'True or False: You would trust everyone in this lobby on a blindfolded obstacle course.'
    ]
  },
  Love: {
    truths: [],
    dares: [
      'Give a heartfelt 10-second compliment to someone in the room.',
      'Hum your favorite romantic song for 10 seconds.',
      'Describe your ideal weekend hangout in 1 sentence.',
      'Write a 4-word wholesome note for the chat.',
      'Say 3 things you appreciate about someone in this call.'
    ],
    tf: [
      'True or False: You believe in love at first sight.',
      'True or False: You still remember your very first crush clearly.',
      'True or False: Small thoughtful notes beat expensive gifts.',
      'True or False: You overthink texts from someone you like.',
      'True or False: You have re-read old sweet messages just to smile.'
    ]
  },
  'Deep and Personal': {
    truths: [],
    dares: [
      'Share one honest goal you want to achieve in the next 6 months.',
      'Name one fear you overcame this year in 1 sentence.',
      'Thank someone in the room sincerely for a moment they helped you.',
      'Say one habit you are proud of building.',
      'Answer the next question with zero hesitation in under 5 seconds.'
    ],
    tf: [
      'True or False: You have changed a core opinion completely over the last 2 years.',
      'True or False: Failure teaches you faster than easy wins.',
      'True or False: You find it easy to say "no" without guilt.',
      'True or False: You would rather know a painful truth than a comforting lie.',
      'True or False: One honest conversation can fix almost any misunderstanding.'
    ]
  },
  'Couples & Romance': {
    truths: [],
    dares: [],
    tf: [
      'True or False: Late-night drives beat fancy restaurant dates.',
      'True or False: You notice someone’s smile before anything else.',
      'True or False: Matching outfits on a date is cute, not cringe.',
      'True or False: Surprise handwritten letters still melt your heart.',
      'True or False: Honest communication is the #1 green flag.'
    ]
  },
  Creative: {
    truths: [
      'What creative hobby or skill do you secretly wish you mastered overnight?',
      'Which fictional world would you live in and why?',
      'What is the wildest idea you had at 2 AM?',
      'If you directed a movie about your life, what would its title be?',
      'What song lyric best describes your mood today?'
    ],
    dares: [],
    tf: [
      'True or False: You have started a creative project and left it 90% unfinished.',
      'True or False: You doodle or sketch when bored.',
      'True or False: You could improvise a 15-second rap right now.',
      'True or False: You prefer making things yourself over buying ready-made.',
      'True or False: Music changes your mood instantly.'
    ]
  },
  'Social Media': {
    truths: [
      'What is the most random rabbit hole your feed ever sent you down?',
      'Have you ever archived a post within 10 minutes of uploading it?',
      'Who is the most unexpected account you follow?',
      'How many hours of screen time did you hit yesterday?',
      'What trend did you secretly try when nobody was looking?'
    ],
    dares: [],
    tf: [
      'True or False: You have deleted a comment right after typing it.',
      'True or False: You check your phone within 2 minutes of waking up.',
      'True or False: You have lurked on someone’s old photos and almost liked one by accident.',
      'True or False: You mute group chats more often than you admit.',
      'True or False: You prefer memes over long captions.'
    ]
  },
  Performance: {
    truths: [
      'Have you ever nailed a presentation or performance with zero preparation?',
      'What is the funniest stage or camera fail you ever had?',
      'Which celebrity or character impression is your best?',
      'Have you ever sung at full volume in the shower thinking nobody heard?',
      'What talent can you pull off right now in 15 seconds?'
    ],
    dares: [],
    tf: [
      'True or False: You get more confident once the spotlight turns on.',
      'True or False: You can hold a straight face for 20 seconds while friends try to make you laugh.',
      'True or False: You have practiced a speech or comeback in front of a mirror.',
      'True or False: You secretly enjoy karaoke.',
      'True or False: You can do 10 squats or jumping jacks without getting out of breath.'
    ]
  }
};

function makeSyntheticCard(
  id: string,
  type: 'truth' | 'dare',
  category: CardCategory,
  description: string,
  level: number,
  q: number,
  isRapid: boolean
): CardItem {
  return {
    id,
    type,
    category,
    description,
    difficulty: q === 5 ? 'Hard' : q >= 3 ? 'Medium' : 'Easy',
    suitableModes: ['classic', 'couple', 'squad', '1v1', 'mystery', 'quick'],
    estimatedTime: isRapid ? 25 : 40 + q * 5,
    xpReward: (type === 'dare' ? 30 : 20) + q * 5,
    minLevel: level,
    levelNumber: level,
    questionNumber: q,
    isBoss: false
  };
}

function getStrictPool(
  choice: 'truth' | 'dare',
  allowedCategories: CardCategory[],
  isRapid: boolean,
  level: number,
  q: number
): CardItem[] {
  const baseList = choice === 'truth' ? TRUTH_CARDS : DARE_CARDS;
  const activeCats: CardCategory[] = allowedCategories.length > 0 ? allowedCategories : ['Funny', 'Friendship'];

  // Strictly match ONLY the chosen categories
  let filtered = baseList.filter(c => activeCats.includes(c.category));

  if (isRapid) {
    const rapidMatches = filtered.filter(c => c.suitableModes.includes('quick'));
    if (rapidMatches.length > 0) {
      filtered = rapidMatches;
    }
  }

  // Append synthetic strictly-categorized prompts for any chosen category lacking base cards
  for (const cat of activeCats) {
    const extras = choice === 'truth' ? EXTRA_CATEGORY_CARDS[cat]?.truths : EXTRA_CATEGORY_CARDS[cat]?.dares;
    if (extras && extras.length > 0) {
      extras.forEach((desc, idx) => {
        filtered.push(makeSyntheticCard(`cat-${choice}-${cat}-${idx}-l${level}-q${q}`, choice, cat, desc, level, q, isRapid));
      });
    }
  }

  return filtered;
}

// Generates 5 distinct Truths and 5 distinct Dares per level, strictly filtered by categories & rapid mode
export function getLevelQuestionPairs(
  level: number,
  allowedCategories?: CardCategory[],
  isRapid: boolean = false
): LevelQuestionPair[] {
  const safeLevel = Math.max(1, Math.round(level));
  const dailySeed = getDailySeed();
  const activeCats: CardCategory[] =
    allowedCategories && allowedCategories.length > 0
      ? allowedCategories
      : ['Funny', 'Friendship', 'Performance', 'Creative'];

  const pairs: LevelQuestionPair[] = [];

  for (let q = 1; q <= 5; q++) {
    const truthPool = getStrictPool('truth', activeCats, isRapid, safeLevel, q);
    const darePool = getStrictPool('dare', activeCats, isRapid, safeLevel, q);

    const tSource = truthPool.length > 0 ? truthPool : TRUTH_CARDS;
    const dSource = darePool.length > 0 ? darePool : DARE_CARDS;

    const truthIdx = ((safeLevel - 1) * 5 + (q - 1) + dailySeed.dayOfYear) % tSource.length;
    const dareIdx = ((safeLevel - 1) * 5 + (q - 1) + dailySeed.dayOfYear) % dSource.length;

    const baseTruth = tSource[truthIdx];
    const baseDare = dSource[dareIdx];

    pairs.push({
      questionNumber: q,
      truth: {
        ...baseTruth,
        id: `lvl-${safeLevel}-q${q}-truth-${baseTruth.id}`,
        levelNumber: safeLevel,
        questionNumber: q,
        estimatedTime: isRapid ? 25 : baseTruth.estimatedTime,
        xpReward: 20 + q * 5
      },
      dare: {
        ...baseDare,
        id: `lvl-${safeLevel}-q${q}-dare-${baseDare.id}`,
        levelNumber: safeLevel,
        questionNumber: q,
        estimatedTime: isRapid ? 30 : baseDare.estimatedTime,
        xpReward: 30 + q * 5
      }
    });
  }

  return pairs;
}

export function getCardForLevel(
  level: number,
  questionNumber: number,
  choice: 'truth' | 'dare' | 'tf',
  allowedCategories?: CardCategory[],
  isRapid: boolean = false,
  usedCardIds: string[] = []
): CardItem {
  const activeCats: CardCategory[] =
    allowedCategories && allowedCategories.length > 0
      ? allowedCategories
      : ['Funny', 'Friendship', 'Performance', 'Creative'];

  if (choice === 'tf') {
    const safeLevel = Math.max(1, Math.round(level));
    const tfCards: CardItem[] = [];
    activeCats.forEach((cat) => {
      const list = EXTRA_CATEGORY_CARDS[cat]?.tf || [];
      list.forEach((text, idx) => {
        tfCards.push(
          makeSyntheticCard(
            `lvl-${safeLevel}-q${questionNumber}-tf-${cat}-${idx}`,
            'truth',
            cat,
            text,
            safeLevel,
            questionNumber,
            isRapid
          )
        );
      });
    });
    const unused = tfCards.filter(c => !usedCardIds.includes(c.id));
    const pickFrom = unused.length > 0 ? unused : tfCards;
    const idx = ((safeLevel - 1) * 5 + (questionNumber - 1)) % Math.max(1, pickFrom.length);
    return pickFrom[idx] || makeSyntheticCard(`lvl-${safeLevel}-q${questionNumber}-tf-fallback`, 'truth', activeCats[0], 'True or False: You would repeat today all over again.', safeLevel, questionNumber, isRapid);
  }

  const pairs = getLevelQuestionPairs(level, activeCats, isRapid);
  const qIdx = Math.max(1, Math.min(5, questionNumber)) - 1;
  const pair = pairs[qIdx] || pairs[0];
  return choice === 'truth' ? pair.truth : pair.dare;
}
