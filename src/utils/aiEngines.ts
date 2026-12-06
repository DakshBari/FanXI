import { FAN_PERSONALITIES, EMOTIONS } from '../data/mockData';
import {
  EmotionId,
  FanPersonality,
  FanXIState,
  MatchEventType,
  MatchState,
  PredictionChallenge,
  PredictionDifficulty,
  PredictionCategory,
} from '../types/fanxi';

interface SimStep {
  over: string;
  ballsBowled: number;
  runsAdded: number;
  wicketAdded: number;
  title: string;
  description: string;
  eventType: MatchEventType;
  roomDominantMood: EmotionId;
  aiInterpretation: string;
  nextEventPreview: string;
  strikerRunsDelta: number;
  strikerBallsDelta: number;
  nonStrikerRunsDelta: number;
  nonStrikerBallsDelta: number;
  bowlerName: string;
  bowlerOvers: string;
  bowlerRuns: number;
  bowlerWickets: number;
  friendMoods: Record<string, EmotionId>;
}

export const SIMULATED_MATCH_SCRIPT: SimStep[] = [
  {
    over: '16.5',
    ballsBowled: 101,
    runsAdded: 5,
    wicketAdded: 0,
    title: 'Suryakumar Reaches 50 With a Scoop Four!',
    description: 'Fine leg comes up, and Suryakumar ramps 144 km/h over short third for four to reach 51*!',
    eventType: 'boundary',
    roomDominantMood: 'excited',
    aiInterpretation: 'Half-century celebration sent confidence soaring across every seat on the couch.',
    nextEventPreview: '16.6 · Last ball of Starc’s over — yorker alert',
    strikerRunsDelta: 5,
    strikerBallsDelta: 3,
    nonStrikerRunsDelta: 0,
    nonStrikerBallsDelta: 0,
    bowlerName: 'Mitchell Starc',
    bowlerOvers: '3.5',
    bowlerRuns: 33,
    bowlerWickets: 1,
    friendMoods: { daksh: 'excited', rohan: 'confident', aditi: 'happy', arjun: 'confident', priya: 'excited', karan: 'excited' },
  },
  {
    over: '17.0',
    ballsBowled: 102,
    runsAdded: 4,
    wicketAdded: 0,
    title: 'End of Over 17 — 15 Runs Off the Over!',
    description: 'Hardik punches wide of cover for a boundary on the final ball. India sits at 151/4!',
    eventType: 'boundary',
    roomDominantMood: 'confident',
    aiInterpretation: '15 off Over 17 flips the equation to 39 needed off 18 balls. Game squarely on.',
    nextEventPreview: '17.1 · Pat Cummins returns for Over 18',
    strikerRunsDelta: 0,
    strikerBallsDelta: 0,
    nonStrikerRunsDelta: 4,
    nonStrikerBallsDelta: 1,
    bowlerName: 'Mitchell Starc',
    bowlerOvers: '4.0',
    bowlerRuns: 37,
    bowlerWickets: 1,
    friendMoods: { daksh: 'confident', rohan: 'excited', aditi: 'hopeful', arjun: 'confident', priya: 'happy', karan: 'confident' },
  },
  {
    over: '17.3',
    ballsBowled: 105,
    runsAdded: 2,
    wicketAdded: 1,
    title: 'Wicket! Hardik Caught at Deep Mid-Wicket',
    description: 'Cummins rolls his fingers across the seam — Hardik mistimes the heave into safe hands.',
    eventType: 'wicket',
    roomDominantMood: 'nervous',
    aiInterpretation: 'Instant silence in The Boundary Gang before Arjun reminded everyone Rinku is in next.',
    nextEventPreview: '17.4 · Rinku Singh walks out under Wankhede lights',
    strikerRunsDelta: 2,
    strikerBallsDelta: 2,
    nonStrikerRunsDelta: 0,
    nonStrikerBallsDelta: 1,
    bowlerName: 'Pat Cummins',
    bowlerOvers: '3.3',
    bowlerRuns: 29,
    bowlerWickets: 2,
    friendMoods: { daksh: 'nervous', rohan: 'nervous', aditi: 'disappointed', arjun: 'hopeful', priya: 'nervous', karan: 'shocked' },
  },
  {
    over: '18.0',
    ballsBowled: 108,
    runsAdded: 8,
    wicketAdded: 0,
    title: 'Rinku Opens With Six Over Extra Cover!',
    description: 'First full ball in the slot and Rinku lofts it clean over the sightscreen. 29 needed off 12!',
    eventType: 'six',
    roomDominantMood: 'excited',
    aiInterpretation: 'Every nervous heart rate just converted straight into hype.',
    nextEventPreview: '18.1 · Josh Hazlewood to bowl the penultimate over',
    strikerRunsDelta: 2,
    strikerBallsDelta: 2,
    nonStrikerRunsDelta: 6,
    nonStrikerBallsDelta: 1,
    bowlerName: 'Pat Cummins',
    bowlerOvers: '4.0',
    bowlerRuns: 37,
    bowlerWickets: 2,
    friendMoods: { daksh: 'excited', rohan: 'excited', aditi: 'excited', arjun: 'confident', priya: 'excited', karan: 'happy' },
  },
  {
    over: '18.4',
    ballsBowled: 112,
    runsAdded: 5,
    wicketAdded: 0,
    title: 'Tight Hard-Length Bowling — 24 Off 8',
    description: 'Hazlewood hits the splice twice before Suryakumar steals two into the deep.',
    eventType: 'dot',
    roomDominantMood: 'frustrated',
    aiInterpretation: 'Two dots in the 19th over tested everyone’s fingernails.',
    nextEventPreview: '18.5 · Crucial two balls left in Over 19',
    strikerRunsDelta: 4,
    strikerBallsDelta: 3,
    nonStrikerRunsDelta: 1,
    nonStrikerBallsDelta: 1,
    bowlerName: 'Josh Hazlewood',
    bowlerOvers: '3.4',
    bowlerRuns: 31,
    bowlerWickets: 1,
    friendMoods: { daksh: 'frustrated', rohan: 'nervous', aditi: 'nervous', arjun: 'frustrated', priya: 'hopeful', karan: 'frustrated' },
  },
  {
    over: '19.0',
    ballsBowled: 114,
    runsAdded: 6,
    wicketAdded: 0,
    title: 'Last-Ball Six! 18 Needed Off Final Over',
    description: 'Suryakumar flicks a low full toss into the top tier — 172/5 heading to Over 20!',
    eventType: 'six',
    roomDominantMood: 'hopeful',
    aiInterpretation: '18 off 6 balls at Wankhede: literally why we watch T20 cricket.',
    nextEventPreview: '19.1 · Final over begins — 18 needed off 6 balls',
    strikerRunsDelta: 6,
    strikerBallsDelta: 2,
    nonStrikerRunsDelta: 0,
    nonStrikerBallsDelta: 0,
    bowlerName: 'Josh Hazlewood',
    bowlerOvers: '4.0',
    bowlerRuns: 37,
    bowlerWickets: 1,
    friendMoods: { daksh: 'excited', rohan: 'confident', aditi: 'hopeful', arjun: 'hopeful', priya: 'excited', karan: 'shocked' },
  },
  {
    over: '19.4',
    ballsBowled: 118,
    runsAdded: 12,
    wicketAdded: 0,
    title: 'Two Boundaries & Chaos — 6 Needed Off 2!',
    description: 'Thick edge four, a sharp two, and a thunderous straight six leave Wankhede roaring!',
    eventType: 'six',
    roomDominantMood: 'shocked',
    aiInterpretation: 'Peak Drama Magnet territory. Zero calm voices left in the watch party.',
    nextEventPreview: '19.5 · 6 runs needed from 2 balls',
    strikerRunsDelta: 8,
    strikerBallsDelta: 3,
    nonStrikerRunsDelta: 4,
    nonStrikerBallsDelta: 1,
    bowlerName: 'Marcus Stoinis',
    bowlerOvers: '3.4',
    bowlerRuns: 40,
    bowlerWickets: 0,
    friendMoods: { daksh: 'excited', rohan: 'excited', aditi: 'shocked', arjun: 'excited', priya: 'happy', karan: 'excited' },
  },
  {
    over: '19.6',
    ballsBowled: 120,
    runsAdded: 7,
    wicketAdded: 0,
    title: 'INDIA WIN BY 5 WICKETS AT WANKHEDE!',
    description: 'Suryakumar launches the final ball into orbit! India finishes 191/5 in a classic chase!',
    eventType: 'milestone',
    roomDominantMood: 'happy',
    aiInterpretation: 'What a simulated thriller! Time to inspect your final Fan Personality and leaderboard.',
    nextEventPreview: 'Match Complete · India 191/5 (20.0 ov) beat Australia',
    strikerRunsDelta: 7,
    strikerBallsDelta: 2,
    nonStrikerRunsDelta: 0,
    nonStrikerBallsDelta: 0,
    bowlerName: 'Marcus Stoinis',
    bowlerOvers: '4.0',
    bowlerRuns: 47,
    bowlerWickets: 0,
    friendMoods: { daksh: 'happy', rohan: 'excited', aditi: 'happy', arjun: 'confident', priya: 'happy', karan: 'excited' },
  },
];

