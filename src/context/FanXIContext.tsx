import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  AVATAR_OPTIONS,
  createInitialState,
  EMOTIONS,
  INITIAL_ACTIVITIES,
} from '../data/mockData';
import {
  EmotionId,
  FanXIState,
  MatchEvent,
  NavRoute,
  Participant,
  PredictionChallenge,
  RoomConfig,
  ToastMessage,
  UserSettings,
} from '../types/fanxi';
import {
  generateContextualChallenge,
  generateTherapistResponse,
  SIMULATED_MATCH_SCRIPT,
} from '../utils/aiEngines';

const STORAGE_KEY = 'fanxi_demo_state_v1';

export interface RankedParticipant extends Participant {
  rank: number;
  accuracyPct: number;
}

export interface MoodSlice {
  emotion: EmotionId;
  label: string;
  count: number;
  percentage: number;
  colorHex: string;
}

interface FanXIContextValue {
  state: FanXIState;
  activeRoute: NavRoute;
  setActiveRoute: (route: NavRoute) => void;
  currentUser: RankedParticipant;
  leaderboard: RankedParticipant[];
  moodBreakdown: MoodSlice[];
  dominantMood: MoodSlice;
  unreadCount: number;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  notifyToast: (title: string, detail?: string, tone?: ToastMessage['tone']) => void;
  submitPrediction: (challengeId: string, answer: string) => void;
  lockPrediction: (challengeId: string) => void;
  generateChallenge: () => PredictionChallenge;
  settlePredictions: () => void;
  selectMood: (emotion: EmotionId, customNote?: string) => void;
  sendTherapistMessage: (text: string) => void;
  resetTherapistChat: () => void;
  addRoomActivity: (text: string, category?: 'prediction' | 'mood' | 'points' | 'match') => void;
  updateRoomSettings: (updates: Partial<RoomConfig>) => void;
  resetRoomToDefault: () => void;
  simulateNextMatchEvent: () => void;
  simulateFriendReactions: () => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  clearNotifications: () => void;
  updateSettings: (updates: Partial<UserSettings>) => void;
  resetDemo: () => void;
}

const FanXIContext = createContext<FanXIContextValue | null>(null);

function loadPersistedState(): FanXIState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as FanXIState;
    if (!parsed || !parsed.match || !Array.isArray(parsed.participants)) {
      return createInitialState();
    }
    return parsed;
  } catch {
    return createInitialState();
  }
}

function getTimeString(): string {
  const now = new Date();
  return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
}

function rankParticipants(participants: Participant[]): RankedParticipant[] {
  const sorted = [...participants].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.correctPredictions !== a.correctPredictions) {
      return b.correctPredictions - a.correctPredictions;
    }
    return a.name.localeCompare(b.name);
  });

  return sorted.map((p, index) => ({
    ...p,
    rank: index + 1,
    accuracyPct:
      p.totalPredictions > 0
        ? Math.round((p.correctPredictions / p.totalPredictions) * 100)
        : 0,
  }));
}

function computeMoodDistribution(participants: Participant[]): {
  slices: MoodSlice[];
  dominant: MoodSlice;
} {
  const counts = new Map<EmotionId, number>();
  participants.forEach((p) => {
    counts.set(p.mood, (counts.get(p.mood) ?? 0) + 1);
  });

  const total = Math.max(1, participants.length);
  const slices: MoodSlice[] = Array.from(counts.entries())
    .map(([emotion, count]) => ({
      emotion,
      label: EMOTIONS[emotion].label,
      count,
      percentage: Math.round((count / total) * 100),
      colorHex: EMOTIONS[emotion].colorHex,
    }))
    .sort((a, b) => b.count - a.count);

  const dominant = slices[0] ?? {
    emotion: 'excited',
    label: 'Excited',
    count: 1,
    percentage: 100,
    colorHex: EMOTIONS.excited.colorHex,
  };

  return { slices, dominant };
}

