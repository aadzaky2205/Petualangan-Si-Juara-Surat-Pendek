import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { BookOpen, Map, Star, Volume2, VolumeX } from 'lucide-react';
import { HomeView } from './components/HomeView';
import { IstimaView } from './components/IstimaView';
import { KalamView } from './components/KalamView';
import { LearnDetailView } from './components/LearnDetailView';
import { LearnHubView } from './components/LearnHubView';
import { MapView } from './components/MapView';
import { QuizView } from './components/QuizView';
import { ResultView } from './components/ResultView';
import { SceneryBackground } from './components/SceneryBackground';
import { StarBurst } from './components/StarBurst';
import { LEVELS } from './data/levels';
import { GameProgress, GameView, LevelId, LevelResultSummary } from './types/game';
import { stopArabicAudio } from './utils/arabicAudio';
import { playClickSound, playVictorySound } from './utils/sound';
import {
  computeUnlockedBadges,
  getBestTotalStars,
  loadProgress,
  saveProgress,
} from './utils/storage';

const MAX_STARS = LEVELS.length * 5;

export default function App() {
  const [progress, setProgress] = useState<GameProgress>(() => loadProgress());
  const [view, setView] = useState<GameView>('home');
  const [activeLevelId, setActiveLevelId] = useState<LevelId>(1);
  const [quizSessionKey, setQuizSessionKey] = useState(0);
  const [lastResult, setLastResult] = useState<LevelResultSummary | null>(null);
  const [burstState, setBurstState] = useState({ active: false, seed: 0 });

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const unlockedBadgeIds = useMemo(() => computeUnlockedBadges(progress), [progress]);
  const totalBestStars = useMemo(
    () => getBestTotalStars(progress.levelStars),
    [progress.levelStars]
  );

  const activeLevel = useMemo(
    () => LEVELS.find((lvl) => lvl.id === activeLevelId) ?? LEVELS[0],
    [activeLevelId]
  );

  const triggerStarBurst = useCallback(() => {
    setBurstState((prev) => ({ active: true, seed: prev.seed + 1 }));
    window.setTimeout(() => {
      setBurstState((prev) => ({ ...prev, active: false }));
    }, 900);
  }, []);

  const navigate = (nextView: GameView, levelId?: LevelId) => {
    stopArabicAudio();
    playClickSound(progress.soundEnabled);
    if (levelId) setActiveLevelId(levelId);
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleSound = () => {
    setProgress((prev) => {
      const next = !prev.soundEnabled;
      if (next) playClickSound(true);
      return { ...prev, soundEnabled: next };
    });
  };

  const handleMarkLearned = useCallback((levelId: LevelId) => {
    setProgress((prev) => {
      if (prev.learnedSurahs.includes(levelId)) return prev;
      return {
        ...prev,
        learnedSurahs: [...prev.learnedSurahs, levelId].sort((a, b) => a - b) as LevelId[],
      };
    });
  }, []);

  const handleMarkIstimaDone = useCallback((levelId: LevelId) => {
    setProgress((prev) => {
      if (prev.istimaCompletedSurahs.includes(levelId)) return prev;
      return {
        ...prev,
        istimaCompletedSurahs: [...prev.istimaCompletedSurahs, levelId].sort(
          (a, b) => a - b
        ) as LevelId[],
      };
    });
  }, []);

  const handleMarkKalamTried = useCallback((levelId: LevelId) => {
    setProgress((prev) => {
      if (prev.kalamTriedSurahs.includes(levelId)) return prev;
      return {
        ...prev,
        kalamTriedSurahs: [...prev.kalamTriedSurahs, levelId].sort(
          (a, b) => a - b
        ) as LevelId[],
      };
    });
  }, []);

  const handleSelectLevel = (levelId: LevelId) => {
    setQuizSessionKey((prev) => prev + 1);
    navigate('play', levelId);
  };

  const handleCompleteLevel = (
    starsEarned: number,
    firstTryCount: number,
    totalQuestions = 10,
    correctCount = totalQuestions
  ) => {
    playVictorySound(progress.soundEnabled);
    triggerStarBurst();

    const prevUnlockedBadges = computeUnlockedBadges(progress);
    const wasCompletedBefore = progress.completedLevels.includes(activeLevelId);
    const prevBestForLevel = progress.levelStars[activeLevelId] ?? 0;

    const updatedCompleted = Array.from(
      new Set([...progress.completedLevels, activeLevelId])
    ).sort((a, b) => a - b) as LevelId[];

    const updatedProgress: GameProgress = {
      ...progress,
      completedLevels: updatedCompleted,
      levelStars: {
        ...progress.levelStars,
        [activeLevelId]: Math.max(prevBestForLevel, starsEarned),
      },
      totalStarsEarnedAllTime: progress.totalStarsEarnedAllTime + starsEarned,
    };

    const nextUnlockedBadges = computeUnlockedBadges(updatedProgress);
    const newlyUnlockedBadgeIds = nextUnlockedBadges.filter(
      (id) => !prevUnlockedBadges.includes(id)
    );

    setProgress(updatedProgress);
    setLastResult({
      levelId: activeLevelId,
      starsEarned,
      firstTryCount,
      totalQuestions,
      correctCount,
      newlyUnlockedBadgeIds,
      unlockedNextLevel: !wasCompletedBefore && activeLevelId < 6,
    });
    setView('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePlayAgain = () => {
    handleSelectLevel(activeLevelId);
  };

  const handleNextLevel = () => {
    if (activeLevelId < 6) {
      handleSelectLevel((activeLevelId + 1) as LevelId);
    } else {
      navigate('map');
    }
  };

  return (
    <div className="min-h-screen relative flex flex-col">
      <SceneryBackground />
      <StarBurst active={burstState.active} seed={burstState.seed} />

      {/* Tidy Top Bar */}
      <header className="w-full max-w-6xl mx-auto px-4 pt-3 pb-2 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigate('home')}
          className="font-display text-lg md:text-xl font-bold text-white title-stroke-sm cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#FFD54F] rounded-xl px-1"
        >
          Si Juara Surat Pendek
        </button>

        <div className="flex items-center gap-2 shrink-0">
          {view !== 'home' && view !== 'learn-hub' && (
            <button
              type="button"
              onClick={() => navigate('learn-hub')}
              className="cartoon-btn cursor-pointer bg-[#66BB6A] hover:bg-[#57AB5B] text-white font-display text-sm md:text-base font-bold px-3 py-2 rounded-2xl inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-4 h-4 md:w-5 md:h-5" strokeWidth={2.5} />
              <span className="hidden sm:inline">Belajar</span>
            </button>
          )}

          {view !== 'home' && view !== 'map' && (
            <button
              type="button"
              onClick={() => navigate('map')}
              className="cartoon-btn cursor-pointer bg-white hover:bg-[#F0F9FF] text-[#134E4A] font-display text-sm md:text-base font-bold px-3 py-2 rounded-2xl inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Map className="w-4 h-4 md:w-5 md:h-5" strokeWidth={2.5} />
              <span className="hidden sm:inline">Peta</span>
            </button>
          )}

          {view !== 'home' && (
            <div
              className="bg-[#FFD54F] border-[3px] border-[#134E4A] rounded-2xl px-3 py-1.5 inline-flex items-center gap-1.5 font-display text-base md:text-lg font-bold text-[#134E4A] shadow-[0_4px_0_rgba(19,78,74,0.2)] tabular-nums shrink-0"
              aria-label={`Total bintang terkumpul ${totalBestStars} dari ${MAX_STARS}`}
            >
              <Star className="w-5 h-5 fill-white text-[#134E4A]" strokeWidth={2.5} />
              <span>{totalBestStars}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleToggleSound}
            aria-label={progress.soundEnabled ? 'Matikan suara permainan' : 'Nyalakan suara permainan'}
            className="cartoon-btn cursor-pointer bg-white hover:bg-[#FEF3C7] text-[#134E4A] w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
          >
            {progress.soundEnabled ? (
              <Volume2 className="w-5 h-5" strokeWidth={2.5} />
            ) : (
              <VolumeX className="w-5 h-5 text-slate-400" strokeWidth={2.5} />
            )}
          </button>
        </div>
      </header>

      {/* Active Game / Study View */}
      <div className="flex-1">
        {view === 'home' && (
          <HomeView
            onStart={() => navigate('map')}
            onOpenLearn={() => navigate('learn-hub')}
            onOpenIstima={() => navigate('istima', activeLevelId)}
            onOpenKalam={() => navigate('kalam', activeLevelId)}
            totalBestStars={totalBestStars}
            maxStars={MAX_STARS}
            completedCount={progress.completedLevels.length}
            learnedCount={progress.learnedSurahs.length}
            istimaCount={progress.istimaCompletedSurahs.length}
            kalamCount={progress.kalamTriedSurahs.length}
          />
        )}

        {view === 'learn-hub' && (
          <LearnHubView
            progress={progress}
            onOpenSurah={(id) => navigate('learn-detail', id)}
            onOpenIstima={(id) => navigate('istima', id)}
            onOpenKalam={(id) => navigate('kalam', id)}
            onStartGameLevel={handleSelectLevel}
            onOpenMap={() => navigate('map')}
          />
        )}

        {view === 'learn-detail' && (
          <LearnDetailView
            key={`learn-${activeLevelId}`}
            levelId={activeLevelId}
            progress={progress}
            onMarkLearned={handleMarkLearned}
            onOpenIstima={(id) => navigate('istima', id)}
            onStartGameLevel={handleSelectLevel}
            onBackToHub={() => navigate('learn-hub')}
          />
        )}

        {view === 'istima' && (
          <IstimaView
            key={`istima-${activeLevelId}`}
            initialLevelId={activeLevelId}
            progress={progress}
            soundEnabled={progress.soundEnabled}
            onMarkIstimaDone={handleMarkIstimaDone}
            onTriggerStarBurst={triggerStarBurst}
            onOpenLearnDetail={(id) => navigate('learn-detail', id)}
            onOpenKalam={(id) => navigate('kalam', id)}
            onStartGameLevel={handleSelectLevel}
            onBackToLearn={() => navigate('learn-hub')}
          />
        )}

        {view === 'kalam' && (
          <KalamView
            key={`kalam-${activeLevelId}`}
            initialLevelId={activeLevelId}
            progress={progress}
            soundEnabled={progress.soundEnabled}
            onMarkKalamTried={handleMarkKalamTried}
            onTriggerStarBurst={triggerStarBurst}
            onOpenLearnDetail={(id) => navigate('learn-detail', id)}
            onOpenIstima={(id) => navigate('istima', id)}
            onStartGameLevel={handleSelectLevel}
            onBackToLearn={() => navigate('learn-hub')}
          />
        )}

        {view === 'map' && (
          <MapView
            progress={progress}
            unlockedBadgeIds={unlockedBadgeIds}
            totalBestStars={totalBestStars}
            maxStars={MAX_STARS}
            onSelectLevel={handleSelectLevel}
            onOpenLearn={(id) => (id ? navigate('learn-detail', id) : navigate('learn-hub'))}
            onOpenIstima={(id) => navigate('istima', id ?? activeLevelId)}
            onOpenKalam={(id) => navigate('kalam', id ?? activeLevelId)}
          />
        )}

        {view === 'play' && (
          <QuizView
            key={`${activeLevel.id}-${quizSessionKey}`}
            level={activeLevel}
            soundEnabled={progress.soundEnabled}
            onTriggerStarBurst={triggerStarBurst}
            onBackToMap={() => navigate('map')}
            onCompleteLevel={handleCompleteLevel}
          />
        )}

        {view === 'result' && lastResult && (
          <ResultView
            level={activeLevel}
            summary={lastResult}
            progress={progress}
            totalBestStars={totalBestStars}
            maxStars={MAX_STARS}
            onPlayAgain={handlePlayAgain}
            onBackToMap={() => navigate('map')}
            onNextLevel={handleNextLevel}
          />
        )}
      </div>
    </div>
  );
}
