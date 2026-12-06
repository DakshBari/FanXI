export type NavRoute =
  | 'home'
  | 'room'
  | 'predictions'
  | 'fanpulse'
  | 'leaderboard'
  | 'profile'
  | 'notifications'
  | 'settings'
  | 'help'
  | 'live_matches'
  | 'live_match_detail'
  | 'live_predictions'
  | 'live_performance';

export type EmotionId =
  | 'excited'
  | 'nervous'
  | 'frustrated'
  | 'confident'
  | 'disappointed'
  | 'happy'
  | 'shocked'
  | 'hopeful';

export interface EmotionMeta {
  id: EmotionId;
  label: string;
  description: string;
  colorHex: string;
  textClass: string;
  bgClass: string;
  borderClass: string;
  scoreValue: number; // +3 to -3 playful index
}

export type MatchEventType = 'boundary' | 'six' | 'wicket' | 'dot' | 'milestone' | 'single';

export interface MatchEvent {
  id: string;
  over: string;
  title: string;
  description: string;
  eventType: MatchEventType;
  runsAdded: number;
  wicketAdded: number;
  timestamp: string;
  roomDominantMood: EmotionId;
  moodCountSummary: string;
  aiInterpretation: string;
  friendMoods: Record<string, EmotionId>;
}

export interface MatchState {
  id: string;
  teamA: string;
  teamB: string;
  teamAShort: string;
  teamBShort: string;
  tournament: string;
  venue: string;
  status: string;
  isSimulatedDemo: boolean;
  scoreRuns: number;
  scoreWickets: number;
  oversDisplay: string;
  ballsBowled: number;
  target: number;
  requiredRunRate: number;
  currentRunRate: number;
  battingPair: {
    striker: string;
    strikerRuns: number;
    strikerBalls: number;
    nonStriker: string;
    nonStrikerRuns: number;
    nonStrikerBalls: number;
  };
  currentBowler: {
    name: string;
    overs: string;
    runs: number;
    wickets: number;
  };
  nextEventPreview: string;
  events: MatchEvent[];
  simStepIndex: number;
}

export interface WeeklyPoint {
  day: string;
  points: number;
}

export interface Participant {
  id: string;
  name: string;
  isCurrentUser: boolean;
  personaTag: string;
  avatarUrl: string | null;
  initials: string;
  accentHex: string;
  mood: EmotionId;
  points: number;
  previousRank: number;
  correctPredictions: number;
  totalPredictions: number;
  recentActivity: string;
  weeklyPoints: WeeklyPoint[];
}

export type PredictionCategory = 'next_over' | 'match' | 'player' | 'fun';
export type PredictionDifficulty = 'simple' | 'difficult' | 'exact';
export type PredictionStatus =
  | 'open'
  | 'submitted'
  | 'locked'
  | 'pending'
  | 'correct'
  | 'incorrect';

export interface PredictionChallenge {
  id: string;
  category: PredictionCategory;
  difficulty: PredictionDifficulty;
  pointsValue: number;
  question: string;
  overContext: string;
  deadlineLabel: string;
  options: string[];
  userAnswer: string | null;
  correctAnswer: string | null;
  status: PredictionStatus;
  isGenerated: boolean;
  settledAt: string | null;
  friendPicks: { name: string; pick: string }[];
}

export interface EmotionalTimelineEntry {
  id: string;
  timeLabel: string;
  overLabel: string;
  emotion: EmotionId;
  matchEvent: string;
  reaction: string;
  scoreValue: number;
}

export interface RoomActivity {
  id: string;
  memberId: string;
  memberName: string;
  actionText: string;
  category: 'prediction' | 'mood' | 'points' | 'match';
  timestamp: string;
}

export interface RoomConfig {
  name: string;
  code: string;
  hostName: string;
  description: string;
  themeAccent: 'lime' | 'purple' | 'cyan';
  avatarMotif: 'trophy' | 'flame' | 'cricket' | 'bolt';
}

export interface TherapistMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  emotionContext?: EmotionId;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  read: boolean;
  category: 'leaderboard' | 'prediction' | 'mood' | 'points' | 'match';
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  iconKey: string;
  unlocked: boolean;
  unlockedAt: string | null;
  requirementHint: string;
}

export interface UserSettings {
  displayName: string;
  avatarId: string;
  accentTheme: 'lime' | 'purple' | 'cyan';
  notifyPredictions: boolean;
  notifyMoods: boolean;
  notifyLeaderboard: boolean;
  soundEffects: boolean;
  showPresenterBar: boolean;
}

export interface FanPersonality {
  id: string;
  name: string;
  tagline: string;
  description: string;
  strengths: string[];
  funnyWeakness: string;
  accentHex: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  detail?: string;
  tone: 'lime' | 'purple' | 'coral' | 'cyan';
}

export interface FanXIState {
  match: MatchState;
  room: RoomConfig;
  participants: Participant[];
  predictions: PredictionChallenge[];
  emotionalTimeline: EmotionalTimelineEntry[];
  previousMoodLeader: EmotionId;
  activities: RoomActivity[];
  therapistMessages: TherapistMessage[];
  notifications: NotificationItem[];
  achievements: Achievement[];
  settings: UserSettings;
  moodChangesCount: number;
  generatedChallengeCount: number;
}
