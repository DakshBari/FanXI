import React, { useMemo, useState } from 'react';
import {
  Activity,
  Bot,
  MessageCircle,
  RotateCcw,
  Send,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useFanXI } from '../context/FanXIContext';
import { EMOTIONS, EMOTION_LIST } from '../data/mockData';
import { EmotionId } from '../types/fanxi';
import { Avatar } from '../components/ui/Avatar';
import { EmotionIcon, EmotionIndicator } from '../components/ui/EmotionBadge';

const SUGGESTED_PROMPTS = [
  "I'm nervous. India needs too many runs.",
  "I'm frustrated. That was a terrible shot.",
  'I think India will win.',
  'How do I beat Rohan on the leaderboard?',
];

export const FanPulsePage: React.FC = () => {
  const {
    state,
    currentUser,
    moodBreakdown,
    dominantMood,
    selectMood,
    sendTherapistMessage,
    resetTherapistChat,
  } = useFanXI();

  const [moodNote, setMoodNote] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [selectedEventId, setSelectedEventId] = useState<string>(
    state.match.events[state.match.events.length - 1]?.id ?? 'ev-13'
  );

  const recentEvents = useMemo(
    () => state.match.events.slice(-6),
    [state.match.events]
  );

  const selectedEvent = useMemo(
    () =>
      state.match.events.find((e) => e.id === selectedEventId) ??
      state.match.events[state.match.events.length - 1],
    [state.match.events, selectedEventId]
  );

  const journeyChartData = useMemo(
    () =>
      state.emotionalTimeline.map((entry) => ({
        over: entry.overLabel,
        score: entry.scoreValue,
        mood: EMOTIONS[entry.emotion].label,
        event: entry.matchEvent,
      })),
    [state.emotionalTimeline]
  );

  const prevDominantMeta = EMOTIONS[state.previousMoodLeader];
  const moodShiftLabel =
    state.previousMoodLeader === dominantMood.emotion
      ? `Steady at ${dominantMood.label}`
      : `Shifted from ${prevDominantMeta.label} to ${dominantMood.label}`;

  const handleMoodPick = (emotionId: EmotionId) => {
    selectMood(emotionId, moodNote.trim() || undefined);
    setMoodNote('');
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    sendTherapistMessage(chatInput);
    setChatInput('');
  };

  return (
    <div className="space-y-8">
      {/* Row 1: Live Mood Check + FanPulse Meter */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        {/* A. Live Mood Check */}
        <div className="xl:col-span-7 rounded-2xl border border-slate-800 bg-[#0D1424] p-6 flex flex-col justify-between space-y-5">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-slate-400">
                Live Mood Check · {state.match.oversDisplay} overs ({state.match.scoreRuns}/{state.match.scoreWickets})
              </p>
              <EmotionIndicator emotion={currentUser.mood} compact />
            </div>
            <h2 className="font-display font-bold text-xl lg:text-2xl text-white mt-1">
              How are you feeling about this match right now?
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Select an emotion to update your status, shift the FanPulse meter, and log a timeline beat.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {EMOTION_LIST.map((em) => {
              const isSelected = currentUser.mood === em.id;
              return (
                <button
                  key={em.id}
                  type="button"
                  onClick={() => handleMoodPick(em.id)}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                    isSelected
                      ? `${em.borderClass} ${em.bgClass}`
                      : 'border-slate-800 bg-[#070B14] hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={em.textClass}>
                      <EmotionIcon emotion={em.id} className="h-4 w-4" />
                    </span>
                    <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                      {em.scoreValue > 0 ? `+${em.scoreValue}` : em.scoreValue}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{em.label}</p>
                    <p className="text-[11px] text-slate-400 leading-snug mt-0.5 line-clamp-2">
                      {em.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={moodNote}
              onChange={(e) => setMoodNote(e.target.value)}
              placeholder="Optional reaction note before clicking a mood (e.g. 'That yorker terrified me!')"
              className="flex-1 rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-400"
            />
          </div>
        </div>

        {/* B. FanPulse Meter */}
        <div className="xl:col-span-5 rounded-2xl border border-slate-800 bg-[#0D1424] p-6 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-display font-semibold text-lg text-white flex items-center gap-2">
                <Activity className="h-4 w-4 text-violet-400" />
                <span>FanPulse Meter</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">{moodShiftLabel}</p>
            </div>
            <div className="text-right">
              <p className="font-mono font-bold text-xl text-white tabular-nums">
                {dominantMood.percentage}%
              </p>
              <p className="text-[11px] text-slate-400">
                {dominantMood.count} of {state.participants.length} {dominantMood.label}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center my-4">
            <div className="h-48 w-full relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={moodBreakdown}
                    dataKey="count"
                    nameKey="label"
                    innerRadius={52}
                    outerRadius={76}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {moodBreakdown.map((slice) => (
                      <Cell key={slice.emotion} fill={slice.colorHex} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: unknown, name: unknown) => [
                      `${value} fan(s)`,
                      String(name),
                    ]}
                    contentStyle={{
                      backgroundColor: '#0A101E',
                      borderColor: 'rgba(148,163,184,0.25)',
                      borderRadius: '10px',
                      fontSize: '12px',
                      color: '#F8FAFC',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-[11px] text-slate-400">Top Mood</span>
                <span className="font-display font-bold text-sm text-white">
                  {dominantMood.label}
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              {moodBreakdown.map((slice) => (
                <div key={slice.emotion} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: slice.colorHex }}
                    />
                    <span className="text-slate-200 truncate">{slice.label}</span>
                  </div>
                  <span className="font-mono tabular-nums text-slate-400 shrink-0">
                    {slice.percentage}% ({slice.count})
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Individual Friends Strip */}
          <div className="pt-4 border-t border-slate-800/80 grid grid-cols-3 sm:grid-cols-6 gap-2">
            {state.participants.map((p) => (
              <div key={p.id} className="flex flex-col items-center text-center gap-1">
                <Avatar
                  name={p.name}
                  avatarUrl={p.avatarUrl}
                  initials={p.initials}
                  accentHex={p.accentHex}
                  size="sm"
                  ring={p.isCurrentUser}
                />
                <span className="text-[11px] text-slate-300 truncate max-w-full">{p.name}</span>
                <span className={`text-[10px] font-medium ${EMOTIONS[p.mood].textClass}`}>
                  {EMOTIONS[p.mood].label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Row 2: C. Mood vs Match Dual-Layer Timeline + F. Room Mood Comparison */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Mood vs Match */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-[#0D1424] p-6 space-y-5">
          <div>
            <h3 className="font-display font-semibold text-lg text-white">
              Mood vs Match Timeline
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Click any match event to inspect how {state.room.name} reacted at that exact ball.
            </p>
          </div>

          <div className="space-y-2.5">
            {recentEvents.map((ev) => {
              const isSelected = selectedEvent?.id === ev.id;
              return (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => setSelectedEventId(ev.id)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer grid grid-cols-1 sm:grid-cols-12 gap-2 items-center ${
                    isSelected
                      ? 'border-violet-400/50 bg-violet-500/10'
                      : 'border-slate-800 bg-[#070B14] hover:border-slate-700'
                  }`}
                >
                  <div className="sm:col-span-2 font-mono text-xs font-semibold text-[#A3E635] tabular-nums">
                    {ev.over} ov
                  </div>
                  <div className="sm:col-span-7 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{ev.title}</p>
                    <p className="text-xs text-slate-400 truncate">{ev.description}</p>
                  </div>
                  <div className="sm:col-span-3 sm:text-right">
                    <EmotionIndicator emotion={ev.roomDominantMood} compact />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Event Breakdown + AI Interpretation */}
          {selectedEvent && (
            <div className="pt-4 border-t border-slate-800 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-mono text-slate-400">
                  {selectedEvent.over} overs · {selectedEvent.moodCountSummary}
                </p>
                <EmotionIndicator emotion={selectedEvent.roomDominantMood} compact />
              </div>
              <p className="text-sm text-slate-200">{selectedEvent.description}</p>
              <div className="rounded-xl border border-violet-500/25 bg-violet-500/10 p-3.5">
                <p className="text-[11px] font-medium text-violet-300">
                  Simulated Local Insight
                </p>
                <p className="text-xs text-slate-200 mt-1">{selectedEvent.aiInterpretation}</p>
              </div>
            </div>
          )}
        </div>

        {/* F. Room Mood Comparison for Selected Event */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-800 bg-[#0D1424] p-6 space-y-5">
          <div>
            <h3 className="font-display font-semibold text-lg text-white">
              Room Mood Comparison
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              How each friend reacted to{' '}
              <span className="text-slate-200 font-medium">
                {selectedEvent ? `${selectedEvent.over} ov (${selectedEvent.title})` : 'latest ball'}
              </span>
            </p>
          </div>

          <div className="divide-y divide-slate-800/80">
            {state.participants.map((member) => {
              const reactionEmotion =
                selectedEvent?.friendMoods[member.id] ?? member.mood;
              return (
                <div
                  key={member.id}
                  className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar
                      name={member.name}
                      avatarUrl={member.avatarUrl}
                      initials={member.initials}
                      accentHex={member.accentHex}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white truncate">
                        {member.name}
                        {member.isCurrentUser && (
                          <span className="ml-1.5 text-xs text-[#A3E635]">You</span>
                        )}
                      </p>
                      <p className="text-[11px] text-slate-400">{member.personaTag}</p>
                    </div>
                  </div>
                  <EmotionIndicator emotion={reactionEmotion} />
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Row 3: D. AI Fan Therapist + E. Emotional Match Timeline */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* D. AI Fan Therapist */}
        <div className="lg:col-span-6 rounded-2xl border border-slate-800 bg-[#0D1424] p-6 flex flex-col justify-between min-h-[480px]">
          <div>
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-violet-500/20 border border-violet-500/35 flex items-center justify-center text-violet-300 shrink-0">
                  <Bot className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-base text-white">
                    AI Fan Therapist
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Cricket entertainment companion · Local rule-based demo logic
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={resetTherapistChat}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 text-xs text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Chat</span>
              </button>
            </div>

            {/* Chat History */}
            <div className="py-4 space-y-3 max-h-72 overflow-y-auto pr-1">
              {state.therapistMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-[#A3E635] text-slate-950 font-medium'
                        : 'bg-[#070B14] border border-slate-800 text-slate-200'
                    }`}
                  >
                    <p>{msg.text}</p>
                    <p
                      className={`text-[10px] font-mono mt-1 ${
                        msg.sender === 'user' ? 'text-slate-800' : 'text-slate-500'
                      }`}
                    >
                      {msg.timestamp}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-800 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {SUGGESTED_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendTherapistMessage(prompt)}
                  className="text-[11px] px-2.5 py-1.5 rounded-lg border border-slate-800 bg-[#070B14] text-slate-300 hover:text-white hover:border-violet-400/50 transition-colors cursor-pointer text-left"
                >
                  {prompt}
                </button>
              ))}
            </div>

            <form onSubmit={handleSendChat} className="flex items-center gap-2">
              <div className="relative flex-1">
                <MessageCircle className="h-4 w-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Vent about that shot or ask for match therapy..."
                  className="w-full rounded-lg border border-slate-700 bg-[#070B14] pl-9 pr-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-400"
                />
              </div>
              <button
                type="submit"
                aria-label="Send message to AI Fan Therapist"
                className="px-4 py-2.5 rounded-lg bg-violet-500 text-white font-semibold text-xs hover:bg-violet-400 transition-colors cursor-pointer inline-flex items-center gap-1.5 shrink-0"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Send</span>
              </button>
            </form>
          </div>
        </div>

        {/* E. Emotional Match Timeline */}
        <div className="lg:col-span-6 rounded-2xl border border-slate-800 bg-[#0D1424] p-6 flex flex-col justify-between space-y-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display font-semibold text-lg text-white flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-[#A3E635]" />
                <span>Your Emotional Match Journey</span>
              </h3>
              <span className="text-[11px] font-mono text-slate-400">Index +3 to -3</span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Playful visualization of your match highs and lows—not a scientific psychological measurement.
            </p>
          </div>

          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={journeyChartData} margin={{ top: 8, right: 12, left: -24, bottom: 0 }}>
                <defs>
                  <linearGradient id="moodGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#A3E635" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="over" stroke="#64748B" fontSize={11} />
                <YAxis domain={[-3, 3]} ticks={[-3, -2, -1, 0, 1, 2, 3]} stroke="#64748B" fontSize={11} />
                <ReferenceLine y={0} stroke="rgba(148,163,184,0.35)" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0A101E',
                    borderColor: 'rgba(148,163,184,0.25)',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: '#F8FAFC',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="score"
                  name="Mood Score"
                  stroke="#A3E635"
                  strokeWidth={2.5}
                  fill="url(#moodGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="divide-y divide-slate-800/80 max-h-48 overflow-y-auto pr-1">
            {[...state.emotionalTimeline].reverse().map((entry) => (
              <div key={entry.id} className="py-2.5 first:pt-0 last:pb-0 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs">
                    <EmotionIndicator emotion={entry.emotion} compact />
                    <span className="text-slate-500">·</span>
                    <span className="font-mono text-slate-400">{entry.overLabel}</span>
                    <span className="text-slate-500">·</span>
                    <span className="text-slate-300 truncate">{entry.matchEvent}</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">{entry.reaction}</p>
                </div>
                <span className="font-mono text-[11px] text-slate-500 shrink-0">
                  {entry.timeLabel}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
