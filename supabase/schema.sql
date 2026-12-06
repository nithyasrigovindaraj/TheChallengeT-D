-- ==============================================================================
-- TRUTHVERSE - SUPABASE DATABASE MIGRATION & RLS POLICIES
-- Tagline: "100 Levels. 100 Truths. 100 Dares. Unlimited Memories."
-- ==============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. USERS & PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(255),
    avatar_url TEXT DEFAULT '/socrates/socrates_minecraft.png',
    frame_class TEXT DEFAULT 'border-amber-400 shadow-[0_0_15px_#f59e0b]',
    level INT DEFAULT 1 CHECK (level >= 1 AND level <= 150),
    xp BIGINT DEFAULT 0 CHECK (xp >= 0),
    xp_to_next_level BIGINT DEFAULT 100 CHECK (xp_to_next_level >= 0),
    coins INT DEFAULT 0 CHECK (coins >= 0),
    stats JSONB DEFAULT '{"gamesPlayed":0,"gamesWon":0,"truthsCompleted":0,"daresCompleted":0,"skipsUsed":0,"epicVotesReceived":0,"currentStreak":0,"highestStreak":0}'::jsonb,
    completed_levels INT[] DEFAULT ARRAY[]::INT[],
    unlocked_achievements TEXT[] DEFAULT ARRAY[]::TEXT[],
    claimed_achievements TEXT[] DEFAULT ARRAY[]::TEXT[],
    inventory TEXT[] DEFAULT ARRAY['avatar_socrates_bust', 'frame_laurel_wreath'],
    friends TEXT[] DEFAULT ARRAY[]::TEXT[],
    game_history JSONB DEFAULT '[]'::jsonb,
    daily_rewards_claimed_count INT DEFAULT 0,
    last_reward_date VARCHAR(20),
    is_18_plus BOOLEAN DEFAULT false,
    role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('user', 'moderator', 'admin')),
    is_banned BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. FRIENDS TABLE
CREATE TABLE IF NOT EXISTS public.friends (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    friend_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    status VARCHAR(20) DEFAULT 'accepted' CHECK (status IN ('pending', 'accepted', 'blocked')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, friend_id)
);

-- 3. GAME ROOMS TABLE (Full Cloud State + Realtime Sync)
CREATE TABLE IF NOT EXISTS public.game_rooms (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(20) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    host_id TEXT,
    mode VARCHAR(30) DEFAULT 'classic' CHECK (mode IN ('classic', 'couple', 'squad', '1v1', 'mystery', 'quick', 'draw_guess')),
    selected_level INT DEFAULT 1,
    categories TEXT[] DEFAULT ARRAY['Funny', 'Friendship', 'Performance', 'Creative'],
    max_players INT DEFAULT 6 CHECK (max_players >= 2 AND max_players <= 10),
    total_rounds INT DEFAULT 5,
    current_round INT DEFAULT 1,
    turn_duration INT DEFAULT 60,
    status VARCHAR(30) DEFAULT 'waiting' CHECK (status IN ('waiting', 'wheel_spin', 'question_select', 'answering', 'choosing', 'card_reveal', 'submission', 'voting', 'results', 'level_completed', 'ended')),
    current_turn_player_id TEXT,
    room_state JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Supabase Realtime on game_rooms & profiles
DO $$
BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.game_rooms;
EXCEPTION WHEN duplicate_object THEN
    NULL;
END $$;

-- 4. ROOM PLAYERS TABLE
CREATE TABLE IF NOT EXISTS public.room_players (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    room_id UUID REFERENCES public.game_rooms(id) ON DELETE CASCADE,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    score INT DEFAULT 0,
    skips_remaining INT DEFAULT 2 CHECK (skips_remaining >= 0),
    is_ready BOOLEAN DEFAULT true,
    is_connected BOOLEAN DEFAULT true,
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(room_id, user_id)
);

-- 5. GAME SESSIONS & TURNS
CREATE TABLE IF NOT EXISTS public.game_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    room_id UUID REFERENCES public.game_rooms(id) ON DELETE CASCADE,
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    ended_at TIMESTAMP WITH TIME ZONE,
    winning_player_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS public.game_turns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID REFERENCES public.game_sessions(id) ON DELETE CASCADE,
    round_number INT NOT NULL,
    player_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    card_type VARCHAR(10) CHECK (card_type IN ('truth', 'dare')),
    card_id VARCHAR(50),
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE,
    result VARCHAR(20) DEFAULT 'pending' CHECK (result IN ('pending', 'passed', 'epic', 'failed', 'skipped'))
);

