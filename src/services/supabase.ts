import { createClient, SupabaseClient, RealtimeChannel } from '@supabase/supabase-js';
import { GameRoom, UserProfile, LeaderboardEntry, FriendEntry } from '../types/game';
import { saveRoomToCatalog, createFreshUser } from './storage';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
  supabaseAnonKey &&
  supabaseUrl !== 'https://your-project.supabase.co' &&
  !supabaseUrl.includes('placeholder')
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// ==============================================================================
// CLOUD AUTHENTICATION & USER PROFILE PERSISTENCE
// ==============================================================================

function mapDbRowToUserProfile(row: any): UserProfile {
  const base = createFreshUser(row.username || '', row.email || '', row.user_id || row.id);
  return {
    ...base,
    id: row.user_id || row.id,
    username: row.username || '',
    email: row.email || '',
    avatar: row.avatar_url || '/socrates/socrates_minecraft.png',
    frame: row.frame_class || base.frame,
    level: Number(row.level) || 1,
    xp: Number(row.xp) || 0,
    xpToNextLevel: Number(row.xp_to_next_level) || 100,
    coins: Number(row.coins) || 0,
    stats: row.stats || base.stats,
    completedLevels: Array.isArray(row.completed_levels) ? row.completed_levels : [],
    unlockedAchievements: Array.isArray(row.unlocked_achievements) ? row.unlocked_achievements : [],
    claimedAchievements: Array.isArray(row.claimed_achievements) ? row.claimed_achievements : [],
    inventory: Array.isArray(row.inventory) ? row.inventory : base.inventory,
    friends: Array.isArray(row.friends) ? row.friends : [],
    gameHistory: Array.isArray(row.game_history) ? row.game_history : [],
    dailyRewardsClaimedCount: Number(row.daily_rewards_claimed_count) || 0,
    lastRewardDate: row.last_reward_date || undefined,
    is18Plus: Boolean(row.is_18_plus),
    role: row.role === 'admin' ? 'admin' : 'user',
    createdAt: row.created_at || base.createdAt
  };
}

export async function signUpWithCloud(email: string, password: string, username: string) {
  if (!supabase) return { error: 'Cloud backend not configured (.env missing).' };

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { username }
    }
  });

  if (error) return { error: error.message };
  if (!data.user) return { error: 'Registration failed. Please try again.' };

  const fresh = createFreshUser(username.trim(), email.trim(), data.user.id);
  await upsertCloudProfile(fresh);
  return { user: fresh, session: data.session };
}

export async function signInWithCloud(email: string, password: string) {
  if (!supabase) return { error: 'Cloud backend not configured (.env missing).' };

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: error.message };
  if (!data.user) return { error: 'Invalid credentials.' };

  const existing = await fetchCloudProfile(data.user.id);
  if (existing) return { user: existing, session: data.session };

  const metaName = (data.user.user_metadata?.username as string) || '';
  const fresh = createFreshUser(metaName, data.user.email || email, data.user.id);
  if (fresh.username) {
    await upsertCloudProfile(fresh);
  }
  return { user: fresh, session: data.session };
}

export async function signInWithGoogleCloud() {
  if (!supabase) return { error: 'Cloud backend not configured. Set VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY to use Google Sign-In.' };
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: window.location.origin
    }
  });
  if (error) return { error: error.message };
  return { ok: true };
}

export async function signOutCloud() {
  if (!supabase) return;
  await supabase.auth.signOut();
}

export async function upsertCloudProfile(profile: UserProfile): Promise<void> {
  if (!profile.username.trim()) return;
  if (!supabase) {
    // Fallback to unified app server (/api/profiles)
    if (typeof fetch !== 'undefined') {
      try {
        await fetch('/api/profiles', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ profile })
        });
      } catch {
        // ignore if pure static host without server
      }
    }
    return;
  }
  try {
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(profile.id);
    const payload: Record<string, any> = {
      username: profile.username.trim(),
      email: profile.email || null,
      avatar_url: profile.avatar,
      frame_class: profile.frame || null,
      level: profile.level,
      xp: profile.xp,
      xp_to_next_level: profile.xpToNextLevel,
      coins: profile.coins,
      stats: profile.stats,
      completed_levels: profile.completedLevels,
      unlocked_achievements: profile.unlockedAchievements,
      claimed_achievements: profile.claimedAchievements,
      inventory: profile.inventory,
      friends: profile.friends,
      game_history: profile.gameHistory || [],
      daily_rewards_claimed_count: profile.dailyRewardsClaimedCount || 0,
      last_reward_date: profile.lastRewardDate || null,
      is_18_plus: Boolean(profile.is18Plus),
      updated_at: new Date().toISOString()
    };

    if (isUuid) {
      payload.user_id = profile.id;
      await supabase.from('profiles').upsert(payload, { onConflict: 'user_id' });
    } else {
      await supabase.from('profiles').upsert(payload, { onConflict: 'username' });
    }
  } catch (err) {
    console.warn('Cloud profile sync skipped:', err);
  }
}

