import React from 'react';
import {
  ArrowDown,
  ArrowUp,
  Crown,
  Minus,
  Target,
  Trophy,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useFanXI } from '../context/FanXIContext';
import { Avatar } from '../components/ui/Avatar';
import { EmotionIndicator } from '../components/ui/EmotionBadge';

const LINE_COLORS = ['#A3E635', '#22D3EE', '#A78BFA', '#F59E0B'];

export const LeaderboardPage: React.FC = () => {
  const { state, leaderboard, currentUser, setActiveRoute } = useFanXI();

  const topThree = leaderboard.slice(0, 3);
  const podiumOrder =
    topThree.length === 3 ? [topThree[1], topThree[0], topThree[2]] : topThree;

  // Build weekly trajectory chart data combining top 4 players
  const topFour = leaderboard.slice(0, 4);
  const days = topFour[0]?.weeklyPoints.map((d) => d.day) ?? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Today'];
  const weeklyChartData = days.map((day, idx) => {
    const row: Record<string, string | number> = { day };
    topFour.forEach((player) => {
      row[player.name] = player.weeklyPoints[idx]?.points ?? player.points;
    });
    return row;
  });

  const accuracyChartData = leaderboard.map((p) => ({
    name: p.name,
    accuracy: p.accuracyPct,
    points: p.points,
  }));

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-xs text-slate-400">
            {state.room.name} · {state.match.teamA} vs {state.match.teamB}
          </p>
          <h2 className="font-display font-bold text-2xl text-white mt-1">
            Live Room Leaderboard
          </h2>
          <p className="text-sm text-slate-400 mt-0.5">
            Updates instantaneously whenever predictions settle.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setActiveRoute('predictions')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#A3E635] text-slate-950 font-semibold text-xs hover:bg-[#b5f24b] transition-colors cursor-pointer whitespace-nowrap self-start sm:self-center"
        >
          <Target className="h-4 w-4" />
          <span>Score More Points</span>
        </button>
      </section>

      {/* Top 3 Podium Visualization */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5 items-end">
        {podiumOrder.map((player) => {
          const isFirst = player.rank === 1;
          return (
            <div
              key={player.id}
              className={`rounded-2xl border p-6 flex flex-col items-center text-center transition-all ${
                isFirst
                  ? 'border-[#A3E635]/50 bg-gradient-to-b from-[#A3E635]/10 to-[#0D1424] md:order-2 md:pb-8'
                  : player.rank === 2
                  ? 'border-slate-800 bg-[#0D1424] md:order-1'
                  : 'border-slate-800 bg-[#0D1424] md:order-3'
              }`}
            >
              <div className="flex items-center gap-1.5 text-xs font-mono font-bold mb-3">
                {isFirst ? (
                  <span className="inline-flex items-center gap-1 text-[#A3E635]">
                    <Crown className="h-4 w-4" /> Rank #1
                  </span>
                ) : (
                  <span className="text-slate-400">Rank #{player.rank}</span>
                )}
              </div>

              <Avatar
                name={player.name}
                avatarUrl={player.avatarUrl}
                initials={player.initials}
                accentHex={player.accentHex}
                size={isFirst ? 'xl' : 'lg'}
                ring={player.isCurrentUser || isFirst}
              />

              <h3 className="font-display font-bold text-lg text-white mt-3">
                {player.name}
                {player.isCurrentUser && (
                  <span className="ml-1.5 text-xs font-medium text-[#A3E635]">(You)</span>
                )}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">{player.personaTag}</p>

              <div className="mt-4 pt-4 border-t border-slate-800/80 w-full grid grid-cols-2 gap-2 text-center">
                <div>
                  <p className="text-[11px] text-slate-400">Points</p>
                  <p className="font-mono font-bold text-xl text-white tabular-nums">
                    {player.points}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-400">Accuracy</p>
                  <p className="font-mono font-bold text-xl text-cyan-400 tabular-nums">
                    {player.accuracyPct}%
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Full Ranked Table */}
      <section className="rounded-2xl border border-slate-800 bg-[#0D1424] overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <h3 className="font-display font-semibold text-base text-white flex items-center gap-2">
            <Trophy className="h-4 w-4 text-[#A3E635]" />
            <span>Standings — {state.room.name}</span>
          </h3>
          <span className="text-xs font-mono text-slate-400 tabular-nums">
            Your position: #{currentUser.rank} ({currentUser.points} pts)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-xs text-slate-400">
                <th className="py-3 px-6 font-medium">Rank</th>
                <th className="py-3 px-4 font-medium">Player</th>
                <th className="py-3 px-4 font-medium hidden md:table-cell">Current Mood</th>
                <th className="py-3 px-4 font-medium hidden lg:table-cell">Recent Performance</th>
                <th className="py-3 px-4 font-medium text-right">Correct</th>
                <th className="py-3 px-4 font-medium text-right">Accuracy</th>
                <th className="py-3 px-6 font-medium text-right">Total Points</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-sm">
              {leaderboard.map((member) => {
                const delta = member.previousRank - member.rank;
                return (
                  <tr
                    key={member.id}
                    className={`transition-colors ${
                      member.isCurrentUser
                        ? 'bg-[#A3E635]/[0.06]'
                        : 'hover:bg-slate-800/30'
                    }`}
                  >
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2 font-mono tabular-nums">
                        <span
                          className={`font-bold ${
                            member.rank === 1 ? 'text-[#A3E635]' : 'text-white'
                          }`}
                        >
                          #{member.rank}
                        </span>
                        {delta > 0 ? (
                          <span className="inline-flex items-center text-[11px] text-emerald-400">
                            <ArrowUp className="h-3 w-3" />
                            {delta}
                          </span>
                        ) : delta < 0 ? (
                          <span className="inline-flex items-center text-[11px] text-rose-400">
                            <ArrowDown className="h-3 w-3" />
                            {Math.abs(delta)}
                          </span>
                        ) : (
                          <span className="text-slate-600">
                            <Minus className="h-3 w-3" />
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <Avatar
                          name={member.name}
                          avatarUrl={member.avatarUrl}
                          initials={member.initials}
                          accentHex={member.accentHex}
                          size="sm"
                          ring={member.isCurrentUser}
                        />
                        <div>
                          <p className="font-semibold text-white">
                            {member.name}
                            {member.isCurrentUser && (
                              <span className="ml-2 text-xs font-medium text-[#A3E635]">You</span>
                            )}
                          </p>
                          <p className="text-xs text-slate-400">{member.personaTag}</p>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-4 hidden md:table-cell">
                      <EmotionIndicator emotion={member.mood} compact />
                    </td>

                    <td className="py-4 px-4 text-xs text-slate-300 hidden lg:table-cell max-w-xs truncate">
                      {member.recentActivity}
                    </td>

                    <td className="py-4 px-4 text-right font-mono tabular-nums text-slate-200">
                      {member.correctPredictions}/{member.totalPredictions}
                    </td>

                    <td className="py-4 px-4 text-right font-mono tabular-nums text-cyan-400">
                      {member.accuracyPct}%
                    </td>

                    <td className="py-4 px-6 text-right font-mono font-bold text-base tabular-nums text-white">
                      {member.points}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Analytics Charts: Weekly Points + Accuracy Comparison */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-800 bg-[#0D1424] p-6">
          <div className="mb-4">
            <h3 className="font-display font-semibold text-base text-white">
              Weekly Points Trajectory
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Top 4 contenders across this T20 series
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weeklyChartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="day" stroke="#64748B" fontSize={12} />
                <YAxis stroke="#64748B" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0A101E',
                    borderColor: 'rgba(148,163,184,0.25)',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: '#F8FAFC',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                {topFour.map((player, idx) => (
                  <Line
                    key={player.id}
                    type="monotone"
                    dataKey={player.name}
                    stroke={LINE_COLORS[idx % LINE_COLORS.length]}
                    strokeWidth={player.isCurrentUser ? 3 : 2}
                    dot={{ r: 3 }}
                    activeDot={{ r: 5 }}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#0D1424] p-6">
          <div className="mb-4">
            <h3 className="font-display font-semibold text-base text-white">
              Prediction Accuracy Comparison (%)
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Correct calls divided by total predictions
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={accuracyChartData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="name" stroke="#64748B" fontSize={12} />
                <YAxis domain={[0, 100]} stroke="#64748B" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0A101E',
                    borderColor: 'rgba(148,163,184,0.25)',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: '#F8FAFC',
                  }}
                />
                <Bar dataKey="accuracy" name="Accuracy %" fill="#8B5CF6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
    </div>
  );
};
