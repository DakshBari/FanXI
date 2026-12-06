import {
  ApiQuotaInfo,
  BallByBallEvent,
  BattingEntry,
  BowlingEntry,
  CricketScoreInning,
  CricketTeamInfo,
  FallOfWicket,
  InningScorecard,
  LiveMatchDetail,
  LiveMatchSummary,
  MatchLifecycle,
  PartnershipEntry,
} from '../types/live';

export interface AdapterError {
  code: string;
  message: string;
  status: number;
}

export interface AdapterResult<T> {
  ok: boolean;
  data?: T;
  cached?: boolean;
  cachedAt?: string;
  quota?: ApiQuotaInfo | null;
  error?: AdapterError;
}

export interface HealthStatus {
  configured: boolean;
  provider: string;
  quota: ApiQuotaInfo | null;
}

function oversToBalls(overs: number): number {
  if (!Number.isFinite(overs) || overs <= 0) return 0;
  const whole = Math.floor(overs);
  const part = Math.round((overs - whole) * 10);
  return whole * 6 + Math.min(5, Math.max(0, part));
}

function getMaxOversForFormat(matchType: string): number | null {
  const lower = matchType.toLowerCase();
  if (lower.includes('t20') || lower.includes('t10')) {
    return lower.includes('t10') ? 10 : 20;
  }
  if (lower.includes('odi') || lower.includes('list')) {
    return 50;
  }
  return null;
}

function computeDerivedRates(
  score: CricketScoreInning[],
  matchType: string,
  matchStarted: boolean,
  matchEnded: boolean
): { currentRunRate?: number; target?: number; requiredRunRate?: number } {
  if (!matchStarted || score.length === 0) return {};

  const latest = score[score.length - 1];
  const balls = oversToBalls(latest.o);
  const currentRunRate =
    balls > 0 ? Number(((latest.r / balls) * 6).toFixed(2)) : undefined;

  const maxOvers = getMaxOversForFormat(matchType);
  if (score.length >= 2 && maxOvers && !matchEnded) {
    const firstInningsRuns = score[0].r;
    const target = firstInningsRuns + 1;
    const runsRemaining = Math.max(0, target - latest.r);
    const totalBalls = maxOvers * 6;
    const ballsLeft = Math.max(0, totalBalls - balls);
    const requiredRunRate =
      ballsLeft > 0 ? Number(((runsRemaining / ballsLeft) * 6).toFixed(2)) : undefined;
    return { currentRunRate, target, requiredRunRate };
  }

  return { currentRunRate };
}

function deriveLifecycle(matchStarted: boolean, matchEnded: boolean): MatchLifecycle {
  if (matchEnded) return 'completed';
  if (matchStarted) return 'live';
  return 'upcoming';
}

function normalizeTeamInfo(raw: Record<string, unknown>, teams: string[]): CricketTeamInfo[] {
  const list = Array.isArray(raw.teamInfo) ? raw.teamInfo : [];
  if (list.length > 0) {
    return list.map((item) => {
      const obj = (item ?? {}) as Record<string, unknown>;
      const name = typeof obj.name === 'string' ? obj.name : 'Team';
      const shortname =
        typeof obj.shortname === 'string' && obj.shortname.trim()
          ? obj.shortname
          : name.slice(0, 3).toUpperCase();
      const img =
        typeof obj.img === 'string' && /^https?:\/\//i.test(obj.img) ? obj.img : undefined;
      return { name, shortname, img };
    });
  }

  return teams.map((name) => ({
    name,
    shortname: name
      .split(' ')
      .map((w) => w[0])
      .join('')
      .slice(0, 3)
      .toUpperCase(),
  }));
}

function normalizeScore(raw: Record<string, unknown>): CricketScoreInning[] {
  const list = Array.isArray(raw.score) ? raw.score : [];
  return list
    .filter((entry) => entry && typeof entry === 'object')
    .map((entry) => {
      const e = entry as Record<string, unknown>;
      return {
        r: Number(e.r) || 0,
        w: Number(e.w) || 0,
        o: Number(e.o) || 0,
        inning: typeof e.inning === 'string' ? e.inning : 'Innings',
      };
    });
}

