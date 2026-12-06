import React, { useState } from 'react';
import {
  Activity,
  BarChart3,
  Bell,
  Compass,
  HelpCircle,
  Home,
  Menu,
  Radio,
  Settings,
  Target,
  Trophy,
  User,
  Users,
  X,
} from 'lucide-react';
import { useFanXI } from '../context/FanXIContext';
import { useLiveCricket } from '../context/LiveCricketContext';
import { NavRoute } from '../types/fanxi';
import { PresenterDock } from './PresenterDock';
import { Avatar } from './ui/Avatar';

const DEMO_NAV: { id: NavRoute; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'room', label: 'My Room', icon: Users },
  { id: 'predictions', label: 'Demo Predictions', icon: Target },
  { id: 'fanpulse', label: 'FanPulse', icon: Activity },
  { id: 'leaderboard', label: 'Demo Leaderboard', icon: Trophy },
  { id: 'profile', label: 'My Fan Profile', icon: User },
];

const LIVE_NAV: { id: NavRoute; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'live_matches', label: 'Live Cricket', icon: Radio },
  { id: 'live_predictions', label: 'My Live Predictions', icon: Compass },
  { id: 'live_performance', label: 'My Live Performance', icon: BarChart3 },
];

const UTILITY_NAV: { id: NavRoute; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'help', label: 'Help & Rules', icon: HelpCircle },
];

const ROUTE_TITLES: Record<NavRoute, string> = {
  home: 'Demo Dashboard',
  room: 'The Boundary Gang (Demo)',
  predictions: 'Demo Predictions',
  fanpulse: 'FanPulse Studio (Demo)',
  leaderboard: 'Demo Leaderboard',
  profile: 'My Fan Profile (Demo)',
  live_matches: 'Live Cricket Matches',
  live_match_detail: 'Live Match Center',
  live_predictions: 'My Live Predictions',
  live_performance: 'My Live Performance',
  notifications: 'Notifications',
  settings: 'Settings & Demo Controls',
  help: 'How to Play FanXI',
};

