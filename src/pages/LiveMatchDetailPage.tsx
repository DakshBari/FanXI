import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Lock,
  MapPin,
  Radio,
  RefreshCw,
  Target,
  XCircle,
} from 'lucide-react';
import { useFanXI } from '../context/FanXIContext';
import { useLiveCricket } from '../context/LiveCricketContext';
import { LivePrediction, LivePredictionChallenge } from '../types/live';
import { buildLiveChallengesForMatch } from '../utils/livePredictionEngine';

function formatCountdown(isoDeadline: string): string {
  const diff = Date.parse(isoDeadline) - Date.now();
  if (!Number.isFinite(diff) || diff <= 0) return 'Locking / Expired';
  const mins = Math.floor(diff / 60_000);
  const secs = Math.floor((diff % 60_000) / 1000);
  if (mins >= 60) {
    const hrs = Math.floor(mins / 60);
    return `Locks in ${hrs}h ${mins % 60}m`;
  }
  return `Locks in ${mins}m ${secs}s`;
}

export const LiveMatchDetailPage: React.FC = () => {
  const { setActiveRoute, notifyToast } = useFanXI();
  const {
    persisted,
    selectedDetail,
    detailLoading,
    detailError,
    bbbEvents,
    bbbAvailable,
    bbbReason,
    lastUpdatedAt,
    loadMatchDetail,
    submitLivePrediction,
    editLivePrediction,
    lockLivePrediction,
  } = useLiveCricket();

  const [activeInningIdx, setActiveInningIdx] = useState(0);
  const [sectionTab, setSectionTab] = useState<'scorecard' | 'predictions' | 'bbb'>('predictions');
  const [draftAnswers, setDraftAnswers] = useState<Record<string, string>>({});
  const [, setTick] = useState(0);

  // Refresh countdowns every 10s locally
  useEffect(() => {
    const t = window.setInterval(() => setTick((v) => v + 1), 10_000);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    if (persisted.selectedMatchId && !selectedDetail && !detailLoading) {
      loadMatchDetail(persisted.selectedMatchId, false);
    }
  }, [persisted.selectedMatchId, selectedDetail, detailLoading, loadMatchDetail]);

  const challenges = useMemo(() => {
    if (!selectedDetail) return [];
    return buildLiveChallengesForMatch(selectedDetail, selectedDetail, bbbAvailable);
  }, [selectedDetail, bbbAvailable]);

  const matchPredictions = useMemo(() => {
    if (!selectedDetail) return [];
    return persisted.predictions.filter((p) => p.matchId === selectedDetail.id);
  }, [persisted.predictions, selectedDetail]);

  const predictionByChallengeKey = useMemo(() => {
    const map = new Map<string, LivePrediction>();
    matchPredictions.forEach((p) => map.set(p.challengeKey, p));
    return map;
  }, [matchPredictions]);

  if (!persisted.selectedMatchId) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-[#0D1424] p-10 text-center space-y-4">
        <p className="text-sm text-slate-300">Select a match from the Live Cricket hub to inspect its scorecard and predictions.</p>
        <button
          type="button"
          onClick={() => setActiveRoute('live_matches')}
          className="px-4 py-2.5 rounded-lg bg-cyan-400 text-slate-950 font-semibold text-xs cursor-pointer"
        >
          Browse Live Matches
        </button>
      </div>
    );
  }

  if (detailLoading && !selectedDetail) {
    return (
      <div className="space-y-4">
        <div className="h-36 rounded-2xl border border-slate-800 bg-[#0D1424] animate-pulse" />
        <div className="h-64 rounded-2xl border border-slate-800 bg-[#0D1424] animate-pulse" />
      </div>
    );
  }

  if (detailError && !selectedDetail) {
    return (
      <div className="rounded-2xl border border-rose-500/35 bg-[#0D1424] p-8 space-y-4">
        <p className="text-base font-display font-semibold text-white">
          Unable to Load Match Details
        </p>
        <p className="text-sm text-slate-300">{detailError}</p>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => loadMatchDetail(persisted.selectedMatchId!, true)}
            className="px-4 py-2 rounded-lg bg-cyan-400 text-slate-950 font-semibold text-xs cursor-pointer"
          >
            Retry
          </button>
          <button
            type="button"
            onClick={() => setActiveRoute('live_matches')}
            className="px-4 py-2 rounded-lg border border-slate-700 text-xs text-slate-200 cursor-pointer"
          >
            Back to Matches
          </button>
        </div>
      </div>
    );
  }

  if (!selectedDetail) return null;

  const activeScorecard =
    selectedDetail.scorecard[activeInningIdx] ?? selectedDetail.scorecard[0];

  const handleSubmit = (challenge: LivePredictionChallenge) => {
    const chosen = draftAnswers[challenge.challengeKey] ?? challenge.options[0];
    const res = submitLivePrediction(challenge, chosen);
    notifyToast(res.ok ? 'Live pick saved' : 'Cannot submit pick', res.message, res.ok ? 'cyan' : 'coral');
  };

  const handleEdit = (pred: LivePrediction) => {
    const nextAns = draftAnswers[pred.challengeKey] ?? pred.selectedAnswer;
    const res = editLivePrediction(pred.id, nextAns);
    notifyToast(res.ok ? 'Live pick updated' : 'Cannot update pick', res.message, res.ok ? 'cyan' : 'coral');
  };

  return (
    <div className="space-y-6">
      {/* Back + Refresh Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setActiveRoute('live_matches')}
          className="inline-flex items-center gap-2 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Live Cricket</span>
        </button>

        <div className="flex items-center gap-3 text-xs text-slate-400">
          {selectedDetail.lifecycle === 'live' && (
            <span>Auto-refreshes every 60s</span>
          )}
          {lastUpdatedAt && (
            <span className="font-mono">
              Updated {new Date(lastUpdatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          )}
          <button
            type="button"
            onClick={() => loadMatchDetail(selectedDetail.id, true)}
            disabled={detailLoading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 bg-[#0D1424] text-slate-200 hover:text-white cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${detailLoading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Match Scoreboard Hero */}
      <section className="rounded-2xl border border-slate-800 bg-[#0D1424] p-6 lg:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-slate-400 flex flex-wrap items-center gap-2">
            <span className="uppercase font-mono text-cyan-400">{selectedDetail.matchType}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" />
              {selectedDetail.venue}
            </span>
            {selectedDetail.date && (
              <>
                <span aria-hidden="true">·</span>
                <span>{selectedDetail.date}</span>
              </>
            )}
          </div>

          {selectedDetail.lifecycle === 'live' ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-emerald-400">
              <Radio className="h-4 w-4" />
              <span>LIVE</span>
            </span>
          ) : selectedDetail.lifecycle === 'completed' ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-300">
              <CheckCircle2 className="h-4 w-4" />
              <span>Completed</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-300">
              <Calendar className="h-4 w-4" />
              <span>Upcoming</span>
            </span>
          )}
        </div>

        <h2 className="font-display font-bold text-2xl text-white">
          {selectedDetail.name}
        </h2>

        {selectedDetail.score.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-800/80">
            {selectedDetail.score.map((inn, idx) => (
              <div key={idx} className="flex items-center justify-between gap-4 py-1">
                <span className="text-sm font-medium text-slate-200">{inn.inning}</span>
                <span className="font-mono font-bold text-xl text-white tabular-nums">
                  {inn.r}/{inn.w}{' '}
                  <span className="text-xs font-normal text-slate-400">({inn.o} ov)</span>
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-400 pt-2 border-t border-slate-800/80">
            Innings score will appear once play begins.
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/80 text-xs">
          <p className="text-sm font-medium text-cyan-200">{selectedDetail.status}</p>
          <div className="flex flex-wrap items-center gap-3 font-mono text-slate-300 tabular-nums">
            {selectedDetail.currentRunRate !== undefined && (
              <span>CRR {selectedDetail.currentRunRate.toFixed(2)}</span>
            )}
            {selectedDetail.target !== undefined && (
              <span>Target {selectedDetail.target}</span>
            )}
            {selectedDetail.requiredRunRate !== undefined && (
              <span className="text-amber-300">
                RRR {selectedDetail.requiredRunRate.toFixed(2)}
              </span>
            )}
            {selectedDetail.tossWinner && (
              <span className="font-sans text-slate-400">
                Toss: {selectedDetail.tossWinner} ({selectedDetail.tossChoice ?? 'elected'})
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Section Tabs */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0D1424] border border-slate-800 w-fit">
        {(
          [
            { id: 'predictions', label: `Live Predictions (${challenges.length})` },
            { id: 'scorecard', label: 'Scorecard' },
            { id: 'bbb', label: 'Ball-by-Ball' },
          ] as { id: typeof sectionTab; label: string }[]
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSectionTab(t.id)}
            className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              sectionTab === t.id
                ? 'bg-cyan-400 text-slate-950 font-semibold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* SECTION 1: LIVE MATCH PREDICTIONS */}
      {sectionTab === 'predictions' && (
        <section className="space-y-4">
          {selectedDetail.lifecycle === 'completed' ? (
            <div className="rounded-2xl border border-slate-800 bg-[#0D1424] p-8 text-center space-y-2">
              <p className="font-display font-semibold text-base text-white">
                Match Completed — Predictions Closed
              </p>
              <p className="text-xs text-slate-400">
                Any locked picks you placed on this match are verified against the official result ({selectedDetail.status}).
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {challenges.map((ch) => {
                const existing = predictionByChallengeKey.get(ch.challengeKey);
                const selectedOpt =
                  draftAnswers[ch.challengeKey] ??
                  existing?.selectedAnswer ??
                  ch.options[0];
                const isLocked = existing && existing.status !== 'open';

                return (
                  <div
                    key={ch.challengeKey}
                    className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 ${
                      !ch.available
                        ? 'border-slate-800/80 bg-[#0A101E] opacity-75'
                        : 'border-slate-800 bg-[#0D1424]'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="text-slate-400 capitalize">
                          {ch.category.replace('_', ' ')} · {ch.difficulty}
                        </span>
                        <span className="font-mono font-semibold text-cyan-300 tabular-nums">
                          +{ch.pointsValue} pts
                        </span>
                      </div>

                      <h3 className="font-display font-semibold text-base text-white">
                        {ch.question}
                      </h3>

                      <p className="text-xs text-slate-400">{ch.contextLabel}</p>

                      {!ch.available ? (
                        <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 p-3 text-xs text-amber-200 flex items-start gap-2">
                          <AlertCircle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                          <span>{ch.unavailableReason}</span>
                        </div>
                      ) : (
                        <div className="space-y-2 pt-1">
                          {ch.options.map((opt) => {
                            const active = selectedOpt === opt;
                            return (
                              <button
                                key={opt}
                                type="button"
                                disabled={Boolean(isLocked)}
                                onClick={() =>
                                  setDraftAnswers((prev) => ({
                                    ...prev,
                                    [ch.challengeKey]: opt,
                                  }))
                                }
                                className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs font-medium transition-colors ${
                                  isLocked ? 'cursor-default' : 'cursor-pointer'
                                } ${
                                  active
                                    ? 'border-cyan-400 bg-cyan-400/15 text-white'
                                    : 'border-slate-800 bg-[#070B14] text-slate-300 hover:border-slate-700'
                                }`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {ch.available && (
                      <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
                        <div className="text-xs">
                          {existing ? (
                            <span
                              className={`inline-flex items-center gap-1.5 font-medium ${
                                existing.status === 'won'
                                  ? 'text-emerald-400'
                                  : existing.status === 'lost'
                                  ? 'text-rose-400'
                                  : existing.status === 'locked'
                                  ? 'text-amber-400'
                                  : 'text-cyan-300'
                              }`}
                            >
                              {existing.status === 'won' ? (
                                <CheckCircle2 className="h-3.5 w-3.5" />
                              ) : existing.status === 'lost' ? (
                                <XCircle className="h-3.5 w-3.5" />
                              ) : existing.status === 'locked' ? (
                                <Lock className="h-3.5 w-3.5" />
                              ) : (
                                <Clock className="h-3.5 w-3.5" />
                              )}
                              <span className="capitalize">
                                {existing.status}
                                {existing.status === 'open'
                                  ? ` · ${formatCountdown(existing.lockDeadline)}`
                                  : existing.status === 'won'
                                  ? ` (+${existing.pointsEarned} pts)`
                                  : ''}
                              </span>
                            </span>
                          ) : (
                            <span className="text-slate-400 font-mono">
                              {formatCountdown(ch.lockDeadline)}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          {!existing ? (
                            <button
                              type="button"
                              onClick={() => handleSubmit(ch)}
                              className="px-4 py-2 rounded-lg bg-cyan-400 text-slate-950 font-semibold text-xs hover:bg-cyan-300 cursor-pointer"
                            >
                              Submit Pick
                            </button>
                          ) : existing.status === 'open' ? (
                            <>
                              <button
                                type="button"
                                onClick={() => handleEdit(existing)}
                                className="px-3.5 py-2 rounded-lg border border-cyan-400/40 bg-cyan-400/15 text-cyan-200 font-semibold text-xs hover:bg-cyan-400/25 cursor-pointer"
                              >
                                Update Pick
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  lockLivePrediction(existing.id);
                                  notifyToast('Prediction locked', 'Locked early for settlement', 'cyan');
                                }}
                                className="px-3 py-2 rounded-lg border border-slate-700 text-slate-300 text-xs hover:bg-slate-800 cursor-pointer"
                              >
                                Lock
                              </button>
                            </>
                          ) : (
                            <span className="text-[11px] font-mono text-slate-500">
                              Read-only
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Submitted Predictions for this Match */}
          {matchPredictions.length > 0 && (
            <div className="rounded-2xl border border-slate-800 bg-[#0D1424] p-6 space-y-3">
              <h3 className="font-display font-semibold text-base text-white flex items-center gap-2">
                <Target className="h-4 w-4 text-cyan-400" />
                <span>Your Picks for This Match ({matchPredictions.length})</span>
              </h3>
              <div className="divide-y divide-slate-800/80 text-sm">
                {matchPredictions.map((p) => (
                  <div key={p.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <p className="font-medium text-white">{p.question}</p>
                      <p className="text-xs text-slate-400">
                        Picked: <span className="text-cyan-300">{p.selectedAnswer}</span>
                        {p.statusReason ? ` · ${p.statusReason}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 font-mono text-xs shrink-0">
                      <span className="uppercase text-slate-300">{p.status}</span>
                      <span className="text-emerald-400 font-bold">
                        {p.pointsEarned > 0 ? `+${p.pointsEarned} pts` : `${p.pointsValue} pts max`}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* SECTION 2: SCORECARD */}
      {sectionTab === 'scorecard' && (
        <section className="space-y-5">
          {!selectedDetail.scorecardAvailable ? (
            <div className="rounded-2xl border border-slate-800 bg-[#0D1424] p-8 text-center space-y-2">
              <p className="font-display font-semibold text-base text-white">
                Scorecard Unavailable
              </p>
              <p className="text-xs text-slate-400">
                {selectedDetail.scorecardUnavailableReason ??
                  'Detailed batting and bowling figures are not available from CricketData.org for this fixture yet.'}
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Innings Selector */}
              <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0D1424] border border-slate-800 w-fit overflow-x-auto max-w-full">
                {selectedDetail.scorecard.map((inn, idx) => (
                  <button
                    key={inn.inning}
                    type="button"
                    onClick={() => setActiveInningIdx(idx)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-medium cursor-pointer whitespace-nowrap ${
                      activeInningIdx === idx
                        ? 'bg-cyan-400 text-slate-950 font-semibold'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {inn.inning}
                  </button>
                ))}
              </div>

              {activeScorecard && (
                <div className="space-y-6">
                  {/* Batting Table */}
                  <div className="rounded-2xl border border-slate-800 bg-[#0D1424] overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-800">
                      <h3 className="font-display font-semibold text-base text-white">
                        Batting — {activeScorecard.inning}
                      </h3>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-sm">
                        <thead>
                          <tr className="border-b border-slate-800 text-xs text-slate-400">
                            <th className="py-3 px-6 font-medium">Batter</th>
                            <th className="py-3 px-4 font-medium">Dismissal</th>
                            <th className="py-3 px-3 font-medium text-right">R</th>
                            <th className="py-3 px-3 font-medium text-right">B</th>
                            <th className="py-3 px-3 font-medium text-right">4s</th>
                            <th className="py-3 px-3 font-medium text-right">6s</th>
                            <th className="py-3 px-6 font-medium text-right">SR</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/80">
                          {activeScorecard.batting.map((b, i) => (
                            <tr key={`${b.name}-${i}`} className="hover:bg-slate-800/30">
                              <td className="py-3 px-6 font-medium text-white">{b.name}</td>
                              <td className="py-3 px-4 text-xs text-slate-400">{b.dismissal}</td>
                              <td className="py-3 px-3 text-right font-mono font-bold text-white tabular-nums">
                                {b.runs}
                              </td>
                              <td className="py-3 px-3 text-right font-mono text-slate-300 tabular-nums">
                                {b.balls}
                              </td>
                              <td className="py-3 px-3 text-right font-mono text-slate-300 tabular-nums">
                                {b.fours}
                              </td>
                              <td className="py-3 px-3 text-right font-mono text-slate-300 tabular-nums">
                                {b.sixes}
                              </td>
                              <td className="py-3 px-6 text-right font-mono text-cyan-300 tabular-nums">
                                {b.strikeRate.toFixed(1)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Bowling Table */}
                  {activeScorecard.bowling.length > 0 && (
                    <div className="rounded-2xl border border-slate-800 bg-[#0D1424] overflow-hidden">
                      <div className="px-6 py-4 border-b border-slate-800">
                        <h3 className="font-display font-semibold text-base text-white">
                          Bowling
                        </h3>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-sm">
                          <thead>
                            <tr className="border-b border-slate-800 text-xs text-slate-400">
                              <th className="py-3 px-6 font-medium">Bowler</th>
                              <th className="py-3 px-3 font-medium text-right">O</th>
                              <th className="py-3 px-3 font-medium text-right">M</th>
                              <th className="py-3 px-3 font-medium text-right">R</th>
                              <th className="py-3 px-3 font-medium text-right">W</th>
                              <th className="py-3 px-6 font-medium text-right">Econ</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/80">
                            {activeScorecard.bowling.map((bw, i) => (
                              <tr key={`${bw.name}-${i}`} className="hover:bg-slate-800/30">
                                <td className="py-3 px-6 font-medium text-white">{bw.name}</td>
                                <td className="py-3 px-3 text-right font-mono text-slate-300 tabular-nums">
                                  {bw.overs}
                                </td>
                                <td className="py-3 px-3 text-right font-mono text-slate-400 tabular-nums">
                                  {bw.maidens}
                                </td>
                                <td className="py-3 px-3 text-right font-mono text-slate-300 tabular-nums">
                                  {bw.runs}
                                </td>
                                <td className="py-3 px-3 text-right font-mono font-bold text-cyan-300 tabular-nums">
                                  {bw.wickets}
                                </td>
                                <td className="py-3 px-6 text-right font-mono text-slate-300 tabular-nums">
                                  {bw.economy.toFixed(2)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Optional Fall of Wickets & Partnerships (shown ONLY if API returned them) */}
                  {(activeScorecard.fallOfWickets || activeScorecard.partnerships) && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {activeScorecard.fallOfWickets && (
                        <div className="rounded-2xl border border-slate-800 bg-[#0D1424] p-5 space-y-2">
                          <h4 className="font-display font-semibold text-sm text-white">
                            Fall of Wickets
                          </h4>
                          <div className="text-xs text-slate-300 space-y-1">
                            {activeScorecard.fallOfWickets.map((f, idx) => (
                              <p key={idx}>
                                <span className="font-mono text-slate-400">
                                  {f.wicketNumber}-{f.score}
                                </span>{' '}
                                {f.batsman} {f.over ? `(${f.over} ov)` : ''}
                              </p>
                            ))}
                          </div>
                        </div>
                      )}
                      {activeScorecard.partnerships && (
                        <div className="rounded-2xl border border-slate-800 bg-[#0D1424] p-5 space-y-2">
                          <h4 className="font-display font-semibold text-sm text-white">
                            Partnerships
                          </h4>
                          <div className="text-xs text-slate-300 space-y-1">
                            {activeScorecard.partnerships.map((pt, idx) => (
                              <p key={idx}>
                                {pt.batsman1} & {pt.batsman2}:{' '}
                                <span className="font-mono text-cyan-300">{pt.runs} runs</span>
                                {pt.balls ? ` (${pt.balls}b)` : ''}
                              </p>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* SECTION 3: BALL BY BALL */}
      {sectionTab === 'bbb' && (
        <section className="rounded-2xl border border-slate-800 bg-[#0D1424] p-6">
          {!bbbAvailable || bbbEvents.length === 0 ? (
            <div className="py-6 text-center space-y-2">
              <p className="font-display font-semibold text-base text-white">
                Ball-by-Ball Commentary Not Available
              </p>
              <p className="text-xs text-slate-400 max-w-xl mx-auto">
                {bbbReason ??
                  'CricketData.org did not return ball-by-ball commentary for this fixture or plan.'}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-800/80">
              {bbbEvents.slice(0, 30).map((ev, idx) => (
                <div key={idx} className="py-3.5 first:pt-0 last:pb-0 flex items-start gap-4">
                  <span className="font-mono text-xs font-bold text-cyan-300 w-12 shrink-0 tabular-nums">
                    {ev.over}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-slate-400">
                      {ev.bowler} to {ev.batsman}
                    </p>
                    <p className="text-sm text-slate-100 mt-0.5">{ev.text}</p>
                  </div>
                  <span
                    className={`font-mono text-xs font-bold shrink-0 ${
                      ev.isWicket
                        ? 'text-rose-400'
                        : ev.isBoundary
                        ? 'text-emerald-400'
                        : 'text-slate-300'
                    }`}
                  >
                    {ev.isWicket ? 'W' : `${ev.runs}`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
