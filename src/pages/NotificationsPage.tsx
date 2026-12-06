import React, { useState } from 'react';
import {
  Activity,
  Bell,
  Check,
  CheckCheck,
  Radio,
  Target,
  Trash2,
  Trophy,
  Zap,
} from 'lucide-react';
import { useFanXI } from '../context/FanXIContext';
import { useLiveCricket } from '../context/LiveCricketContext';
import { NotificationItem } from '../types/fanxi';
import { LiveNotification } from '../types/live';

function NotificationCategoryIcon({ category }: { category: NotificationItem['category'] }) {
  switch (category) {
    case 'leaderboard':
      return <Trophy className="h-4 w-4 text-[#A3E635]" />;
    case 'prediction':
      return <Target className="h-4 w-4 text-cyan-400" />;
    case 'mood':
      return <Activity className="h-4 w-4 text-violet-400" />;
    case 'points':
      return <Zap className="h-4 w-4 text-emerald-400" />;
    case 'match':
      return <Bell className="h-4 w-4 text-amber-400" />;
  }
}

function LiveNotificationIcon({ category }: { category: LiveNotification['category'] }) {
  switch (category) {
    case 'points':
    case 'result':
      return <Trophy className="h-4 w-4 text-emerald-400" />;
    case 'locked':
    case 'deadline':
      return <Target className="h-4 w-4 text-amber-400" />;
    case 'match_complete':
    case 'event':
      return <Radio className="h-4 w-4 text-cyan-400" />;
  }
}

export const NotificationsPage: React.FC = () => {
  const {
    state,
    unreadCount: demoUnread,
    markNotificationRead,
    markAllNotificationsRead,
    clearNotifications,
    setActiveRoute,
  } = useFanXI();

  const {
    persisted: livePersisted,
    unreadLiveAlerts,
    markLiveAlertRead,
    markAllLiveAlertsRead,
    clearLiveAlerts,
    loadMatchDetail,
    setSelectedMatchId,
  } = useLiveCricket();

  const [scope, setScope] = useState<'demo' | 'live'>('demo');
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const demoItems =
    filter === 'unread'
      ? state.notifications.filter((n) => !n.read)
      : state.notifications;

  const liveItems =
    filter === 'unread'
      ? livePersisted.notifications.filter((n) => !n.read)
      : livePersisted.notifications;

  const handleOpenLiveMatch = (matchId?: string) => {
    if (!matchId) {
      setActiveRoute('live_matches');
      return;
    }
    setSelectedMatchId(matchId);
    setActiveRoute('live_match_detail');
    loadMatchDetail(matchId, false);
  };

  return (
    <div className="max-w-4xl space-y-6">
      <section className="rounded-2xl border border-slate-800 bg-[#0D1424] p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs text-slate-400">
              {demoUnread} demo unread · {unreadLiveAlerts} live unread
            </p>
            <h2 className="font-display font-bold text-2xl text-white mt-0.5">
              Notifications Center
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 rounded-lg bg-[#070B14] border border-slate-800">
              <button
                type="button"
                onClick={() => setScope('demo')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer whitespace-nowrap ${
                  scope === 'demo'
                    ? 'bg-[#A3E635] text-slate-950 font-semibold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Demo Alerts ({demoUnread})
              </button>
              <button
                type="button"
                onClick={() => setScope('live')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer whitespace-nowrap ${
                  scope === 'live'
                    ? 'bg-cyan-400 text-slate-950 font-semibold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Live Match Alerts ({unreadLiveAlerts})
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800/80">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#070B14] border border-slate-800">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                filter === 'all' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setFilter('unread')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                filter === 'unread' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Unread
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={scope === 'demo' ? markAllNotificationsRead : markAllLiveAlertsRead}
              disabled={scope === 'demo' ? demoUnread === 0 : unreadLiveAlerts === 0}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-700 text-xs font-medium text-slate-200 hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              <span>Mark all read</span>
            </button>

            <button
              type="button"
              onClick={scope === 'demo' ? clearNotifications : clearLiveAlerts}
              disabled={
                scope === 'demo'
                  ? state.notifications.length === 0
                  : livePersisted.notifications.length === 0
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-700 text-xs font-medium text-rose-300 hover:bg-rose-500/10 disabled:opacity-40 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear</span>
            </button>
          </div>
        </div>
      </section>

      {scope === 'demo' ? (
        <section className="rounded-2xl border border-slate-800 bg-[#0D1424] overflow-hidden">
          {demoItems.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <p className="text-sm text-slate-300">
                {filter === 'unread'
                  ? 'You are all caught up on Demo alerts.'
                  : 'No Demo notifications yet.'}
              </p>
              <button
                type="button"
                onClick={() => setActiveRoute('predictions')}
                className="px-4 py-2 rounded-lg bg-[#A3E635] text-slate-950 font-semibold text-xs cursor-pointer"
              >
                Go to Demo Predictions
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-800/80">
              {demoItems.map((item) => (
                <div
                  key={item.id}
                  onClick={() => !item.read && markNotificationRead(item.id)}
                  className={`p-5 flex items-start justify-between gap-4 transition-colors ${
                    item.read
                      ? 'bg-transparent'
                      : 'bg-[#A3E635]/[0.04] hover:bg-[#A3E635]/[0.07] cursor-pointer'
                  }`}
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="h-9 w-9 rounded-lg border border-slate-800 bg-[#070B14] flex items-center justify-center shrink-0 mt-0.5">
                      <NotificationCategoryIcon category={item.category} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className={`text-sm font-semibold ${item.read ? 'text-slate-200' : 'text-white'}`}>
                          {item.title}
                        </p>
                        {!item.read && (
                          <span className="text-[11px] font-mono text-[#A3E635]">New</span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-mono text-xs text-slate-500">{item.timestamp}</span>
                    {!item.read && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          markNotificationRead(item.id);
                        }}
                        aria-label="Mark notification as read"
                        className="p-1.5 rounded-lg border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      ) : (
        <section className="rounded-2xl border border-slate-800 bg-[#0D1424] overflow-hidden">
          {liveItems.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <p className="text-sm text-slate-300">
                No live match alerts yet. Submit a live prediction to track deadlines, locks, and settlements here.
              </p>
              <button
                type="button"
                onClick={() => setActiveRoute('live_matches')}
                className="px-4 py-2 rounded-lg bg-cyan-400 text-slate-950 font-semibold text-xs cursor-pointer"
              >
                Browse Live Cricket
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-800/80">
              {liveItems.map((item) => (
                <div
                  key={item.id}
                  onClick={() => {
                    if (!item.read) markLiveAlertRead(item.id);
                    if (item.matchId) handleOpenLiveMatch(item.matchId);
                  }}
                  className={`p-5 flex items-start justify-between gap-4 transition-colors cursor-pointer ${
                    item.read
                      ? 'hover:bg-slate-800/30'
                      : 'bg-cyan-500/[0.05] hover:bg-cyan-500/[0.08]'
                  }`}
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="h-9 w-9 rounded-lg border border-slate-800 bg-[#070B14] flex items-center justify-center shrink-0 mt-0.5">
                      <LiveNotificationIcon category={item.category} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className={`text-sm font-semibold ${item.read ? 'text-slate-200' : 'text-white'}`}>
                          {item.title}
                        </p>
                        {!item.read && (
                          <span className="text-[11px] font-mono text-cyan-400">New</span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-mono text-xs text-slate-500">
                      {new Date(item.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    {!item.read && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          markLiveAlertRead(item.id);
                        }}
                        aria-label="Mark live alert as read"
                        className="p-1.5 rounded-lg border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
