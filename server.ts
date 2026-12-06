import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CRICKETDATA_BASE_URL = 'https://api.cricapi.com/v1';
const REQUEST_TIMEOUT_MS = 8500;
const MIN_FORCE_COOLDOWN_MS = 15000;

interface CacheEntry {
  expiresAt: number;
  cachedAt: string;
  lastForcedAt: number;
  payload: Record<string, unknown>;
}

const apiCache = new Map<string, CacheEntry>();

let lastQuotaInfo: {
  hitsToday?: number;
  hitsLimit?: number;
  credits?: number;
  updatedAt?: string;
} | null = null;

function isValidMatchId(raw: unknown): raw is string {
  return typeof raw === 'string' && /^[a-zA-Z0-9_-]{4,100}$/.test(raw);
}

function parseOffset(raw: unknown): number {
  const num = Number(raw);
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.min(500, Math.floor(num));
}

function classifyCricketDataFailure(reason: string): {
  status: number;
  code: string;
  message: string;
} {
  const lower = reason.toLowerCase();
  if (lower.includes('limit') || lower.includes('hits') || lower.includes('quota') || lower.includes('exceed')) {
    return {
      status: 429,
      code: 'RATE_LIMITED',
      message: reason,
    };
  }
  if (lower.includes('apikey') || lower.includes('api key') || lower.includes('invalid key') || lower.includes('auth')) {
    return {
      status: 401,
      code: 'INVALID_API_KEY',
      message: reason,
    };
  }
  if (lower.includes('plan') || lower.includes('subscription') || lower.includes('upgrade') || lower.includes('blocked')) {
    return {
      status: 403,
      code: 'PLAN_RESTRICTED',
      message: reason,
    };
  }
  return {
    status: 502,
    code: 'UPSTREAM_ERROR',
    message: reason || 'CricketData.org returned an unsuccessful response.',
  };
}

async function fetchCricketData(
  endpoint: string,
  params: Record<string, string | number>,
  ttlMs: number,
  forceRefresh: boolean
): Promise<
  | { ok: true; data: Record<string, unknown>; cached: boolean; cachedAt: string }
  | { ok: false; status: number; code: string; message: string }
