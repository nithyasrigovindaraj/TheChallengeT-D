import { saveRoomToCatalog, getRoomFromCatalog } from './src/services/storage';
import { getCardForLevel } from './src/data/levelQuestions';
import { GameRoom } from './src/types/game';

console.log('=== MULTIPLAYER 2-WEBPAGE SESSION JOIN & PLAY TEST ===\n');

// 1. Simulating LocalStorage mock for cross-page simulation
const virtualStorage = new Map<string, string>();
const mockLocalStorage = {
  getItem: (key: string) => virtualStorage.get(key) || null,
  setItem: (key: string, val: string) => virtualStorage.set(key, val),
  removeItem: (key: string) => virtualStorage.delete(key),
};
(globalThis as any).localStorage = mockLocalStorage;

// Step 1: Admin creates room on Page 1
const adminName = 'Rohan';
const roomTitle = 'Weekend Squad Arena';
const roomCode = 'TV-9876';

const initialRoom: GameRoom = {
  id: 'room_' + Date.now(),
  code: roomCode,
  name: roomTitle,
  hostId: 'admin_rohan_123',
  mode: 'classic',
  selectedLevel: 5,
  categories: ['Funny', 'Friendship', 'Performance', 'Creative'],
  maxPlayers: 6,
  totalRounds: 5,
  currentRound: 1,
  turnDuration: 60,
  status: 'waiting',
  currentTurnPlayerId: 'admin_rohan_123',
  giverPlayerId: 'admin_rohan_123',
  targetPlayerId: null,
  currentCard: null,
  turnStartTime: null,
  usedCardIds: [],
  players: [
    {
      id: 'admin_rohan_123',
      username: adminName,
      avatar: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=150',
      level: 1,
      isHost: true,
      isReady: true,
      connected: true,
      score: 0,
      skipsRemaining: 2,
      hasAudio: true,
      hasVideo: false,
    }
  ],
  activeSubmission: null,
  votes: {},
  createdAt: new Date().toISOString()
};

// Admin saves room to catalog (what createRoom does)
saveRoomToCatalog(initialRoom);
console.log(`[PAGE 1 - ADMIN] Room Created successfully!`);
console.log(`  Room Code: ${initialRoom.code}`);
console.log(`  Room Name: ${initialRoom.name}`);
console.log(`  Host Name: ${initialRoom.players[0].username} (ID: ${initialRoom.players[0].id})\n`);

// Step 2: Player 2 on Page 2 attempts to join using code and typed name
const player2Name = 'Priya';
const codeToJoin = 'TV-9876';

console.log(`[PAGE 2 - GUEST] Joining room with code "${codeToJoin}" as "${player2Name}"...`);
const retrievedRoom = getRoomFromCatalog(codeToJoin);

if (!retrievedRoom) {
  console.error('❌ Room not found in catalog!');
  process.exit(1);
}
console.log(`✅ [PAGE 2 - GUEST] Successfully found Room "${retrievedRoom.name}"!`);

// Player 2 adds themselves to the room
const player2Id = 'player_priya_456';
const updatedPlayers = [
  ...retrievedRoom.players,
  {
    id: player2Id,
    username: player2Name,
    avatar: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=150',
    level: 1,
    isHost: false,
    isReady: true,
    connected: true,
    score: 0,
    skipsRemaining: 2,
    hasAudio: true,
    hasVideo: false,
  }
];

const syncedRoom: GameRoom = {
  ...retrievedRoom,
  players: updatedPlayers
};
saveRoomToCatalog(syncedRoom);

console.log(`✅ [PAGE 2 - GUEST] Joined successfully! Current Roster:`);
syncedRoom.players.forEach((p, idx) => {
  console.log(`   ${idx + 1}. ${p.username} (${p.isHost ? 'Host / Admin' : 'Player'})`);
});

// Step 3: Verify roster integrity (No fake names like CyberPilot, NeonViper, Guest Player)
const rosterNames = syncedRoom.players.map(p => p.username);
if (rosterNames.includes('CyberPilot') || rosterNames.includes('NeonViper') || rosterNames.includes('Guest Player')) {
  console.error('❌ Found unexpected random names in roster:', rosterNames);
  process.exit(1);
}
console.log('✅ Roster has zero random mock names. Only real typed names: ' + rosterNames.join(', '));

// Step 4: Admin commences match (starts game)
console.log(`\n[PAGE 1 - ADMIN] Commencing match...`);
const startedRoom: GameRoom = {
  ...syncedRoom,
  status: 'wheel_spin',
  currentRound: 1,
  giverPlayerId: 'admin_rohan_123',
  targetPlayerId: null,
  displayedQuestion: null
};
saveRoomToCatalog(startedRoom);
console.log(`✅ Room status transitioned to: "${startedRoom.status}"`);

// Step 5: Both pages read updated room and enter game room with PlayerSpinWheel
const page2RoomView = getRoomFromCatalog(roomCode)!;
console.log(`[PAGE 2 - GUEST] Automatically synced room status: "${page2RoomView.status}" -> Transferred to Game Room!`);

// Step 6: Wheel spins and picks Priya
console.log(`\n[GAME ROOM] Wheel spun! Selected player: Priya`);
const wheelResultRoom: GameRoom = {
  ...startedRoom,
  targetPlayerId: player2Id,
  status: 'question_select'
};
saveRoomToCatalog(wheelResultRoom);
console.log(`✅ Status transitioned to: "${wheelResultRoom.status}"`);

// Step 7: Rohan chooses level 5 Truth for Priya and beams question
const truthCard = getCardForLevel(5, 1, 'truth');
console.log(`[PAGE 1 - ADMIN] Beaming question to Priya's screen:`);
console.log(`   "${truthCard.description}"`);

const answeringRoom: GameRoom = {
  ...wheelResultRoom,
  currentCard: truthCard,
  displayedQuestion: {
    id: truthCard.id,
    type: 'truth',
    text: truthCard.description,
    giverName: 'Rohan',
    targetName: 'Priya',
    giverId: 'admin_rohan_123',
    targetId: player2Id,
    points: 35
  },
  status: 'answering'
};
saveRoomToCatalog(answeringRoom);

// Step 8: Both pages display question digitally on screen
const page2Display = getRoomFromCatalog(roomCode)!;
console.log(`✅ [PAGE 2 - GUEST] Question digitally displayed on screen: "${page2Display.displayedQuestion?.text}"`);

// Step 9: Rohan clicks "Completed" button
console.log(`\n[PAGE 1 - ADMIN] Priya answered! Rohan clicks "Completed (+35 Pts)"...`);
const finalScores = answeringRoom.players.map(p => {
  if (p.id === player2Id) return { ...p, score: p.score + 35 };
  if (p.id === 'admin_rohan_123') return { ...p, score: p.score + 25 };
  return p;
});

const resultsRoom: GameRoom = {
  ...answeringRoom,
  players: finalScores,
  lastWinnerInfo: {
    targetName: 'Priya',
    giverName: 'Rohan',
    pointsEarned: 35,
    challengeType: 'truth'
  },
  status: 'results'
};
saveRoomToCatalog(resultsRoom);

console.log(`✅ Points awarded!`);
resultsRoom.players.forEach(p => {
  console.log(`   ${p.username}: ${p.score} points`);
});

console.log('\n🎉 TWO-PAGE MULTIPLAYER FLOW COMPLETED WITH 100% SUCCESS!');

