export type MatchLifecycle = 'live' | 'upcoming' | 'completed';

export interface CricketTeamInfo {
  name: string;
  shortname: string;
  img?: string;
}

export interface CricketScoreInning {
  r: number;
  w: number;
  o: number;
  inning: string;
}

export interface LiveMatchSummary {
  id: string;
  name: string;
  seriesId?: string;
  matchType: string;
  status: string;
  venue: string;
  date: string;
  dateTimeGMT?: string;
  teams: string[];
  teamInfo: CricketTeamInfo[];
  score: CricketScoreInning[];
  tossWinner?: string;
  tossChoice?: string;
  matchWinner?: string;
  matchStarted: boolean;
  matchEnded: boolean;
  lifecycle: MatchLifecycle;
  fantasyEnabled?: boolean;
  bbbEnabled?: boolean;
  hasSquad?: boolean;
  currentRunRate?: number;
  target?: number;
  requiredRunRate?: number;
}

export interface BattingEntry {
  playerId?: string;
  name: string;
  dismissal: string;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  strikeRate: number;
}

export interface BowlingEntry {
  playerId?: string;
  name: string;
  overs: number;
  maidens: number;
  runs: number;
  wickets: number;
  economy: number;
}

export interface FallOfWicket {
  batsman: string;
  score: number;
  wicketNumber: number;
  over: string;
}

export interface PartnershipEntry {
  batsman1: string;
  batsman2: string;
  runs: number;
  balls?: number;
}

export interface InningScorecard {
  inning: string;
  batting: BattingEntry[];
  bowling: BowlingEntry[];
  extras?: string;
  totals?: string;
  fallOfWickets?: FallOfWicket[];
  partnerships?: PartnershipEntry[];
}

export interface LiveMatchDetail extends LiveMatchSummary {
  scorecard: InningScorecard[];
  scorecardAvailable: boolean;
  scorecardUnavailableReason?: string;
}

export interface BallByBallEvent {
  over: string;
  bowler: string;
  batsman: string;
  runs: number;
  score?: number;
  wickets?: number;
  text: string;
  isBoundary: boolean;
  isWicket: boolean;
}

export interface ApiQuotaInfo {
  hitsToday?: number;
  hitsLimit?: number;
  credits?: number;
  updatedAt?: string;
}

export type LiveConnectionState =
  | 'idle'
  | 'loading'
  | 'connected'
  | 'missing_key'
  | 'rate_limited'
  | 'plan_restricted'
  | 'error';

export type LivePredictionCategory = 'next_over' | 'match' | 'player';
export type LivePredictionDifficulty = 'basic' | 'difficult' | 'exact';
export type LivePredictionStatus = 'open' | 'locked' | 'won' | 'lost' | 'cancelled';

export type LiveVerificationType =
  | 'match_winner'
  | 'team_crosses_160'
  | 'innings_total_band'
  | 'top_batter'
  | 'top_bowler'
  | 'unverifiable';

export interface LivePredictionChallenge {
  challengeKey: string;
  matchId: string;
  matchName: string;
  category: LivePredictionCategory;
  difficulty: LivePredictionDifficulty;
  pointsValue: number;
  question: string;
  contextLabel: string;
  options: string[];
  lockDeadline: string;
  verificationType: LiveVerificationType;
  targetInningIndex?: number;
  available: boolean;
  unavailableReason?: string;
}

export interface LivePrediction {
  id: string;
  challengeKey: string;
  matchId: string;
  matchName: string;
  localUserId: string;
  category: LivePredictionCategory;
  difficulty: LivePredictionDifficulty;
  pointsValue: number;
  question: string;
  options: string[];
  selectedAnswer: string;
  createdAt: string;
  lockDeadline: string;
  status: LivePredictionStatus;
  pointsEarned: number;
  verificationType: LiveVerificationType;
  targetInningIndex?: number;
  correctAnswer?: string;
  settledAt?: string;
  statusReason?: string;
}

export interface LiveNotification {
  id: string;
  matchId?: string;
  title: string;
  description: string;
  timestamp: string;
  read: boolean;
  category: 'deadline' | 'locked' | 'result' | 'points' | 'match_complete' | 'event';
}

export interface LiveCricketPersistedState {
  localUserId: string;
  selectedMatchId: string | null;
  predictions: LivePrediction[];
  notifications: LiveNotification[];
}
