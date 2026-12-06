import React from 'react';
import {
  Activity,
  Bot,
  Play,
  Target,
  Trophy,
  Users,
} from 'lucide-react';
import { useFanXI } from '../context/FanXIContext';

export const HelpPage: React.FC = () => {
  const { setActiveRoute } = useFanXI();

  return (
    <div className="max-w-4xl space-y-6">
      <section className="rounded-2xl border border-slate-800 bg-[#0D1424] p-6 lg:p-8">
        <p className="text-xs font-medium text-[#A3E635]">FanXI Guide</p>
        <h2 className="font-display font-bold text-2xl text-white mt-1">
          How to Play & Explore the Demo
        </h2>
        <p className="text-sm text-slate-400 mt-1.5 leading-relaxed">
          FanXI brings together friendly cricket predictions and live group emotions in one private
          watch-party room. Everything works offline-ready with simulated India vs Australia data.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-2xl border border-slate-800 bg-[#0D1424] p-6 space-y-3">
          <div className="h-10 w-10 rounded-xl bg-[#A3E635]/15 text-[#A3E635] flex items-center justify-center">
            <Target className="h-5 w-5" />
          </div>
          <h3 className="font-display font-semibold text-lg text-white">
            1. Predict My Friends
          </h3>
          <p className="text-sm text-slate-300 leading-relaxed">
            Pick answers across Next Over, Match, Player, and Fun challenges. Edit anytime before
            locking, or click <strong>Generate a Challenge</strong> to create fresh contextual questions.
          </p>
          <p className="text-xs font-mono text-slate-400">
            Scoring: +10 Simple · +20 Difficult · +30 Exact Score · 0 Incorrect
          </p>
          <button
            type="button"
            onClick={() => setActiveRoute('predictions')}
            className="text-xs font-semibold text-[#A3E635] hover:underline cursor-pointer"
          >
            Go to Predictions →
          </button>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#0D1424] p-6 space-y-3">
          <div className="h-10 w-10 rounded-xl bg-violet-500/20 text-violet-300 flex items-center justify-center">
            <Activity className="h-5 w-5" />
          </div>
          <h3 className="font-display font-semibold text-lg text-white">
            2. FanPulse Emotional Meter
          </h3>
          <p className="text-sm text-slate-300 leading-relaxed">
            Check in your match mood across 8 emotions to update the collective room donut chart,
            Mood vs Match timeline, and your personal emotional rollercoaster graph.
          </p>
          <button
            type="button"
            onClick={() => setActiveRoute('fanpulse')}
            className="text-xs font-semibold text-violet-300 hover:underline cursor-pointer"
          >
            Open FanPulse →
          </button>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#0D1424] p-6 space-y-3">
          <div className="h-10 w-10 rounded-xl bg-cyan-500/15 text-cyan-300 flex items-center justify-center">
            <Bot className="h-5 w-5" />
          </div>
          <h3 className="font-display font-semibold text-lg text-white">
            3. AI Fan Therapist
          </h3>
          <p className="text-sm text-slate-300 leading-relaxed">
            Need to vent after a dot-ball sequence or brag after a six? Chat with the local
            cricket-aware entertainment companion inside FanPulse—powered by instant contextual logic.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#0D1424] p-6 space-y-3">
          <div className="h-10 w-10 rounded-xl bg-amber-500/15 text-amber-300 flex items-center justify-center">
            <Play className="h-5 w-5" />
          </div>
          <h3 className="font-display font-semibold text-lg text-white">
            4. Live Demo Simulation
          </h3>
          <p className="text-sm text-slate-300 leading-relaxed">
            Use the floating <strong>Demo Controls</strong> dock or Settings page to advance the
            match ball by ball, trigger friend reactions, settle your predictions, and unlock badges.
          </p>
          <button
            type="button"
            onClick={() => setActiveRoute('settings')}
            className="text-xs font-semibold text-amber-300 hover:underline cursor-pointer"
          >
            Open Demo Controls →
          </button>
        </div>
      </section>

      <section className="rounded-2xl border border-cyan-500/30 bg-[#0D1424] p-6 space-y-3">
        <h3 className="font-display font-semibold text-lg text-white">
          5. Live Cricket Mode (CricketData.org)
        </h3>
        <p className="text-sm text-slate-300 leading-relaxed">
          Switch to <strong className="text-cyan-300">Live Cricket</strong> anytime from the top mode banner or sidebar to browse real-world live, upcoming, and completed matches from CricketData.org. Live predictions lock automatically at their deadline, settle strictly from verified API outcomes, and save to a separate browser scorebook that never affects the Demo leaderboard.
        </p>
        <div className="flex flex-wrap gap-4 pt-1">
          <button
            type="button"
            onClick={() => setActiveRoute('live_matches')}
            className="text-xs font-semibold text-cyan-300 hover:underline cursor-pointer"
          >
            Open Live Cricket →
          </button>
          <button
            type="button"
            onClick={() => setActiveRoute('live_performance')}
            className="text-xs font-semibold text-slate-300 hover:underline cursor-pointer"
          >
            View My Live Performance →
          </button>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-800 bg-[#0D1424] p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Users className="h-5 w-5 text-slate-400" />
          <span className="text-sm text-slate-300">
            Demo watch party: <strong className="text-white">The Boundary Gang</strong> (Code BNDY26)
          </span>
        </div>
        <button
          type="button"
          onClick={() => setActiveRoute('leaderboard')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-700 text-xs font-medium text-white hover:bg-slate-800 cursor-pointer"
        >
          <Trophy className="h-3.5 w-3.5 text-[#A3E635]" />
          <span>View Demo Standings</span>
        </button>
      </section>
    </div>
  );
};