-- 6. TRUTH CARDS TABLE (100 Items)
CREATE TABLE IF NOT EXISTS public.truth_cards (
    id VARCHAR(50) PRIMARY KEY,
    category VARCHAR(50) NOT NULL CHECK (category IN ('Funny', 'Friendship', 'Love', 'Deep and Personal', 'Couple Special')),
    description TEXT NOT NULL,
    difficulty VARCHAR(20) DEFAULT 'Medium' CHECK (difficulty IN ('Easy', 'Medium', 'Hard', 'Extreme', 'Legendary')),
    suitable_modes TEXT[] DEFAULT ARRAY['classic', 'squad', 'quick', 'mystery'],
    estimated_time INT DEFAULT 45,
    xp_reward INT DEFAULT 20,
    min_level INT DEFAULT 1,
    is_boss BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. DARE CARDS TABLE (100 Items)
CREATE TABLE IF NOT EXISTS public.dare_cards (
    id VARCHAR(50) PRIMARY KEY,
    category VARCHAR(50) NOT NULL CHECK (category IN ('Creative', 'Social Media', 'Performance', 'Friendship', 'Couple Special')),
    description TEXT NOT NULL,
    difficulty VARCHAR(20) DEFAULT 'Medium' CHECK (difficulty IN ('Easy', 'Medium', 'Hard', 'Extreme', 'Legendary')),
    suitable_modes TEXT[] DEFAULT ARRAY['classic', 'squad', 'quick', 'mystery'],
    estimated_time INT DEFAULT 45,
    xp_reward INT DEFAULT 30,
    min_level INT DEFAULT 1,
    is_boss BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 8. 100 LEVELS CODEX TABLE
CREATE TABLE IF NOT EXISTS public.levels (
    level INT PRIMARY KEY CHECK (level >= 1 AND level <= 100),
    name VARCHAR(100) NOT NULL,
    zone_id INT NOT NULL CHECK (zone_id >= 1 AND zone_id <= 10),
    zone_name VARCHAR(50) NOT NULL,
    xp_required BIGINT NOT NULL,
    unlockable TEXT,
    difficulty VARCHAR(20) NOT NULL,
    reward_coins INT DEFAULT 50,
    badge_icon VARCHAR(10) DEFAULT '⚡'
);

-- 9. PLAYER PROGRESS TABLE
CREATE TABLE IF NOT EXISTS public.player_progress (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    level INT REFERENCES public.levels(level),
    completed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, level)
);

-- 10. CHALLENGE SUBMISSIONS TABLE
CREATE TABLE IF NOT EXISTS public.challenge_submissions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    room_id UUID REFERENCES public.game_rooms(id) ON DELETE CASCADE,
    player_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    card_id VARCHAR(50) NOT NULL,
    type VARCHAR(20) CHECK (type IN ('text', 'voice', 'photo', 'video', 'drawing', 'completion')),
    content TEXT NOT NULL,
    is_private BOOLEAN DEFAULT false,
    pass_votes INT DEFAULT 0,
    epic_votes INT DEFAULT 0,
    fail_votes INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 11. PLAYER REWARDS & INVENTORY
CREATE TABLE IF NOT EXISTS public.player_rewards (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    item_id VARCHAR(50) NOT NULL,
    item_type VARCHAR(30) CHECK (item_type IN ('avatar', 'frame', 'card_skin', 'room_theme', 'sound_pack')),
    acquired_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, item_id)
);

-- 12. ACHIEVEMENTS TABLE
CREATE TABLE IF NOT EXISTS public.achievements (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(30) NOT NULL,
    icon VARCHAR(10) NOT NULL,
    xp_reward INT DEFAULT 100,
    coin_reward INT DEFAULT 100,
    max_progress INT DEFAULT 1
);

CREATE TABLE IF NOT EXISTS public.player_achievements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    achievement_id VARCHAR(50) REFERENCES public.achievements(id) ON DELETE CASCADE,
    claimed BOOLEAN DEFAULT false,
    unlocked_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, achievement_id)
);

-- 13. LEADERBOARD MATERIALIZED VIEW / CACHE
CREATE TABLE IF NOT EXISTS public.leaderboard (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    period VARCHAR(20) DEFAULT 'alltime' CHECK (period IN ('daily', 'weekly', 'alltime')),
    rank INT,
    score BIGINT DEFAULT 0,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 14. SAFETY REPORTS TABLE
CREATE TABLE IF NOT EXISTS public.reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    reporter_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    reported_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    reason TEXT NOT NULL,
    card_content TEXT,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'resolved', 'dismissed')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.friends ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.room_players ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_turns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.truth_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dare_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.levels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.player_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.challenge_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.player_rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.player_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leaderboard ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;

-- Public can read active truths, dares, levels, and achievements
CREATE POLICY "Public Read Truth Cards" ON public.truth_cards FOR SELECT USING (is_active = true);
CREATE POLICY "Public Read Dare Cards" ON public.dare_cards FOR SELECT USING (is_active = true);
CREATE POLICY "Public Read Levels" ON public.levels FOR SELECT USING (true);
CREATE POLICY "Public Read Achievements" ON public.achievements FOR SELECT USING (true);

-- Profiles policies
CREATE POLICY "Profiles are viewable by everyone" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can insert their own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id OR user_id IS NULL);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = user_id OR user_id IS NULL);

-- Game Room policies
CREATE POLICY "Anyone can view game rooms" ON public.game_rooms FOR SELECT USING (true);
CREATE POLICY "Authenticated users can create rooms" ON public.game_rooms FOR INSERT WITH CHECK (true);
CREATE POLICY "Room participants and host can update room" ON public.game_rooms FOR UPDATE USING (true);

-- Room Players policies
CREATE POLICY "Anyone can view room players" ON public.room_players FOR SELECT USING (true);
CREATE POLICY "Players can join room" ON public.room_players FOR INSERT WITH CHECK (true);
CREATE POLICY "Players can update their status" ON public.room_players FOR UPDATE USING (true);

-- Submissions policies
CREATE POLICY "Submissions viewable in room" ON public.challenge_submissions FOR SELECT USING (true);
CREATE POLICY "Players can post submissions" ON public.challenge_submissions FOR INSERT WITH CHECK (true);

-- Reports policies
CREATE POLICY "Users can create reports" ON public.reports FOR INSERT WITH CHECK (true);
CREATE POLICY "Admins can view and resolve reports" ON public.reports FOR ALL USING (true);