export async function fetchCloudProfile(userId: string): Promise<UserProfile | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    if (error || !data) return null;
    return mapDbRowToUserProfile(data);
  } catch {
    return null;
  }
}

export async function fetchCloudLeaderboard(limit: number = 50): Promise<LeaderboardEntry[]> {
  if (!supabase) {
    if (typeof fetch !== 'undefined') {
      try {
        const res = await fetch('/api/leaderboard');
        if (res.ok) {
          const data = await res.json();
          return Array.isArray(data.entries) ? data.entries : [];
        }
      } catch {
        // fallback to empty
      }
    }
    return [];
  }
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, user_id, username, avatar_url, level, xp, coins, stats')
      .order('xp', { ascending: false })
      .limit(limit);

    if (error || !data) return [];
    return data.map((row: any, index: number) => ({
      rank: index + 1,
      userId: row.user_id || row.id,
      username: row.username,
      avatar: row.avatar_url || '/socrates/socrates_minecraft.png',
      level: Number(row.level) || 1,
      xp: Number(row.xp) || 0,
      coins: Number(row.coins) || 0,
      epicVotes: Number(row.stats?.epicVotesReceived) || 0
    }));
  } catch {
    return [];
  }
}

export async function searchCloudPlayer(query: string): Promise<FriendEntry | null> {
  if (!query.trim()) return null;
  if (!supabase) {
    if (typeof fetch !== 'undefined') {
      try {
        const res = await fetch(`/api/players/search?q=${encodeURIComponent(query.trim())}`);
        if (res.ok) {
          const data = await res.json();
          return data.player || null;
        }
      } catch {
        // ignore
      }
    }
    return null;
  }
  try {
    const clean = query.trim();
    const { data, error } = await supabase
      .from('profiles')
      .select('id, user_id, username, avatar_url, level')
      .ilike('username', clean)
      .maybeSingle();

    if (error || !data) return null;
    return {
      id: data.user_id || data.id,
      username: data.username,
      avatar: data.avatar_url || '/socrates/socrates_minecraft.png',
      level: Number(data.level) || 1,
      status: 'online',
      currentActivity: 'Cloud Player'
    };
  } catch {
    return null;
  }
}

// ==============================================================================
// CLOUD GAME ROOM PERSISTENCE & REALTIME MULTIPLAYER SYNC
// ==============================================================================

export async function saveRoomToCloud(room: GameRoom): Promise<void> {
  if (!supabase) {
    if (typeof fetch !== 'undefined') {
      try {
        await fetch('/api/rooms', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ room })
        });
      } catch {
        // ignore if running pure offline
      }
    }
    return;
  }
  try {
    const code = room.code.trim().toUpperCase();
    await supabase.from('game_rooms').upsert(
      {
        code,
        name: room.name,
        host_id: room.hostId,
        mode: room.mode,
        selected_level: room.selectedLevel || 1,
        categories: room.categories,
        max_players: room.maxPlayers,
        total_rounds: room.totalRounds,
        current_round: room.currentRound,
        turn_duration: room.turnDuration,
        status: room.status,
        current_turn_player_id: room.currentTurnPlayerId,
        room_state: room,
        updated_at: new Date().toISOString()
      },
      { onConflict: 'code' }
    );
  } catch (err) {
    console.warn('Cloud room save error:', err);
  }
}

