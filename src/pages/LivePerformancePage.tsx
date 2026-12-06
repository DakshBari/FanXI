import React from 'react';
import {
  BarChart3,
  CheckCircle2,
  Info,
  Radio,
  Trash2,
  Trophy,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useFanXI } from '../context/FanXIContext';
import { useLiveCricket } from '../context/LiveCricketContext';

export const LivePerformancePage: React.FC = () => {
  const { setActiveRoute, notifyToast } = useFanXI();
  const { persisted, performance, clearLivePredictions } = useLiveCricket();

  const recentSettledOrPending = persisted.predictions.slice(0, 10);

  return (
    <div className="space-y-6">
      {/* Header & Isolation Notice */}
      <section className="rounded-2xl border border-slate-800 bg-[#0D1424] p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-xs text-cyan-400 font-medium">
            Live Cricket Scorebook · Isolated from Demo Leaderboard
          </p>
          <h2 className="font-display font-bold text-2xl text-white mt-1">
            My Live Performance
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Tracks points and accuracy earned strictly from real CricketData.org fixtures. Saved locally in this browser.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setActiveRoute('live_matches')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-cyan-400 text-slate-950 font-semibold text-xs hover:bg-cyan-300 cursor-pointer"
          >
            <Radio className="h-4 w-4" />
            <span>Predict on Live Matches</span>
          </button>
          {persisted.predictions.length > 0 && (
            <button
              type="button"
              onClick={() => {
                clearLivePredictions();
                notifyToast('Live predictions cleared', 'Demo leaderboard remains untouched', 'cyan');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-slate-700 text-xs font-medium text-rose-300 hover:bg-rose-500/10 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear Live History</span>
            </button>
          )}
        </div>
      </section>

      {/* KPI Metrics Row */}
      <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: 'Live Points', value: performance.totalPoints, accent: 'text-cyan-400' },
          { label: 'Submitted', value: performance.totalSubmitted, accent: 'text-white' },
          { label: 'Correct', value: performance.wonCount, accent: 'text-emerald-400' },
          { label: 'Incorrect', value: performance.lostCount, accent: 'text-rose-400' },
          { label: 'Pending', value: performance.pendingCount, accent: 'text-amber-300' },
          { label: 'Accuracy', value: `${performance.accuracyPct}%`, accent: 'text-cyan-300' },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl border border-slate-800 bg-[#0D1424] p-5"
          >
            <p className="text-xs text-slate-400">{kpi.label}</p>
            <p className={`font-mono font-bold text-2xl tabular-nums mt-1 ${kpi.accent}`}>
              {kpi.value}
            </p>
          </div>
        ))}
      </section>

      {/* Scoring Rules & Browser Storage Transparency */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-[#0D1424] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-semibold text-base text-white flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-cyan-400" />
              <span>Match-Wise Live Points</span>
            </h3>
            <span className="text-xs text-slate-400">
              {performance.matchWise.length} match(es)
            </span>
          </div>

          {performance.matchWise.length === 0 ? (
            <div className="py-10 text-center space-y-2">
              <p className="text-sm text-slate-300">No live match predictions recorded yet.</p>
              <p className="text-xs text-slate-500">
                Submit a pick on any live or upcoming CricketData.org fixture to populate match-wise analytics.
              </p>
            </div>
          ) : (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={performance.matchWise.map((m) => ({
                    match: m.matchName.split(',')[0].slice(0, 18),
                    points: m.points,
                    won: m.won,
                  }))}
                  margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                  <XAxis dataKey="match" stroke="#64748B" fontSize={11} />
                  <YAxis stroke="#64748B" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0A101E',
                      borderColor: 'rgba(148,163,184,0.25)',
                      borderRadius: '10px',
                      fontSize: '12px',
                      color: '#F8FAFC',
                    }}
                  />
                  <Bar dataKey="points" name="Points Earned" fill="#22D3EE" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-800 bg-[#0D1424] p-6 space-y-5">
          <div>
            <h3 className="font-display font-semibold text-base text-white flex items-center gap-2">
              <Trophy className="h-4 w-4 text-cyan-400" />
              <span>Live Scoring System</span>
            </h3>
            <div className="mt-3 space-y-2 text-xs">
              <div className="flex justify-between py-1.5 border-b border-slate-800/70">
                <span className="text-slate-300">Basic Prediction (Match Winner / 160+)</span>
                <span className="font-mono font-bold text-cyan-300">+10 pts</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-800/70">
                <span className="text-slate-300">Difficult Prediction (Top Batter / Bowler)</span>
                <span className="font-mono font-bold text-cyan-300">+20 pts</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-800/70">
                <span className="text-slate-300">Exact Score Band Prediction</span>
                <span className="font-mono font-bold text-cyan-300">+30 pts</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-slate-300">Incorrect / Cancelled</span>
                <span className="font-mono text-slate-500">0 pts</span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-800/80 text-xs text-slate-400 space-y-1.5">
            <p className="font-medium text-slate-200 flex items-center gap-1.5">
              <Info className="h-3.5 w-3.5 text-cyan-400" />
              <span>Browser-Local Persistence</span>
            </p>
            <p className="leading-relaxed">
              Live predictions and points are persisted in <code className="font-mono text-slate-300">localStorage</code> for this browser only—they are not shared across devices or accounts, and never modify the Demo leaderboard.
            </p>
          </div>
        </div>
      </section>

      {/* Recent Live Prediction History */}
      <section className="rounded-2xl border border-slate-800 bg-[#0D1424] overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <h3 className="font-display font-semibold text-base text-white flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-cyan-400" />
            <span>Recent Live Prediction History</span>
          </h3>
          <span className="text-xs text-slate-400">Most recent 10 picks</span>
        </div>

        {recentSettledOrPending.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            Your live prediction history will appear here after you submit a pick.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-xs text-slate-400">
                  <th className="py-3 px-6 font-medium">Match & Question</th>
                  <th className="py-3 px-4 font-medium">Your Pick</th>
                  <th className="py-3 px-4 font-medium">Verified Answer</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-6 font-medium text-right">Points</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {recentSettledOrPending.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-800/30">
                    <td className="py-3.5 px-6">
                      <p className="font-medium text-white">{p.question}</p>
                      <p className="text-xs text-slate-400">{p.matchName}</p>
                    </td>
                    <td className="py-3.5 px-4 text-slate-200">{p.selectedAnswer}</td>
                    <td className="py-3.5 px-4 text-slate-400">{p.correctAnswer ?? 'Pending'}</td>
                    <td className="py-3.5 px-4 font-mono text-xs uppercase text-slate-300">
                      {p.status}
                    </td>
                    <td className="py-3.5 px-6 text-right font-mono font-bold tabular-nums text-cyan-300">
                      {p.pointsEarned > 0 ? `+${p.pointsEarned}` : '0'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