interface ChallengeTemplate {
  category: PredictionCategory;
  difficulty: PredictionDifficulty;
  pointsValue: number;
  buildQuestion: (match: MatchState) => {
    question: string;
    overContext: string;
    deadlineLabel: string;
    options: string[];
  };
}

const CHALLENGE_POOL: ChallengeTemplate[] = [
  {
    category: 'next_over',
    difficulty: 'difficult',
    pointsValue: 20,
    buildQuestion: (m) => {
      const nextOver = Math.min(20, Math.floor(m.ballsBowled / 6) + 2);
      return {
        question: `Will ${m.currentBowler.name.split(' ').pop()} concede 12+ runs in Over ${nextOver}?`,
        overContext: `Over ${nextOver} · RRR ${m.requiredRunRate.toFixed(1)}`,
        deadlineLabel: `Locks before Over ${nextOver}`,
        options: ['Yes, 12+ runs', 'No, 11 or fewer runs'],
      };
    },
  },
  {
    category: 'player',
    difficulty: 'difficult',
    pointsValue: 20,
    buildQuestion: (m) => ({
      question: `How will ${m.battingPair.striker.split(' ')[0]} score his next boundary?`,
      overContext: `${m.battingPair.striker} (${m.battingPair.strikerRuns}*)`,
      deadlineLabel: 'Open until next 4 or 6',
      options: ['Sweep / Scoop behind square', 'Lofted over cover / mid-off', 'Straight down the ground'],
    }),
  },
  {
    category: 'fun',
    difficulty: 'simple',
    pointsValue: 10,
    buildQuestion: (m) => ({
      question: `Will there be a wide or no-ball in the next 6 deliveries?`,
      overContext: `Currently ${m.scoreRuns}/${m.scoreWickets} (${m.oversDisplay} ov)`,
      deadlineLabel: 'Quick Death-Over Call',
      options: ['Yes, extra conceded', 'No extras bowled'],
    }),
  },
  {
    category: 'match',
    difficulty: 'exact',
    pointsValue: 30,
    buildQuestion: (m) => {
      const runsNeeded = Math.max(1, m.target - m.scoreRuns);
      return {
        question: `Exactly how many balls will be left when the chase finishes?`,
        overContext: `${runsNeeded} needed · ${Math.max(0, 120 - m.ballsBowled)} balls left`,
        deadlineLabel: 'Locks at 19.0 overs',
        options: ['3+ balls remaining', '1–2 balls remaining', 'Final ball or Tie / Defend'],
      };
    },
  },
  {
    category: 'player',
    difficulty: 'simple',
    pointsValue: 10,
    buildQuestion: (m) => ({
      question: `Will ${m.battingPair.nonStriker.split(' ')[0]} face 4+ balls in the next over?`,
      overContext: `${m.battingPair.nonStriker} (${m.battingPair.nonStrikerRuns}*)`,
      deadlineLabel: 'Locks next over',
      options: ['Yes, 4+ balls', 'No, 0–3 balls'],
    }),
  },
  {
    category: 'next_over',
    difficulty: 'exact',
    pointsValue: 30,
    buildQuestion: (m) => {
      const nextOver = Math.min(20, Math.floor(m.ballsBowled / 6) + 2);
      return {
        question: `Predict the exact number of boundaries (4s + 6s) in Over ${nextOver}`,
        overContext: `Over ${nextOver} · Pressure Gauge`,
        deadlineLabel: `Locks before Over ${nextOver}`,
        options: ['0 boundaries', '1 boundary', '2 boundaries', '3+ boundaries'],
      };
    },
  },
  {
    category: 'fun',
    difficulty: 'difficult',
    pointsValue: 20,
    buildQuestion: () => ({
      question: 'Will the next wicket come from a catch on the boundary rope?',
      overContext: 'Deep Fielders Back',
      deadlineLabel: 'Open until next wicket',
      options: ['Yes — caught in the deep', 'No — bowled / LBW / inner ring'],
    }),
  },
];