> {
  const apiKey = process.env.CRICKETDATA_API_KEY?.trim();
  if (!apiKey) {
    return {
      ok: false,
      status: 503,
      code: 'MISSING_API_KEY',
      message:
        'CRICKETDATA_API_KEY is not configured on the server. Add it in AI Studio Secrets or your server environment to enable live cricket feeds.',
    };
  }

  const cacheKey = `${endpoint}:${JSON.stringify(params)}`;
  const now = Date.now();
  const existing = apiCache.get(cacheKey);

  if (existing && now < existing.expiresAt) {
    if (!forceRefresh || now - existing.lastForcedAt < MIN_FORCE_COOLDOWN_MS) {
      return {
        ok: true,
        data: existing.payload,
        cached: true,
        cachedAt: existing.cachedAt,
      };
    }
  }

  const url = new URL(`${CRICKETDATA_BASE_URL}/${endpoint}`);
  url.searchParams.set('apikey', apiKey);
  Object.entries(params).forEach(([k, v]) => {
    url.searchParams.set(k, String(v));
  });

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const upstreamRes = await fetch(url.toString(), {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });

    if (!upstreamRes.ok) {
      return {
        ok: false,
        status: upstreamRes.status === 429 ? 429 : 502,
        code: upstreamRes.status === 429 ? 'RATE_LIMITED' : 'UPSTREAM_ERROR',
        message: `CricketData.org returned HTTP ${upstreamRes.status}.`,
      };
    }

    const rawJson = (await upstreamRes.json()) as Record<string, unknown>;

    // Strip the apikey field before caching or forwarding to browser
    const { apikey: _redacted, ...sanitized } = rawJson;

    const info = sanitized.info as Record<string, unknown> | undefined;
    if (info && typeof info === 'object') {
      lastQuotaInfo = {
        hitsToday: typeof info.hitsToday === 'number' ? info.hitsToday : undefined,
        hitsLimit: typeof info.hitsLimit === 'number' ? info.hitsLimit : undefined,
        credits: typeof info.credits === 'number' ? info.credits : undefined,
        updatedAt: new Date().toISOString(),
      };
    }

    if (sanitized.status !== 'success') {
      const reason =
        typeof sanitized.reason === 'string'
          ? sanitized.reason
          : typeof sanitized.message === 'string'
          ? sanitized.message
          : 'Unable to fetch data from CricketData.org.';
      const classified = classifyCricketDataFailure(reason);
      return {
        ok: false,
        status: classified.status,
        code: classified.code,
        message: classified.message,
      };
    }

    // Extend cache TTL automatically for completed matches to conserve quota
    let effectiveTtl = ttlMs;
    const dataNode = sanitized.data as Record<string, unknown> | undefined;
    if (dataNode && !Array.isArray(dataNode) && dataNode.matchEnded === true) {
      effectiveTtl = Math.max(ttlMs, 10 * 60 * 1000);
    }

    const cachedAt = new Date().toISOString();
    apiCache.set(cacheKey, {
      expiresAt: now + effectiveTtl,
      cachedAt,
      lastForcedAt: forceRefresh ? now : existing?.lastForcedAt ?? 0,
      payload: sanitized,
    });

    return {
      ok: true,
      data: sanitized,
      cached: false,
      cachedAt,
    };
  } catch (err) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    return {
      ok: false,
      status: isAbort ? 504 : 502,
      code: isAbort ? 'TIMEOUT' : 'NETWORK_ERROR',
      message: isAbort
        ? 'CricketData.org request timed out. Please retry.'
        : 'Could not reach CricketData.org.',
    };
  } finally {
    clearTimeout(timer);
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  app.get('/api/cricket/health', (_req, res) => {
    const configured = Boolean(process.env.CRICKETDATA_API_KEY?.trim());
    res.json({
      ok: true,
      configured,
      provider: 'CricketData.org',
      quota: lastQuotaInfo,
    });
  });

  app.get('/api/cricket/current-matches', async (req, res) => {
    const offset = parseOffset(req.query.offset);
    const force = req.query.force === '1';
    const result = await fetchCricketData('currentMatches', { offset }, 45_000, force);
    if (!result.ok) {
      res.status(result.status).json({ ok: false, code: result.code, message: result.message });
      return;
    }
    res.json({
      ok: true,
      cached: result.cached,
      cachedAt: result.cachedAt,
      quota: lastQuotaInfo,
      ...result.data,
    });
  });

  app.get('/api/cricket/matches', async (req, res) => {
    const offset = parseOffset(req.query.offset);
    const force = req.query.force === '1';
    const result = await fetchCricketData('matches', { offset }, 300_000, force);
    if (!result.ok) {
      res.status(result.status).json({ ok: false, code: result.code, message: result.message });
      return;
    }
    res.json({
      ok: true,
      cached: result.cached,
      cachedAt: result.cachedAt,
      quota: lastQuotaInfo,
      ...result.data,
    });
  });

  app.get('/api/cricket/match-info', async (req, res) => {
    const id = req.query.id;
    if (!isValidMatchId(id)) {
      res.status(400).json({ ok: false, code: 'INVALID_MATCH_ID', message: 'Valid match id is required.' });
      return;
    }
    const force = req.query.force === '1';
    const result = await fetchCricketData('match_info', { id }, 45_000, force);
    if (!result.ok) {
      res.status(result.status).json({ ok: false, code: result.code, message: result.message });
      return;
    }
    res.json({
      ok: true,
      cached: result.cached,
      cachedAt: result.cachedAt,
      quota: lastQuotaInfo,
      ...result.data,
    });
  });

  app.get('/api/cricket/match-scorecard', async (req, res) => {
    const id = req.query.id;
    if (!isValidMatchId(id)) {
      res.status(400).json({ ok: false, code: 'INVALID_MATCH_ID', message: 'Valid match id is required.' });
      return;
    }
    const force = req.query.force === '1';
    const result = await fetchCricketData('match_scorecard', { id }, 45_000, force);
    if (!result.ok) {
      res.status(result.status).json({ ok: false, code: result.code, message: result.message });
      return;
    }
    res.json({
      ok: true,
      cached: result.cached,
      cachedAt: result.cachedAt,
      quota: lastQuotaInfo,
      ...result.data,
    });
  });

  app.get('/api/cricket/match-bbb', async (req, res) => {
    const id = req.query.id;
    if (!isValidMatchId(id)) {
      res.status(400).json({ ok: false, code: 'INVALID_MATCH_ID', message: 'Valid match id is required.' });
      return;
    }
    const force = req.query.force === '1';
    const result = await fetchCricketData('match_bbb', { id }, 45_000, force);
    if (!result.ok) {
      res.status(result.status).json({ ok: false, code: result.code, message: result.message });
      return;
    }
    res.json({
      ok: true,
      cached: result.cached,
      cachedAt: result.cachedAt,
      quota: lastQuotaInfo,
      ...result.data,
    });
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build.');
      }
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`FanXI server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
