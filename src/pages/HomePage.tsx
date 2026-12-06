import React from 'react';
import {
  Activity,
  ArrowRight,
  Bell,
  Clock,
  MapPin,
  Target,
  Trophy,
  Users,
} from 'lucide-react';
import { useFanXI } from '../context/FanXIContext';
import { EMOTIONS, STADIUM_HERO_IMAGE } from '../data/mockData';
import { Avatar } from '../components/ui/Avatar';
import { EmotionIndicator } from '../components/ui/EmotionBadge';

export const HomePage: React.FC = () => {
  const {
    state,
    currentUser,
    leaderboard,
    dominantMood,
    unreadCount,
    setActiveRoute,
  } = useFanXI();

  const { match, room, activities, predictions } = state;
  const openPredictionsCount = predictions.filter((p) => p.status === 'open').length;
  const runsNeeded = Math.max(0, match.target - match.scoreRuns);
  const ballsLeft = Math.max(0, 120 - match.ballsBowled);
  const progressPct = Math.min(100, Math.round((match.scoreRuns / match.target) * 100));

  const todayLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="space-y-8">
      {/* Top Welcome Section */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <Avatar
            name={currentUser.name}
            avatarUrl={currentUser.avatarUrl}
            initials={currentUser.initials}
            accentHex={currentUser.accentHex}
            size="lg"
            ring
          />
          <div>
            <p className="text-xs text-slate-400">{todayLabel}</p>
            <h2 className="text-2xl lg:text-3xl font-display font-bold text-white tracking-tight mt-0.5">
              Welcome back, {currentUser.name}
            </h2>
            <p className="text-sm text-slate-400 mt-0.5">
              Predict the game. Feel every moment. Challenge your friends.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start sm:self-center">
          <button
            type="button"
            onClick={() => setActiveRoute('live_matches')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/20 transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>Open Live Cricket</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setActiveRoute('notifications')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-800 bg-[#0D1424] text-xs font-medium text-slate-200 hover:border-slate-700 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Bell className="h-4 w-4 text-violet-400" />
            <span>{unreadCount} Unread Alerts</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveRoute('room')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#A3E635] text-slate-950 text-xs font-semibold hover:bg-[#b5f24b] transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>Enter My Room</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {/* Featured Match Card + Social Room Overview */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        {/* Featured Match Hero Card */}
        <div className="xl:col-span-8 relative overflow-hidden rounded-2xl border border-slate-800 bg-[#0D1424] flex flex-col justify-between">
          <div className="absolute inset-0">
            <img
              src={STADIUM_HERO_IMAGE}
              alt="Wankhede Stadium under night floodlights"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover opacity-30"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#070B14] via-[#0A101E]/90 to-[#070B14]/75" />
          </div>

          <div className="relative p-6 lg:p-8 space-y-6">
            {/* Match Metadata Line (Zero-pill clean text) */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-[#A3E635]">Simulated Demo Match</span>
                <span aria-hidden="true">·</span>
                <span>{match.tournament}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-slate-400">
                  <MapPin className="h-3.5 w-3.5" />
                  {match.venue}
                </span>
              </div>
              <span className="font-mono text-slate-300">{match.status}</span>
            </div>

            {/* Teams & Scoreboard */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              <div className="space-y-4">
                {/* India */}
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="h-11 w-11 rounded-xl bg-sky-500/20 border border-sky-400/30 flex items-center justify-center font-display font-bold text-sm text-sky-300">
                      IND
                    </div>
                    <div>
                      <p className="font-display font-semibold text-lg text-white leading-tight">
                        {match.teamA}
                      </p>
                      <p className="text-xs text-slate-400">Batting</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-mono font-bold text-3xl text-white tabular-nums leading-none">
                      {match.scoreRuns}/{match.scoreWickets}
                    </p>
                    <p className="font-mono text-xs text-slate-400 tabular-nums mt-1">
                      {match.oversDisplay} overs
                    </p>
                  </div>
                </div>

                {/* Australia */}
                <div className="flex items-center justify-between gap-4 pt-3 border-t border-slate-800/70">
                  <div className="flex items-center gap-3">
                    <div className="h-11 w-11 rounded-xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center font-display font-bold text-sm text-amber-300">
                      AUS
                    </div>
                    <div>
                      <p className="font-display font-semibold text-base text-slate-200 leading-tight">
                        {match.teamB}
                      </p>
                      <p className="text-xs text-slate-400">Yet to bat</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-sm font-medium text-slate-300 tabular-nums">
                      Target {match.target}
                    </p>
                    <p className="font-mono text-xs text-amber-400 tabular-nums mt-0.5">
                      RRR {match.requiredRunRate.toFixed(1)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Crease & Next Event Panel */}
              <div className="pt-4 md:pt-0 md:pl-6 md:border-l border-t md:border-t-0 border-slate-800/70 space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>At the crease</span>
                  <span className="font-mono tabular-nums">CRR {match.currentRunRate.toFixed(2)}</span>
                </div>
                <div className="space-y-1.5 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-white font-medium">{match.battingPair.striker}*</span>
                    <span className="font-mono tabular-nums text-[#A3E635]">
                      {match.battingPair.strikerRuns} ({match.battingPair.strikerBalls})
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-300">{match.battingPair.nonStriker}</span>
                    <span className="font-mono tabular-nums text-slate-300">
                      {match.battingPair.nonStrikerRuns} ({match.battingPair.nonStrikerBalls})
                    </span>
                  </div>
                </div>
                <div className="pt-2.5 border-t border-slate-800/70">
                  <p className="text-[11px] text-slate-400">Next match event</p>
                  <p className="text-xs text-slate-200 mt-0.5 flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-[#A3E635] shrink-0" />
                    <span>{match.nextEventPreview}</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Target Progress Bar */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300">
                  {runsNeeded === 0
                    ? 'Target reached!'
                    : `${runsNeeded} runs needed from ${ballsLeft} balls`}
                </span>
                <span className="font-mono tabular-nums text-slate-400">{progressPct}% of target</span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-800/90 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#A3E635] to-cyan-400 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Social Room Overview Card */}
        <div className="xl:col-span-4 rounded-2xl border border-slate-800 bg-[#0D1424] p-6 flex flex-col justify-between space-y-6">
          <div>
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-400">Active Watch Party</p>
              <span className="font-mono text-xs text-slate-400">Code {room.code}</span>
            </div>
            <h3 className="font-display font-bold text-xl text-white mt-1">{room.name}</h3>
            <p className="text-xs text-slate-400 mt-1">
              {state.participants.length} participants · Hosted by {room.hostName}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 py-4 border-y border-slate-800/80">
            <div>
              <p className="text-xs text-slate-400">Your Points</p>
              <p className="font-mono font-bold text-2xl text-[#A3E635] tabular-nums mt-0.5">
                {currentUser.points}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Room Rank</p>
              <p className="font-mono font-bold text-2xl text-white tabular-nums mt-0.5">
                #{currentUser.rank}
                <span className="text-xs font-normal text-slate-500"> / {leaderboard.length}</span>
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Room Mood</p>
              <div className="mt-1">
                <EmotionIndicator emotion={dominantMood.emotion} />
              </div>
            </div>
            <div>
              <p className="text-xs text-slate-400">Open Challenges</p>
              <p className="font-mono font-bold text-2xl text-violet-300 tabular-nums mt-0.5">
                {openPredictionsCount}
              </p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setActiveRoute('predictions')}
              className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg bg-[#A3E635] text-slate-950 font-semibold text-xs hover:bg-[#b5f24b] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Target className="h-3.5 w-3.5 shrink-0" />
              <span>Make a Prediction</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveRoute('fanpulse')}
              className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg bg-violet-500/20 border border-violet-500/35 text-violet-200 font-medium text-xs hover:bg-violet-500/30 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Activity className="h-3.5 w-3.5 shrink-0" />
              <span>Share My Mood</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveRoute('room')}
              className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg bg-slate-800/70 border border-slate-700/70 text-slate-200 font-medium text-xs hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Users className="h-3.5 w-3.5 shrink-0" />
              <span>Enter My Room</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveRoute('leaderboard')}
              className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg bg-slate-800/70 border border-slate-700/70 text-slate-200 font-medium text-xs hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Trophy className="h-3.5 w-3.5 shrink-0" />
              <span>View Leaderboard</span>
            </button>
          </div>
        </div>
      </section>

      {/* Bottom Split: Your Friends Are Feeling + Recent Activity Feed */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Your Friends Are Feeling */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-[#0D1424] p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-display font-semibold text-lg text-white">
                Your Friends Are Feeling
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Live emotional check-ins across {room.name}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveRoute('fanpulse')}
              className="text-xs font-medium text-[#A3E635] hover:underline cursor-pointer whitespace-nowrap"
            >
              Open FanPulse
            </button>
          </div>

          <div className="divide-y divide-slate-800/80">
            {leaderboard.map((member) => {
              const emotionMeta = EMOTIONS[member.mood];
              return (
                <div
                  key={member.id}
                  className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar
                      name={member.name}
                      avatarUrl={member.avatarUrl}
                      initials={member.initials}
                      accentHex={member.accentHex}
                      size="md"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white truncate">
                        {member.name}
                        {member.isCurrentUser && (
                          <span className="ml-2 text-xs text-[#A3E635]">You</span>
                        )}
                      </p>
                      <p className="text-xs text-slate-400 truncate">{member.recentActivity}</p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <EmotionIndicator emotion={member.mood} compact />
                    <p className="text-[11px] text-slate-500 mt-0.5 hidden sm:block">
                      {emotionMeta.scoreValue > 0 ? `+${emotionMeta.scoreValue}` : emotionMeta.scoreValue} mood index
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Activity Feed */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-800 bg-[#0D1424] p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-display font-semibold text-lg text-white">
                Recent Activity Feed
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Predictions, points, and reactions
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveRoute('room')}
              className="text-xs font-medium text-slate-300 hover:text-white cursor-pointer whitespace-nowrap"
            >
              Full Feed
            </button>
          </div>

          <div className="divide-y divide-slate-800/80">
            {activities.slice(0, 6).map((act) => (
              <div key={act.id} className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3">
                <p className="text-sm text-slate-300 leading-snug">
                  <span className="font-medium text-white">{act.memberName}</span>{' '}
                  {act.actionText}
                </p>
                <span className="text-[11px] font-mono text-slate-500 whitespace-nowrap shrink-0">
                  {act.timestamp}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