function normalizeMatchSummary(raw: Record<string, unknown>): LiveMatchSummary {
  const teams = Array.isArray(raw.teams)
    ? raw.teams.filter((t): t is string => typeof t === 'string')
    : [];
  const matchStarted = Boolean(raw.matchStarted);
  const matchEnded = Boolean(raw.matchEnded);
  const matchType = typeof raw.matchType === 'string' ? raw.matchType : 'cricket';
  const score = normalizeScore(raw);
  const rates = computeDerivedRates(score, matchType, matchStarted, matchEnded);

  return {
    id: String(raw.id ?? ''),
    name: typeof raw.name === 'string' ? raw.name : teams.join(' vs ') || 'Cricket Match',
    seriesId: typeof raw.series_id === 'string' ? raw.series_id : undefined,
    matchType,
    status: typeof raw.status === 'string' ? raw.status : 'Status unavailable',
    venue: typeof raw.venue === 'string' ? raw.venue : 'Venue TBA',
    date: typeof raw.date === 'string' ? raw.date : '',
    dateTimeGMT: typeof raw.dateTimeGMT === 'string' ? raw.dateTimeGMT : undefined,
    teams,
    teamInfo: normalizeTeamInfo(raw, teams),
    score,
    tossWinner: typeof raw.tossWinner === 'string' ? raw.tossWinner : undefined,
    tossChoice: typeof raw.tossChoice === 'string' ? raw.tossChoice : undefined,
    matchWinner: typeof raw.matchWinner === 'string' ? raw.matchWinner : undefined,
    matchStarted,
    matchEnded,
    lifecycle: deriveLifecycle(matchStarted, matchEnded),
    fantasyEnabled: typeof raw.fantasyEnabled === 'boolean' ? raw.fantasyEnabled : undefined,
    bbbEnabled: typeof raw.bbbEnabled === 'boolean' ? raw.bbbEnabled : undefined,
    hasSquad: typeof raw.hasSquad === 'boolean' ? raw.hasSquad : undefined,
    ...rates,
  };
}

function normalizeBattingRow(item: Record<string, unknown>): BattingEntry {
  const batsmanNode = item.batsman;
  const name =
    typeof batsmanNode === 'object' && batsmanNode !== null
      ? String((batsmanNode as Record<string, unknown>).name ?? 'Batter')
      : typeof batsmanNode === 'string'
      ? batsmanNode
      : 'Batter';
  const playerId =
    typeof batsmanNode === 'object' && batsmanNode !== null
      ? String((batsmanNode as Record<string, unknown>).id ?? '')
      : undefined;

  return {
    playerId: playerId || undefined,
    name,
    dismissal:
      typeof item['dismissal-text'] === 'string'
        ? item['dismissal-text']
        : typeof item.dismissal === 'string'
        ? item.dismissal
        : typeof item['dismissal-info'] === 'string'
        ? item['dismissal-info']
        : 'not out',
    runs: Number(item.r ?? item.runs ?? item.R ?? 0) || 0,
    balls: Number(item.b ?? item.balls ?? item.B ?? 0) || 0,
    fours: Number(item['4s'] ?? item.fours ?? 0) || 0,
    sixes: Number(item['6s'] ?? item.sixes ?? 0) || 0,
    strikeRate: Number(item.sr ?? item.SR ?? 0) || 0,
  };
}

function normalizeBowlingRow(item: Record<string, unknown>): BowlingEntry {
  const bowlerNode = item.bowler;
  const name =
    typeof bowlerNode === 'object' && bowlerNode !== null
      ? String((bowlerNode as Record<string, unknown>).name ?? 'Bowler')
      : typeof bowlerNode === 'string'
      ? bowlerNode
      : 'Bowler';
  const playerId =
    typeof bowlerNode === 'object' && bowlerNode !== null
      ? String((bowlerNode as Record<string, unknown>).id ?? '')
      : undefined;

  return {
    playerId: playerId || undefined,
    name,
    overs: Number(item.o ?? item.overs ?? item.O ?? 0) || 0,
    maidens: Number(item.m ?? item.maidens ?? item.M ?? 0) || 0,
    runs: Number(item.r ?? item.runs ?? item.R ?? 0) || 0,
    wickets: Number(item.w ?? item.wickets ?? item.W ?? 0) || 0,
    economy: Number(item.eco ?? item.economy ?? item.Econ ?? 0) || 0,
  };
}

