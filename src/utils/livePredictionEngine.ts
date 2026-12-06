import {
  LiveMatchDetail,
  LiveMatchSummary,
  LiveNotification,
  LivePrediction,
  LivePredictionChallenge,
} from '../types/live';

export function buildLiveChallengesForMatch(
  match: LiveMatchSummary,
  detail: LiveMatchDetail | null,
  bbbAvailable: boolean
): LivePredictionChallenge[] {
  if (match.lifecycle === 'completed') {
    return [];
  }

  const challenges: LivePredictionChallenge[] = [];
  const teamA = match.teams[0] ?? match.teamInfo[0]?.name ?? 'Team A';
  const teamB = match.teams[1] ?? match.teamInfo[1]?.name ?? 'Team B';

  // Lock deadline: if upcoming, lock at match start; if live, lock 20 minutes from now
  const nowMs = Date.now();
  const parsedStart = match.dateTimeGMT ? Date.parse(match.dateTimeGMT) : NaN;
  const matchWinnerDeadline =
    match.lifecycle === 'upcoming' && Number.isFinite(parsedStart) && parsedStart > nowMs
      ? new Date(parsedStart).toISOString()
      : new Date(nowMs + 20 * 60 * 1000).toISOString();

  // 1. Match Winner (Always available for upcoming & live 2-team matches)
  if (teamA && teamB) {
    challenges.push({
      challengeKey: `${match.id}:match_winner`,
      matchId: match.id,
      matchName: match.name,
      category: 'match',
      difficulty: 'basic',
      pointsValue: 10,
      question: `Which team will win ${teamA} vs ${teamB}?`,
      contextLabel:
        match.lifecycle === 'upcoming'
          ? 'Locks at scheduled match start'
          : 'Locks in 20 mins · Verified via official result',
      options: [teamA, teamB, 'Tie / No Result'],
      lockDeadline: matchWinnerDeadline,
      verificationType: 'match_winner',
      available: true,
    });
  }

  // 2. First Innings Challenges (relevant for limited overs when 1st innings hasn't ended yet)
  const formatLower = match.matchType.toLowerCase();
  const isLimitedOvers = formatLower.includes('t20') || formatLower.includes('odi');
  const firstInningsInProgressOrPending = match.score.length <= 1;

  if (isLimitedOvers && firstInningsInProgressOrPending) {
    const currentFirstRuns = match.score[0]?.r ?? 0;
    const deadline15 = new Date(nowMs + 15 * 60 * 1000).toISOString();

    if (currentFirstRuns < 160) {
      challenges.push({
        challengeKey: `${match.id}:team_crosses_160`,
        matchId: match.id,
        matchName: match.name,
        category: 'match',
        difficulty: 'basic',
        pointsValue: 10,
        question: 'Will the batting-first side cross 160 runs in Innings 1?',
        contextLabel: `Innings 1 currently ${currentFirstRuns} runs · Verified by API score`,
        options: ['Yes (160+ runs)', 'No (Under 160 runs)'],
        lockDeadline: deadline15,
        verificationType: 'team_crosses_160',
        targetInningIndex: 0,
        available: true,
      });
    }

    challenges.push({
      challengeKey: `${match.id}:innings_total_band`,
      matchId: match.id,
      matchName: match.name,
      category: 'match',
      difficulty: 'exact',
      pointsValue: 30,
      question: 'Predict the Innings 1 final total band',
      contextLabel: 'Exact Score Tier · Verified once Innings 1 finishes',
      options: ['Under 150', '150–174', '175–199', '200+'],
      lockDeadline: deadline15,
      verificationType: 'innings_total_band',
      targetInningIndex: 0,
      available: true,
    });
  }

  // 3. Player Predictions (only when scorecard returns real batter & bowler lists)
  if (detail?.scorecardAvailable && detail.scorecard.length > 0) {
    const latestInningIdx = detail.scorecard.length - 1;
    const latestCard = detail.scorecard[latestInningIdx];
    const batterNames = latestCard.batting
      .slice(0, 4)
      .map((b) => b.name)
      .filter(Boolean);
    const bowlerNames = latestCard.bowling
      .slice(0, 4)
      .map((b) => b.name)
      .filter(Boolean);

    const playerDeadline = new Date(nowMs + 12 * 60 * 1000).toISOString();

    if (batterNames.length >= 2) {
      challenges.push({
        challengeKey: `${match.id}:top_batter:${latestInningIdx}`,
        matchId: match.id,
        matchName: match.name,
        category: 'player',
        difficulty: 'difficult',
        pointsValue: 20,
        question: `Who will finish as top run-scorer in ${latestCard.inning}?`,
        contextLabel: 'Verified from official API batting scorecard',
        options: batterNames,
        lockDeadline: playerDeadline,
        verificationType: 'top_batter',
        targetInningIndex: latestInningIdx,
        available: true,
      });
    }

    if (bowlerNames.length >= 2) {
      challenges.push({
        challengeKey: `${match.id}:top_bowler:${latestInningIdx}`,
        matchId: match.id,
        matchName: match.name,
        category: 'player',
        difficulty: 'difficult',
        pointsValue: 20,
        question: `Which bowler will take the most wickets in ${latestCard.inning}?`,
        contextLabel: 'Verified from official API bowling scorecard',
        options: bowlerNames,
        lockDeadline: playerDeadline,
        verificationType: 'top_bowler',
        targetInningIndex: latestInningIdx,
        available: true,
      });
    }
  }

  // 4. Next Over Micro-Prediction (Flagged unavailable unless match_bbb telemetry is enabled & accessible)
  if (match.lifecycle === 'live') {
    const currentOver = match.score[match.score.length - 1]?.o ?? 0;
    const nextOverNum = Math.floor(currentOver) + 2;
    challenges.push({
      challengeKey: `${match.id}:next_over_${nextOverNum}`,
      matchId: match.id,
      matchName: match.name,
      category: 'next_over',
      difficulty: 'difficult',
      pointsValue: 20,
      question: `Over ${nextOverNum} outcome — boundary or wicket?`,
      contextLabel: bbbAvailable
        ? 'Ball-by-ball enabled · Locks before over starts'
        : 'Requires Ball-by-Ball (match_bbb) API access',
      options: ['Boundary hit (4 or 6)', 'Wicket falls', 'Quiet over (no 4/6/W)'],
      lockDeadline: new Date(nowMs + 3 * 60 * 1000).toISOString(),
      verificationType: 'unverifiable',
      available: Boolean(match.bbbEnabled && bbbAvailable),
      unavailableReason:
        match.bbbEnabled && bbbAvailable
          ? undefined
          : 'Unavailable: CricketData.org ball-by-ball telemetry (match_bbb) is not active for this fixture or API plan, so next-over calls cannot be reliably verified.',
    });
  }

  return challenges;
}