export async function fetchRoomFromCloud(code: string): Promise<GameRoom | null> {
  const cleanCode = code.trim().toUpperCase();
  if (!supabase) {
    if (typeof fetch !== 'undefined') {
      try {
        const res = await fetch(`/api/rooms/${encodeURIComponent(cleanCode)}`);
        if (res.ok) {
          const data = await res.json();
          return (data.room as GameRoom) || null;
        }
      } catch {
        // ignore
      }
    }
    return null;
  }
  try {
    const { data, error } = await supabase
      .from('game_rooms')
      .select('room_state')
      .eq('code', cleanCode)
      .maybeSingle();

    if (error || !data?.room_state) return null;
    return data.room_state as GameRoom;
  } catch (err) {
    console.warn('Cloud room fetch error:', err);
    return null;
  }
}

type SyncCallback = (room: GameRoom) => void;

class RealtimeRoomSync {
  private channelName: string = 'truthverse_realtime_broadcast';
  private broadcastChannel: BroadcastChannel | null = null;
  private supabaseChannel: RealtimeChannel | null = null;
  private listeners: Set<SyncCallback> = new Set();

  constructor() {
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      try {
        this.broadcastChannel = new BroadcastChannel(this.channelName);
        this.broadcastChannel.onmessage = (event) => {
          if (event.data?.type === 'ROOM_SYNC' && event.data?.room) {
            this.notify(event.data.room);
          }
        };
      } catch (e) {
        console.warn('BroadcastChannel error, using storage fallback', e);
      }
    }

    if (typeof window !== 'undefined') {
      window.addEventListener('storage', (e) => {
        if (e.key === 'truthverse_active_room_sync' && e.newValue) {
          try {
            const parsed = JSON.parse(e.newValue);
            this.notify(parsed);
          } catch {
            // ignore
          }
        }
      });
    }
  }

  public subscribeToRoom(roomCode: string, onUpdate: SyncCallback) {
    this.listeners.add(onUpdate);
    const cleanCode = roomCode.trim().toUpperCase();
    let pollTimer: ReturnType<typeof setInterval> | null = null;
    let lastSerialized = '';

    // Listen to Supabase Realtime broadcast AND Postgres table updates if configured
    if (supabase) {
      if (this.supabaseChannel) {
        supabase.removeChannel(this.supabaseChannel);
      }
      this.supabaseChannel = supabase
        .channel(`room_${cleanCode}`)
        .on('broadcast', { event: 'room_state' }, ({ payload }) => {
          if (payload?.room) {
            this.notify(payload.room);
          }
        })
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'game_rooms',
            filter: `code=eq.${cleanCode}`
          },
          (payload: any) => {
            if (payload.new?.room_state) {
              this.notify(payload.new.room_state as GameRoom);
            }
          }
        )
        .subscribe();
    } else if (typeof window !== 'undefined') {
      // Unified single-server polling sync (works cross-device on Render/Railway/VPS without Supabase)
      pollTimer = setInterval(async () => {
        const remote = await fetchRoomFromCloud(cleanCode);
        if (remote) {
          const serialized = JSON.stringify(remote);
          if (serialized !== lastSerialized) {
            lastSerialized = serialized;
            this.notify(remote);
          }
        }
      }, 2000);
    }

    return () => {
      this.listeners.delete(onUpdate);
      if (pollTimer) clearInterval(pollTimer);
      if (supabase && this.supabaseChannel) {
        supabase.removeChannel(this.supabaseChannel);
        this.supabaseChannel = null;
      }
    };
  }

  public broadcastRoomUpdate(room: GameRoom) {
    // 1. Save to local storage cache
    saveRoomToCatalog(room);

    // 2. Notify local subscribers
    this.notify(room);

    // 3. Broadcast to other tabs / windows on this device
    if (this.broadcastChannel) {
      try {
        this.broadcastChannel.postMessage({ type: 'ROOM_SYNC', room });
      } catch {
        // fallback
      }
    }
    try {
      localStorage.setItem('truthverse_active_room_sync', JSON.stringify(room));
    } catch {
      // ignore
    }

    // 4. Persist to Cloud (Supabase OR Unified Server /api/rooms)
    void saveRoomToCloud(room);
    if (supabase && this.supabaseChannel) {
      this.supabaseChannel.send({
        type: 'broadcast',
        event: 'room_state',
        payload: { room }
      });
    }
  }

  private notify(room: GameRoom) {
    this.listeners.forEach(cb => {
      try {
        cb(room);
      } catch (err) {
        console.error('Error notifying room sync listener', err);
      }
    });
  }
}

export const realtimeSync = new RealtimeRoomSync();