function normalizeScorecard(raw: Record<string, unknown>): InningScorecard[] {
  const scArray = Array.isArray(raw.scorecard) ? raw.scorecard : [];
  return scArray
    .filter((inn) => inn && typeof inn === 'object')
    .map((inn) => {
      const i = inn as Record<string, unknown>;
      const battingRaw = Array.isArray(i.batting) ? i.batting : [];
      const bowlingRaw = Array.isArray(i.bowling) ? i.bowling : [];

      const fowRaw = Array.isArray(i.catching)
        ? []
        : Array.isArray(i.fallOfWickets)
        ? i.fallOfWickets
        : Array.isArray(i.fow)
        ? i.fow
        : [];

      const fallOfWickets: FallOfWicket[] = fowRaw
        .filter((f) => f && typeof f === 'object')
        .map((f, idx) => {
          const obj = f as Record<string, unknown>;
          return {
            batsman: typeof obj.batsman === 'string' ? obj.batsman : `Wicket ${idx + 1}`,
            score: Number(obj.score ?? obj.r ?? 0) || 0,
            wicketNumber: Number(obj.wicket ?? idx + 1) || idx + 1,
            over: String(obj.over ?? obj.o ?? ''),
          };
        });

      const partnershipsRaw = Array.isArray(i.partnerships) ? i.partnerships : [];
      const partnerships: PartnershipEntry[] = partnershipsRaw
        .filter((p) => p && typeof p === 'object')
        .map((p) => {
          const obj = p as Record<string, unknown>;
          return {
            batsman1: String(obj.batsman1 ?? obj.batter1 ?? 'Batter 1'),
            batsman2: String(obj.batsman2 ?? obj.batter2 ?? 'Batter 2'),
            runs: Number(obj.runs ?? 0) || 0,
            balls: typeof obj.balls === 'number' ? obj.balls : undefined,
          };
        });

      return {
        inning: typeof i.inning === 'string' ? i.inning : 'Innings',
        batting: battingRaw.map((row) => normalizeBattingRow((row ?? {}) as Record<string, unknown>)),
        bowling: bowlingRaw.map((row) => normalizeBowlingRow((row ?? {}) as Record<string, unknown>)),
        fallOfWickets: fallOfWickets.length > 0 ? fallOfWickets : undefined,
        partnerships: partnerships.length > 0 ? partnerships : undefined,
      };
    });
}

async function requestProxy<T>(
  path: string,
  transform: (json: Record<string, unknown>) => T
): Promise<AdapterResult<T>> {
  try {
    const res = await fetch(path, {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });
    const json = (await res.json()) as Record<string, unknown>;

    if (!res.ok || json.ok === false) {
      return {
        ok: false,
        quota: (json.quota as ApiQuotaInfo | null) ?? null,
        error: {
          code: typeof json.code === 'string' ? json.code : 'UPSTREAM_ERROR',
          message:
            typeof json.message === 'string'
              ? json.message
              : 'Unable to reach live cricket data proxy.',
          status: res.status,
        },
      };
    }

    return {
      ok: true,
      data: transform(json),
      cached: Boolean(json.cached),
      cachedAt: typeof json.cachedAt === 'string' ? json.cachedAt : undefined,
      quota: (json.quota as ApiQuotaInfo | null) ?? null,
    };
  } catch {
    return {
      ok: false,
      error: {
        code: 'NETWORK_ERROR',
        message: 'Network error communicating with the FanXI live data proxy.',
        status: 0,
      },
    };
  }
}

