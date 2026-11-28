import React, { useEffect, useMemo, useState } from 'react';
import { Navbar, type AppSectionId } from './components/Navbar';
import { HomeSection } from './components/HomeSection';
import { LivestockSection } from './components/LivestockSection';
import { NomadicLifeSection } from './components/NomadicLifeSection';
import { EncyclopediaSection } from './components/EncyclopediaSection';
import { QuizSection } from './components/QuizSection';
import { PixelGamesSection, type MiniGameId } from './components/PixelGamesSection';
import { Footer } from './components/Footer';
import { LIVESTOCK_DATA } from './data/livestock';
import { GER_ZONES, SEASONS_DATA } from './data/seasonsAndGer';
import { ENCYCLOPEDIA_ENTRIES } from './data/encyclopedia';
import { QUIZ_QUESTIONS } from './data/quiz';
import {
  calculateMasteryProgress,
  INITIAL_PROGRESS,
  loadProgressFromStorage,
  saveProgressToStorage,
  type LearningProgress,
} from './utils/learning';

function getInitialRouteState(): { section: AppSectionId; autostartGame: boolean } {
  if (typeof window === 'undefined') {
    return { section: 'home', autostartGame: false };
  }
  const params = new URLSearchParams(window.location.search);
  const autostart = params.get('autostart') === '1';
  const secParam = params.get('section') as AppSectionId | null;
  if (autostart) {
    return { section: 'games', autostartGame: true };
  }
  if (secParam && ['home', 'livestock', 'nomadic', 'encyclopedia', 'games', 'quiz'].includes(secParam)) {
    return { section: secParam, autostartGame: false };
  }
  return { section: 'home', autostartGame: false };
}

export default function App() {
  const initialRoute = useMemo(() => getInitialRouteState(), []);
  const [activeSection, setActiveSection] = useState<AppSectionId>(initialRoute.section);
  const [progress, setProgress] = useState<LearningProgress>(() => loadProgressFromStorage());

  useEffect(() => {
    saveProgressToStorage(progress);
  }, [progress]);

  const mastery = useMemo(
    () =>
      calculateMasteryProgress(progress, {
        livestockTotal: LIVESTOCK_DATA.length,
        seasonsTotal: SEASONS_DATA.length,
        gerZonesTotal: GER_ZONES.length,
        encyclopediaTotal: ENCYCLOPEDIA_ENTRIES.length,
        quizTotal: QUIZ_QUESTIONS.length,
      }),
    [progress]
  );

  const handleNavigate = (section: AppSectionId) => {
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleItemInList = (
    key: 'learnedLivestock' | 'exploredSeasons' | 'exploredGerZones' | 'learnedEncyclopedia',
    id: string,
    onlyAdd = false
  ) => {
    setProgress((prev) => {
      const list = prev[key];
      const exists = list.includes(id);
      if (exists && onlyAdd) return prev;
      const updated = exists ? list.filter((item) => item !== id) : [...list, id];
      return { ...prev, [key]: updated };
    });
  };

  const handleCompleteQuiz = (score: number) => {
    setProgress((prev) => ({
      ...prev,
      bestQuizScore: Math.max(prev.bestQuizScore, score),
      quizAttempts: prev.quizAttempts + 1,
    }));
  };

  const handleSaveGameScore = (game: MiniGameId, value: number) => {
    setProgress((prev) => ({
      ...prev,
      highScores: {
        wolfPatrol: game === 'wolf' ? Math.max(prev.highScores.wolfPatrol, value) : prev.highScores.wolfPatrol,
        lassoGallop: game === 'lasso' ? Math.max(prev.highScores.lassoGallop, value) : prev.highScores.lassoGallop,
        shagaiFourCount:
          game === 'shagai' ? prev.highScores.shagaiFourCount + 1 : prev.highScores.shagaiFourCount,
      },
    }));
  };

  const handleResetProgress = () => {
    setProgress(INITIAL_PROGRESS);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F4EC] text-[#1F1A17]">
      <Navbar
        activeSection={activeSection}
        onNavigate={handleNavigate}
        progressPercent={mastery.percentage}
      />

      <main className="flex-1">
        {activeSection === 'home' && (
          <HomeSection
            onNavigate={handleNavigate}
            progressPercent={mastery.percentage}
            completedItems={mastery.completedItems}
            totalItems={mastery.totalItems}
            rankTitle={mastery.rankTitle}
          />
        )}

        {activeSection === 'livestock' && (
          <LivestockSection
            learnedLivestock={progress.learnedLivestock}
            onToggleLearned={(id) => toggleItemInList('learnedLivestock', id)}
          />
        )}

        {activeSection === 'nomadic' && (
          <NomadicLifeSection
            exploredSeasons={progress.exploredSeasons}
            exploredGerZones={progress.exploredGerZones}
            onExploreSeason={(id) => toggleItemInList('exploredSeasons', id, true)}
            onExploreGerZone={(id) => toggleItemInList('exploredGerZones', id, true)}
          />
        )}

        {activeSection === 'encyclopedia' && (
          <EncyclopediaSection
            learnedIds={progress.learnedEncyclopedia}
            onToggleLearned={(id) => toggleItemInList('learnedEncyclopedia', id)}
          />
        )}

        {activeSection === 'quiz' && (
          <QuizSection
            bestScore={progress.bestQuizScore}
            quizAttempts={progress.quizAttempts}
            onCompleteQuiz={(score) => handleCompleteQuiz(score)}
          />
        )}

        {activeSection === 'games' && (
          <PixelGamesSection
            highScores={progress.highScores}
            onSaveScore={handleSaveGameScore}
            autostartGame={initialRoute.autostartGame}
          />
        )}
      </main>

      <Footer
        onNavigate={handleNavigate}
        progressPercent={mastery.percentage}
        rankTitle={mastery.rankTitle}
        onResetProgress={handleResetProgress}
      />
    </div>
  );
}
