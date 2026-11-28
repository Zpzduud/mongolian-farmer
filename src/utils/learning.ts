import type { EncyclopediaCategory, EncyclopediaEntry } from '../data/encyclopedia';

export interface LearningProgress {
  learnedLivestock: string[];
  exploredSeasons: string[];
  exploredGerZones: string[];
  learnedEncyclopedia: string[];
  bestQuizScore: number;
  quizAttempts: number;
  highScores: {
    wolfPatrol: number;
    lassoGallop: number;
    shagaiFourCount: number;
  };
}

export const INITIAL_PROGRESS: LearningProgress = {
  learnedLivestock: [],
  exploredSeasons: [],
  exploredGerZones: [],
  learnedEncyclopedia: [],
  bestQuizScore: 0,
  quizAttempts: 0,
  highScores: {
    wolfPatrol: 0,
    lassoGallop: 0,
    shagaiFourCount: 0,
  },
};

export const PROGRESS_STORAGE_KEY = 'mongol-malchin-progress-v1';

export interface ProgressTotals {
  livestockTotal: number;
  seasonsTotal: number;
  gerZonesTotal: number;
  encyclopediaTotal: number;
  quizTotal: number;
}

export function calculateMasteryProgress(
  progress: LearningProgress,
  totals: ProgressTotals
): {
  completedItems: number;
  totalItems: number;
  percentage: number;
  rankTitle: string;
} {
  const completedItems =
    progress.learnedLivestock.length +
    progress.exploredSeasons.length +
    progress.exploredGerZones.length +
    progress.learnedEncyclopedia.length +
    (progress.bestQuizScore >= Math.ceil(totals.quizTotal * 0.7) ? 1 : 0);

  const totalItems =
    totals.livestockTotal +
    totals.seasonsTotal +
    totals.gerZonesTotal +
    totals.encyclopediaTotal +
    1;

  const percentage = totalItems === 0 ? 0 : Math.min(100, Math.round((completedItems / totalItems) * 100));

  let rankTitle = 'Шинэ аялагч';
  if (percentage >= 85) {
    rankTitle = 'Талын их мэргэн малчин';
  } else if (percentage >= 55) {
    rankTitle = 'Туршлагатай малчин';
  } else if (percentage >= 25) {
    rankTitle = 'Хөдөөгийн суралцагч';
  }

  return { completedItems, totalItems, percentage, rankTitle };
}

export function filterEncyclopedia(
  entries: EncyclopediaEntry[],
  query: string,
  category: EncyclopediaCategory | 'Бүгд'
): EncyclopediaEntry[] {
  const normalizedQuery = query.trim().toLowerCase();

  return entries.filter((entry) => {
    const matchesCategory = category === 'Бүгд' || entry.category === category;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;

    const haystack = [
      entry.title,
      entry.shortDesc,
      entry.fullText,
      entry.keyFact,
      entry.category,
      ...entry.relatedTerms,
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });
}

export function evaluateQuizRank(score: number, total: number): {
  percent: number;
  title: string;
  message: string;
} {
  const percent = total <= 0 ? 0 : Math.round((score / total) * 100);
  if (percent >= 90) {
    return {
      percent,
      title: 'Түмэн сүргийн эзэн',
      message: 'Гайхалтай! Та Монгол малчны уламжлалт ухаан, таван хошуу мал, нүүдлийн соёлыг гүнзгий эзэмшжээ.',
    };
  }
  if (percent >= 70) {
    return {
      percent,
      title: 'Туршлагатай сайн малчин',
      message: 'Сайн байна! Та хөдөө талын ахуй, мал маллагааны үндсэн мэдлэгийг сайн мэдэж байна.',
    };
  }
  if (percent >= 40) {
    return {
      percent,
      title: 'Талын залуу судлаач',
      message: 'Сайн эхлэл! Мэдлэгийн сан болон Таван мал хэсгийг дахин уншаад оноогоо ахиулаарай.',
    };
  }
  return {
    percent,
    title: 'Анхлан суралцагч',
    message: 'Аяллаа үргэлжлүүлээрэй! Таван хошуу мал болон Монгол гэрийн хэсгээс эхэлбэл илүү амархан болно.',
  };
}

export function loadProgressFromStorage(): LearningProgress {
  if (typeof window === 'undefined') return INITIAL_PROGRESS;
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return INITIAL_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<LearningProgress>;
    return {
      learnedLivestock: Array.isArray(parsed.learnedLivestock) ? parsed.learnedLivestock : [],
      exploredSeasons: Array.isArray(parsed.exploredSeasons) ? parsed.exploredSeasons : [],
      exploredGerZones: Array.isArray(parsed.exploredGerZones) ? parsed.exploredGerZones : [],
      learnedEncyclopedia: Array.isArray(parsed.learnedEncyclopedia) ? parsed.learnedEncyclopedia : [],
      bestQuizScore: typeof parsed.bestQuizScore === 'number' ? parsed.bestQuizScore : 0,
      quizAttempts: typeof parsed.quizAttempts === 'number' ? parsed.quizAttempts : 0,
      highScores: {
        wolfPatrol: parsed.highScores?.wolfPatrol ?? 0,
        lassoGallop: parsed.highScores?.lassoGallop ?? 0,
        shagaiFourCount: parsed.highScores?.shagaiFourCount ?? 0,
      },
    };
  } catch {
    return INITIAL_PROGRESS;
  }
}

export function saveProgressToStorage(progress: LearningProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore quota or storage restriction errors
  }
}
