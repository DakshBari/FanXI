import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Users,
} from 'lucide-react';
import { useFanXI } from '../context/FanXIContext';

export const PresenterDock: React.FC = () => {
  const {
    state,
    activeRoute,
    simulateNextMatchEvent,
    simulateFriendReactions,
    settlePredictions,
    resetDemo,
    setActiveRoute,
  } = useFanXI();
  const [collapsed, setCollapsed] = useState(false);

  const isLiveRoute =
    activeRoute === 'live_matches' ||
    activeRoute === 'live_match_detail' ||
    activeRoute === 'live_predictions' ||
    activeRoute === 'live_performance';

  if (!state.settings.showPresenterBar || isLiveRoute) return null;

  return (
    <div className="fixed bottom-20 right-4 lg:bottom-5 lg:right-6 z-40">
      <div className="rounded-xl border border-slate-700/70 bg-[#0D1424]/95 backdrop-blur-md shadow-2xl shadow-black/50 overflow-hidden max-w-[340px]">
        <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 border-b border-slate-800/80">
          <div className="flex items-center gap-2 min-w-0">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#A3E635] shrink-0" />
            <span className="text-xs font-display font-semibold text-slate-200 truncate">
              Demo Controls (Sim)
            </span>
            <span className="text-[11px] font-mono text-slate-400 tabular-nums shrink-0">
              {state.match.oversDisplay} ov
            </span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setActiveRoute('settings')}
              className="text-[11px] text-slate-400 hover:text-slate-100 px-1.5 py-0.5 rounded transition-colors cursor-pointer whitespace-nowrap"
            >
              Settings
            </button>
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-label={collapsed ? 'Expand demo controls' : 'Collapse demo controls'}
              className="p-1 text-slate-400 hover:text-slate-100 rounded transition-colors cursor-pointer"
            >
              {collapsed ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>

        {!collapsed && (
          <div className="p-2.5 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={simulateNextMatchEvent}
              className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg bg-[#A3E635] text-slate-950 font-semibold text-xs hover:bg-[#b5f24b] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Play className="h-3.5 w-3.5 shrink-0" />
              <span>Next Event</span>
            </button>
            <button
              type="button"
              onClick={simulateFriendReactions}
              className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg bg-violet-500/20 border border-violet-500/35 text-violet-200 font-medium text-xs hover:bg-violet-500/30 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Users className="h-3.5 w-3.5 shrink-0" />
              <span>Friend Moods</span>
            </button>
            <button
              type="button"
              onClick={settlePredictions}
              className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg bg-cyan-500/15 border border-cyan-500/30 text-cyan-200 font-medium text-xs hover:bg-cyan-500/25 transition-colors cursor-pointer whitespace-nowrap"
            >
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              <span>Settle Picks</span>
            </button>
            <button
              type="button"
              onClick={resetDemo}
              className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg bg-slate-800/80 border border-slate-700/70 text-slate-300 font-medium text-xs hover:bg-slate-800 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" />
              <span>Reset</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
