import React, { useMemo, useState } from 'react';
import {
  Award,
  Brain,
  Check,
  Copy,
  Crown,
  Flame,
  HeartPulse,
  Lock,
  Share2,
  Target,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import { useFanXI } from '../context/FanXIContext';
import { EMOTIONS, FAN_PERSONALITIES } from '../data/mockData';
import { EmotionId, PredictionCategory } from '../types/fanxi';
import { computeFanPersonality } from '../utils/aiEngines';
import { Avatar } from '../components/ui/Avatar';

function AchievementIcon({ iconKey, unlocked }: { iconKey: string; unlocked: boolean }) {
  const cls = `h-5 w-5 ${unlocked ? 'text-[#A3E635]' : 'text-slate-500'}`;
  switch (iconKey) {
    case 'target':
      return <Target className={cls} />;
    case 'heart-pulse':
      return <HeartPulse className={cls} />;
    case 'brain':
      return <Brain className={cls} />;
    case 'zap':
      return <Zap className={cls} />;
    case 'trophy':
      return <Trophy className={cls} />;
    case 'crown':
      return <Crown className={cls} />;
    case 'flame':
      return <Flame className={cls} />;
    default:
      return <Award className={cls} />;
  }
}

export const ProfilePage: React.FC = () => {
  const { state, currentUser, notifyToast } = useFanXI();
  const [shareOpen, setShareOpen] = useState(false);
  const [copiedCard, setCopiedCard] = useState(false);

  const analysis = useMemo(() => computeFanPersonality(state), [state]);

  const mostCommonEmotion = useMemo(() => {
    const counts = new Map<EmotionId, number>();
    state.emotionalTimeline.forEach((e) => {
      counts.set(e.emotion, (counts.get(e.emotion) ?? 0) + 1);
    });
    let best: EmotionId = currentUser.mood;
    let max = 0;
    counts.forEach((v, k) => {
      if (v > max) {
        max = v;
        best = k;
      }
    });
    return EMOTIONS[best].label;
  }, [state.emotionalTimeline, currentUser.mood]);

  const favouriteCategory = useMemo(() => {
    const counts = new Map<PredictionCategory, number>();
    state.predictions
      .filter((p) => p.userAnswer !== null)
      .forEach((p) => {
        counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
      });
    let best: PredictionCategory = 'next_over';
    let max = 0;
    counts.forEach((v, k) => {
      if (v > max) {
        max = v;
        best = k;
      }
    });
    const labels: Record<PredictionCategory, string> = {
      next_over: 'Next Over Calls',
      match: 'Match Outcomes',
      player: 'Player Props',
      fun: 'Fun Props',
    };
    return labels[best];
  }, [state.predictions]);

  const unlockedCount = state.achievements.filter((a) => a.unlocked).length;

  const shareText = `${currentUser.name} is "${analysis.personality.name}" on FanXI! ${currentUser.points} pts · ${analysis.accuracyPct}% accuracy · Most common mood: ${mostCommonEmotion}. "${analysis.personality.tagline}"`;

  const copyShareCard = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
    } catch {
      // Ignore clipboard failure
    }
    setCopiedCard(true);
    setTimeout(() => setCopiedCard(false), 2000);
    notifyToast('Fan Personality card copied', 'Share it with your cricket group!', 'lime');
  };

  return (
    <div className="space-y-8">
      {/* Top Profile Summary */}
      <section className="rounded-2xl border border-slate-800 bg-[#0D1424] p-6 lg:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <Avatar
              name={currentUser.name}
              avatarUrl={currentUser.avatarUrl}
              initials={currentUser.initials}
              accentHex={currentUser.accentHex}
              size="xl"
              ring
            />
            <div>
              <p className="text-xs text-slate-400">
                {state.room.name} · Rank #{currentUser.rank}
              </p>
              <h2 className="font-display font-bold text-2xl lg:text-3xl text-white mt-0.5">
                {currentUser.name}
              </h2>
              <p className="text-sm text-[#A3E635] font-medium mt-1">
                {analysis.personality.name}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShareOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#A3E635] text-slate-950 font-semibold text-xs hover:bg-[#b5f24b] transition-colors cursor-pointer whitespace-nowrap self-start md:self-center"
          >
            <Share2 className="h-4 w-4" />
            <span>Share Personality Card</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mt-7 pt-6 border-t border-slate-800/80">
          <div>
            <p className="text-xs text-slate-400">Total Points</p>
            <p className="font-mono font-bold text-xl text-[#A3E635] tabular-nums mt-1">
              {currentUser.points}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Matches Joined</p>
            <p className="font-mono font-bold text-xl text-white tabular-nums mt-1">6</p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Submitted</p>
            <p className="font-mono font-bold text-xl text-white tabular-nums mt-1">
              {currentUser.totalPredictions}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Correct Picks</p>
            <p className="font-mono font-bold text-xl text-white tabular-nums mt-1">
              {currentUser.correctPredictions}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Accuracy</p>
            <p className="font-mono font-bold text-xl text-cyan-400 tabular-nums mt-1">
              {analysis.accuracyPct}%
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400">Top Mood / Category</p>
            <p className="text-sm font-semibold text-white mt-1 truncate">
              {mostCommonEmotion} · {favouriteCategory.split(' ')[0]}
            </p>
          </div>
        </div>
      </section>

      {/* A. My Fan Personality Analysis */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-[#0D1424] p-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs text-slate-400">Deterministic Fan Analysis</p>
              <h3 className="font-display font-bold text-2xl text-white mt-1">
                {analysis.personality.name}
              </h3>
              <p className="text-sm text-violet-300 mt-0.5">{analysis.personality.tagline}</p>
            </div>
            <span
              className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0 border border-slate-700 bg-[#070B14]"
              style={{ color: analysis.personality.accentHex }}
            >
              <Brain className="h-5 w-5" />
            </span>
          </div>

          <p className="text-sm text-slate-300 leading-relaxed">
            {analysis.personality.description}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-3 border-t border-slate-800/80">
            <div>
              <p className="text-xs font-semibold text-[#A3E635] mb-2">Core Strengths</p>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {analysis.personality.strengths.map((str) => (
                  <li key={str} className="flex items-start gap-2">
                    <span className="text-[#A3E635] mt-0.5">•</span>
                    <span>{str}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-xs font-semibold text-rose-400 mb-2">Funny Weakness</p>
              <p className="text-xs text-slate-300 leading-relaxed">
                {analysis.personality.funnyWeakness}
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-slate-500">Bold Pick Rate</span>
                  <p className="font-mono font-semibold text-white tabular-nums">
                    {analysis.riskRatioPct}%
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Mood Volatility</span>
                  <p className="font-mono font-semibold text-white">
                    {analysis.volatilityLabel}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* All 6 FanXI Archetypes Reference */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-800 bg-[#0D1424] p-6 space-y-4">
          <div>
            <h3 className="font-display font-semibold text-base text-white">
              FanXI Personality Spectrum
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Calculated from your accuracy, risk appetite, and mood consistency
            </p>
          </div>

          <div className="divide-y divide-slate-800/80">
            {FAN_PERSONALITIES.map((fp) => {
              const isCurrent = fp.id === analysis.personality.id;
              return (
                <div
                  key={fp.id}
                  className={`py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3 ${
                    isCurrent ? 'text-white' : 'text-slate-400'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold flex items-center gap-2">
                      <span
                        className="h-2 w-2 rounded-full shrink-0"
                        style={{ backgroundColor: fp.accentHex }}
                      />
                      <span className="truncate">{fp.name}</span>
                    </p>
                    <p className="text-[11px] text-slate-500 truncate pl-4">{fp.tagline}</p>
                  </div>
                  {isCurrent && (
                    <span className="text-[11px] font-mono font-semibold text-[#A3E635] shrink-0">
                      Active
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* B. Achievements */}
      <section className="rounded-2xl border border-slate-800 bg-[#0D1424] p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display font-semibold text-lg text-white">
              Matchday Achievements
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Badges unlock dynamically as you predict, react, and climb the table
            </p>
          </div>
          <span className="font-mono text-xs text-[#A3E635] tabular-nums">
            {unlockedCount} / {state.achievements.length} Unlocked
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {state.achievements.map((ach) => (
            <div
              key={ach.id}
              className={`rounded-xl border p-4 flex flex-col justify-between gap-3 ${
                ach.unlocked
                  ? 'border-[#A3E635]/35 bg-[#A3E635]/[0.05]'
                  : 'border-slate-800 bg-[#070B14] opacity-75'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div
                  className={`h-10 w-10 rounded-lg flex items-center justify-center ${
                    ach.unlocked ? 'bg-[#A3E635]/15' : 'bg-slate-800/70'
                  }`}
                >
                  <AchievementIcon iconKey={ach.iconKey} unlocked={ach.unlocked} />
                </div>
                {ach.unlocked ? (
                  <span className="font-mono text-[11px] text-[#A3E635]">
                    {ach.unlockedAt ?? 'Unlocked'}
                  </span>
                ) : (
                  <Lock className="h-3.5 w-3.5 text-slate-500" />
                )}
              </div>

              <div>
                <h4 className="font-display font-semibold text-sm text-white">{ach.title}</h4>
                <p className="text-xs text-slate-400 mt-1 leading-snug">
                  {ach.unlocked ? ach.description : ach.requirementHint}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Shareable Personality Card Modal */}
      {shareOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-[#0D1424] p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg text-white">
                Shareable FanXI Card
              </h3>
              <button
                type="button"
                onClick={() => setShareOpen(false)}
                aria-label="Close share card"
                className="p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-2xl border border-[#A3E635]/40 bg-gradient-to-br from-[#131C31] via-[#0A101E] to-[#1A1438] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-display font-extrabold text-sm text-[#A3E635]">FanXI</span>
                <span className="font-mono text-xs text-slate-400">IND vs AUS · {state.room.code}</span>
              </div>

              <div className="flex items-center gap-3.5">
                <Avatar
                  name={currentUser.name}
                  avatarUrl={currentUser.avatarUrl}
                  initials={currentUser.initials}
                  accentHex={currentUser.accentHex}
                  size="lg"
                  ring
                />
                <div>
                  <p className="text-xs text-slate-400">{currentUser.name}</p>
                  <p className="font-display font-bold text-xl text-white">
                    {analysis.personality.name}
                  </p>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                {analysis.personality.tagline}
              </p>

              <div className="pt-3 border-t border-slate-700/60 grid grid-cols-3 gap-2 text-center font-mono">
                <div>
                  <p className="text-[10px] text-slate-400">Points</p>
                  <p className="text-sm font-bold text-[#A3E635] tabular-nums">{currentUser.points}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400">Accuracy</p>
                  <p className="text-sm font-bold text-cyan-400 tabular-nums">{analysis.accuracyPct}%</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400">Top Mood</p>
                  <p className="text-sm font-bold text-white">{mostCommonEmotion}</p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={copyShareCard}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#A3E635] text-slate-950 font-semibold text-xs hover:bg-[#b5f24b] cursor-pointer"
            >
              {copiedCard ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              <span>{copiedCard ? 'Copied Summary!' : 'Copy Shareable Summary'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