export function generateContextualChallenge(
  match: MatchState,
  existingPredictions: PredictionChallenge[],
  seedCounter: number
): PredictionChallenge {
  const existingTexts = new Set(existingPredictions.map((p) => p.question.toLowerCase()));

  for (let offset = 0; offset < CHALLENGE_POOL.length; offset++) {
    const template = CHALLENGE_POOL[(seedCounter + offset) % CHALLENGE_POOL.length];
    const built = template.buildQuestion(match);
    if (!existingTexts.has(built.question.toLowerCase())) {
      return {
        id: `pred-gen-${Date.now()}-${seedCounter}`,
        category: template.category,
        difficulty: template.difficulty,
        pointsValue: template.pointsValue,
        question: built.question,
        overContext: built.overContext,
        deadlineLabel: built.deadlineLabel,
        options: built.options,
        userAnswer: null,
        correctAnswer: null,
        status: 'open',
        isGenerated: true,
        settledAt: null,
        friendPicks: [
          { name: 'Rohan', pick: built.options[0] },
          { name: 'Arjun', pick: built.options[built.options.length > 1 ? 1 : 0] },
        ],
      };
    }
  }

  // Fallback unique variation tied to current exact score & overs
  const runsNeeded = Math.max(0, match.target - match.scoreRuns);
  return {
    id: `pred-gen-${Date.now()}-${seedCounter}`,
    category: 'next_over',
    difficulty: 'difficult',
    pointsValue: 20,
    question: `From ${match.scoreRuns}/${match.scoreWickets} (${match.oversDisplay} ov), will India score 10+ runs in the next 4 balls?`,
    overContext: `${runsNeeded} runs needed · Live Situation`,
    deadlineLabel: 'Open right now',
    options: ['Yes, 10+ runs', 'No, under 10 runs'],
    userAnswer: null,
    correctAnswer: null,
    status: 'open',
    isGenerated: true,
    settledAt: null,
    friendPicks: [
      { name: 'Priya', pick: 'Yes, 10+ runs' },
      { name: 'Karan', pick: 'Yes, 10+ runs' },
    ],
  };
}

