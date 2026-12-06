import fs from 'node:fs';
import path from 'node:path';
import { evaluateDareImageOnServer } from './visionReferee.mjs';

const DATA_DIR = path.resolve(process.cwd(), '.data');
const STORE_FILE = path.join(DATA_DIR, 'store.json');

function loadStore() {
  try {
    if (fs.existsSync(STORE_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(STORE_FILE, 'utf8'));
      return {
        rooms: parsed.rooms || {},
        profiles: parsed.profiles || {}
      };
    }
  } catch {
    // start clean if store unreadable
  }
  return { rooms: {}, profiles: {} };
}

function persistStore(store) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(STORE_FILE, JSON.stringify(store), 'utf8');
  } catch {
    // ignore read-only fs errors in serverless environments
  }
}

function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 10 * 1024 * 1024) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

/**
 * Unified Node HTTP middleware handling all /api/* routes (AI Vision, Multiplayer Rooms, Profiles, Leaderboard)
 * Used by both local Vite dev server and production server.mjs.
 */
export function createUnifiedApiMiddleware(env = {}) {
  const store = loadStore();

  return async function handleApiRequest(req, res, next) {
    const reqUrl = (req.url || '').split('?')[0];
    const queryStr = (req.url || '').includes('?') ? (req.url || '').split('?')[1] : '';
    const params = new URLSearchParams(queryStr);

    if (!reqUrl.startsWith('/api/')) {
      return typeof next === 'function' ? next() : false;
    }

    try {
      // 1. Health Check
      if (req.method === 'GET' && reqUrl === '/api/health') {
        return sendJson(res, 200, {
          status: 'ok',
          roomsActive: Object.keys(store.rooms).length,
          profilesStored: Object.keys(store.profiles).length
        });
      }

      // 2. AI Dare Vision Referee
      if (req.method === 'POST' && reqUrl === '/api/evaluate-dare') {
        const body = await readJsonBody(req);
        if (!body.imageDataUrl || typeof body.imageDataUrl !== 'string') {
          return sendJson(res, 400, { error: 'Missing imageDataUrl' });
        }

        const outcome = await evaluateDareImageOnServer({
          imageDataUrl: body.imageDataUrl,
          dareDescription: String(body.dareDescription || 'Party Dare Challenge'),
          geminiKeys: [
            env.GEMINI_API_KEY || process.env.GEMINI_API_KEY || '',
            env.GEMINI_API_KEY_FALLBACK || process.env.GEMINI_API_KEY_FALLBACK || ''
          ],
          openaiKeys: [
            env.OPENAI_API_KEY || process.env.OPENAI_API_KEY || '',
            env.OPENAI_API_KEY_FALLBACK || process.env.OPENAI_API_KEY_FALLBACK || ''
          ]
        });

        if (!outcome.ok) {
          return sendJson(res, 502, { error: outcome.error });
        }
        return sendJson(res, 200, outcome.result);
      }

      // 3. Rooms API (Cross-device multiplayer without separate DB!)
      if (req.method === 'GET' && reqUrl.startsWith('/api/rooms/')) {
        const code = decodeURIComponent(reqUrl.slice('/api/rooms/'.length)).trim().toUpperCase();
        const room = store.rooms[code] || null;
        if (!room) return sendJson(res, 404, { error: 'Room not found' });
        return sendJson(res, 200, { room });
      }

      if (req.method === 'POST' && reqUrl === '/api/rooms') {
        const body = await readJsonBody(req);
        const room = body.room;
        if (!room || !room.code) {
          return sendJson(res, 400, { error: 'Missing room payload or code' });
        }
        const code = String(room.code).trim().toUpperCase();
        store.rooms[code] = { ...room, code };
        persistStore(store);
        return sendJson(res, 200, { ok: true, room: store.rooms[code] });
      }

      // 4. Profiles API (Real per-user state)
      if (req.method === 'GET' && reqUrl.startsWith('/api/profiles/')) {
        const id = decodeURIComponent(reqUrl.slice('/api/profiles/'.length)).trim();
        const profile = store.profiles[id] || null;
        if (!profile) return sendJson(res, 404, { error: 'Profile not found' });
        return sendJson(res, 200, { profile });
      }

      if (req.method === 'POST' && reqUrl === '/api/profiles') {
        const body = await readJsonBody(req);
        const profile = body.profile;
        if (!profile || !profile.id || !String(profile.username || '').trim()) {
          return sendJson(res, 400, { error: 'Missing profile id or username' });
        }
        store.profiles[profile.id] = profile;
        persistStore(store);
        return sendJson(res, 200, { ok: true, profile });
      }

      // 5. Real Leaderboard & Player Search
      if (req.method === 'GET' && reqUrl === '/api/leaderboard') {
        const entries = Object.values(store.profiles)
          .filter((p) => p && String(p.username || '').trim())
          .sort((a, b) => (Number(b.xp) || 0) - (Number(a.xp) || 0))
          .slice(0, 50)
          .map((p, idx) => ({
            rank: idx + 1,
            userId: p.id,
            username: p.username,
            avatar: p.avatar || '/socrates/socrates_minecraft.png',
            level: Number(p.level) || 1,
            xp: Number(p.xp) || 0,
            coins: Number(p.coins) || 0,
            epicVotes: Number(p.stats?.epicVotesReceived) || 0
          }));
        return sendJson(res, 200, { entries });
      }

      if (req.method === 'GET' && reqUrl === '/api/players/search') {
        const q = (params.get('q') || '').trim().toLowerCase();
        if (!q) return sendJson(res, 200, { player: null });
        const found = Object.values(store.profiles).find(
          (p) => p && String(p.username || '').trim().toLowerCase() === q
        );
        if (!found) return sendJson(res, 200, { player: null });
        return sendJson(res, 200, {
          player: {
            id: found.id,
            username: found.username,
            avatar: found.avatar || '/socrates/socrates_minecraft.png',
            level: Number(found.level) || 1,
            status: 'online',
            currentActivity: 'Registered Player'
          }
        });
      }

      return sendJson(res, 404, { error: 'Unknown API endpoint' });
    } catch (err) {
      return sendJson(res, 500, { error: err?.message || 'Internal server error' });
    }
  };
}

