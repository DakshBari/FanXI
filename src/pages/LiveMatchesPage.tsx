import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  KeyRound,
  MapPin,
  Radio,
  RefreshCw,
  Search,
  WifiOff,
} from 'lucide-react';
import { useFanXI } from '../context/FanXIContext';
import { useLiveCricket } from '../context/LiveCricketContext';
import { CricketTeamInfo, LiveMatchSummary } from '../types/live';

type FixtureTab = 'live' | 'upcoming' | 'completed';

const TeamCrest: React.FC<{ team?: CricketTeamInfo; fallbackName: string }> = ({
  team,
  fallbackName,
}) => {
  const [imgErr, setImgErr] = useState(false);
  const short =
    team?.shortname ||
    fallbackName
      .split(' ')
      .map((w) => w[0])
      .join('')
      .slice(0, 3)
      .toUpperCase();

  if (team?.img && !imgErr) {
    return (
      <img
        src={team.img}
        alt={`${team.name} flag`}
        referrerPolicy="no-referrer"
        onError={() => setImgErr(true)}
        className="h-9 w-9 rounded-lg object-cover border border-slate-700/70 bg-slate-900 shrink-0"
      />
    );
  }

  return (
    <div className="h-9 w-9 rounded-lg border border-slate-700/80 bg-[#070B14] flex items-center justify-center font-mono text-xs font-bold text-cyan-300 shrink-0">
      {short}
    </div>
  );
};

