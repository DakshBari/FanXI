import React, { useState } from 'react';
import {
  Check,
  Copy,
  Flame,
  MessageSquarePlus,
  RotateCcw,
  Send,
  Settings2,
  Shield,
  Target,
  Trophy,
  UserPlus,
  X,
  Zap,
} from 'lucide-react';
import { useFanXI } from '../context/FanXIContext';
import { RoomConfig } from '../types/fanxi';
import { Avatar } from '../components/ui/Avatar';
import { EmotionIndicator } from '../components/ui/EmotionBadge';

type RoomTab = 'overview' | 'feed' | 'settings';

export const RoomPage: React.FC = () => {
  const {
    state,
    leaderboard,
    dominantMood,
    notifyToast,
    addRoomActivity,
    updateRoomSettings,
    resetRoomToDefault,
    setActiveRoute,
  } = useFanXI();

  const { room, match, activities, predictions } = state;
  const [tab, setTab] = useState<RoomTab>('overview');
  const [inviteOpen, setInviteOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedMsg, setCopiedMsg] = useState(false);
  const [customReaction, setCustomReaction] = useState('');

  // Room settings form state
  const [draftName, setDraftName] = useState(room.name);
  const [draftDesc, setDraftDesc] = useState(room.description);
  const [draftMotif, setDraftMotif] = useState<RoomConfig['avatarMotif']>(room.avatarMotif);
  const [draftAccent, setDraftAccent] = useState<RoomConfig['themeAccent']>(room.themeAccent);

  const inviteMessage = `Join "${room.name}" on FanXI! Watch ${match.teamA} vs ${match.teamB} (${match.scoreRuns}/${match.scoreWickets} · ${match.oversDisplay} ov) and challenge us with live predictions. Room code: ${room.code}`;

  const copyText = async (text: string, type: 'code' | 'msg') => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard fallback ignored cleanly in restricted iframes
    }
    if (type === 'code') {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
      notifyToast('Room code copied', room.code, 'lime');
    } else {
      setCopiedMsg(true);
      setTimeout(() => setCopiedMsg(false), 2000);
      notifyToast('Invite message copied', 'Ready to paste to friends', 'lime');
    }
  };

  const handlePostReaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customReaction.trim()) return;
    addRoomActivity(customReaction.trim(), 'mood');
    setCustomReaction('');
  };

  const handleSaveRoom = (e: React.FormEvent) => {
    e.preventDefault();
    updateRoomSettings({
      name: draftName.trim() || 'The Boundary Gang',
      description: draftDesc.trim() || room.description,
      avatarMotif: draftMotif,
      themeAccent: draftAccent,
    });
  };

  const RoomMotifIcon =
    room.avatarMotif === 'flame'
      ? Flame
      : room.avatarMotif === 'cricket'
      ? Target
      : room.avatarMotif === 'bolt'
      ? Zap
      : Trophy;

  const motifAccentClass =
    room.themeAccent === 'purple'
      ? 'bg-violet-500/20 text-violet-300 border-violet-500/35'
      : room.themeAccent === 'cyan'
      ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/35'
      : 'bg-[#A3E635]/15 text-[#A3E635] border-[#A3E635]/35';

  const openChallenges = predictions.filter((p) => p.status === 'open').slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Room Hero Header */}
      <section className="rounded-2xl border border-slate-800 bg-[#0D1424] p-6 lg:p-7">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="flex items-start gap-4">
            <div
              className={`h-14 w-14 rounded-2xl border flex items-center justify-center shrink-0 ${motifAccentClass}`}
            >
              <RoomMotifIcon className="h-7 w-7" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                <span>Private Watch Party</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-slate-200">Code {room.code}</span>
                <span aria-hidden="true">·</span>
                <span>Host: {room.hostName}</span>
                <span aria-hidden="true">·</span>
                <span>{state.participants.length} Members</span>
              </div>
              <h2 className="font-display font-bold text-2xl text-white mt-1">{room.name}</h2>
              <p className="text-sm text-slate-400 mt-1 max-w-2xl">{room.description}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setInviteOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#A3E635] text-slate-950 font-semibold text-xs hover:bg-[#b5f24b] transition-colors cursor-pointer whitespace-nowrap"
            >
              <UserPlus className="h-4 w-4" />
              <span>Invite Friends</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('settings')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-700 bg-slate-800/60 text-slate-200 font-medium text-xs hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Settings2 className="h-4 w-4" />
              <span>Room Settings</span>
            </button>
          </div>
        </div>

        {/* Live Match Strip inside Room */}
        <div className="mt-6 pt-5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-4 text-sm">
          <div className="flex flex-wrap items-center gap-4">
            <span className="font-display font-semibold text-white">
              {match.teamA} vs {match.teamB}
            </span>
            <span className="font-mono font-bold text-[#A3E635] tabular-nums">
              {match.scoreRuns}/{match.scoreWickets} ({match.oversDisplay} ov)
            </span>
            <span className="text-xs text-slate-400">
              Target {match.target} · RRR {match.requiredRunRate.toFixed(1)}
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>Room Mood:</span>
            <EmotionIndicator emotion={dominantMood.emotion} compact />
          </div>
        </div>
      </section>

      {/* Segmented Sub-navigation */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0D1424] border border-slate-800 w-fit">
        {(
          [
            { id: 'overview', label: 'Room Overview' },
            { id: 'feed', label: `Activity Feed (${activities.length})` },
            { id: 'settings', label: 'Room Settings' },
          ] as { id: RoomTab; label: string }[]
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setTab(item.id);
              if (item.id === 'settings') {
                setDraftName(room.name);
                setDraftDesc(room.description);
                setDraftMotif(room.avatarMotif);
                setDraftAccent(room.themeAccent);
              }
            }}
            className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              tab === item.id
                ? 'bg-[#A3E635] text-slate-950 font-semibold'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* TAB 1: ROOM OVERVIEW */}
      {tab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Participants Roster */}
          <div className="lg:col-span-8 rounded-2xl border border-slate-800 bg-[#0D1424] p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="font-display font-semibold text-lg text-white">
                  Participants ({leaderboard.length})
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Live ranks, points, and current match mood
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveRoute('leaderboard')}
                className="text-xs font-medium text-[#A3E635] hover:underline cursor-pointer whitespace-nowrap"
              >
                Full Leaderboard
              </button>
            </div>

            <div className="divide-y divide-slate-800/80">
              {leaderboard.map((member) => (
                <div
                  key={member.id}
                  className={`py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    member.isCurrentUser ? 'bg-[#A3E635]/[0.03] -mx-3 px-3 rounded-xl' : ''
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="font-mono text-sm font-semibold text-slate-400 w-6 tabular-nums shrink-0">
                      #{member.rank}
                    </span>
                    <Avatar
                      name={member.name}
                      avatarUrl={member.avatarUrl}
                      initials={member.initials}
                      accentHex={member.accentHex}
                      size="md"
                      ring={member.isCurrentUser}
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">
                        {member.name}
                        {member.isCurrentUser && (
                          <span className="ml-2 text-xs font-medium text-[#A3E635]">You</span>
                        )}
                        <span className="ml-2 text-xs font-normal text-slate-500">
                          · {member.personaTag}
                        </span>
                      </p>
                      <p className="text-xs text-slate-400 truncate mt-0.5">
                        {member.recentActivity}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-5 pl-9 sm:pl-0 shrink-0">
                    <EmotionIndicator emotion={member.mood} compact />
                    <div className="text-right">
                      <p className="font-mono font-bold text-sm text-white tabular-nums">
                        {member.points} pts
                      </p>
                      <p className="font-mono text-[11px] text-slate-400 tabular-nums">
                        {member.correctPredictions}/{member.totalPredictions} correct
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Upcoming Challenges + Quick Reactions */}
          <div className="lg:col-span-4 space-y-6">
            <div className="rounded-2xl border border-slate-800 bg-[#0D1424] p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display font-semibold text-base text-white">
                  Upcoming Challenges
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveRoute('predictions')}
                  className="text-xs font-medium text-[#A3E635] hover:underline cursor-pointer"
                >
                  Answer All
                </button>
              </div>
              <div className="divide-y divide-slate-800/80">
                {openChallenges.map((ch) => (
                  <div key={ch.id} className="py-3 first:pt-0 last:pb-0">
                    <p className="text-xs text-slate-400">
                      {ch.overContext} · <span className="text-[#A3E635] font-mono">+{ch.pointsValue} pts</span>
                    </p>
                    <p className="text-sm font-medium text-white mt-1">{ch.question}</p>
                    <button
                      type="button"
                      onClick={() => setActiveRoute('predictions')}
                      className="mt-2 text-xs font-medium text-violet-300 hover:text-violet-200 cursor-pointer"
                    >
                      Make your call →
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Feed Snapshot */}
            <div className="rounded-2xl border border-slate-800 bg-[#0D1424] p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display font-semibold text-base text-white">
                  Latest Banter
                </h3>
                <button
                  type="button"
                  onClick={() => setTab('feed')}
                  className="text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
                >
                  Open Feed
                </button>
              </div>
              <div className="space-y-3">
                {activities.slice(0, 4).map((act) => (
                  <div key={act.id} className="text-xs leading-relaxed text-slate-300">
                    <span className="font-semibold text-white">{act.memberName}</span>{' '}
                    {act.actionText}{' '}
                    <span className="text-slate-500 font-mono">· {act.timestamp}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ROOM ACTIVITY FEED */}
      {tab === 'feed' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 rounded-2xl border border-slate-800 bg-[#0D1424] p-6 h-fit">
            <h3 className="font-display font-semibold text-lg text-white flex items-center gap-2">
              <MessageSquarePlus className="h-4 w-4 text-[#A3E635]" />
              <span>Post Room Reaction</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Drop a quick call or emotional reaction into {room.name}.
            </p>

            <form onSubmit={handlePostReaction} className="mt-4 space-y-3">
              <textarea
                rows={3}
                value={customReaction}
                onChange={(e) => setCustomReaction(e.target.value)}
                placeholder="e.g. thinks Suryakumar hits a scoop six next ball!"
                className="w-full rounded-xl border border-slate-700/80 bg-[#070B14] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#A3E635]"
              />
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#A3E635] text-slate-950 font-semibold text-xs hover:bg-[#b5f24b] transition-colors cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Post to Room Feed</span>
              </button>
            </form>

            <div className="mt-5 pt-4 border-t border-slate-800">
              <p className="text-xs text-slate-400 mb-2.5">One-tap watch party calls</p>
              <div className="flex flex-wrap gap-2">
                {[
                  'thinks a six is coming this over!',
                  'is pacing around the sofa right now.',
                  'bets Starc bowls a yorker next.',
                  'says India wins with 2 balls to spare!',
                ].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => addRoomActivity(preset, 'mood')}
                    className="text-left text-xs px-3 py-1.5 rounded-lg border border-slate-700/80 bg-slate-800/40 text-slate-300 hover:text-white hover:border-slate-600 transition-colors cursor-pointer"
                  >
                    + {preset}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-8 rounded-2xl border border-slate-800 bg-[#0D1424] p-6">
            <h3 className="font-display font-semibold text-lg text-white mb-4">
              Live Activity Feed
            </h3>
            <div className="divide-y divide-slate-800/80">
              {activities.map((act) => (
                <div key={act.id} className="py-3.5 first:pt-0 last:pb-0 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm text-slate-200">
                      <span className="font-semibold text-white">{act.memberName}</span>{' '}
                      {act.actionText}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5 capitalize">
                      {act.category} update
                    </p>
                  </div>
                  <span className="font-mono text-xs text-slate-500 whitespace-nowrap shrink-0">
                    {act.timestamp}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: ROOM SETTINGS */}
      {tab === 'settings' && (
        <div className="max-w-2xl rounded-2xl border border-slate-800 bg-[#0D1424] p-6 lg:p-7 space-y-6">
          <div>
            <h3 className="font-display font-semibold text-lg text-white">Room Settings</h3>
            <p className="text-xs text-slate-400 mt-1">
              Customize your private watch party identity or restore defaults.
            </p>
          </div>

          <form onSubmit={handleSaveRoom} className="space-y-5">
            <div>
              <label htmlFor="room-name" className="block text-xs font-medium text-slate-300 mb-1.5">
                Room Name
              </label>
              <input
                id="room-name"
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-[#070B14] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#A3E635]"
              />
            </div>

            <div>
              <label htmlFor="room-desc" className="block text-xs font-medium text-slate-300 mb-1.5">
                Room Description
              </label>
              <textarea
                id="room-desc"
                rows={3}
                value={draftDesc}
                onChange={(e) => setDraftDesc(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-[#070B14] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#A3E635]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-medium text-slate-300 mb-2">Room Emblem</p>
                <div className="grid grid-cols-4 gap-2">
                  {(
                    [
                      { id: 'trophy', icon: Trophy, label: 'Cup' },
                      { id: 'flame', icon: Flame, label: 'Fire' },
                      { id: 'cricket', icon: Target, label: 'Target' },
                      { id: 'bolt', icon: Zap, label: 'Bolt' },
                    ] as { id: RoomConfig['avatarMotif']; icon: React.ComponentType<{ className?: string }>; label: string }[]
                  ).map((opt) => {
                    const Icon = opt.icon;
                    const active = draftMotif === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setDraftMotif(opt.id)}
                        className={`p-2.5 rounded-lg border flex flex-col items-center gap-1 text-[11px] cursor-pointer ${
                          active
                            ? 'border-[#A3E635] bg-[#A3E635]/15 text-[#A3E635]'
                            : 'border-slate-700/80 bg-[#070B14] text-slate-400 hover:text-white'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-slate-300 mb-2">Room Theme Accent</p>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'lime', label: 'Electric Lime', swatch: 'bg-[#A3E635]' },
                      { id: 'purple', label: 'Pulse Purple', swatch: 'bg-violet-500' },
                      { id: 'cyan', label: 'Stadium Cyan', swatch: 'bg-cyan-400' },
                    ] as { id: RoomConfig['themeAccent']; label: string; swatch: string }[]
                  ).map((acc) => {
                    const active = draftAccent === acc.id;
                    return (
                      <button
                        key={acc.id}
                        type="button"
                        onClick={() => setDraftAccent(acc.id)}
                        className={`p-2.5 rounded-lg border flex flex-col items-center gap-1.5 text-[11px] cursor-pointer ${
                          active
                            ? 'border-white bg-slate-800 text-white'
                            : 'border-slate-700/80 bg-[#070B14] text-slate-400 hover:text-white'
                        }`}
                      >
                        <span className={`h-3 w-3 rounded-full ${acc.swatch}`} />
                        <span className="truncate max-w-full">{acc.label.split(' ')[1]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={resetRoomToDefault}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-700 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Room to Default</span>
              </button>

              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#A3E635] text-slate-950 font-semibold text-xs hover:bg-[#b5f24b] cursor-pointer"
              >
                <Shield className="h-3.5 w-3.5" />
                <span>Save Room Changes</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* INVITE FRIENDS MODAL */}
      {inviteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-[#0D1424] p-6 shadow-2xl space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-display font-bold text-lg text-white">
                  Invite Friends to {room.name}
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Share this simulated watch-party room code with your cricket crew.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInviteOpen(false)}
                aria-label="Close invite modal"
                className="p-1.5 text-slate-400 hover:text-white rounded-lg cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#070B14] p-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] text-slate-400">Room Code</p>
                <p className="font-mono font-bold text-2xl tracking-widest text-[#A3E635] mt-0.5">
                  {room.code}
                </p>
              </div>
              <button
                type="button"
                onClick={() => copyText(room.code, 'code')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-white transition-colors cursor-pointer"
              >
                {copiedCode ? <Check className="h-3.5 w-3.5 text-[#A3E635]" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedCode ? 'Copied' : 'Copy Code'}</span>
              </button>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-medium text-slate-300">Sample Invite Message</p>
              <div className="rounded-xl border border-slate-800 bg-[#070B14] p-3.5 text-xs text-slate-300 leading-relaxed">
                {inviteMessage}
              </div>
              <button
                type="button"
                onClick={() => copyText(inviteMessage, 'msg')}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#A3E635] text-slate-950 font-semibold text-xs hover:bg-[#b5f24b] transition-colors cursor-pointer"
              >
                {copiedMsg ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                <span>{copiedMsg ? 'Invite Message Copied!' : 'Copy Invite Message'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
