import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { CricketDataAdapter } from '../services/cricketDataAdapter';
import {
  ApiQuotaInfo,
  BallByBallEvent,
  LiveConnectionState,
  LiveCricketPersistedState,
  LiveMatchDetail,
  LiveMatchSummary,
  LiveNotification,
  LivePrediction,
  LivePredictionChallenge,
} from '../types/live';
import { evaluateLivePredictions } from '../utils/livePredictionEngine';

const LIVE_STORAGE_KEY = 'fanxi_live_state_v1';
const LIVE_POLL_INTERVAL_MS = 60_000;
const STALE_THRESHOLD_MS = 3 * 60 * 1000;

export interface LivePerformanceStats {
  totalPoints: number;
  totalSubmitted: number;
  wonCount: number;
  lostCount: number;
  pendingCount: number;
  cancelledCount: number;
  accuracyPct: number;
  matchWise: {
    matchId: string;
    matchName: string;
    points: number;
    won: number;
    lost: number;
    pending: number;
  }[];
}

interface LiveCricketContextValue {
  persisted: LiveCricketPersistedState;
  connectionState: LiveConnectionState;
  errorMessage: string | null;
  quotaInfo: ApiQuotaInfo | null;
  lastUpdatedAt: string | null;
  isStale: boolean;
  isCachedResponse: boolean;
  liveMatches: LiveMatchSummary[];
  upcomingMatches: LiveMatchSummary[];
  completedMatches: LiveMatchSummary[];
  allMatches: LiveMatchSummary[];
  selectedDetail: LiveMatchDetail | null;
  detailLoading: boolean;
  detailError: string | null;
  bbbEvents: BallByBallEvent[];
  bbbAvailable: boolean;
  bbbReason: string | null;
  performance: LivePerformanceStats;
  unreadLiveAlerts: number;
  refreshMatches: (force?: boolean) => Promise<void>;
  loadMatchDetail: (matchId: string, force?: boolean) => Promise<void>;
  setSelectedMatchId: (matchId: string | null) => void;
  submitLivePrediction: (
    challenge: LivePredictionChallenge,
    answer: string
  ) => { ok: boolean; message: string };
  editLivePrediction: (
    predictionId: string,
    newAnswer: string
  ) => { ok: boolean; message: string };
  lockLivePrediction: (predictionId: string) => void;
  runSettlementSweep: () => void;
  markLiveAlertRead: (id: string) => void;
  markAllLiveAlertsRead: () => void;
  clearLiveAlerts: () => void;
  clearLivePredictions: () => void;
}

const LiveCricketContext = createContext<LiveCricketContextValue | null>(null);

function createDefaultLiveState(): LiveCricketPersistedState {
  return {
    localUserId: 'local-browser-user',
    selectedMatchId: null,
    predictions: [],
    notifications: [],
  };
}

function loadLivePersistedState(): LiveCricketPersistedState {
  try {
    const raw = localStorage.getItem(LIVE_STORAGE_KEY);
    if (!raw) return createDefaultLiveState();
    const parsed = JSON.parse(raw) as LiveCricketPersistedState;
    if (!parsed || !Array.isArray(parsed.predictions)) {
      return createDefaultLiveState();
    }
    return {
      localUserId: parsed.localUserId || 'local-browser-user',
      selectedMatchId: parsed.selectedMatchId ?? null,
      predictions: parsed.predictions,
      notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
    };
  } catch {
    return createDefaultLiveState();
  }
}