export const LiveMatchesPage: React.FC = () => {
  const { setActiveRoute } = useFanXI();
  const {
    connectionState,
    errorMessage,
    quotaInfo,
    lastUpdatedAt,
    isStale,
    isCachedResponse,
    liveMatches,
    upcomingMatches,
    completedMatches,
    refreshMatches,
    setSelectedMatchId,
    loadMatchDetail,
  } = useLiveCricket();

  const [tab, setTab] = useState<FixtureTab>('live');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (connectionState === 'idle') {
      refreshMatches(false);
    }
  }, [connectionState, refreshMatches]);

  // Switch default tab automatically to upcoming if live list is empty after load
  useEffect(() => {
    if (
      connectionState === 'connected' &&
      liveMatches.length === 0 &&
      upcomingMatches.length > 0 &&
      tab === 'live'
    ) {
      setTab('upcoming');
    }
  }, [connectionState, liveMatches.length, upcomingMatches.length, tab]);

  const handleOpenMatch = (match: LiveMatchSummary) => {
    setSelectedMatchId(match.id);
    setActiveRoute('live_match_detail');
    loadMatchDetail(match.id, false);
  };

  const activeList =
    tab === 'live'
      ? liveMatches
      : tab === 'upcoming'
      ? upcomingMatches
      : completedMatches;

  const filteredList = activeList.filter((m) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      m.name.toLowerCase().includes(q) ||
      m.venue.toLowerCase().includes(q) ||
      m.teams.some((t) => t.toLowerCase().includes(q))
    );
  });

  const lastUpdatedText = lastUpdatedAt
    ? new Date(lastUpdatedAt).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    : 'Not fetched yet';

  return (
    <div className="space-y-6">
      {/* Header & API Connection Status Bar */}
      <section className="rounded-2xl border border-slate-800 bg-[#0D1424] p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="text-xs text-cyan-400 font-medium">
              CricketData.org · Real-World Fixtures & Scores
            </p>
            <h2 className="font-display font-bold text-2xl text-white mt-1">
              Live Cricket Hub
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Browse verified live, upcoming, and completed matches. Results and scorecards come strictly from CricketData.org.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => refreshMatches(true)}
              disabled={connectionState === 'loading'}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-cyan-400 text-slate-950 font-semibold text-xs hover:bg-cyan-300 disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RefreshCw
                className={`h-4 w-4 ${connectionState === 'loading' ? 'animate-spin' : ''}`}
              />
              <span>{connectionState === 'loading' ? 'Refreshing...' : 'Refresh Scores'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveRoute('live_predictions')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-700 bg-slate-800/60 text-slate-200 font-medium text-xs hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>My Live Picks</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Connection Telemetry Metadata (Unboxed) */}
        <div className="pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`font-medium ${
                connectionState === 'connected'
                  ? 'text-emerald-400'
                  : connectionState === 'loading'
                  ? 'text-cyan-400'
                  : connectionState === 'missing_key'
                  ? 'text-amber-400'
                  : 'text-rose-400'
              }`}
            >
              {connectionState === 'connected'
                ? 'API Connected'
                : connectionState === 'loading'
                ? 'Connecting to CricketData.org...'
                : connectionState === 'missing_key'
                ? 'API Key Required'
                : connectionState === 'rate_limited'
                ? 'Daily Quota Limit Reached'
                : 'API Unavailable'}
            </span>
            <span aria-hidden="true">·</span>
            <span>Last updated: {lastUpdatedText}</span>
            {isCachedResponse && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-slate-500">Served from 45s proxy cache</span>
              </>
            )}
          </div>

          {quotaInfo && typeof quotaInfo.hitsToday === 'number' && (
            <div className="font-mono text-slate-400 tabular-nums">
              API Hits Today: {quotaInfo.hitsToday}
              {typeof quotaInfo.hitsLimit === 'number' ? ` / ${quotaInfo.hitsLimit}` : ''}
            </div>
          )}
        </div>

        {/* Stale-Data Warning */}
        {isStale && (
          <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-3.5 flex items-center justify-between gap-3 text-xs text-amber-200">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0" />
              <span>
                Live feed may be stale (last successful update {lastUpdatedText}). Retry to pull fresh scores.
              </span>
            </div>
            <button
              type="button"
              onClick={() => refreshMatches(true)}
              className="font-semibold underline underline-offset-2 cursor-pointer whitespace-nowrap"
            >
              Retry
            </button>
          </div>
        )}
      </section>

      {/* Missing / Invalid API Key Setup Card */}
      {connectionState === 'missing_key' && (
        <section className="rounded-2xl border border-amber-500/40 bg-[#0D1424] p-6 lg:p-8 space-y-5">
          <div className="flex items-start gap-4">
            <div className="h-11 w-11 rounded-xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-center text-amber-400 shrink-0">
              <KeyRound className="h-5 w-5" />
            </div>
            <div className="space-y-2">
              <h3 className="font-display font-bold text-lg text-white">
                Configure CRICKETDATA_API_KEY to Enable Live Matches
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">
                {errorMessage ||
                  'FanXI never shows fake or mock scores inside Live Cricket. Connect your CricketData.org API key on the server to fetch real live scores, fixtures, and scorecards.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-slate-800/80 text-xs">
            <div className="space-y-1">
              <p className="font-semibold text-white">1. Get a Free Key</p>
              <p className="text-slate-400">
                Sign up at cricketdata.org for a free key (100 daily requests).
              </p>
            </div>
            <div className="space-y-1">
              <p className="font-semibold text-white">2. Set Server Environment Variable</p>
              <p className="text-slate-400">
                Add <code className="font-mono text-cyan-300">CRICKETDATA_API_KEY</code> in AI Studio Secrets or your server <code className="font-mono text-cyan-300">.env</code>.
              </p>
            </div>
            <div className="space-y-1">
              <p className="font-semibold text-white">3. Keep Demo Experience Working</p>
              <p className="text-slate-400">
                The simulated India vs Australia watch party remains 100% functional without any API key.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => refreshMatches(true)}
              className="px-4 py-2.5 rounded-lg bg-cyan-400 text-slate-950 font-semibold text-xs hover:bg-cyan-300 cursor-pointer"
            >
              Check Connection Again
            </button>
            <button
              type="button"
              onClick={() => setActiveRoute('home')}
              className="px-4 py-2.5 rounded-lg border border-slate-700 text-xs font-medium text-slate-200 hover:bg-slate-800 cursor-pointer"
            >
              Return to Demo Experience
            </button>
          </div>
        </section>
      )}

      {/* General Error State (Rate Limited / Network / Upstream Failure) */}
      {(connectionState === 'error' ||
        connectionState === 'rate_limited' ||
        connectionState === 'plan_restricted') && (
        <section className="rounded-2xl border border-rose-500/35 bg-[#0D1424] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <WifiOff className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-display font-semibold text-base text-white">
                {connectionState === 'rate_limited'
                  ? 'CricketData.org Daily Rate Limit Reached'
                  : 'Unable to Load Live Cricket Data'}
              </h3>
              <p className="text-xs text-slate-300 mt-1">
                {errorMessage || 'Please try again shortly. Your saved live predictions remain safely stored in localStorage.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => refreshMatches(true)}
            className="px-4 py-2 rounded-lg bg-slate-800 border border-slate-700 text-xs font-medium text-white hover:bg-slate-700 cursor-pointer shrink-0"
          >
            Retry Request
          </button>
        </section>
      )}

      {/* Fixture Tabs & Search */}
      {connectionState !== 'missing_key' && (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0D1424] border border-slate-800 w-fit">
              {(
                [
                  { id: 'live', label: `Live Now (${liveMatches.length})` },
                  { id: 'upcoming', label: `Upcoming (${upcomingMatches.length})` },
                  { id: 'completed', label: `Completed (${completedMatches.length})` },
                ] as { id: FixtureTab; label: string }[]
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    tab === t.id
                      ? 'bg-cyan-400 text-slate-950 font-semibold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="h-4 w-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search team, match, or venue..."
                className="w-full rounded-lg border border-slate-800 bg-[#0D1424] pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          {/* Loading Skeleton */}
          {connectionState === 'loading' && filteredList.length === 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-slate-800 bg-[#0D1424] p-6 space-y-4 animate-pulse"
                >
                  <div className="h-3 w-40 bg-slate-800 rounded" />
                  <div className="h-6 w-3/4 bg-slate-800 rounded" />
                  <div className="h-10 w-full bg-slate-800/70 rounded" />
                </div>
              ))}
            </div>
          ) : filteredList.length === 0 ? (
            <div className="rounded-2xl border border-slate-800 bg-[#0D1424] p-10 text-center space-y-3">
              <p className="text-sm text-slate-300">
                {searchQuery.trim()
                  ? `No ${tab} matches found for "${searchQuery}".`
                  : tab === 'live'
                  ? 'No matches are confirmed live right now by CricketData.org.'
                  : `No ${tab} fixtures available at the moment.`}
              </p>
              {tab === 'live' && upcomingMatches.length > 0 && (
                <button
                  type="button"
                  onClick={() => setTab('upcoming')}
                  className="px-4 py-2 rounded-lg bg-cyan-400 text-slate-950 font-semibold text-xs cursor-pointer"
                >
                  View Upcoming Fixtures ({upcomingMatches.length})
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredList.map((match) => {
                const teamAName = match.teams[0] ?? match.teamInfo[0]?.name ?? 'Team A';
                const teamBName = match.teams[1] ?? match.teamInfo[1]?.name ?? 'Team B';
                const teamAInfo = match.teamInfo[0];
                const teamBInfo = match.teamInfo[1];

                return (
                  <button
                    key={match.id}
                    type="button"
                    onClick={() => handleOpenMatch(match)}
                    className="text-left rounded-2xl border border-slate-800 bg-[#0D1424] hover:border-cyan-500/50 p-6 transition-colors cursor-pointer flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3 w-full">
                      {/* Header metadata line */}
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="text-slate-400 uppercase font-mono">
                          {match.matchType} · {match.date || 'Scheduled'}
                        </span>

                        {match.lifecycle === 'live' ? (
                          <span className="inline-flex items-center gap-1.5 font-mono font-bold text-emerald-400">
                            <Radio className="h-3.5 w-3.5" />
                            <span>LIVE</span>
                          </span>
                        ) : match.lifecycle === 'completed' ? (
                          <span className="inline-flex items-center gap-1 text-slate-400">
                            <CheckCircle2 className="h-3.5 w-3.5 text-cyan-400" />
                            <span>Completed</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-amber-300">
                            <Calendar className="h-3.5 w-3.5" />
                            <span>Upcoming</span>
                          </span>
                        )}
                      </div>

                      <h3 className="font-display font-semibold text-base text-white">
                        {match.name}
                      </h3>

                      {/* Teams & Available Scores */}
                      <div className="space-y-2.5 pt-1">
                        {[
                          { name: teamAName, info: teamAInfo },
                          { name: teamBName, info: teamBInfo },
                        ].map((team, idx) => {
                          const matchingScores = match.score.filter((s) =>
                            s.inning.toLowerCase().includes(team.name.toLowerCase())
                          );
                          const fallbackScore =
                            matchingScores.length === 0 ? match.score[idx] : undefined;
                          const displayScores =
                            matchingScores.length > 0
                              ? matchingScores
                              : fallbackScore
                              ? [fallbackScore]
                              : [];

                          return (
                            <div
                              key={`${match.id}-${team.name}-${idx}`}
                              className="flex items-center justify-between gap-3"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <TeamCrest team={team.info} fallbackName={team.name} />
                                <span className="text-sm font-medium text-slate-100 truncate">
                                  {team.name}
                                </span>
                              </div>
                              <div className="text-right font-mono text-sm tabular-nums text-white shrink-0">
                                {displayScores.length > 0 ? (
                                  displayScores.map((sc, sIdx) => (
                                    <span key={sIdx} className="ml-2">
                                      {sc.r}/{sc.w}{' '}
                                      <span className="text-xs text-slate-400">({sc.o})</span>
                                    </span>
                                  ))
                                ) : (
                                  <span className="text-xs text-slate-500">
                                    {match.matchStarted ? 'Yet to bat' : '—'}
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Footer: Run Rates / Status / Venue */}
                    <div className="pt-3 border-t border-slate-800/80 w-full space-y-1.5">
                      {(match.currentRunRate || match.target) && (
                        <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-cyan-300 tabular-nums">
                          {match.currentRunRate !== undefined && (
                            <span>CRR {match.currentRunRate.toFixed(2)}</span>
                          )}
                          {match.target !== undefined && <span>Target {match.target}</span>}
                          {match.requiredRunRate !== undefined && (
                            <span className="text-amber-300">
                              RRR {match.requiredRunRate.toFixed(2)}
                            </span>
                          )}
                        </div>
                      )}
                      <p className="text-xs text-slate-200">{match.status}</p>
                      <p className="text-[11px] text-slate-500 flex items-center gap-1 truncate">
                        <MapPin className="h-3 w-3 shrink-0" />
                        <span className="truncate">{match.venue}</span>
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
};
