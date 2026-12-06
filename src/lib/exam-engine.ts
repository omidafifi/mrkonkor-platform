export interface AnswerStatInput {
  questionId: string;
  subjectId: string;
  subjectName: string;
  topicId: string;
  topicTitle: string;
  difficulty: number;
  selectedOption: number | null;
  correctOption: number;
  isDoubtful: boolean;
  timeSpentSec: number;
}

export interface SubjectBreakdown {
  subjectId: string;
  subjectName: string;
  total: number;
  correct: number;
  wrong: number;
  blank: number;
  percent: number;
  avgTimeSec: number;
}

export interface TopicBreakdown {
  topicId: string;
  topicTitle: string;
  subjectName: string;
  total: number;
  correct: number;
  wrong: number;
  blank: number;
  percent: number;
}

export function calculateKonkoorPercent(
  correct: number,
  wrong: number,
  total: number,
  negativeMarking = true
): number {
  if (total <= 0) return 0;
  const raw = negativeMarking
    ? ((3 * correct - wrong) / (3 * total)) * 100
    : (correct / total) * 100;
  return Math.round(raw * 10) / 10;
}

export function estimateTaraz(percent: number, avgDifficulty = 3): number {
  // Realistic Konkoor Taraz scale (~3000 to ~11500)
  const difficultyBonus = (avgDifficulty - 3) * 220;
  const raw = 5000 + percent * 58 + difficultyBonus;
  return Math.max(2500, Math.min(11800, Math.round(raw)));
}

export function computeCohortTaraz(score: number, allScores: number[]): number {
  if (allScores.length <= 1) return estimateTaraz(score);
  const mean = allScores.reduce((a, b) => a + b, 0) / allScores.length;
  const variance =
    allScores.reduce((acc, s) => acc + Math.pow(s - mean, 2), 0) / allScores.length;
  const std = Math.sqrt(variance);
  if (std < 0.001) return estimateTaraz(score);
  const taraz = 5000 + 1000 * ((score - mean) / std);
  return Math.max(2500, Math.min(11800, Math.round(taraz)));
}

export function computeAttemptAnalytics(
  items: AnswerStatInput[],
  negativeMarking = true
) {
  let correctCount = 0;
  let wrongCount = 0;
  let blankCount = 0;
  let doubtfulCount = 0;
  let totalTimeSec = 0;
  let diffSum = 0;

  const subjectMap = new Map<
    string,
    {
      subjectId: string;
      subjectName: string;
      total: number;
      correct: number;
      wrong: number;
      blank: number;
      timeSum: number;
    }
  >();

  const topicMap = new Map<
    string,
    {
      topicId: string;
      topicTitle: string;
      subjectName: string;
      total: number;
      correct: number;
      wrong: number;
      blank: number;
    }
  >();

  for (const item of items) {
    diffSum += item.difficulty;
    totalTimeSec += item.timeSpentSec;
    if (item.isDoubtful) doubtfulCount++;

    const isBlank = item.selectedOption === null || item.selectedOption === undefined;
    const isCorrect = !isBlank && item.selectedOption === item.correctOption;

    if (isBlank) blankCount++;
    else if (isCorrect) correctCount++;
    else wrongCount++;

    const sub = subjectMap.get(item.subjectId) ?? {
      subjectId: item.subjectId,
      subjectName: item.subjectName,
      total: 0,
      correct: 0,
      wrong: 0,
      blank: 0,
      timeSum: 0,
    };
    sub.total++;
    sub.timeSum += item.timeSpentSec;
    if (isBlank) sub.blank++;
    else if (isCorrect) sub.correct++;
    else sub.wrong++;
    subjectMap.set(item.subjectId, sub);

    const top = topicMap.get(item.topicId) ?? {
      topicId: item.topicId,
      topicTitle: item.topicTitle,
      subjectName: item.subjectName,
      total: 0,
      correct: 0,
      wrong: 0,
      blank: 0,
    };
    top.total++;
    if (isBlank) top.blank++;
    else if (isCorrect) top.correct++;
    else top.wrong++;
    topicMap.set(item.topicId, top);
  }

  const totalQuestions = items.length;
  const scorePercent = calculateKonkoorPercent(
    correctCount,
    wrongCount,
    totalQuestions,
    negativeMarking
  );
  const avgDifficulty = totalQuestions > 0 ? diffSum / totalQuestions : 3;
  const taraz = estimateTaraz(scorePercent, avgDifficulty);

  const subjects: SubjectBreakdown[] = Array.from(subjectMap.values()).map((s) => ({
    subjectId: s.subjectId,
    subjectName: s.subjectName,
    total: s.total,
    correct: s.correct,
    wrong: s.wrong,
    blank: s.blank,
    percent: calculateKonkoorPercent(s.correct, s.wrong, s.total, negativeMarking),
    avgTimeSec: s.total > 0 ? Math.round(s.timeSum / s.total) : 0,
  }));

  const topics: TopicBreakdown[] = Array.from(topicMap.values()).map((t) => ({
    topicId: t.topicId,
    topicTitle: t.topicTitle,
    subjectName: t.subjectName,
    total: t.total,
    correct: t.correct,
    wrong: t.wrong,
    blank: t.blank,
    percent: calculateKonkoorPercent(t.correct, t.wrong, t.total, negativeMarking),
  }));

  const weakTopics = topics
    .filter((t) => t.percent < 50)
    .sort((a, b) => a.percent - b.percent);

  return {
    totalQuestions,
    correctCount,
    wrongCount,
    blankCount,
    doubtfulCount,
    scorePercent,
    taraz,
    avgTimeSec: totalQuestions > 0 ? Math.round(totalTimeSec / totalQuestions) : 0,
    subjects,
    topics,
    weakTopics,
  };
}

export function nextAdaptiveDifficulty(
  currentDifficulty: number,
  isCorrect: boolean,
  timeSpentSec: number
): number {
  if (isCorrect) {
    // Fast & correct -> bump difficulty up
    const step = timeSpentSec < 45 ? 1 : 1;
    return Math.min(5, currentDifficulty + step);
  }
  return Math.max(1, currentDifficulty - 1);
}
