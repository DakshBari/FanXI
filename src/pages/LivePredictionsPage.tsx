import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Info,
  Lock,
  Radio,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import { useFanXI } from '../context/FanXIContext';
import { useLiveCricket } from '../context/LiveCricketContext';
import { LivePrediction, LivePredictionStatus } from '../types/live';

type LivePredFilter = 'all' | 'open' | 'locked' | 'settled';

function LiveStatusBadge({ status }: { status: LivePredictionStatus }) {
  switch (status) {
    case 'open':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-300">
          <Clock className="h-3.5 w-3.5" />
          <span>Open</span>
        </span>
      );
    case 'locked':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-300">
          <Lock className="h-3.5 w-3.5" />
          <span>Locked · Pending</span>
        </span>
      );
    case 'won':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
          <CheckCircle2 className="h-3.5 w-3.5" />
          <span>Won</span>
        </span>
      );
    case 'lost':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-400">
          <XCircle className="h-3.5 w-3.5" />
          <span>Lost</span>
        </span>
      );
    case 'cancelled':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400">
          <Info className="h-3.5 w-3.5" />
          <span>Cancelled</span>
        </span>
      );
  }
}

export const LivePredictionsPage: React.FC = () => {
  const { setActiveRoute, notifyToast } = useFanXI();
  const {
    persisted,
    editLivePrediction,
    lockLivePrediction,
    refreshMatches,
    runSettlementSweep,
    setSelectedMatchId,
    loadMatchDetail,
  } = useLiveCricket();

  const [filter, setFilter] = useState<LivePredFilter>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editOption, setEditOption] = useState('');

  const filtered = useMemo(() => {
    switch (filter) {
      case 'open':
        return persisted.predictions.filter((p) => p.status === 'open');
      case 'locked':
        return persisted.predictions.filter((p) => p.status === 'locked');
      case 'settled':
        return persisted.predictions.filter(
          (p) => p.status === 'won' || p.status === 'lost' || p.status === 'cancelled'
        );
      default:
        return persisted.predictions;
    }
  }, [persisted.predictions, filter]);

  const handleCheckResults = async () => {
    await refreshMatches(true);
    runSettlementSweep();
    notifyToast('Live results checked', 'Settled any completed verifiable predictions', 'cyan');
  };

  const openEditor = (pred: LivePrediction) => {
    setEditingId(pred.id);
    setEditOption(pred.selectedAnswer);
  };

  const handleSaveEdit = (e: React.FormEvent, pred: LivePrediction) => {
    e.preventDefault();
    const res = editLivePrediction(pred.id, editOption);
    notifyToast(res.ok ? 'Pick updated' : 'Update rejected', res.message, res.ok ? 'cyan' : 'coral');
    if (res.ok) setEditingId(null);
  };

  const goToMatch = (matchId: string) => {
    setSelectedMatchId(matchId);
    setActiveRoute('live_match_detail');
    loadMatchDetail(matchId, false);
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-800 bg-[#0D1424] p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-xs text-cyan-400 font-medium">
            Browser-Local Live Scorebook · Separate from Demo
          </p>
          <h2 className="font-display font-bold text-2xl text-white mt-1">
            My Live Predictions
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Saved in this browser’s localStorage (not shared across devices). Locked picks settle strictly from verified CricketData.org outcomes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleCheckResults}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-cyan-400 text-slate-950 font-semibold text-xs hover:bg-cyan-300 cursor-pointer whitespace-nowrap"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Refresh & Verify Results</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveRoute('live_matches')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-700 bg-slate-800/60 text-slate-200 font-medium text-xs hover:bg-slate-800 cursor-pointer whitespace-nowrap"
          >
            <Radio className="h-4 w-4 text-cyan-400" />
            <span>Browse Live Matches</span>
          </button>
        </div>
      </section>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0D1424] border border-slate-800 w-fit">
        {(
          [
            { id: 'all', label: `All (${persisted.predictions.length})` },
            {
              id: 'open',
              label: `Open (${persisted.predictions.filter((p) => p.status === 'open').length})`,
            },
            {
              id: 'locked',
              label: `Locked (${persisted.predictions.filter((p) => p.status === 'locked').length})`,
            },
            {
              id: 'settled',
              label: `Settled (${
                persisted.predictions.filter(
                  (p) => p.status === 'won' || p.status === 'lost' || p.status === 'cancelled'
                ).length
              })`,
            },
          ] as { id: LivePredFilter; label: string }[]
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setFilter(t.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium cursor-pointer whitespace-nowrap ${
              filter === t.id
                ? 'bg-cyan-400 text-slate-950 font-semibold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Predictions List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-[#0D1424] p-10 text-center space-y-3">
          <p className="text-sm text-slate-300">
            No live predictions in this filter yet.
          </p>
          <button
            type="button"
            onClick={() => setActiveRoute('live_matches')}
            className="px-4 py-2 rounded-lg bg-cyan-400 text-slate-950 font-semibold text-xs cursor-pointer"
          >
            Pick a Live Match
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((pred) => {
            const isEditing = editingId === pred.id;
            const deadlineDate = new Date(pred.lockDeadline).toLocaleString([], {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            });

            return (
              <div
                key={pred.id}
                className="rounded-2xl border border-slate-800 bg-[#0D1424] p-5 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <button
                      type="button"
                      onClick={() => goToMatch(pred.matchId)}
                      className="text-xs font-medium text-cyan-400 hover:underline cursor-pointer text-left"
                    >
                      {pred.matchName} →
                    </button>
                    <h3 className="font-display font-semibold text-base text-white mt-1">
                      {pred.question}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1">
                      Picked: <span className="text-white font-medium">{pred.selectedAnswer}</span> ·
                      Deadline: {deadlineDate}
                    </p>
                    {pred.statusReason && (
                      <p className="text-xs text-slate-400 mt-1">{pred.statusReason}</p>
                    )}
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                    <LiveStatusBadge status={pred.status} />
                    <span className="font-mono text-sm font-bold text-white tabular-nums">
                      {pred.status === 'won'
                        ? `+${pred.pointsEarned} pts`
                        : `${pred.pointsValue} pts tier`}
                    </span>
                  </div>
                </div>

                {pred.status === 'open' && !isEditing && (
                  <div className="pt-3 border-t border-slate-800/80 flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => openEditor(pred)}
                      className="px-3.5 py-2 rounded-lg border border-cyan-400/40 bg-cyan-400/15 text-cyan-200 text-xs font-semibold hover:bg-cyan-400/25 cursor-pointer"
                    >
                      Edit Before Lock
                    </button>
                    <button
                      type="button"
                      onClick={() => lockLivePrediction(pred.id)}
                      className="px-3.5 py-2 rounded-lg border border-slate-700 text-slate-300 text-xs font-medium hover:bg-slate-800 cursor-pointer"
                    >
                      Lock Now
                    </button>
                  </div>
                )}

                {isEditing && (
                  <form
                    onSubmit={(e) => handleSaveEdit(e, pred)}
                    className="pt-3 border-t border-slate-800/80 space-y-3"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {pred.options.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setEditOption(opt)}
                          className={`text-left px-3 py-2 rounded-lg border text-xs font-medium cursor-pointer ${
                            editOption === opt
                              ? 'border-cyan-400 bg-cyan-400/15 text-white'
                              : 'border-slate-800 bg-[#070B14] text-slate-300'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-lg bg-cyan-400 text-slate-950 font-semibold text-xs cursor-pointer"
                      >
                        Save Change
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="px-4 py-2 rounded-lg border border-slate-700 text-xs text-slate-300 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
