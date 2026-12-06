import React, { useState } from 'react';
import {
  CheckCircle2,
  Info,
  Play,
  RotateCcw,
  Save,
  SlidersHorizontal,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useFanXI } from '../context/FanXIContext';
import { AVATAR_OPTIONS } from '../data/mockData';
import { SIMULATED_MATCH_SCRIPT } from '../utils/aiEngines';
import { UserSettings } from '../types/fanxi';
import { Avatar } from '../components/ui/Avatar';

export const SettingsPage: React.FC = () => {
  const {
    state,
    simulateNextMatchEvent,
    simulateFriendReactions,
    settlePredictions,
    resetDemo,
    updateSettings,
  } = useFanXI();

  const [displayName, setDisplayName] = useState(state.settings.displayName);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({ displayName: displayName.trim() || 'Daksh' });
  };

  return (
    <div className="max-w-5xl space-y-8">
      {/* DEMO CONTROLS — Priority Presentation Section */}
      <section className="rounded-2xl border border-[#A3E635]/40 bg-gradient-to-br from-[#0D1424] to-[#0A101E] p-6 lg:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-[#A3E635]">
              <SlidersHorizontal className="h-4 w-4" />
              <span>Presentation & Assignment Controls</span>
            </div>
            <h2 className="font-display font-bold text-xl lg:text-2xl text-white mt-1">
              Demo Controls
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Trigger live simulated match progression, friend mood swings, and prediction scoring across every screen.
            </p>
          </div>
          <div className="font-mono text-xs text-slate-300 tabular-nums">
            {state.match.teamAShort} {state.match.scoreRuns}/{state.match.scoreWickets} ({state.match.oversDisplay} ov) · Step {state.match.simStepIndex}/{SIMULATED_MATCH_SCRIPT.length}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={simulateNextMatchEvent}
            className="p-4 rounded-xl border border-[#A3E635]/35 bg-[#A3E635]/10 hover:bg-[#A3E635]/20 text-left transition-colors cursor-pointer space-y-2"
          >
            <Play className="h-5 w-5 text-[#A3E635]" />
            <div>
              <p className="font-display font-semibold text-sm text-white">
                Simulate Next Match Event
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                Advances overs, runs, events, and friend moods.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={simulateFriendReactions}
            className="p-4 rounded-xl border border-violet-500/35 bg-violet-500/10 hover:bg-violet-500/20 text-left transition-colors cursor-pointer space-y-2"
          >
            <Users className="h-5 w-5 text-violet-300" />
            <div>
              <p className="font-display font-semibold text-sm text-white">
                Simulate Friend Reactions
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                Updates all 5 friends’ moods and FanPulse meter.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={settlePredictions}
            className="p-4 rounded-xl border border-cyan-500/35 bg-cyan-500/10 hover:bg-cyan-500/20 text-left transition-colors cursor-pointer space-y-2"
          >
            <CheckCircle2 className="h-5 w-5 text-cyan-300" />
            <div>
              <p className="font-display font-semibold text-sm text-white">
                Simulate Prediction Results
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                Settles submitted calls and updates leaderboard.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              resetDemo();
              setDisplayName('Daksh');
            }}
            className="p-4 rounded-xl border border-rose-500/35 bg-rose-500/10 hover:bg-rose-500/20 text-left transition-colors cursor-pointer space-y-2"
          >
            <RotateCcw className="h-5 w-5 text-rose-300" />
            <div>
              <p className="font-display font-semibold text-sm text-white">
                Reset Everything
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                Restores initial IND vs AUS 142/4 demo state.
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* Profile & Appearance Preferences */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-[#0D1424] p-6 space-y-6">
          <h3 className="font-display font-semibold text-lg text-white">
            Profile & Appearance
          </h3>

          <form onSubmit={handleSaveName} className="space-y-2">
            <label htmlFor="display-name" className="block text-xs font-medium text-slate-300">
              Display Name
            </label>
            <div className="flex items-center gap-2.5">
              <input
                id="display-name"
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="flex-1 rounded-lg border border-slate-700 bg-[#070B14] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#A3E635]"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#A3E635] text-slate-950 font-semibold text-xs hover:bg-[#b5f24b] cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                <span>Save</span>
              </button>
            </div>
          </form>

          <div>
            <p className="text-xs font-medium text-slate-300 mb-3">Choose Avatar</p>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
              {AVATAR_OPTIONS.map((opt) => {
                const active = state.settings.avatarId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => updateSettings({ avatarId: opt.id })}
                    className={`p-2 rounded-xl border flex flex-col items-center gap-1.5 transition-colors cursor-pointer ${
                      active
                        ? 'border-[#A3E635] bg-[#A3E635]/10'
                        : 'border-slate-800 bg-[#070B14] hover:border-slate-700'
                    }`}
                  >
                    <Avatar
                      name={opt.id}
                      avatarUrl={opt.url}
                      initials={opt.id.slice(0, 2).toUpperCase()}
                      size="md"
                    />
                    <span className="text-[10px] text-slate-300 truncate max-w-full">
                      {opt.label.split(' ')[0]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-300 mb-2.5">Highlight Theme Accent</p>
            <div className="grid grid-cols-3 gap-2.5">
              {(
                [
                  { id: 'lime', label: 'Electric Lime', swatch: 'bg-[#A3E635]' },
                  { id: 'purple', label: 'Vibrant Purple', swatch: 'bg-violet-500' },
                  { id: 'cyan', label: 'Stadium Cyan', swatch: 'bg-cyan-400' },
                ] as { id: UserSettings['accentTheme']; label: string; swatch: string }[]
              ).map((theme) => {
                const active = state.settings.accentTheme === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => updateSettings({ accentTheme: theme.id })}
                    className={`p-3 rounded-xl border flex items-center gap-2.5 text-xs font-medium cursor-pointer ${
                      active
                        ? 'border-white bg-slate-800 text-white'
                        : 'border-slate-800 bg-[#070B14] text-slate-400 hover:text-white'
                    }`}
                  >
                    <span className={`h-3 w-3 rounded-full shrink-0 ${theme.swatch}`} />
                    <span className="truncate">{theme.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Notifications & Presenter Preferences + About */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-slate-800 bg-[#0D1424] p-6 space-y-4">
            <h3 className="font-display font-semibold text-lg text-white">
              Preferences
            </h3>

            {(
              [
                {
                  key: 'notifyPredictions',
                  label: 'Prediction Alerts',
                  desc: 'Notify on submitted and settled picks',
                  value: state.settings.notifyPredictions,
                },
                {
                  key: 'notifyMoods',
                  label: 'Room Mood Shifts',
                  desc: 'Notify when dominant room mood changes',
                  value: state.settings.notifyMoods,
                },
                {
                  key: 'notifyLeaderboard',
                  label: 'Leaderboard Movements',
                  desc: 'Notify when friends overtake your rank',
                  value: state.settings.notifyLeaderboard,
                },
                {
                  key: 'showPresenterBar',
                  label: 'Quick Presenter Demo Bar',
                  desc: 'Show floating 1-click simulation dock',
                  value: state.settings.showPresenterBar,
                },
              ] as const
            ).map((pref) => (
              <div
                key={pref.key}
                className="flex items-center justify-between gap-4 py-2 border-b border-slate-800/70 last:border-b-0"
              >
                <div>
                  <p className="text-sm font-medium text-white">{pref.label}</p>
                  <p className="text-xs text-slate-400">{pref.desc}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={pref.value}
                  onClick={() => updateSettings({ [pref.key]: !pref.value })}
                  className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer shrink-0 ${
                    pref.value ? 'bg-[#A3E635]' : 'bg-slate-700'
                  }`}
                >
                  <span
                    className={`block h-5 w-5 rounded-full bg-slate-950 transition-transform ${
                      pref.value ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            ))}

            <div className="flex items-center justify-between gap-4 pt-2">
              <div className="flex items-center gap-2">
                {state.settings.soundEffects ? (
                  <Volume2 className="h-4 w-4 text-[#A3E635]" />
                ) : (
                  <VolumeX className="h-4 w-4 text-slate-500" />
                )}
                <div>
                  <p className="text-sm font-medium text-white">Sound Effects</p>
                  <p className="text-xs text-slate-400">Subtle UI cue preference</p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={state.settings.soundEffects}
                onClick={() => updateSettings({ soundEffects: !state.settings.soundEffects })}
                className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer shrink-0 ${
                  state.settings.soundEffects ? 'bg-[#A3E635]' : 'bg-slate-700'
                }`}
              >
                <span
                  className={`block h-5 w-5 rounded-full bg-slate-950 transition-transform ${
                    state.settings.soundEffects ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#0D1424] p-6 space-y-2">
            <h3 className="font-display font-semibold text-base text-white flex items-center gap-2">
              <Info className="h-4 w-4 text-cyan-400" />
              <span>About FanXI</span>
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              FanXI is a frontend-only interactive product prototype uniting social cricket predictions
              (Predict My Friends) and real-time emotional watch-party engagement (FanPulse).
              All match data, AI Fan Therapist replies, and challenge generation run locally via
              rule-based demo logic and persist in browser localStorage.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
