-- ==============================================================================
-- TRUTHVERSE - SUPABASE DATABASE SEED DATA
-- ==============================================================================

-- 1. SEED 10 ZONES & INITIAL 100 LEVELS
INSERT INTO public.levels (level, name, zone_id, zone_name, xp_required, unlockable, difficulty, reward_coins, badge_icon)
VALUES
(1, 'Level 1: First Spark', 1, 'Newbie Zone', 0, 'Classic & Quick Modes Unlocked', 'Easy', 50, '🌱'),
(2, 'Level 2: Icebreaker', 1, 'Newbie Zone', 100, '50 Bonus Coins', 'Easy', 60, '🌱'),
(3, 'Level 3: Warming Up', 1, 'Newbie Zone', 250, 'Custom Title Tag: Warming Up', 'Easy', 70, '🌱'),
(4, 'Level 4: Truth Seeker', 1, 'Newbie Zone', 450, '50 Bonus Coins', 'Easy', 80, '🌱'),
(5, 'Level 5: Dare Rookie', 1, 'Newbie Zone', 700, 'Avatar Skin: Neon Viper', 'Easy', 100, '🌱'),
(10, 'Level 10: Zone Novice', 1, 'Newbie Zone', 2500, 'Title: Icebreaker Master + Squad Mode', 'Easy', 200, '🌱'),
(20, 'Level 20: Factory Foreman', 2, 'Fun Factory', 7500, 'Chaos Wheel: Double XP Slice', 'Medium', 350, '🎉'),
(30, 'Level 30: Pact Master', 3, 'Friendship Zone', 14000, 'Title: Loyal Companion + 1v1 Mode', 'Medium', 500, '🤝'),
(40, 'Level 40: Archive Master', 4, 'Memory Lane', 21500, 'Room Theme: Retro Cyber Arcade', 'Medium', 650, '🎞️'),
(50, 'Level 50: Connection Anchor', 5, 'Connection Zone', 30000, 'Mystery Mode Unlocked + Free Daily Spin', 'Hard', 800, '🔮'),
(60, 'Level 60: Mystery Overlord', 6, 'Mystery Mode', 39000, 'Profile Frame: Holographic Prism', 'Hard', 1000, '🌀'),
(70, 'Level 70: Chaos Artisan', 7, 'Creative Chaos', 48500, 'Avatar Skin: Cyber Ronin', 'Hard', 1200, '🎨'),
(80, 'Level 80: Arena Champion', 8, 'Challenge Arena', 58500, 'Sound Pack: Sci-Fi Hologram', 'Extreme', 1500, '⚡'),
(90, 'Level 90: Soulmate Vanguard', 9, 'Couple & Bond', 69000, 'Card Skin: Celestial Nebula', 'Extreme', 2000, '💖'),
(100, 'Level 100: Ultimate Truthverse Champion', 10, 'Legendary Zone', 85000, 'Ultimate Truthverse Champion Trophy + Golden Crown Frame + 5,000 Coins', 'Legendary', 5000, '👑')
ON CONFLICT (level) DO NOTHING;

-- 2. SEED CORE ACHIEVEMENTS
INSERT INTO public.achievements (id, title, description, category, icon, xp_reward, coin_reward, max_progress)
VALUES
('first_step', 'First Spark', 'Complete your very first Truth or Dare challenge.', 'gameplay', '⚡', 50, 100, 1),
('truth_seeker_10', 'Truth Seeker', 'Answer 10 Truth questions truthfully.', 'gameplay', '🔮', 100, 200, 10),
('daredevil_10', 'Daredevil', 'Bravely conquer 10 Dare challenges.', 'gameplay', '🔥', 150, 250, 10),
('epic_moment', 'Crowd Pleaser', 'Receive 5 Epic rating votes from fellow players.', 'social', '🌟', 200, 300, 5),
('wheel_spinner_5', 'Chaos Gambler', 'Spin the Chaos Wheel 5 times.', 'special', '🎡', 100, 150, 5),
('mystery_master', 'Mystery Cracker', 'Unlock 3 Mystery Boxes.', 'special', '📦', 120, 180, 3),
('squad_goals', 'Squad Commander', 'Complete 5 Squad Mode group missions.', 'social', '👥', 250, 400, 5),
('romantic_flame', 'Soul Connection', 'Complete 10 Couple Mode challenges with your partner.', 'social', '💖', 200, 350, 10),
('artist_brush', 'Cyber Picasso', 'Submit 5 drawings on the Neon Sketch Canvas.', 'gameplay', '🎨', 150, 200, 5),
('voice_virtuoso', 'Vocal Dynamo', 'Submit 5 voice audio recordings.', 'gameplay', '🎙️', 150, 200, 5),
('duel_champion', 'Arena Gladiator', 'Win 3 One-vs-One Battles.', 'gameplay', '⚔️', 200, 300, 3),
('streak_3', 'Unstoppable Momentum', 'Achieve a 3-game win streak.', 'streak', '🚀', 150, 200, 3),
('level_10', 'Rising Star (Lvl 10)', 'Break through Zone 1 and achieve Level 10.', 'levels', '🥉', 300, 500, 10),
('level_50', 'Halfway to Divinity (Lvl 50)', 'Reach Level 50 in the Connection Zone.', 'levels', '🥈', 1000, 1500, 50),
('level_100_champion', 'Ultimate Truthverse Champion', 'Reach Level 100 and triumph over the Final Boss challenge!', 'levels', '👑', 5000, 5000, 100),
('coin_hoarder', 'Cyber Tycoon', 'Collect a cumulative total of 1,000 Coins.', 'special', '💰', 200, 500, 1000),
('friendly_face', 'Network Architect', 'Add 3 friends to your companion circle.', 'social', '🤝', 150, 200, 3),
('video_pioneer', 'Face to Face', 'Play a game with Live Video or Webcam enabled.', 'special', '📹', 100, 150, 1)
ON CONFLICT (id) DO NOTHING;