export function isLiveNavigationRoute(route: NavRoute): boolean {
  return (
    route === 'live_matches' ||
    route === 'live_match_detail' ||
    route === 'live_predictions' ||
    route === 'live_performance'
  );
}

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    state,
    activeRoute,
    setActiveRoute,
    currentUser,
    unreadCount: demoUnread,
    toasts,
    dismissToast,
  } = useFanXI();

  const { liveMatches, performance: livePerf, unreadLiveAlerts } = useLiveCricket();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const inLiveMode = isLiveNavigationRoute(activeRoute);
  const totalUnread = demoUnread + unreadLiveAlerts;

  const accentTheme = state.settings.accentTheme;
  const accentBg = inLiveMode
    ? 'bg-cyan-400 text-slate-950'
    : accentTheme === 'purple'
    ? 'bg-violet-400 text-slate-950'
    : accentTheme === 'cyan'
    ? 'bg-cyan-400 text-slate-950'
    : 'bg-[#A3E635] text-slate-950';
  const accentText = inLiveMode
    ? 'text-cyan-400'
    : accentTheme === 'purple'
    ? 'text-violet-400'
    : accentTheme === 'cyan'
    ? 'text-cyan-400'
    : 'text-[#A3E635]';

  const navigate = (route: NavRoute) => {
    setActiveRoute(route);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderNavButton = (item: {
    id: NavRoute;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }) => {
    const Icon = item.icon;
    const active =
      activeRoute === item.id ||
      (item.id === 'live_matches' && activeRoute === 'live_match_detail');
    const isLiveItem = isLiveNavigationRoute(item.id);
    const activeClass = isLiveItem
      ? 'bg-cyan-400 text-slate-950 font-semibold'
      : `${accentBg} font-semibold`;

    return (
      <button
        key={item.id}
        type="button"
        onClick={() => navigate(item.id)}
        className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
          active ? activeClass : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
        }`}
      >
        <span className="flex items-center gap-3 min-w-0">
          <Icon className="h-4 w-4 shrink-0" />
          <span className="truncate">{item.label}</span>
        </span>
        {item.id === 'live_matches' && liveMatches.length > 0 && (
          <span
            className={`text-[11px] font-mono tabular-nums px-1.5 py-0.5 rounded ${
              active ? 'bg-slate-950/20 text-slate-950' : 'bg-emerald-500/20 text-emerald-300'
            }`}
          >
            {liveMatches.length}
          </span>
        )}
        {item.id === 'notifications' && totalUnread > 0 && (
          <span
            className={`text-[11px] font-mono tabular-nums px-1.5 py-0.5 rounded ${
              active ? 'bg-slate-950/20 text-slate-950' : 'bg-violet-500/20 text-violet-300'
            }`}
          >
            {totalUnread}
          </span>
        )}
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 flex">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 border-r border-slate-800/80 bg-[#0A101E] z-30">
        <div className="px-6 py-5 border-b border-slate-800/80">
          <button
            type="button"
            onClick={() => navigate(inLiveMode ? 'live_matches' : 'home')}
            className="flex items-center gap-3 text-left cursor-pointer group"
          >
            <div
              className={`h-9 w-9 rounded-lg ${accentBg} flex items-center justify-center font-display font-extrabold text-base tracking-tight shrink-0 transition-colors`}
            >
              FX
            </div>
            <div>
              <span className="font-display font-bold text-lg tracking-tight text-white block leading-none">
                FanXI
              </span>
              <span className="text-[11px] text-slate-400 block mt-1">
                {inLiveMode ? 'Live Cricket · Real Data' : 'Demo · IND vs AUS Sim'}
              </span>
            </div>
          </button>
        </div>

        <nav className="flex-1 px-3.5 py-4 space-y-5 overflow-y-auto" aria-label="Main navigation">
          {/* Demo Experience Group */}
          <div>
            <p className="px-3.5 pb-1.5 text-[11px] font-medium text-slate-500">
              Demo Experience (Simulated)
            </p>
            <div className="space-y-1">{DEMO_NAV.map(renderNavButton)}</div>
          </div>

          {/* Live Cricket Group */}
          <div className="pt-4 border-t border-slate-800/80">
            <p className="px-3.5 pb-1.5 text-[11px] font-medium text-cyan-400/90">
              Live Cricket (CricketData.org)
            </p>
            <div className="space-y-1">{LIVE_NAV.map(renderNavButton)}</div>
          </div>

          {/* Utility Group */}
          <div className="pt-4 border-t border-slate-800/80 space-y-1">
            {UTILITY_NAV.map(renderNavButton)}
          </div>
        </nav>

        {/* Compact Mode-Aware Points Footer in Sidebar */}
        <div className="p-4 border-t border-slate-800/80">
          {inLiveMode ? (
            <button
              type="button"
              onClick={() => navigate('live_performance')}
              className="w-full flex items-center justify-between gap-3 p-2.5 rounded-lg bg-cyan-500/10 border border-cyan-500/25 hover:bg-cyan-500/15 transition-colors text-left cursor-pointer"
            >
              <div className="min-w-0">
                <p className="text-xs font-medium text-cyan-200 truncate">Live Scorebook</p>
                <p className="text-[11px] text-slate-400 font-mono tabular-nums mt-0.5">
                  {livePerf.totalPoints} live pts · {livePerf.accuracyPct}% acc
                </p>
              </div>
              <BarChart3 className="h-4 w-4 text-cyan-400 shrink-0" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate('profile')}
              className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-slate-800/60 transition-colors text-left cursor-pointer"
            >
              <Avatar
                name={currentUser.name}
                avatarUrl={currentUser.avatarUrl}
                initials={currentUser.initials}
                accentHex={currentUser.accentHex}
                size="sm"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-white truncate">{currentUser.name}</p>
                <p className="text-xs text-slate-400 font-mono tabular-nums truncate">
                  Demo #{currentUser.rank} · {currentUser.points} pts
                </p>
              </div>
            </button>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-20 border-b border-slate-800/80 bg-[#070B14]/95 backdrop-blur-md">
          <div className="h-14 lg:h-16 px-4 lg:px-8 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <h1 className="font-display font-semibold text-base lg:text-lg text-white truncate">
                  {ROUTE_TITLES[activeRoute]}
                </h1>
              </div>
              <span className="hidden md:inline-block text-slate-700" aria-hidden="true">
                /
              </span>
              <p className="hidden md:block text-xs text-slate-400 truncate">
                {inLiveMode
                  ? `Live Cricket · ${liveMatches.length} live match(es)`
                  : `${state.room.name} · ${state.match.teamAShort} ${state.match.scoreRuns}/${state.match.scoreWickets} (${state.match.oversDisplay} ov)`}
              </p>
            </div>

            <div className="flex items-center gap-2 lg:gap-3 shrink-0">
              {/* Mode Switcher Compact Control */}
              <div className="hidden sm:flex items-center p-1 rounded-lg border border-slate-800 bg-[#0D1424]">
                <button
                  type="button"
                  onClick={() => navigate('home')}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    !inLiveMode
                      ? 'bg-[#A3E635] text-slate-950 font-semibold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Demo (Sim)
                </button>
                <button
                  type="button"
                  onClick={() => navigate('live_matches')}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    inLiveMode
                      ? 'bg-cyan-400 text-slate-950 font-semibold'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Live Cricket
                </button>
              </div>

              <button
                type="button"
                onClick={() => navigate('notifications')}
                aria-label={`Notifications (${totalUnread} unread)`}
                className="relative min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg border border-slate-800 bg-[#0D1424] text-slate-300 hover:text-white hover:border-slate-700 transition-colors cursor-pointer"
              >
                <Bell className="h-4 w-4" />
                {totalUnread > 0 && (
                  <span
                    className={`absolute -top-1 -right-1 h-4 min-w-[16px] px-1 rounded-full ${accentBg} font-mono text-[10px] font-bold flex items-center justify-center tabular-nums`}
                  >
                    {totalUnread}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => navigate(inLiveMode ? 'live_performance' : 'profile')}
                className="flex items-center gap-2.5 pl-1.5 pr-3 py-1.5 rounded-lg border border-slate-800 bg-[#0D1424] hover:border-slate-700 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Avatar
                  name={currentUser.name}
                  avatarUrl={currentUser.avatarUrl}
                  initials={currentUser.initials}
                  accentHex={currentUser.accentHex}
                  size="xs"
                />
                <span className="hidden sm:inline text-xs font-medium text-slate-200">
                  {inLiveMode ? 'Live' : currentUser.name}
                </span>
                <span className={`text-xs font-mono tabular-nums ${accentText}`}>
                  {inLiveMode ? `${livePerf.totalPoints} pts` : `${currentUser.points} pts`}
                </span>
              </button>
            </div>
          </div>

          {/* Clear Mode Switcher Banner */}
          <div
            className={`px-4 lg:px-8 py-1.5 border-t flex items-center justify-between gap-3 text-xs ${
              inLiveMode
                ? 'border-cyan-500/20 bg-cyan-950/35 text-cyan-200'
                : 'border-amber-500/20 bg-amber-950/25 text-amber-200'
            }`}
          >
            <p className="truncate">
              {inLiveMode
                ? 'LIVE CRICKET MODE · Powered by CricketData.org · Live predictions & points are separate from Demo'
                : 'DEMO EXPERIENCE · Simulated IND vs AUS match & mock friends · Separate from Live Cricket'}
            </p>
            <button
              type="button"
              onClick={() => navigate(inLiveMode ? 'home' : 'live_matches')}
              className="font-semibold underline underline-offset-2 hover:text-white cursor-pointer whitespace-nowrap shrink-0"
            >
              {inLiveMode ? 'Switch to Demo' : 'Open Live Cricket →'}
            </button>
          </div>
        </header>

        {/* Main Scrollable Page Viewport */}
        <main className="flex-1 px-4 py-6 lg:px-8 lg:py-8 pb-24 lg:pb-12 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-[82vw] bg-[#0A101E] border-r border-slate-800 h-full flex flex-col z-10 p-5">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className={`h-8 w-8 rounded-lg ${accentBg} flex items-center justify-center font-display font-extrabold text-sm`}>
                  FX
                </div>
                <span className="font-display font-bold text-lg text-white">FanXI</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="py-4 space-y-5 flex-1 overflow-y-auto">
              <div>
                <p className="px-3 pb-1.5 text-[11px] font-medium text-slate-500">
                  Demo Experience (Simulated)
                </p>
                <div className="space-y-1">{DEMO_NAV.map(renderNavButton)}</div>
              </div>
              <div className="pt-4 border-t border-slate-800">
                <p className="px-3 pb-1.5 text-[11px] font-medium text-cyan-400">
                  Live Cricket (Real Data)
                </p>
                <div className="space-y-1">{LIVE_NAV.map(renderNavButton)}</div>
              </div>
              <div className="pt-4 border-t border-slate-800 space-y-1">
                {UTILITY_NAV.map(renderNavButton)}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Fixed Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 h-16 border-t border-slate-800/90 bg-[#0A101E]/95 backdrop-blur-md grid grid-cols-5 items-center"
      >
        {[
          { id: 'home' as NavRoute, label: 'Demo', icon: Home },
          { id: 'predictions' as NavRoute, label: 'Demo Picks', icon: Target },
          { id: 'live_matches' as NavRoute, label: 'Live', icon: Radio },
          { id: 'live_predictions' as NavRoute, label: 'Live Picks', icon: Compass },
          { id: 'live_performance' as NavRoute, label: 'Live Stats', icon: BarChart3 },
        ].map((item) => {
          const Icon = item.icon;
          const active =
            activeRoute === item.id ||
            (item.id === 'live_matches' && activeRoute === 'live_match_detail');
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.id)}
              className={`h-full flex flex-col items-center justify-center gap-1 text-[10px] font-medium cursor-pointer ${
                active
                  ? isLiveNavigationRoute(item.id)
                    ? 'text-cyan-400'
                    : 'text-[#A3E635]'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="truncate max-w-[68px]">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Collapsible Presenter Demo Bar (Demo routes only) */}
      <PresenterDock />

      {/* Toast Stack */}
      <div className="fixed top-24 right-4 lg:right-8 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
        {toasts.map((toast) => {
          const borderTone =
            toast.tone === 'lime'
              ? 'border-[#A3E635]/40'
              : toast.tone === 'purple'
              ? 'border-violet-400/40'
              : toast.tone === 'coral'
              ? 'border-rose-400/40'
              : 'border-cyan-400/40';
          return (
            <div
              key={toast.id}
              className={`pointer-events-auto rounded-xl border ${borderTone} bg-[#0D1424]/95 backdrop-blur-md px-4 py-3 shadow-xl shadow-black/40 flex items-start justify-between gap-3`}
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-white">{toast.title}</p>
                {toast.detail && (
                  <p className="text-xs text-slate-400 mt-0.5 line-clamp-2">{toast.detail}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="text-slate-500 hover:text-slate-200 p-0.5 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
