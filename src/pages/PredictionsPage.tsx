import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Info,
  Lock,
  Sparkles,
  Target,
  X,
  XCircle,
} from 'lucide-react';
import { useFanXI } from '../context/FanXIContext';
import { PredictionCategory, PredictionChallenge, PredictionStatus } from '../types/fanxi';

type FilterTab = 'all' | PredictionCategory | 'my_picks' | 'history';

const CATEGORY_LABELS: Record<PredictionCategory, string> = {
  next_over: 'Next Over',
  match: 'Match',
  player: 'Player',
  fun: 'Fun Props',
};

function StatusIndicator({ status }: { status: PredictionStatus }) {
  switch (status) {
    case 'open':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A3E635]">
          <Target className="h-3.5 w-3.5" />
          <span>Open</span>
        </span>
      );
    case 'submitted':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-400">
          <Clock className="h-3.5 w-3.5" />
          <span>Submitted</span>
        </span>
      );
    case 'locked':
    case 'pending':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-400">
          <Lock className="h-3.5 w-3.5" />
          <span>{status === 'locked' ? 'Locked' : 'Pending Result'}</span>
        </span>
      );
    case 'correct':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
          <CheckCircle2 className="h-3.5 w-3.5" />
          <span>Correct</span>
        </span>
      );
    case 'incorrect':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-400">
          <XCircle className="h-3.5 w-3.5" />
          <span>Incorrect</span>
        </span>
      );
  }
}