export const LiveCricketProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [persisted, setPersisted] = useState<LiveCricketPersistedState>(() =>
    loadLivePersistedState()
  );

  const [connectionState, setConnectionState] = useState<LiveConnectionState>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [quotaInfo, setQuotaInfo] = useState<ApiQuotaInfo | null>(null);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<string | null>(null);
  const [isCachedResponse, setIsCachedResponse] = useState(false);
  const [fetchFailedRecently, setFetchFailedRecently] = useState(false);

  const [matchesMap, setMatchesMap] = useState<Record<string, LiveMatchSummary>>({});
  const [detailMap, setDetailMap] = useState<Record<string, LiveMatchDetail>>({});

  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [bbbEvents, setBbbEvents] = useState<BallByBallEvent[]>([]);
  const [bbbAvailable, setBbbAvailable] = useState(false);
  const [bbbReason, setBbbReason] = useState<string | null>(null);

  const hasLoadedInitialMatches = useRef(false);

  useEffect(() => {
    try {
      localStorage.setItem(LIVE_STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      // Ignore storage quota errors
    }
  }, [persisted]);

  const applySettlement = useCallback(
    (
      nextMatchesMap: Record<string, LiveMatchSummary>,
      nextDetailMap: Record<string, LiveMatchDetail>
    ) => {
      setPersisted((prev) => {
        if (prev.predictions.length === 0) return prev;
        const { updatedPredictions, newNotifications } = evaluateLivePredictions(
          prev.predictions,
          nextMatchesMap,
          nextDetailMap
        );

        const existingIds = new Set(prev.notifications.map((n) => n.id));
        const uniqueNew = newNotifications.filter((n) => !existingIds.has(n.id));

        return {
          ...prev,
          predictions: updatedPredictions,
          notifications: [...uniqueNew, ...prev.notifications].slice(0, 50),
        };
      });
    },
    []
  );

  const refreshMatches = useCallback(
    async (force = false) => {
      setConnectionState('loading');
      setErrorMessage(null);

      const currentRes = await CricketDataAdapter.getCurrentMatches(force);
      if (!currentRes.ok) {
        const code = currentRes.error?.code;
        setFetchFailedRecently(true);
        if (currentRes.quota) setQuotaInfo(currentRes.quota);
        setErrorMessage(currentRes.error?.message ?? 'Failed to fetch live matches.');
        if (code === 'MISSING_API_KEY' || code === 'INVALID_API_KEY') {
          setConnectionState('missing_key');
        } else if (code === 'RATE_LIMITED') {
          setConnectionState('rate_limited');
        } else if (code === 'PLAN_RESTRICTED') {
          setConnectionState('plan_restricted');
        } else {
          setConnectionState('error');
        }
        return;
      }

      const allRes = await CricketDataAdapter.getAllMatches(force);
      const merged: Record<string, LiveMatchSummary> = {};

      (allRes.ok && allRes.data ? allRes.data : []).forEach((m) => {
        if (m.id) merged[m.id] = m;
      });
      (currentRes.data ?? []).forEach((m) => {
        if (m.id) merged[m.id] = m;
      });

      setMatchesMap(merged);
      setConnectionState('connected');
      setFetchFailedRecently(false);
      setIsCachedResponse(Boolean(currentRes.cached));
      setLastUpdatedAt(currentRes.cachedAt ?? new Date().toISOString());
      if (currentRes.quota ?? allRes.quota) {
        setQuotaInfo(currentRes.quota ?? allRes.quota ?? null);
      }
      hasLoadedInitialMatches.current = true;

      applySettlement(merged, detailMap);
    },
    [applySettlement, detailMap]
  );

  const loadMatchDetail = useCallback(
    async (matchId: string, force = false) => {
      if (!matchId) return;
      setDetailLoading(true);
      setDetailError(null);

      const res = await CricketDataAdapter.getMatchDetail(matchId, force);
      if (!res.ok || !res.data) {
        setDetailLoading(false);
        setFetchFailedRecently(true);
        if (res.quota) setQuotaInfo(res.quota);
        setDetailError(res.error?.message ?? 'Could not load match details.');
        if (res.error?.code === 'MISSING_API_KEY' || res.error?.code === 'INVALID_API_KEY') {
          setConnectionState('missing_key');
        } else if (res.error?.code === 'RATE_LIMITED') {
          setConnectionState('rate_limited');
        }
        return;
      }

      const detail = res.data;
      const nextDetailMap = { ...detailMap, [detail.id]: detail };
      const nextMatchesMap = { ...matchesMap, [detail.id]: detail };

      setDetailMap(nextDetailMap);
      setMatchesMap(nextMatchesMap);
      setConnectionState('connected');
      setFetchFailedRecently(false);
      setIsCachedResponse(Boolean(res.cached));
      setLastUpdatedAt(res.cachedAt ?? new Date().toISOString());
      if (res.quota) setQuotaInfo(res.quota);

      // Only attempt ball-by-ball if API confirms bbbEnabled is true
      if (detail.bbbEnabled && detail.matchStarted) {
        const bbbRes = await CricketDataAdapter.getBallByBall(detail.id, force);
        if (bbbRes.ok && bbbRes.data) {
          setBbbEvents(bbbRes.data);
          setBbbAvailable(bbbRes.data.length > 0);
          setBbbReason(
            bbbRes.data.length === 0
              ? 'No ball-by-ball deliveries returned yet.'
              : null
          );
        } else {
          setBbbEvents([]);
          setBbbAvailable(false);
          setBbbReason(
            bbbRes.error?.code === 'PLAN_RESTRICTED'
              ? 'Ball-by-ball endpoint is restricted on the current CricketData.org plan.'
              : bbbRes.error?.message ?? 'Ball-by-ball unavailable.'
          );
        }
      } else {
        setBbbEvents([]);
        setBbbAvailable(false);
        setBbbReason(
          detail.matchStarted
            ? 'CricketData.org lists ball-by-ball telemetry as unavailable for this fixture.'
            : 'Ball-by-ball telemetry starts after the first ball is bowled.'
        );
      }

      setDetailLoading(false);
      applySettlement(nextMatchesMap, nextDetailMap);
    },
    [applySettlement, detailMap, matchesMap]
  );

  // Check API health once on mount
  useEffect(() => {
    CricketDataAdapter.getHealth().then((res) => {
      if (res.ok && res.data) {
        if (res.data.quota) setQuotaInfo(res.data.quota);
        if (!res.data.configured) {
          setConnectionState('missing_key');
          setErrorMessage(
            'CRICKETDATA_API_KEY is not configured yet. Add your CricketData.org key in Secrets to load real matches.'
          );
        }
      }
    });
  }, []);

  const setSelectedMatchId = useCallback((matchId: string | null) => {
    setPersisted((prev) => ({ ...prev, selectedMatchId: matchId }));
  }, []);

  const selectedDetail = useMemo(
    () => (persisted.selectedMatchId ? detailMap[persisted.selectedMatchId] ?? null : null),
    [detailMap, persisted.selectedMatchId]
  );

  // 60-second smart auto-polling ONLY when viewing an active LIVE match detail
  useEffect(() => {
    const id = persisted.selectedMatchId;
    if (!id) return;
    const activeMatch = detailMap[id] ?? matchesMap[id];
    if (!activeMatch || activeMatch.lifecycle !== 'live') return;
    if (connectionState === 'missing_key' || connectionState === 'rate_limited') return;

    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        loadMatchDetail(id, false);
      }
    }, LIVE_POLL_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [persisted.selectedMatchId, detailMap, matchesMap, connectionState, loadMatchDetail]);

  // Periodic lock-deadline check every 15s (local only, zero API hits)
  useEffect(() => {
    if (persisted.predictions.length === 0) return;
    const timer = window.setInterval(() => {
      applySettlement(matchesMap, detailMap);
    }, 15_000);
    return () => window.clearInterval(timer);
  }, [persisted.predictions.length, matchesMap, detailMap, applySettlement]);

  const allMatches = useMemo(() => Object.values(matchesMap), [matchesMap]);
  const liveMatches = useMemo(
    () => allMatches.filter((m) => m.lifecycle === 'live'),
    [allMatches]
  );
  const upcomingMatches = useMemo(
    () =>
      allMatches
        .filter((m) => m.lifecycle === 'upcoming')
        .sort((a, b) => (a.dateTimeGMT ?? a.date).localeCompare(b.dateTimeGMT ?? b.date)),
    [allMatches]
  );
  const completedMatches = useMemo(
    () =>
      allMatches
        .filter((m) => m.lifecycle === 'completed')
        .sort((a, b) => (b.dateTimeGMT ?? b.date).localeCompare(a.dateTimeGMT ?? a.date)),
    [allMatches]
  );

  const submitLivePrediction = useCallback(
    (
      challenge: LivePredictionChallenge,
      answer: string
    ): { ok: boolean; message: string } => {
      if (!challenge.available) {
        return { ok: false, message: challenge.unavailableReason ?? 'Prediction unavailable.' };
      }

      const nowMs = Date.now();
      const deadlineMs = Date.parse(challenge.lockDeadline);
      if (Number.isFinite(deadlineMs) && nowMs >= deadlineMs) {
        return {
          ok: false,
          message: 'Prediction deadline has passed and submissions are closed.',
        };
      }

      const match = detailMap[challenge.matchId] ?? matchesMap[challenge.matchId];
      if (match?.lifecycle === 'completed') {
        return {
          ok: false,
          message: 'This match is already completed. Predictions are closed.',
        };
      }

      const existing = persisted.predictions.find(
        (p) => p.challengeKey === challenge.challengeKey
      );
      if (existing) {
        if (existing.status !== 'open') {
          return {
            ok: false,
            message: 'This prediction is already locked and cannot be edited.',
          };
        }
        return {
          ok: false,
          message: 'You already have an active prediction for this question. Edit it below.',
        };
      }

      const newPred: LivePrediction = {
        id: `lpred-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        challengeKey: challenge.challengeKey,
        matchId: challenge.matchId,
        matchName: challenge.matchName,
        localUserId: persisted.localUserId,
        category: challenge.category,
        difficulty: challenge.difficulty,
        pointsValue: challenge.pointsValue,
        question: challenge.question,
        options: challenge.options,
        selectedAnswer: answer,
        createdAt: new Date().toISOString(),
        lockDeadline: challenge.lockDeadline,
        status: 'open',
        pointsEarned: 0,
        verificationType: challenge.verificationType,
        targetInningIndex: challenge.targetInningIndex,
      };

      const notif: LiveNotification = {
        id: `lnot-sub-${Date.now()}`,
        matchId: challenge.matchId,
        title: 'Live prediction saved',
        description: `"${answer}" submitted for ${challenge.question}`,
        timestamp: new Date().toISOString(),
        read: false,
        category: 'event',
      };

      setPersisted((prev) => ({
        ...prev,
        predictions: [newPred, ...prev.predictions],
        notifications: [notif, ...prev.notifications].slice(0, 50),
      }));

      return { ok: true, message: 'Live prediction submitted!' };
    },
    [detailMap, matchesMap, persisted.localUserId, persisted.predictions]
  );

  const editLivePrediction = useCallback(
    (predictionId: string, newAnswer: string): { ok: boolean; message: string } => {
      const target = persisted.predictions.find((p) => p.id === predictionId);
      if (!target) {
        return { ok: false, message: 'Prediction not found.' };
      }
      if (target.status !== 'open') {
        return { ok: false, message: 'Locked or settled predictions cannot be edited.' };
      }
      const deadlineMs = Date.parse(target.lockDeadline);
      if (Number.isFinite(deadlineMs) && Date.now() >= deadlineMs) {
        return { ok: false, message: 'Deadline passed — this prediction is now locked.' };
      }

      setPersisted((prev) => ({
        ...prev,
        predictions: prev.predictions.map((p) =>
          p.id === predictionId ? { ...p, selectedAnswer: newAnswer } : p
        ),
      }));

      return { ok: true, message: 'Live prediction updated.' };
    },
    [persisted.predictions]
  );

  const lockLivePrediction = useCallback((predictionId: string) => {
    setPersisted((prev) => {
      const target = prev.predictions.find((p) => p.id === predictionId);
      if (!target || target.status !== 'open') return prev;
      return {
        ...prev,
        predictions: prev.predictions.map((p) =>
          p.id === predictionId
            ? { ...p, status: 'locked' as const, statusReason: 'Manually locked by user' }
            : p
        ),
        notifications: [
          {
            id: `lnot-mlock-${Date.now()}`,
            matchId: target.matchId,
            title: 'Prediction locked',
            description: `${target.question} — Answer: ${target.selectedAnswer}`,
            timestamp: new Date().toISOString(),
            read: false,
            category: 'locked' as const,
          },
          ...prev.notifications,
        ].slice(0, 50),
      };
    });
  }, []);

  const runSettlementSweep = useCallback(() => {
    applySettlement(matchesMap, detailMap);
  }, [applySettlement, matchesMap, detailMap]);

  const markLiveAlertRead = useCallback((id: string) => {
    setPersisted((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllLiveAlertsRead = useCallback(() => {
    setPersisted((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const clearLiveAlerts = useCallback(() => {
    setPersisted((prev) => ({ ...prev, notifications: [] }));
  }, []);

  const clearLivePredictions = useCallback(() => {
    setPersisted((prev) => ({ ...prev, predictions: [] }));
  }, []);

  const performance: LivePerformanceStats = useMemo(() => {
    const preds = persisted.predictions;
    let totalPoints = 0;
    let wonCount = 0;
    let lostCount = 0;
    let pendingCount = 0;
    let cancelledCount = 0;

    const byMatch = new Map<
      string,
      { matchId: string; matchName: string; points: number; won: number; lost: number; pending: number }
    >();

    preds.forEach((p) => {
      totalPoints += p.pointsEarned;
      if (p.status === 'won') wonCount++;
      else if (p.status === 'lost') lostCount++;
      else if (p.status === 'cancelled') cancelledCount++;
      else pendingCount++;

      const row = byMatch.get(p.matchId) ?? {
        matchId: p.matchId,
        matchName: p.matchName,
        points: 0,
        won: 0,
        lost: 0,
        pending: 0,
      };
      row.points += p.pointsEarned;
      if (p.status === 'won') row.won++;
      else if (p.status === 'lost') row.lost++;
      else if (p.status === 'open' || p.status === 'locked') row.pending++;
      byMatch.set(p.matchId, row);
    });

    const settledDecided = wonCount + lostCount;
    const accuracyPct =
      settledDecided > 0 ? Math.round((wonCount / settledDecided) * 100) : 0;

    return {
      totalPoints,
      totalSubmitted: preds.length,
      wonCount,
      lostCount,
      pendingCount,
      cancelledCount,
      accuracyPct,
      matchWise: Array.from(byMatch.values()),
    };
  }, [persisted.predictions]);

  const unreadLiveAlerts = useMemo(
    () => persisted.notifications.filter((n) => !n.read).length,
    [persisted.notifications]
  );

  const isStale = useMemo(() => {
    if (fetchFailedRecently && allMatches.length > 0) return true;
    if (!lastUpdatedAt) return false;
    const age = Date.now() - Date.parse(lastUpdatedAt);
    return Number.isFinite(age) && age > STALE_THRESHOLD_MS && liveMatches.length > 0;
  }, [fetchFailedRecently, allMatches.length, lastUpdatedAt, liveMatches.length]);

  const value: LiveCricketContextValue = {
    persisted,
    connectionState,
    errorMessage,
    quotaInfo,
    lastUpdatedAt,
    isStale,
    isCachedResponse,
    liveMatches,
    upcomingMatches,
    completedMatches,
    allMatches,
    selectedDetail,
    detailLoading,
    detailError,
    bbbEvents,
    bbbAvailable,
    bbbReason,
    performance,
    unreadLiveAlerts,
    refreshMatches,
    loadMatchDetail,
    setSelectedMatchId,
    submitLivePrediction,
    editLivePrediction,
    lockLivePrediction,
    runSettlementSweep,
    markLiveAlertRead,
    markAllLiveAlertsRead,
    clearLiveAlerts,
    clearLivePredictions,
  };

  return (
    <LiveCricketContext.Provider value={value}>{children}</LiveCricketContext.Provider>
  );
};

export function useLiveCricket(): LiveCricketContextValue {
  const ctx = useContext(LiveCricketContext);
  if (!ctx) {
    throw new Error('useLiveCricket must be used within LiveCricketProvider');
  }
  return ctx;
}