export function generateTherapistResponse(
  userText: string,
  currentMood: EmotionId,
  match: MatchState
): string {
  const q = userText.toLowerCase();
  const runsNeeded = Math.max(0, match.target - match.scoreRuns);
  const ballsLeft = Math.max(0, 120 - match.ballsBowled);
  const strikerFirst = match.battingPair.striker.split(' ')[0];
  const moodLabel = EMOTIONS[currentMood].label;

  if (match.ballsBowled >= 120 || match.scoreRuns >= match.target) {
    return `Look at the scoreboard: ${match.scoreRuns}/${match.scoreWickets}! Take a victory lap around the living room—and tell Rohan his leaderboard lead is officially in danger.`;
  }

  if (q.includes('nervous') || q.includes('scared') || q.includes('panic') || q.includes('tense')) {
    return `Take a breath! ${runsNeeded} off ${ballsLeft} balls looks steep, yes—but one big over and this entire room will suddenly become tactical cricket experts again.`;
  }

  if (q.includes('frustrat') || q.includes('terrible') || q.includes('dot') || q.includes('bad shot') || q.includes('angry')) {
    return `We hear you. That shot has officially been archived in the imaginary museum of questionable death-over decisions. Still, ${strikerFirst} is on ${match.battingPair.strikerRuns}*—give it two balls.`;
  }

  if (q.includes('win') || q.includes('confident') || q.includes('easy') || q.includes('chase')) {
    return `That's the confidence we need! Your optimism is currently scoring faster than the middle order against ${match.currentBowler.name}. Lock that prediction before the odds shift!`;
  }

  if (q.includes('wicket') || q.includes('out') || q.includes('lost') || q.includes('disappoint')) {
    return `Ouch. Losing a wicket at ${match.oversDisplay} overs hurts, especially while your mood reads ${moodLabel}. Good news: in T20 chases, one clean swing erases 10 minutes of heartbreak.`;
  }

  if (q.includes('rohan') || q.includes('leaderboard') || q.includes('points') || q.includes('friends')) {
    return `Between you and me, Rohan is acting way too calm at the top of the table. Nail one difficult Next Over prediction (${runsNeeded} needed off ${ballsLeft}) and watch The Boundary Gang scramble.`;
  }

  if (q.includes('six') || q.includes('boundary') || q.includes('four') || q.includes('surya') || q.includes('hardik')) {
    return `At Wankhede under lights, ${match.requiredRunRate.toFixed(1)} an over is basically two clean hits away from panic in the Australian dugout. Keep your ${moodLabel.toLowerCase()} energy ready!`;
  }

  // Contextual fallback variations by active emotion
  const moodReplies: Record<EmotionId, string> = {
    excited: `Love that ${moodLabel} pulse! At ${match.scoreRuns}/${match.scoreWickets} (${match.oversDisplay} ov), Wankhede is buzzing and ${runsNeeded} off ${ballsLeft} is pure box-office.`,
    nervous: `Deep breaths—${match.scoreRuns}/${match.scoreWickets} with ${ballsLeft} balls left is meant to feel chaotic. Even ${match.currentBowler.name} is sweating through his wristband right now.`,
    frustrated: `Valid frustration when dots pile up, but remember: one mistimed yorker here goes 85 meters over fine leg. Stay hydrated and yell at the screen responsibly.`,
    confident: `Ice in your veins! Staying Confident with ${runsNeeded} still needed off ${ballsLeft} balls puts you squarely in Ice-Cold Analyst territory.`,
    disappointed: `It's okay to mourn that delivery for five seconds—then look back up because ${strikerFirst} is still out there on ${match.battingPair.strikerRuns}*.`,
    happy: `Pure vibes! Watching ${match.teamA} vs ${match.teamB} with friends while staying Happy is statistically proven to make predictions feel 40% smarter.`,
    shocked: `Jaw on the floor? Same. At ${match.oversDisplay} overs, this script was clearly written by someone who hates calm heart rates.`,
    hopeful: `Hold onto that Hope—${runsNeeded} runs from ${ballsLeft} deliveries at Wankhede is practically a tradition. One boundary changes the room mood instantly.`,
  };

  return moodReplies[currentMood];
}

