# ⚡ TRUTHVERSE

> **"100 Levels. 100 Truths. 100 Dares. Unlimited Memories."**

Welcome to **TRUTHVERSE**, the ultimate multiplayer social party gaming platform. Engineered as a responsive, real-time, cyberpunk-aesthetic experience designed to bring friends, partners, and squads together for unforgettable social interactions.

---

## 🎮 Key Capabilities & Architecture

- **Visual Brand & Cyber Identity**: Premium dark navy (`#070913`) and obsidian palette with neon purple (`#a855f7`), cyan (`#06b6d4`), and electric pink (`#ec4899`) gradients, glassmorphism cards, glowing interactive buttons, and animated canvas background particles.
- **Multiplayer Room System**: Real-time room creation with 6-character room codes (e.g. `TV-8472`), shareable invite links, player avatars, connection indicators, and turn state synchronization powered by **Supabase Realtime** with automatic offline multi-tab broadcast sync.
- **Live Video Calling**: Integrated **LiveKit** client with dynamic participant grid, camera on/off, microphone mute/unmute, audio-only mode, and native in-browser WebCam fallback.
- **6 Signature Game Modes**:
  1. *Classic Mode*: Turn-based Truth or Dare.
  2. *Couple Mode (18+)*: Intimate romance, first kiss memories, partner appreciation, and mutual consent verification.
  3. *Squad Mode*: Collaborative group challenges, team missions, and synchronized room voting.
  4. *One-vs-One Battle*: Dual simultaneous face-offs where spectators crown the victor.
  5. *Mystery Mode*: Chaos modifiers, surprise rules, and double XP multipliers.
  6. *Quick Play*: High-speed 5-round blitz with 30-second timers.
- **100 Progressive Levels across 10 Zones**:
  - Zones 1–10: *Newbie Zone*, *Fun Factory*, *Friendship Zone*, *Memory Lane*, *Connection Zone*, *Mystery Mode*, *Creative Chaos*, *Challenge Arena*, *Couple & Bond*, and *Legendary Zone*.
  - Level 100 Final Boss Challenge unlocking the **Ultimate Truthverse Champion** crown and 5,000 bonus coins.
- **Database of 100 Truths & 100 Dares**:
  - Exactly 100 Truth questions (Funny, Friendship, Love, Deep and Personal, Couple Special).
  - Exactly 100 Dare challenges (Creative, Social Media, Performance, Friendship, Couple Special).
  - Exhaustion tracking ensures no card repeats within a match session.
- **Dedicated Challenge Submission Interface (No Chat Box)**:
  - *Truth*: Private text field, audio voice recorder with live waveform and playback, visibility toggle (Keep Private vs Broadcast to Room).
  - *Dare*: Interactive Neon Cyber Drawing Canvas, photo upload, video upload, voice recording, and live camera completion confirmation.
  - *Voting*: Real-time Pass, Epic! (+Bonus XP), and Fail voting tallies.
- **Game Safety & Consent Rules**:
  - 2 free skips per player per game.
  - Uncomfortable challenges can be passed without penalty.
  - 18+ verification gate for Couple Mode.
  - Integrated in-game safety reporting and moderation desk.
- **Rewards, Shop & Leaderboards**:
  - Web Audio Synthesizer for tactile cyber clicks, chimes, countdown ticks, and fanfares.
  - Daily Challenge with countdown timers and claimable rewards.
  - Interactive Physics-based Spin the Chaos Wheel with celebratory confetti.
  - Holographic Mystery Box supply drops.
  - Cyber Shop for unlocking avatars, profile frames, card backs, room themes, and sound packs.
  - Leaderboards: Daily, Weekly, All-Time, and Friends.
- **Administrator Dashboard**:
  - Live moderation desk to inspect rooms, review user reports, ban/unban violators, manage XP config, and add, edit, disable, or delete Truth and Dare cards.

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend Core** | React 19, TypeScript, Vite |
| **Styling & UI** | Tailwind CSS 3.4, Lucide Icons, Glassmorphism, KaTeX |
| **Audio Engine** | Web Audio API Realtime Synthesizer (Zero-latency, no external MP3 dependencies) |
| **Drawing Engine** | HTML5 Canvas Neon Sketchpad with custom stroke width & color picker |
| **Video Calling** | LiveKit Client (`livekit-client`) + Browser MediaDevices fallback |
| **Realtime Sync** | Supabase Realtime Channels (`@supabase/supabase-js`) + Multi-tab BroadcastChannel |
| **Database** | PostgreSQL 16+ via Supabase with Row Level Security (RLS) policies |

---

## 📁 Project Directory Structure

