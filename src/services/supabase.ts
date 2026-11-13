import { createClient, SupabaseClient, RealtimeChannel } from '@supabase/supabase-js';
import { GameRoom } from '../types/game';
import { saveRoomToCatalog } from './storage';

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

// Multi-tab BroadcastChannel fallback for instant offline/local multi-client testing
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

    // If Supabase is active, listen to Supabase Realtime broadcast channel
    if (supabase) {
      if (this.supabaseChannel) {
        supabase.removeChannel(this.supabaseChannel);
      }
      this.supabaseChannel = supabase
        .channel(`room_${roomCode}`)
        .on('broadcast', { event: 'room_state' }, ({ payload }) => {
          if (payload?.room) {
            this.notify(payload.room);
          }
        })
        .subscribe();
    }

    return () => {
      this.listeners.delete(onUpdate);
      if (supabase && this.supabaseChannel) {
        supabase.removeChannel(this.supabaseChannel);
        this.supabaseChannel = null;
      }
    };
  }

  public broadcastRoomUpdate(room: GameRoom) {
    // 1. Save to local storage catalog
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

    // 4. Broadcast to Supabase Realtime cloud if connected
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

