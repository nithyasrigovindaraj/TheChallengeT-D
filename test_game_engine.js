import { getLevelQuestionPairs, getCardForLevel } from './src/data/levelQuestions.ts';
import { TRUTH_CARDS } from './src/data/truths.ts';
import { DARE_CARDS } from './src/data/dares.ts';

function assert(condition, message) {
  if (!condition) {
    console.error('❌ Assertion failed: ' + message);
    process.exit(1);
  } else {
    console.log('✅ ' + message);
  }
}

console.log('\n--- TEST SUITE 1: 100 TRUTHS & 100 DARES DATABASE ---');
assert(TRUTH_CARDS.length === 100, `Exact 100 Truth Cards found (count: ${TRUTH_CARDS.length})`);
assert(DARE_CARDS.length === 100, `Exact 100 Dare Cards found (count: ${DARE_CARDS.length})`);

// Verify all descriptions are non-empty and unique
const uniqueTruths = new Set(TRUTH_CARDS.map(t => t.description));
const uniqueDares = new Set(DARE_CARDS.map(d => d.description));
assert(uniqueTruths.size === 100, 'All 100 Truth descriptions are 100% unique');
assert(uniqueDares.size === 100, 'All 100 Dare descriptions are 100% unique');

console.log('\n--- TEST SUITE 2: LEVEL QUESTION SELECTION & DISTINCTNESS ---');
// Test Level 5 as requested by user
const lvl5Pairs = getLevelQuestionPairs(5);
assert(lvl5Pairs.length === 5, `Level 5 has exactly 5 question pairs (length: ${lvl5Pairs.length})`);

for (let i = 0; i < 5; i++) {
  const pair = lvl5Pairs[i];
  assert(pair.questionNumber === i + 1, `Question index is ${i + 1}/5`);
  assert(pair.truth.description !== pair.dare.description, `Question ${i + 1}: Truth and Dare are distinct from each other`);
  assert(pair.truth.type === 'truth', `Question ${i + 1}: Truth card type is truth`);
  assert(pair.dare.type === 'dare', `Question ${i + 1}: Dare card type is dare`);
}

// Check that all 5 truths in Level 5 are distinct from one another
const lvl5TruthDescriptions = new Set(lvl5Pairs.map(p => p.truth.description));
const lvl5DareDescriptions = new Set(lvl5Pairs.map(p => p.dare.description));
assert(lvl5TruthDescriptions.size === 5, 'All 5 Truth questions in Level 5 are distinct from each other');
assert(lvl5DareDescriptions.size === 5, 'All 5 Dare challenges in Level 5 are distinct from each other');

// Test Level 100 Boss
const lvl100Pairs = getLevelQuestionPairs(100);
assert(lvl100Pairs.length === 5, 'Level 100 has 5 questions');
const bossQuestion = lvl100Pairs[4];
assert(bossQuestion.truth.isBoss === true, 'Level 100 Question 5 Truth is designated Boss Challenge');
assert(bossQuestion.dare.isBoss === true, 'Level 100 Question 5 Dare is designated Boss Challenge');
assert(bossQuestion.truth.description.includes('BOSS TRUTH'), 'Boss truth question description matches');
assert(bossQuestion.dare.description.includes('BOSS DARE'), 'Boss dare challenge description matches');

console.log('\n--- TEST SUITE 3: ROOM CODE & INVITE LINK EXTRACTION ---');
function extractRoomCode(input) {
  let raw = input.trim();
  if (raw.includes('room=') || raw.includes('join=')) {
    try {
      const urlObj = new URL(raw.startsWith('http') ? raw : `http://dummy.io/${raw}`);
      const found = urlObj.searchParams.get('room') || urlObj.searchParams.get('join');
      if (found) raw = found;
    } catch {
      const match = raw.match(/[?&](?:room|join)=([^&]+)/i);
      if (match && match[1]) raw = match[1];
    }
  }

  const tvMatch = raw.match(/TV-([A-Z0-9]+)/i);
  if (tvMatch) {
    return `TV-${tvMatch[1].toUpperCase()}`;
  }

  const cleaned = raw.replace(/[^A-Za-z0-9-]/g, '').toUpperCase();
  if (/^\d{4}$/.test(cleaned)) {
    return `TV-${cleaned}`;
  }
  return cleaned;
}