export function computeFanPersonality(state: FanXIState): {
  personality: FanPersonality;
  accuracyPct: number;
  riskRatioPct: number;
  volatilityLabel: string;
  optimismPct: number;
} {
  const daksh = state.participants.find((p) => p.isCurrentUser) ?? state.participants[0];
  const accuracyPct =
    daksh.totalPredictions > 0
      ? Math.round((daksh.correctPredictions / daksh.totalPredictions) * 100)
      : 0;

  const userSubmitted = state.predictions.filter((p) => p.userAnswer !== null);
  const riskySubmitted = userSubmitted.filter(
    (p) => p.difficulty === 'difficult' || p.difficulty === 'exact'
  );
  const riskRatioPct =
    userSubmitted.length > 0
      ? Math.round((riskySubmitted.length / userSubmitted.length) * 100)
      : 45;

  const positiveMoods = new Set<EmotionId>(['excited', 'confident', 'happy', 'hopeful']);
  const timeline = state.emotionalTimeline;
  const optimisticEntries = timeline.filter((e) => positiveMoods.has(e.emotion)).length;
  const optimismPct =
    timeline.length > 0 ? Math.round((optimisticEntries / timeline.length) * 100) : 60;

  let swings = 0;
  for (let i = 1; i < timeline.length; i++) {
    if (Math.sign(timeline[i].scoreValue) !== Math.sign(timeline[i - 1].scoreValue)) {
      swings++;
    }
  }
  const volatilityLabel = swings >= 4 ? 'High' : swings >= 2 ? 'Moderate' : 'Steady';

  let id = 'ice_cold_analyst';
  if (state.moodChangesCount >= 3 || swings >= 5) {
    id = 'emotional_rollercoaster';
  } else if (riskRatioPct >= 65 && accuracyPct < 75) {
    id = 'risk_taker';
  } else if (optimismPct >= 75) {
    id = 'the_optimist';
  } else if (accuracyPct >= 70 && swings <= 3) {
    id = 'ice_cold_analyst';
  } else if (userSubmitted.length <= 4) {
    id = 'silent_strategist';
  } else {
    id = 'drama_magnet';
  }

  const personality =
    FAN_PERSONALITIES.find((p) => p.id === id) ?? FAN_PERSONALITIES[0];

  return {
    personality,
    accuracyPct,
    riskRatioPct,
    volatilityLabel,
    optimismPct,
  };
}