export const FanXIProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<FanXIState>(() => loadPersistedState());
  const [activeRoute, setActiveRoute] = useState<NavRoute>('home');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in private browsing
    }
  }, [state]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notifyToast = useCallback(
    (title: string, detail?: string, tone: ToastMessage['tone'] = 'lime') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, title, detail, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const leaderboard = useMemo(
    () => rankParticipants(state.participants),
    [state.participants]
  );

  const currentUser = useMemo(
    () => leaderboard.find((p) => p.isCurrentUser) ?? leaderboard[0],
    [leaderboard]
  );

  const { slices: moodBreakdown, dominant: dominantMood } = useMemo(
    () => computeMoodDistribution(state.participants),
    [state.participants]
  );

  const unreadCount = useMemo(
    () => state.notifications.filter((n) => !n.read).length,
    [state.notifications]
  );

  const submitPrediction = useCallback(
    (challengeId: string, answer: string) => {
      let wasUpdate = false;
      let questionText = '';

      setState((prev) => {
        const target = prev.predictions.find((p) => p.id === challengeId);
        if (!target || target.status === 'locked' || target.status === 'correct' || target.status === 'incorrect') {
          return prev;
        }
        wasUpdate = target.userAnswer !== null;
        questionText = target.question;

        const updatedPredictions = prev.predictions.map((p) =>
          p.id === challengeId ? { ...p, userAnswer: answer, status: 'submitted' as const } : p
        );

        const userParticipant = prev.participants.find((p) => p.isCurrentUser);
        const updatedParticipants = prev.participants.map((p) =>
          p.isCurrentUser
            ? {
                ...p,
                totalPredictions: wasUpdate ? p.totalPredictions : p.totalPredictions + 1,
                recentActivity: `${wasUpdate ? 'Updated' : 'Locked'} pick: "${answer}"`,
              }
            : p
        );

        const updatedAchievements = prev.achievements.map((ach) =>
          ach.id === 'ach-first-pred' && !ach.unlocked
            ? { ...ach, unlocked: true, unlockedAt: getTimeString() }
            : ach
        );

        const newActivity = {
          id: `act-${Date.now()}`,
          memberId: userParticipant?.id ?? 'daksh',
          memberName: prev.settings.displayName,
          actionText: `${wasUpdate ? 'updated their prediction to' : 'predicted'} "${answer}" on ${target.overContext}.`,
          category: 'prediction' as const,
          timestamp: 'Just now',
        };

        const newNotifications = prev.settings.notifyPredictions
          ? [
              {
                id: `not-${Date.now()}`,
                title: wasUpdate ? 'Prediction updated' : 'Prediction submitted',
                description: `"${answer}" saved for ${target.question}`,
                timestamp: 'Just now',
                read: false,
                category: 'prediction' as const,
              },
              ...prev.notifications,
            ]
          : prev.notifications;

        return {
          ...prev,
          predictions: updatedPredictions,
          participants: updatedParticipants,
          achievements: updatedAchievements,
          activities: [newActivity, ...prev.activities],
          notifications: newNotifications,
        };
      });

      notifyToast(
        wasUpdate ? 'Prediction updated' : 'Prediction submitted',
        questionText ? `Picked "${answer}"` : undefined,
        'lime'
      );
    },
    [notifyToast]
  );

  const lockPrediction = useCallback(
    (challengeId: string) => {
      setState((prev) => {
        const target = prev.predictions.find((p) => p.id === challengeId);
        if (!target || !target.userAnswer || target.status !== 'submitted') return prev;

        return {
          ...prev,
          predictions: prev.predictions.map((p) =>
            p.id === challengeId ? { ...p, status: 'locked' as const } : p
          ),
          notifications: [
            {
              id: `not-${Date.now()}`,
              title: 'Your prediction has been locked',
              description: `${target.question} — Answer: ${target.userAnswer}`,
              timestamp: 'Just now',
              read: false,
              category: 'prediction',
            },
            ...prev.notifications,
          ],
        };
      });
      notifyToast('Prediction locked', 'Eligible for points on settlement', 'cyan');
    },
    [notifyToast]
  );

  const generateChallenge = useCallback(() => {
    let created!: PredictionChallenge;
    setState((prev) => {
      created = generateContextualChallenge(
        prev.match,
        prev.predictions,
        prev.generatedChallengeCount
      );
      return {
        ...prev,
        predictions: [created, ...prev.predictions],
        generatedChallengeCount: prev.generatedChallengeCount + 1,
        notifications: [
          {
            id: `not-${Date.now()}`,
            title: 'New AI-crafted challenge ready',
            description: created.question,
            timestamp: 'Just now',
            read: false,
            category: 'prediction',
          },
          ...prev.notifications,
        ],
      };
    });
    notifyToast('New challenge generated', created.question, 'purple');
    return created;
  }, [notifyToast]);

  const settlePredictions = useCallback(() => {
    let settledCount = 0;
    let pointsAwarded = 0;
    let unlockedNames: string[] = [];

    setState((prev) => {
      const currentRanked = rankParticipants(prev.participants);
      const rankById = new Map(currentRanked.map((p) => [p.id, p.rank]));

      const eligible = prev.predictions.filter(
        (p) => p.status === 'submitted' || p.status === 'locked' || p.status === 'pending'
      );

      if (eligible.length === 0) {
        // Still allow a friend-only settlement on the first open challenge so demo button always shows movement
        const openItem = prev.predictions.find((p) => p.status === 'open');
        if (!openItem) return prev;

        const chosenCorrect = openItem.options[0];
        const updatedParticipants = prev.participants.map((p) => {
          const matchedFriend = openItem.friendPicks.find(
            (fp) => fp.name === p.name && fp.pick === chosenCorrect
          );
          if (!matchedFriend) return { ...p, previousRank: rankById.get(p.id) ?? p.previousRank };
          const nextPts = p.points + openItem.pointsValue;
          return {
            ...p,
            previousRank: rankById.get(p.id) ?? p.previousRank,
            points: nextPts,
            correctPredictions: p.correctPredictions + 1,
            recentActivity: `Earned +${openItem.pointsValue} pts on "${openItem.overContext}"`,
          };
        });

        return {
          ...prev,
          participants: updatedParticipants,
          predictions: prev.predictions.map((p) =>
            p.id === openItem.id
              ? {
                  ...p,
                  correctAnswer: chosenCorrect,
                  status: 'incorrect',
                  settledAt: getTimeString(),
                }
              : p
          ),
          activities: [
            {
              id: `act-${Date.now()}`,
              memberId: 'rohan',
              memberName: 'Room Settler',
              actionText: `settled "${openItem.question}" — answer: ${chosenCorrect}.`,
              category: 'points',
              timestamp: 'Just now',
            },
            ...prev.activities,
          ],
        };
      }

      // Settle eligible user predictions: award points cleanly with realistic simulation
      let userWins = 0;
      const settledMap = new Map<string, { correctAnswer: string; isCorrect: boolean }>();

      eligible.forEach((pred, idx) => {
        // Favor user win on first 2 calls or submitted calls so hiring demo clearly demonstrates rank climbing
        const shouldWin = pred.userAnswer !== null && (idx % 3 !== 2 || pred.status === 'locked');
        const correctAnswer = shouldWin
          ? (pred.userAnswer as string)
          : pred.options.find((o) => o !== pred.userAnswer) ?? pred.options[0];

        settledMap.set(pred.id, { correctAnswer, isCorrect: shouldWin });
        settledCount++;
        if (shouldWin) {
          pointsAwarded += pred.pointsValue;
          userWins++;
        }
      });

      const updatedPredictions = prev.predictions.map((p) => {
        const res = settledMap.get(p.id);
        if (!res) return p;
        return {
          ...p,
          correctAnswer: res.correctAnswer,
          status: (res.isCorrect ? 'correct' : 'incorrect') as PredictionChallenge['status'],
          settledAt: getTimeString(),
        };
      });

      const updatedParticipants = prev.participants.map((p) => {
        const prevRank = rankById.get(p.id) ?? p.previousRank;
        if (p.isCurrentUser) {
          const newPoints = p.points + pointsAwarded;
          const updatedWeekly = p.weeklyPoints.map((wp, i) =>
            i === p.weeklyPoints.length - 1 ? { ...wp, points: newPoints } : wp
          );
          return {
            ...p,
            previousRank: prevRank,
            points: newPoints,
            correctPredictions: p.correctPredictions + userWins,
            recentActivity:
              pointsAwarded > 0
                ? `Earned +${pointsAwarded} prediction points!`
                : 'Prediction settled — next over incoming',
            weeklyPoints: updatedWeekly,
          };
        }

        // Update friends whose picks matched settled answers
        let friendBonus = 0;
        let friendWins = 0;
        eligible.forEach((pred) => {
          const res = settledMap.get(pred.id);
          if (!res) return;
          const pick = pred.friendPicks.find((fp) => fp.name === p.name);
          if (pick && pick.pick === res.correctAnswer) {
            friendBonus += pred.pointsValue;
            friendWins++;
          }
        });
        if (friendBonus === 0) return { ...p, previousRank: prevRank };

        const newPts = p.points + friendBonus;
        return {
          ...p,
          previousRank: prevRank,
          points: newPts,
          correctPredictions: p.correctPredictions + friendWins,
          recentActivity: `Earned +${friendBonus} points on settled calls`,
          weeklyPoints: p.weeklyPoints.map((wp, i) =>
            i === p.weeklyPoints.length - 1 ? { ...wp, points: newPts } : wp
          ),
        };
      });

      const newRanked = rankParticipants(updatedParticipants);
      const dakshRanked = newRanked.find((p) => p.isCurrentUser)!;

      const updatedAchievements = prev.achievements.map((ach) => {
        if (ach.unlocked) return ach;
        let unlockNow = false;
        if (ach.id === 'ach-prediction-master' && dakshRanked.points >= 180) unlockNow = true;
        if (ach.id === 'ach-comeback-king' && dakshRanked.rank === 1) unlockNow = true;
        if (
          ach.id === 'ach-cricket-brain' &&
          dakshRanked.accuracyPct >= 70 &&
          dakshRanked.totalPredictions >= 10
        ) {
          unlockNow = true;
        }
        if (unlockNow) {
          unlockedNames.push(ach.title);
          return { ...ach, unlocked: true, unlockedAt: getTimeString() };
        }
        return ach;
      });

      const newNotifications = [...prev.notifications];
      if (pointsAwarded > 0) {
        newNotifications.unshift({
          id: `not-pts-${Date.now()}`,
          title: `You earned +${pointsAwarded} prediction points!`,
          description: `${userWins} of ${settledCount} settled predictions hit the mark. You are now #${dakshRanked.rank}.`,
          timestamp: 'Just now',
          read: false,
          category: 'points',
        });
      }
      if (dakshRanked.rank === 1 && (rankById.get(dakshRanked.id) ?? 2) > 1) {
        newNotifications.unshift({
          id: `not-rank-${Date.now()}`,
          title: 'You climbed to #1 on the leaderboard!',
          description: `You passed Rohan with ${dakshRanked.points} points.`,
          timestamp: 'Just now',
          read: false,
          category: 'leaderboard',
        });
      }
      unlockedNames.forEach((name, idx) => {
        newNotifications.unshift({
          id: `not-ach-${Date.now()}-${idx}`,
          title: `Achievement unlocked: ${name}`,
          description: 'Check My Fan Profile to view your new badge.',
          timestamp: 'Just now',
          read: false,
          category: 'points',
        });
      });

      return {
        ...prev,
        predictions: updatedPredictions,
        participants: updatedParticipants,
        achievements: updatedAchievements,
        notifications: newNotifications,
        activities: [
          {
            id: `act-${Date.now()}`,
            memberId: dakshRanked.id,
            memberName: prev.settings.displayName,
            actionText:
              pointsAwarded > 0
                ? `scored +${pointsAwarded} points across ${settledCount} settled challenge${settledCount > 1 ? 's' : ''}!`
                : `had ${settledCount} challenge${settledCount > 1 ? 's' : ''} settled.`,
            category: 'points',
            timestamp: 'Just now',
          },
          ...prev.activities,
        ],
      };
    });

    if (settledCount > 0) {
      notifyToast(
        pointsAwarded > 0 ? `+${pointsAwarded} points awarded!` : 'Predictions settled',
        unlockedNames.length > 0
          ? `Unlocked: ${unlockedNames.join(', ')}`
          : `${settledCount} prediction${settledCount > 1 ? 's' : ''} resolved`,
        pointsAwarded > 0 ? 'lime' : 'cyan'
      );
    } else {
      notifyToast(
        'Open challenge settled for room',
        'Submit your own open picks to earn personal points.',
        'cyan'
      );
    }
  }, [notifyToast]);

  const selectMood = useCallback(
    (emotion: EmotionId, customNote?: string) => {
      const meta = EMOTIONS[emotion];
      setState((prev) => {
        const { dominant: prevDom } = computeMoodDistribution(prev.participants);
        const updatedParticipants = prev.participants.map((p) =>
          p.isCurrentUser
            ? {
                ...p,
                mood: emotion,
                recentActivity: `Feeling ${meta.label} (${prev.match.oversDisplay} ov)`,
              }
            : p
        );

        const newTimelineEntry = {
          id: `emo-${Date.now()}`,
          timeLabel: getTimeString(),
          overLabel: `${prev.match.oversDisplay} ov`,
          emotion,
          matchEvent: prev.match.events[prev.match.events.length - 1]?.title ?? 'Live match check-in',
          reaction: customNote?.trim() || meta.description,
          scoreValue: meta.scoreValue,
        };

        const nextMoodChanges = prev.moodChangesCount + 1;
        const updatedAchievements = prev.achievements.map((ach) => {
          if (ach.id === 'ach-drama-magnet' && !ach.unlocked && nextMoodChanges >= 3) {
            return { ...ach, unlocked: true, unlockedAt: getTimeString() };
          }
          return ach;
        });

        const { dominant: nextDom } = computeMoodDistribution(updatedParticipants);
        const newNotifications = [...prev.notifications];
        if (prev.settings.notifyMoods && nextDom.emotion !== prevDom.emotion) {
          newNotifications.unshift({
            id: `not-mood-${Date.now()}`,
            title: `Room mood shifted to ${nextDom.label}`,
            description: `${nextDom.count} of 6 friends in ${prev.room.name} feel ${nextDom.label}.`,
            timestamp: 'Just now',
            read: false,
            category: 'mood',
          });
        }

        return {
          ...prev,
          previousMoodLeader: prevDom.emotion,
          participants: updatedParticipants,
          emotionalTimeline: [...prev.emotionalTimeline, newTimelineEntry],
          achievements: updatedAchievements,
          moodChangesCount: nextMoodChanges,
          activities: [
            {
              id: `act-${Date.now()}`,
              memberId: 'daksh',
              memberName: prev.settings.displayName,
              actionText: `is feeling ${meta.label}${customNote ? ` — "${customNote}"` : ''}.`,
              category: 'mood',
              timestamp: 'Just now',
            },
            ...prev.activities,
          ],
          notifications: newNotifications,
        };
      });

      notifyToast(`Mood updated: ${meta.label}`, 'FanPulse meter and timeline synced', 'purple');
    },
    [notifyToast]
  );

  const sendTherapistMessage = useCallback((text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    setState((prev) => {
      const me = prev.participants.find((p) => p.isCurrentUser) ?? prev.participants[0];
      const time = getTimeString();
      const reply = generateTherapistResponse(trimmed, me.mood, prev.match);

      return {
        ...prev,
        therapistMessages: [
          ...prev.therapistMessages,
          {
            id: `msg-u-${Date.now()}`,
            sender: 'user',
            text: trimmed,
            timestamp: time,
            emotionContext: me.mood,
          },
          {
            id: `msg-a-${Date.now() + 1}`,
            sender: 'ai',
            text: reply,
            timestamp: time,
            emotionContext: me.mood,
          },
        ],
      };
    });
  }, []);

  const resetTherapistChat = useCallback(() => {
    setState((prev) => {
      const me = prev.participants.find((p) => p.isCurrentUser) ?? prev.participants[0];
      return {
        ...prev,
        therapistMessages: [
          {
            id: `msg-reset-${Date.now()}`,
            sender: 'ai',
            text: `Fresh couch, clean slate! Scoreboard reads ${prev.match.scoreRuns}/${prev.match.scoreWickets} (${prev.match.oversDisplay} ov). What's stressing—or thrilling—you right now?`,
            timestamp: getTimeString(),
            emotionContext: me.mood,
          },
        ],
      };
    });
    notifyToast('Fan Therapist chat reset', undefined, 'purple');
  }, [notifyToast]);

  const addRoomActivity = useCallback(
    (text: string, category: 'prediction' | 'mood' | 'points' | 'match' = 'mood') => {
      const trimmed = text.trim();
      if (!trimmed) return;
      setState((prev) => ({
        ...prev,
        activities: [
          {
            id: `act-${Date.now()}`,
            memberId: 'daksh',
            memberName: prev.settings.displayName,
            actionText: trimmed,
            category,
            timestamp: 'Just now',
          },
          ...prev.activities,
        ],
      }));
      notifyToast('Posted to room feed', undefined, 'lime');
    },
    [notifyToast]
  );

  const updateRoomSettings = useCallback(
    (updates: Partial<RoomConfig>) => {
      setState((prev) => ({
        ...prev,
        room: { ...prev.room, ...updates },
      }));
      notifyToast('Room settings saved', undefined, 'lime');
    },
    [notifyToast]
  );

  const resetRoomToDefault = useCallback(() => {
    setState((prev) => ({
      ...prev,
      room: createInitialState().room,
      activities: INITIAL_ACTIVITIES,
    }));
    notifyToast('Room restored to defaults', undefined, 'cyan');
  }, [notifyToast]);

  const simulateNextMatchEvent = useCallback(() => {
    let stepTitle = '';
    let finished = false;

    setState((prev) => {
      const idx = prev.match.simStepIndex;
      if (idx >= SIMULATED_MATCH_SCRIPT.length) {
        finished = true;
        return prev;
      }

      const step = SIMULATED_MATCH_SCRIPT[idx];
      stepTitle = `${step.over} ov · ${step.title}`;
      const newRuns = prev.match.scoreRuns + step.runsAdded;
      const newWickets = prev.match.scoreWickets + step.wicketAdded;
      const newBalls = step.ballsBowled;
      const oversFloat = newBalls / 6;
      const ballsRemaining = Math.max(1, 120 - newBalls);
      const runsNeeded = Math.max(0, prev.match.target - newRuns);
      const nextRRR = newBalls >= 120 || runsNeeded === 0 ? 0 : Number(((runsNeeded / ballsRemaining) * 6).toFixed(1));
      const nextCRR = Number((newRuns / Math.max(0.1, oversFloat)).toFixed(2));

      const { dominant: prevDom } = computeMoodDistribution(prev.participants);

      const newEvent: MatchEvent = {
        id: `ev-sim-${Date.now()}`,
        over: step.over,
        title: step.title,
        description: step.description,
        eventType: step.eventType,
        runsAdded: step.runsAdded,
        wicketAdded: step.wicketAdded,
        timestamp: getTimeString(),
        roomDominantMood: step.roomDominantMood,
        moodCountSummary: `Majority ${EMOTIONS[step.roomDominantMood].label}`,
        aiInterpretation: step.aiInterpretation,
        friendMoods: step.friendMoods,
      };

      const updatedParticipants = prev.participants.map((p) => {
        const nextMood = step.friendMoods[p.id] ?? p.mood;
        return {
          ...p,
          mood: p.isCurrentUser ? p.mood : nextMood,
          recentActivity: p.isCurrentUser
            ? p.recentActivity
            : `Feeling ${EMOTIONS[nextMood].label} after ${step.over} ov`,
        };
      });

      // Lock any submitted next_over predictions when an over boundary passes
      const updatedPredictions = prev.predictions.map((pred) => {
        if (pred.status === 'submitted' && pred.category === 'next_over') {
          return { ...pred, status: 'locked' as const };
        }
        return pred;
      });

      const isComplete = newBalls >= 120 || newRuns >= prev.match.target;

      return {
        ...prev,
        previousMoodLeader: prevDom.emotion,
        match: {
          ...prev.match,
          status: isComplete ? 'Match Complete · India Won' : '2nd Innings · Live Sim',
          scoreRuns: newRuns,
          scoreWickets: newWickets,
          oversDisplay: step.over,
          ballsBowled: newBalls,
          currentRunRate: nextCRR,
          requiredRunRate: nextRRR,
          battingPair: {
            ...prev.match.battingPair,
            strikerRuns: prev.match.battingPair.strikerRuns + step.strikerRunsDelta,
            strikerBalls: prev.match.battingPair.strikerBalls + step.strikerBallsDelta,
            nonStriker: step.over === '18.0' ? 'Rinku Singh' : prev.match.battingPair.nonStriker,
            nonStrikerRuns:
              step.over === '18.0'
                ? 6
                : prev.match.battingPair.nonStrikerRuns + step.nonStrikerRunsDelta,
            nonStrikerBalls:
              step.over === '18.0'
                ? 1
                : prev.match.battingPair.nonStrikerBalls + step.nonStrikerBallsDelta,
          },
          currentBowler: {
            name: step.bowlerName,
            overs: step.bowlerOvers,
            runs: step.bowlerRuns,
            wickets: step.bowlerWickets,
          },
          nextEventPreview: step.nextEventPreview,
          events: [...prev.match.events, newEvent],
          simStepIndex: idx + 1,
        },
        participants: updatedParticipants,
        predictions: updatedPredictions,
        activities: [
          {
            id: `act-sim-${Date.now()}`,
            memberId: 'match',
            memberName: 'Match Center',
            actionText: `${step.over} ov: ${step.title} (${newRuns}/${newWickets}).`,
            category: 'match',
            timestamp: 'Just now',
          },
          ...prev.activities,
        ],
        notifications: [
          {
            id: `not-sim-${Date.now()}`,
            title: `Match event: ${step.title}`,
            description: `IND ${newRuns}/${newWickets} (${step.over} ov) — ${step.description}`,
            timestamp: 'Just now',
            read: false,
            category: 'match',
          },
          ...prev.notifications,
        ],
      };
    });

    if (finished) {
      notifyToast('Match simulation complete', 'Use Reset Everything to replay from 16.2 overs.', 'cyan');
    } else {
      notifyToast('Match advanced', stepTitle, 'lime');
    }
  }, [notifyToast]);

  const simulateFriendReactions = useCallback(() => {
    const moodPool: EmotionId[] = [
      'excited',
      'nervous',
      'confident',
      'hopeful',
      'frustrated',
      'shocked',
      'happy',
    ];
    let summaryText = '';

    setState((prev) => {
      const { dominant: prevDom } = computeMoodDistribution(prev.participants);
      const seed = Math.floor(Date.now() / 1000);

      const updatedParticipants = prev.participants.map((p, idx) => {
        if (p.isCurrentUser) return p;
        const nextMood = moodPool[(seed + idx * 2) % moodPool.length];
        return {
          ...p,
          mood: nextMood,
          recentActivity: `Checked in ${EMOTIONS[nextMood].label} (${prev.match.oversDisplay} ov)`,
        };
      });

      const { dominant: nextDom } = computeMoodDistribution(updatedParticipants);
      summaryText = `Room mood is now ${nextDom.percentage}% ${nextDom.label}`;

      return {
        ...prev,
        previousMoodLeader: prevDom.emotion,
        participants: updatedParticipants,
        activities: [
          {
            id: `act-react-${Date.now()}`,
            memberId: 'rohan',
            memberName: 'The Boundary Gang',
            actionText: `5 friends updated their mood — ${nextDom.label} leads the room (${nextDom.percentage}%).`,
            category: 'mood',
            timestamp: 'Just now',
          },
          ...prev.activities,
        ],
        notifications: [
          {
            id: `not-react-${Date.now()}`,
            title: `Friends reacted — ${nextDom.label} leads`,
            description: summaryText,
            timestamp: 'Just now',
            read: false,
            category: 'mood',
          },
          ...prev.notifications,
        ],
      };
    });

    notifyToast('Friend reactions simulated', summaryText, 'purple');
  }, [notifyToast]);

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    notifyToast('All notifications marked read', undefined, 'cyan');
  }, [notifyToast]);

  const clearNotifications = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: [],
    }));
    notifyToast('Notifications cleared', undefined, 'cyan');
  }, [notifyToast]);

  const updateSettings = useCallback(
    (updates: Partial<UserSettings>) => {
      setState((prev) => {
        const nextSettings = { ...prev.settings, ...updates };
        const chosenAvatar = AVATAR_OPTIONS.find((a) => a.id === nextSettings.avatarId);

        const updatedParticipants = prev.participants.map((p) =>
          p.isCurrentUser
            ? {
                ...p,
                name: nextSettings.displayName.trim() || 'Daksh',
                avatarUrl:
                  updates.avatarId !== undefined ? (chosenAvatar?.url ?? null) : p.avatarUrl,
              }
            : p
        );

        return {
          ...prev,
          settings: nextSettings,
          room: {
            ...prev.room,
            hostName: nextSettings.displayName.trim() || prev.room.hostName,
          },
          participants: updatedParticipants,
        };
      });
      notifyToast('Preferences updated', undefined, 'lime');
    },
    [notifyToast]
  );

  const resetDemo = useCallback(() => {
    const fresh = createInitialState();
    setState(fresh);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore storage errors
    }
    notifyToast('Demo reset complete', 'Restored India vs Australia at 142/4 (16.2 ov)', 'cyan');
  }, [notifyToast]);

  const value: FanXIContextValue = {
    state,
    activeRoute,
    setActiveRoute,
    currentUser,
    leaderboard,
    moodBreakdown,
    dominantMood,
    unreadCount,
    toasts,
    dismissToast,
    notifyToast,
    submitPrediction,
    lockPrediction,
    generateChallenge,
    settlePredictions,
    selectMood,
    sendTherapistMessage,
    resetTherapistChat,
    addRoomActivity,
    updateRoomSettings,
    resetRoomToDefault,
    simulateNextMatchEvent,
    simulateFriendReactions,
    markNotificationRead,
    markAllNotificationsRead,
    clearNotifications,
    updateSettings,
    resetDemo,
  };

  return <FanXIContext.Provider value={value}>{children}</FanXIContext.Provider>;
};

export function useFanXI(): FanXIContextValue {
  const ctx = useContext(FanXIContext);
  if (!ctx) {
    throw new Error('useFanXI must be used within FanXIProvider');
  }
  return ctx;
}