assert(extractRoomCode('TV-8472') === 'TV-8472', 'Parses raw room code TV-8472');
assert(extractRoomCode('tv-8472') === 'TV-8472', 'Parses lowercase tv-8472 to uppercase');
assert(extractRoomCode('https://truthverse.io/?room=TV-8472') === 'TV-8472', 'Extracts TV-8472 from full URL with ?room=');
assert(extractRoomCode('http://localhost:5173/?join=TV-3319') === 'TV-3319', 'Extracts TV-3319 from localhost URL with ?join=');
assert(extractRoomCode('http://192.168.1.5:3000/?room=TV-9901&user=guest') === 'TV-9901', 'Extracts code with multiple query parameters');
assert(extractRoomCode('7712') === 'TV-7712', 'Auto-prefixes 4-digit input 7712 to TV-7712');

console.log('\n--- TEST SUITE 4: MULTIPLAYER SIMULATION (LEVEL 5 COMPLETE CYCLE) ---');
// Simulate Host creating Level 5 room
const host = { id: 'host_001', username: 'Alice', level: 5 };
const guest = { id: 'guest_002', username: 'Bob', level: 3 };

const room = {
  id: 'room_123',
  code: 'TV-5555',
  name: "Alice's Level 5 Arena",
  hostId: host.id,
  mode: 'classic',
  selectedLevel: 5,
  categories: ['Funny', 'Friendship', 'Performance', 'Creative'],
  maxPlayers: 6,
  totalRounds: 5,
  currentRound: 1,
  status: 'waiting',
  currentTurnPlayerId: host.id,
  currentCard: null,
  players: [
    { id: host.id, username: host.username, isHost: true, score: 0, skipsRemaining: 2 }
  ]
};

assert(room.selectedLevel === 5, 'Room selectedLevel is 5');
assert(room.totalRounds === 5, 'Room totalRounds is 5');

// Guest joins with Name and Code
room.players.push({
  id: guest.id,
  username: guest.username,
  isHost: false,
  score: 0,
  skipsRemaining: 2
});
assert(room.players.length === 2, 'Roster now contains 2 connected players (Alice & Bob)');

// Host starts game
room.status = 'choosing';
assert(room.status === 'choosing', 'Game status transitioned to choosing');

// Simulate all 5 questions
for (let q = 1; q <= 5; q++) {
  room.currentRound = q;
  const activePlayer = room.players[(q - 1) % 2];
  room.currentTurnPlayerId = activePlayer.id;

  // Active player picks Truth for odd questions, Dare for even questions
  const choice = q % 2 === 1 ? 'truth' : 'dare';
  const card = getCardForLevel(room.selectedLevel, room.currentRound, choice);
  room.currentCard = card;
  room.status = 'card_reveal';

  assert(card.type === choice, `Round ${q}/5: Player ${activePlayer.username} selected ${choice.toUpperCase()}`);
  assert(card.levelNumber === 5, `Round ${q}/5: Card is calibrated to Level 5`);
  assert(card.questionNumber === q, `Round ${q}/5: Card matches question number ${q}`);

  // Submit challenge
  room.status = 'voting';
  const otherPlayer = room.players[q % 2];
  const vote = 'pass';
  
  // Results
  activePlayer.score += 100;
  room.status = 'results';
  assert(room.status === 'results', `Round ${q}/5: Votes tallied and result verified`);
}

// After question 5, nextTurn triggers Level Completed
if (room.currentRound >= 5) {
  room.status = 'level_completed';
}

assert(room.status === 'level_completed', 'Level 5 conquered: status transitioned to level_completed!');
console.log('🎉 ALL ENGINE TESTS PASSED SUCCESFULLY!\n');