export const PredictionsPage: React.FC = () => {
  const {
    state,
    submitPrediction,
    lockPrediction,
    generateChallenge,
    settlePredictions,
  } = useFanXI();

  const [filter, setFilter] = useState<FilterTab>('all');
  const [selectedChallengeId, setSelectedChallengeId] = useState<string | null>(null);
  const [draftOption, setDraftOption] = useState<string>('');
  const [showScoringGuide, setShowScoringGuide] = useState(false);

  const selectedChallenge = useMemo(
    () => state.predictions.find((p) => p.id === selectedChallengeId) ?? null,
    [state.predictions, selectedChallengeId]
  );

  const openModal = (challenge: PredictionChallenge) => {
    setSelectedChallengeId(challenge.id);
    setDraftOption(challenge.userAnswer ?? challenge.options[0]);
  };

  const filteredPredictions = useMemo(() => {
    switch (filter) {
      case 'all':
        return state.predictions.filter(
          (p) => p.status !== 'correct' && p.status !== 'incorrect'
        );
      case 'my_picks':
        return state.predictions.filter((p) => p.userAnswer !== null);
      case 'history':
        return state.predictions.filter(
          (p) => p.status === 'correct' || p.status === 'incorrect'
        );
      default:
        return state.predictions.filter(
          (p) => p.category === filter && p.status !== 'correct' && p.status !== 'incorrect'
        );
    }
  }, [state.predictions, filter]);

  const submittedOrLockedCount = state.predictions.filter(
    (p) => p.status === 'submitted' || p.status === 'locked' || p.status === 'pending'
  ).length;

  const handleGenerate = () => {
    const created = generateChallenge();
    setFilter('all');
    openModal(created);
  };

  const handleSubmitModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChallenge || !draftOption) return;
    submitPrediction(selectedChallenge.id, draftOption);
    setSelectedChallengeId(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Action & Scoring Strip */}
      <section className="rounded-2xl border border-slate-800 bg-[#0D1424] p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div>
            <p className="text-xs text-slate-400">
              {state.match.teamA} vs {state.match.teamB} · {state.match.scoreRuns}/{state.match.scoreWickets} ({state.match.oversDisplay} ov) · Simulated Demo Settlement
            </p>
            <h2 className="font-display font-bold text-2xl text-white mt-1">
              Predict My Friends Arena
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Lock calls before the over deadline, edit open picks anytime, and outscore {state.room.name}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleGenerate}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-violet-500/20 border border-violet-500/40 text-violet-200 font-semibold text-xs hover:bg-violet-500/30 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="h-4 w-4 text-violet-300" />
              <span>Generate a Challenge</span>
            </button>

            <button
              type="button"
              onClick={settlePredictions}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#A3E635] text-slate-950 font-semibold text-xs hover:bg-[#b5f24b] transition-colors cursor-pointer whitespace-nowrap"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>
                Simulate Settlement{submittedOrLockedCount > 0 ? ` (${submittedOrLockedCount})` : ''}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowScoringGuide((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-slate-700 bg-slate-800/60 text-slate-300 text-xs font-medium hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <Info className="h-4 w-4" />
              <span>Scoring Rules</span>
            </button>
          </div>
        </div>

        {showScoringGuide && (
          <div className="mt-5 pt-5 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div className="space-y-1">
              <p className="font-mono font-bold text-sm text-[#A3E635]">+10 Points</p>
              <p className="font-medium text-white">Simple Prediction</p>
              <p className="text-slate-400">Binary calls like wicket fall, boundary hit, or dot ball.</p>
            </div>
            <div className="space-y-1">
              <p className="font-mono font-bold text-sm text-cyan-400">+20 Points</p>
              <p className="font-medium text-white">Difficult Prediction</p>
              <p className="text-slate-400">Over run brackets, next boundary batter, or finish timing.</p>
            </div>
            <div className="space-y-1">
              <p className="font-mono font-bold text-sm text-violet-400">+30 Points</p>
              <p className="font-medium text-white">Exact Score Prediction</p>
              <p className="text-slate-400">Final innings score range or exact boundary counts.</p>
            </div>
            <div className="space-y-1">
              <p className="font-mono font-bold text-sm text-slate-400">0 Points</p>
              <p className="font-medium text-white">Simulated Demo Notice</p>
              <p className="text-slate-400">Results are resolved locally via demo simulation, never real betting.</p>
            </div>
          </div>
        )}
      </section>

      {/* Category & View Filter Tabs */}
      <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#0D1424] border border-slate-800 overflow-x-auto max-w-full">
        {(
          [
            { id: 'all', label: 'Active Challenges' },
            { id: 'next_over', label: 'Next Over' },
            { id: 'match', label: 'Match' },
            { id: 'player', label: 'Player' },
            { id: 'fun', label: 'Fun' },
            { id: 'my_picks', label: 'My Predictions' },
            { id: 'history', label: 'History' },
          ] as { id: FilterTab; label: string }[]
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setFilter(t.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              filter === t.id
                ? 'bg-[#A3E635] text-slate-950 font-semibold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* History Table View when History tab selected */}
      {filter === 'history' ? (
        <section className="rounded-2xl border border-slate-800 bg-[#0D1424] overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
            <h3 className="font-display font-semibold text-base text-white">
              Settled Prediction History ({filteredPredictions.length})
            </h3>
            <span className="text-xs text-slate-400">Simulated outcomes</span>
          </div>

          {filteredPredictions.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <p className="text-sm text-slate-300">No settled predictions yet.</p>
              <button
                type="button"
                onClick={settlePredictions}
                className="px-4 py-2 rounded-lg bg-[#A3E635] text-slate-950 font-semibold text-xs cursor-pointer"
              >
                Simulate Prediction Settlement
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-xs text-slate-400">
                    <th className="py-3 px-6 font-medium">Question & Context</th>
                    <th className="py-3 px-4 font-medium">Your Answer</th>
                    <th className="py-3 px-4 font-medium">Result Answer</th>
                    <th className="py-3 px-4 font-medium">Status</th>
                    <th className="py-3 px-6 font-medium text-right">Points</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 text-sm">
                  {filteredPredictions.map((pred) => (
                    <tr key={pred.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="py-4 px-6">
                        <p className="font-medium text-white">{pred.question}</p>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {CATEGORY_LABELS[pred.category]} · {pred.overContext}
                        </p>
                      </td>
                      <td className="py-4 px-4 text-slate-200">
                        {pred.userAnswer ?? '—'}
                      </td>
                      <td className="py-4 px-4 text-slate-300">
                        {pred.correctAnswer ?? 'Pending'}
                      </td>
                      <td className="py-4 px-4">
                        <StatusIndicator status={pred.status} />
                      </td>
                      <td className="py-4 px-6 text-right font-mono font-semibold tabular-nums">
                        {pred.status === 'correct' ? (
                          <span className="text-emerald-400">+{pred.pointsValue}</span>
                        ) : (
                          <span className="text-slate-500">0</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ) : (
        /* Challenge Cards Grid */
        <section>
          {filteredPredictions.length === 0 ? (
            <div className="rounded-2xl border border-slate-800 bg-[#0D1424] p-10 text-center space-y-3">
              <p className="text-sm text-slate-300">
                No predictions match this filter right now.
              </p>
              <button
                type="button"
                onClick={handleGenerate}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-violet-500/20 border border-violet-500/40 text-violet-200 text-xs font-semibold cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Generate a Challenge</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {filteredPredictions.map((challenge) => {
                const isReadOnly =
                  challenge.status === 'locked' ||
                  challenge.status === 'correct' ||
                  challenge.status === 'incorrect';
                return (
                  <div
                    key={challenge.id}
                    className="rounded-2xl border border-slate-800 bg-[#0D1424] p-5 flex flex-col justify-between gap-4 hover:border-slate-700 transition-colors"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="text-slate-400 truncate">
                          {CATEGORY_LABELS[challenge.category]} · {challenge.overContext}
                        </span>
                        <span className="font-mono font-semibold text-[#A3E635] shrink-0 tabular-nums">
                          +{challenge.pointsValue} pts
                        </span>
                      </div>

                      <h3 className="font-display font-semibold text-base text-white leading-snug">
                        {challenge.question}
                      </h3>

                      <div className="flex items-center justify-between text-xs pt-1">
                        <StatusIndicator status={challenge.status} />
                        <span className="text-slate-500">
                          {challenge.isGenerated ? 'AI Context · ' : ''}
                          {challenge.deadlineLabel}
                        </span>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-800/80 space-y-3">
                      {challenge.userAnswer ? (
                        <div className="text-xs">
                          <span className="text-slate-400">Your call: </span>
                          <span className="font-medium text-white">{challenge.userAnswer}</span>
                        </div>
                      ) : (
                        <div className="text-xs text-slate-400">
                          {challenge.friendPicks.length} friends already picked
                        </div>
                      )}

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openModal(challenge)}
                          className={`flex-1 py-2.5 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                            isReadOnly
                              ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                              : challenge.userAnswer
                              ? 'bg-cyan-500/15 border border-cyan-500/35 text-cyan-200 hover:bg-cyan-500/25'
                              : 'bg-[#A3E635] text-slate-950 hover:bg-[#b5f24b]'
                          }`}
                        >
                          {isReadOnly
                            ? 'View Details'
                            : challenge.userAnswer
                            ? 'Change Prediction'
                            : 'Select Answer'}
                        </button>

                        {challenge.status === 'submitted' && (
                          <button
                            type="button"
                            onClick={() => lockPrediction(challenge.id)}
                            title="Lock prediction now"
                            className="px-3 py-2.5 rounded-lg border border-slate-700 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            Lock
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Prediction Selection / Detail Modal */}
      {selectedChallenge && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-slate-700 bg-[#0D1424] p-6 shadow-2xl space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-slate-400">
                  {CATEGORY_LABELS[selectedChallenge.category]} · {selectedChallenge.overContext} ·{' '}
                  <span className="font-mono text-[#A3E635]">
                    +{selectedChallenge.pointsValue} pts
                  </span>
                </p>
                <h3 className="font-display font-bold text-lg text-white mt-1">
                  {selectedChallenge.question}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedChallengeId(null)}
                aria-label="Close prediction modal"
                className="p-1.5 text-slate-400 hover:text-white rounded-lg cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex items-center justify-between text-xs py-2 border-y border-slate-800">
              <StatusIndicator status={selectedChallenge.status} />
              <span className="text-slate-400">{selectedChallenge.deadlineLabel}</span>
            </div>

            <form onSubmit={handleSubmitModal} className="space-y-4">
              <div className="space-y-2">
                {selectedChallenge.options.map((opt) => {
                  const isLocked =
                    selectedChallenge.status === 'locked' ||
                    selectedChallenge.status === 'correct' ||
                    selectedChallenge.status === 'incorrect';
                  const isChosen =
                    (isLocked ? selectedChallenge.userAnswer : draftOption) === opt;
                  const isCorrectOpt = selectedChallenge.correctAnswer === opt;

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={isLocked}
                      onClick={() => setDraftOption(opt)}
                      className={`w-full text-left px-4 py-3 rounded-xl border text-sm font-medium transition-colors flex items-center justify-between gap-3 ${
                        isLocked ? 'cursor-default' : 'cursor-pointer'
                      } ${
                        isChosen
                          ? 'border-[#A3E635] bg-[#A3E635]/15 text-white'
                          : 'border-slate-800 bg-[#070B14] text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <span>{opt}</span>
                      {isCorrectOpt && (
                        <span className="text-xs font-mono text-emerald-400">Official Sim Result</span>
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedChallenge.friendPicks.length > 0 && (
                <div className="pt-2 border-t border-slate-800/80">
                  <p className="text-xs text-slate-400 mb-2">Friends in {state.room.name} picked:</p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-300">
                    {selectedChallenge.friendPicks.map((fp) => (
                      <span key={fp.name}>
                        <span className="text-white font-medium">{fp.name}:</span> {fp.pick}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedChallengeId(null)}
                  className="px-4 py-2.5 rounded-lg border border-slate-700 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
                >
                  Close
                </button>
                {selectedChallenge.status !== 'locked' &&
                  selectedChallenge.status !== 'correct' &&
                  selectedChallenge.status !== 'incorrect' && (
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-lg bg-[#A3E635] text-slate-950 font-semibold text-xs hover:bg-[#b5f24b] cursor-pointer"
                    >
                      {selectedChallenge.userAnswer ? 'Update Prediction' : 'Submit Prediction'}
                    </button>
                  )}
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