function resolveBand(runs: number): string {
  if (runs < 150) return 'Under 150';
  if (runs <= 174) return '150–174';
  if (runs <= 199) return '175–199';
  return '200+';
}

function resolveWinnerFromMatch(match: LiveMatchSummary): string | null {
  if (!match.matchEnded) return null;
  if (match.matchWinner && match.matchWinner.trim()) return match.matchWinner.trim();

  const statusLower = match.status.toLowerCase();
  if (
    statusLower.includes('no result') ||
    statusLower.includes('abandoned') ||
    statusLower.includes('tie') ||
    statusLower.includes('drawn')
  ) {
    return 'Tie / No Result';
  }

  for (const team of match.teams) {
    if (statusLower.startsWith(team.toLowerCase()) && statusLower.includes('won')) {
      return team;
    }
  }
  return null;
}

export function evaluateLivePredictions(
  predictions: LivePrediction[],
  matchById: Record<string, LiveMatchSummary>,
  detailById: Record<string, LiveMatchDetail>
): {
  updatedPredictions: LivePrediction[];
  newNotifications: LiveNotification[];
} {
  const nowMs = Date.now();
  const newNotifications: LiveNotification[] = [];
  const nowIso = new Date().toISOString();

  const updatedPredictions = predictions.map((pred) => {
    if (pred.status === 'won' || pred.status === 'lost' || pred.status === 'cancelled') {
      return pred;
    }

    const match = detailById[pred.matchId] ?? matchById[pred.matchId];
    const detail = detailById[pred.matchId];
    let current = { ...pred };

    // Step A: Auto-lock if deadline passed, or match ended, or Innings 1 ended for an Innings 1 pick
    const deadlineMs = Date.parse(current.lockDeadline);
    const deadlinePassed = Number.isFinite(deadlineMs) && nowMs >= deadlineMs;
    const innings1Completed =
      current.targetInningIndex === 0 && match && (match.score.length >= 2 || match.matchEnded);

    if (current.status === 'open' && (deadlinePassed || match?.matchEnded || innings1Completed)) {
      current.status = 'locked';
      current.statusReason = match?.matchEnded
        ? 'Auto-locked when match concluded'
        : innings1Completed
        ? 'Auto-locked after Innings 1 completed'
        : 'Locked at prediction deadline';

      newNotifications.push({
        id: `lnot-lock-${current.id}-${nowMs}`,
        matchId: current.matchId,
        title: 'Live prediction locked',
        description: `${current.question} (${current.matchName})`,
        timestamp: nowIso,
        read: false,
        category: 'locked',
      });
    } else if (
      current.status === 'open' &&
      Number.isFinite(deadlineMs) &&
      deadlineMs - nowMs <= 5 * 60 * 1000 &&
      deadlineMs - nowMs > 0
    ) {
      // Approaching deadline notice (deduped downstream)
      newNotifications.push({
        id: `lnot-dl-${current.id}`,
        matchId: current.matchId,
        title: 'Prediction deadline approaching',
        description: `Under 5 mins left to edit "${current.question}"`,
        timestamp: nowIso,
        read: false,
        category: 'deadline',
      });
    }

    if (!match) return current;

    // Step B: Deterministic verification ONLY from verified API data
    if (current.status === 'locked') {
      if (current.verificationType === 'match_winner' && match.matchEnded) {
        const winner = resolveWinnerFromMatch(match);
        if (winner) {
          const isWon = current.selectedAnswer.toLowerCase() === winner.toLowerCase();
          current.status = isWon ? 'won' : 'lost';
          current.correctAnswer = winner;
          current.pointsEarned = isWon ? current.pointsValue : 0;
          current.settledAt = nowIso;
          current.statusReason = `Verified from match result: ${match.status}`;
        }
      } else if (current.verificationType === 'team_crosses_160') {
        const inn1Runs = match.score[0]?.r;
        if (typeof inn1Runs === 'number') {
          if (inn1Runs >= 160) {
            const ans = 'Yes (160+ runs)';
            const isWon = current.selectedAnswer === ans;
            current.status = isWon ? 'won' : 'lost';
            current.correctAnswer = ans;
            current.pointsEarned = isWon ? current.pointsValue : 0;
            current.settledAt = nowIso;
            current.statusReason = `Innings 1 crossed 160 (${inn1Runs} runs)`;
          } else if (match.score.length >= 2 || match.matchEnded) {
            const ans = 'No (Under 160 runs)';
            const isWon = current.selectedAnswer === ans;
            current.status = isWon ? 'won' : 'lost';
            current.correctAnswer = ans;
            current.pointsEarned = isWon ? current.pointsValue : 0;
            current.settledAt = nowIso;
            current.statusReason = `Innings 1 finished at ${inn1Runs} runs`;
          }
        }
      } else if (current.verificationType === 'innings_total_band') {
        const inn1Runs = match.score[0]?.r;
        if (typeof inn1Runs === 'number' && (match.score.length >= 2 || match.matchEnded)) {
          const band = resolveBand(inn1Runs);
          const isWon = current.selectedAnswer === band;
          current.status = isWon ? 'won' : 'lost';
          current.correctAnswer = band;
          current.pointsEarned = isWon ? current.pointsValue : 0;
          current.settledAt = nowIso;
          current.statusReason = `Innings 1 finished on ${inn1Runs} (${band})`;
        }
      } else if (
        current.verificationType === 'top_batter' &&
        match.matchEnded &&
        detail?.scorecardAvailable
      ) {
        const card = detail.scorecard[current.targetInningIndex ?? 0];
        if (card && card.batting.length > 0) {
          const sorted = [...card.batting].sort((a, b) => b.runs - a.runs);
          const topRuns = sorted[0].runs;
          const topNames = sorted.filter((b) => b.runs === topRuns).map((b) => b.name);
          const isWon = topNames.includes(current.selectedAnswer);
          current.status = isWon ? 'won' : 'lost';
          current.correctAnswer = topNames.join(' / ');
          current.pointsEarned = isWon ? current.pointsValue : 0;
          current.settledAt = nowIso;
          current.statusReason = `Verified via scorecard (${topRuns} runs)`;
        }
      } else if (
        current.verificationType === 'top_bowler' &&
        match.matchEnded &&
        detail?.scorecardAvailable
      ) {
        const card = detail.scorecard[current.targetInningIndex ?? 0];
        if (card && card.bowling.length > 0) {
          const sorted = [...card.bowling].sort((a, b) => b.wickets - a.wickets);
          const topWkts = sorted[0].wickets;
          const topNames = sorted.filter((b) => b.wickets === topWkts).map((b) => b.name);
          const isWon = topNames.includes(current.selectedAnswer);
          current.status = isWon ? 'won' : 'lost';
          current.correctAnswer = topNames.join(' / ');
          current.pointsEarned = isWon ? current.pointsValue : 0;
          current.settledAt = nowIso;
          current.statusReason = `Verified via scorecard (${topWkts} wickets)`;
        }
      } else if (current.verificationType === 'unverifiable' && match.matchEnded) {
        current.status = 'cancelled';
        current.pointsEarned = 0;
        current.settledAt = nowIso;
        current.statusReason =
          'Cancelled: API did not provide verifiable ball-by-ball telemetry for this call.';
      }

      if (current.status === 'won' || current.status === 'lost' || current.status === 'cancelled') {
        newNotifications.push({
          id: `lnot-res-${current.id}-${nowMs}`,
          matchId: current.matchId,
          title:
            current.status === 'won'
              ? `Live pick WON (+${current.pointsEarned} pts)`
              : current.status === 'lost'
              ? 'Live prediction settled'
              : 'Live prediction cancelled',
          description: `${current.question} — ${current.statusReason ?? current.status}`,
          timestamp: nowIso,
          read: false,
          category: current.status === 'won' ? 'points' : 'result',
        });
      }
    }

    return current;
  });

  return { updatedPredictions, newNotifications };
}