```
the-game/
├── index.html                     # HTML5 shell with Google Fonts (Orbitron, Rajdhani)
├── package.json                   # Dependencies & npm scripts
├── tailwind.config.js             # Custom cyber color palettes and glow filters
├── vite.config.ts                 # Vite bundler configuration
├── supabase/
│   ├── schema.sql                 # Complete PostgreSQL schema (16 tables + RLS policies)
│   └── seed.sql                   # Database seed records (100 Levels, Achievements, Rewards)
├── src/
│   ├── types/
│   │   └── game.ts                # TypeScript interfaces (Users, Cards, Rooms, Submissions)
│   ├── data/
│   │   ├── truths.ts              # Exactly 100 Truth questions across 5 categories
│   │   ├── dares.ts               # Exactly 100 Dare challenges across 5 categories
│   │   ├── levels.ts              # Exactly 100 Levels across 10 progressive zones
│   │   ├── achievements.ts        # 18+ rich achievements and claimable reward milestones
│   │   └── shopItems.ts           # Avatars, profile frames, card backs, room themes
│   ├── services/
│   │   ├── soundEngine.ts         # Web Audio API cyber synthesizer
│   │   ├── livekit.ts             # LiveKit video calling client & webcam fallback
│   │   ├── supabase.ts            # Supabase Realtime & broadcast sync engine
│   │   └── storage.ts             # Persistent local state & mock companion data
│   ├── context/
│   │   └── GameContext.tsx        # Central React state provider & multiplayer action dispatch
│   ├── components/
│   │   ├── Navbar.tsx             # Cyber top navigation with live level/coin status
│   │   ├── Footer.tsx             # Brand footer with safety rules & 18+ consent notice
│   │   ├── BackgroundParticles.tsx# Ambient drifting cyber glow canvas
│   │   ├── VideoGrid.tsx          # Real-time LiveKit participant video tiles & HUD controls
│   │   ├── DrawingCanvas.tsx      # Neon drawing board for dare challenge submissions
│   │   ├── ChaosWheelModal.tsx    # Physics-based canvas spinning wheel
│   │   ├── MysteryBoxModal.tsx    # Cyber chest unboxing animation
│   │   ├── ConsentModal.tsx       # 18+ Couple Mode verification gate
│   │   └── ReportModal.tsx        # In-game safety violation reporting dialog
│   └── views/                     # 20 UI Pages
│       ├── LandingView.tsx        # 1. Landing Hero Page
│       ├── LoginView.tsx          # 2. Login, Sign Up, & 1-Click Guest Access
│       ├── OnboardingView.tsx     # 3. Avatar selection & age calibration
│       ├── DashboardView.tsx      # 4. Command Deck with Wheel, Challenge, & Modes
│       ├── ProfileView.tsx        # 5. Career stats, history, & cosmetics
│       ├── CreateRoomView.tsx     # 6. Room configuration interface
│       ├── JoinRoomView.tsx       # 7. Code input & join room keypad
│       ├── WaitingRoomView.tsx    # 8. Lobby with share link & participant status
│       ├── GameRoomView.tsx       # 9. Main stage: choosing, card reveal, submit & vote
│       ├── VideoCallView.tsx      # 10. Dedicated full-screen LiveKit video view
│       ├── TruthCardView.tsx      # 11. Truth card browser & shuffler
│       ├── DareCardView.tsx       # 12. Dare card browser & shuffler
│       ├── SubmissionView.tsx     # 13. Standalone challenge submission terminal
│       ├── ResultsView.tsx        # 14. Turn results & leaderboard standings
│       ├── LevelsView.tsx         # 15. 100 Levels progressive codex map
│       ├── LeaderboardView.tsx    # 16. Daily, Weekly, All-Time, Friends leaderboards
│       ├── AchievementsView.tsx   # 17. Badges and claimable milestone rewards
│       ├── FriendsView.tsx        # 18. Friends companion directory & invites
│       ├── SettingsView.tsx       # 19. Audio, camera, safety, & database config
│       ├── AdminView.tsx          # 20. Administrator dashboard & content manager
│       └── ShopView.tsx           # Cyber cosmetic shop
```

---

## 🚀 Quickstart & Setup Guide

### 1. Prerequisites
- **Node.js**: v18.0.0 or higher (v24.x tested)
- **npm**: v9.0.0 or higher

### 2. Install Dependencies
```bash
npm install
```

### 3. Run Locally in Development Mode
```bash
npm run dev
```
Open your browser to `http://localhost:5173`.

> **Instant Multi-Tab Testing**: You can open two different browser windows or tabs, create a room in Tab 1, and copy the room code to join from Tab 2. State, turns, submissions, and votes synchronize automatically!

### 4. Build for Production
```bash
npm run build
npm run preview
```

---

## 🗄️ Database Setup (Supabase)

1. Create a project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in your Supabase dashboard.
3. Run the script located in `supabase/schema.sql` to generate all 16 tables and RLS policies.
4. Run `supabase/seed.sql` to populate levels, achievements, and rewards.
5. Create a `.env` file in the project root:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-public-key
   
   # Optional: LiveKit Cloud Video
   VITE_LIVEKIT_URL=wss://your-livekit-server.livekit.cloud
   VITE_LIVEKIT_TOKEN=your-access-token
   ```

---

## 🛡️ Safety & Fair Play Rules

1. **Consent First**: Romantic challenges in Couple Mode strictly require 18+ mutual consent.
2. **Free Skips**: Every player receives 2 free skips per game to comfortably pass on any challenge.
3. **No Forced Contact or Danger**: Challenges explicitly prohibit dangerous stunts, forced physical contact, or harassment.
4. **Private Answers**: Truth answers are kept private by default unless the player explicitly chooses to broadcast them to the room.
5. **Immediate Moderation**: Players can report or block offenders, and room hosts can remove uncooperative players instantly.

---

## 🏆 Level 100 Final Boss Challenge

When players reach Level 100 in the **Legendary Zone**, they unlock the Final Boss Challenge:
- **Truth 100**: *Look your partner/group in the eyes for 30 seconds and deliver your most heartfelt, unfiltered declaration of why they mean the universe to you.*
- **Dare 100**: *Take your partner's hands, pledge your eternal loyalty, and conclude with a cinematic 10-second kiss to claim the Ultimate Truthverse Champion Crown.*

Conquering Level 100 awards the **Ultimate Truthverse Champion** badge, 5,000 Cyber Coins, and the Golden Sovereign Crown profile frame.

---

*Engineered with passion for social connection. TRUTHVERSE © 2026.*