export const CricketDataAdapter = {
  async getHealth(): Promise<AdapterResult<HealthStatus>> {
    return requestProxy('/api/cricket/health', (json) => ({
      configured: Boolean(json.configured),
      provider: typeof json.provider === 'string' ? json.provider : 'CricketData.org',
      quota: (json.quota as ApiQuotaInfo | null) ?? null,
    }));
  },

  async getCurrentMatches(force = false): Promise<AdapterResult<LiveMatchSummary[]>> {
    const qs = force ? '?offset=0&force=1' : '?offset=0';
    return requestProxy(`/api/cricket/current-matches${qs}`, (json) => {
      const list = Array.isArray(json.data) ? json.data : [];
      return list.map((item) => normalizeMatchSummary((item ?? {}) as Record<string, unknown>));
    });
  },

  async getAllMatches(force = false): Promise<AdapterResult<LiveMatchSummary[]>> {
    const qs = force ? '?offset=0&force=1' : '?offset=0';
    return requestProxy(`/api/cricket/matches${qs}`, (json) => {
      const list = Array.isArray(json.data) ? json.data : [];
      return list.map((item) => normalizeMatchSummary((item ?? {}) as Record<string, unknown>));
    });
  },

  async getMatchDetail(matchId: string, force = false): Promise<AdapterResult<LiveMatchDetail>> {
    const encodedId = encodeURIComponent(matchId);
    const forceQs = force ? '&force=1' : '';

    const infoRes = await requestProxy(
      `/api/cricket/match-info?id=${encodedId}${forceQs}`,
      (json) => normalizeMatchSummary((json.data ?? {}) as Record<string, unknown>)
    );

    if (!infoRes.ok || !infoRes.data) {
      return {
        ok: false,
        error: infoRes.error,
        quota: infoRes.quota,
      };
    }

    // Attempt scorecard if match has started; gracefully degrade if free plan restricts it
    let scorecard: InningScorecard[] = [];
    let scorecardAvailable = false;
    let scorecardUnavailableReason: string | undefined;

    if (infoRes.data.matchStarted) {
      const scRes = await requestProxy(
        `/api/cricket/match-scorecard?id=${encodedId}${forceQs}`,
        (json) => ({
          summary: normalizeMatchSummary((json.data ?? {}) as Record<string, unknown>),
          scorecard: normalizeScorecard((json.data ?? {}) as Record<string, unknown>),
        })
      );

      if (scRes.ok && scRes.data) {
        scorecard = scRes.data.scorecard;
        scorecardAvailable = scorecard.length > 0;
        if (!scorecardAvailable) {
          scorecardUnavailableReason = 'Detailed scorecard has not been published yet for this fixture.';
        }
      } else {
        scorecardUnavailableReason =
          scRes.error?.code === 'PLAN_RESTRICTED'
            ? 'Detailed scorecard requires an upgraded CricketData.org plan.'
            : scRes.error?.message;
      }
    } else {
      scorecardUnavailableReason = 'Scorecard will appear once the match starts.';
    }

    return {
      ok: true,
      cached: infoRes.cached,
      cachedAt: infoRes.cachedAt,
      quota: infoRes.quota,
      data: {
        ...infoRes.data,
        scorecard,
        scorecardAvailable,
        scorecardUnavailableReason,
      },
    };
  },

  async getBallByBall(matchId: string, force = false): Promise<AdapterResult<BallByBallEvent[]>> {
    const encodedId = encodeURIComponent(matchId);
    const forceQs = force ? '&force=1' : '';
    return requestProxy(`/api/cricket/match-bbb?id=${encodedId}${forceQs}`, (json) => {
      const list = Array.isArray(json.data)
        ? json.data
        : Array.isArray((json.data as Record<string, unknown> | undefined)?.bbb)
        ? ((json.data as Record<string, unknown>).bbb as unknown[])
        : [];
      return list
        .filter((b) => b && typeof b === 'object')
        .map((b) => {
          const item = b as Record<string, unknown>;
          const runs = Number(item.runs ?? item.r ?? 0) || 0;
          return {
            over: String(item.over ?? item.o ?? ''),
            bowler: typeof item.bowler === 'string' ? item.bowler : 'Bowler',
            batsman: typeof item.batsman === 'string' ? item.batsman : 'Batter',
            runs,
            score: typeof item.score === 'number' ? item.score : undefined,
            wickets: typeof item.wickets === 'number' ? item.wickets : undefined,
            text: typeof item.text === 'string' ? item.text : `${runs} run(s)`,
            isBoundary: Boolean(item.isBoundary) || runs === 4 || runs === 6,
            isWicket: Boolean(item.isWicket),
          };
        });
    });
  },
};
