import React from 'react';
import {
  BookOpen,
  CheckCircle2,
  Compass,
  Headphones,
  Play,
  Trophy,
} from 'lucide-react';
import { GameProgress, LevelId } from '../types/game';

export type JourneyStage = 'choose' | 'learn' | 'practice' | 'play' | 'reward';

interface JourneyGuideProps {
  activeStage: JourneyStage;
  surahName?: string;
  levelId?: LevelId;
  progress?: GameProgress;
  compact?: boolean;
  onChooseSurah?: () => void;
  onOpenLearn?: (levelId: LevelId) => void;
  onOpenPractice?: (levelId: LevelId) => void;
  onStartGame?: (levelId: LevelId) => void;
}

export const JourneyGuide: React.FC<JourneyGuideProps> = ({
  activeStage,
  surahName,
  levelId,
  progress,
  compact = false,
  onChooseSurah,
  onOpenLearn,
  onOpenPractice,
  onStartGame,
}) => {
  const learned = levelId && progress ? progress.learnedSurahs.includes(levelId) : false;
  const practiced =
    levelId && progress
      ? progress.istimaCompletedSurahs.includes(levelId) ||
        progress.kalamTriedSurahs.includes(levelId)
      : false;
  const played = levelId && progress ? progress.completedLevels.includes(levelId) : false;
  const stars = levelId && progress ? (progress.levelStars[levelId] ?? 0) : 0;

  const steps: {
    id: JourneyStage;
    num: number;
    label: string;
    done: boolean;
    icon: React.ReactNode;
    onClick?: () => void;
  }[] = [
    {
      id: 'choose',
      num: 1,
      label: 'Pilih Surat',
      done: Boolean(levelId),
      icon: <Compass className="w-4 h-4" strokeWidth={2.5} />,
      onClick: onChooseSurah,
    },
    {
      id: 'learn',
      num: 2,
      label: 'Belajar',
      done: learned,
      icon: <BookOpen className="w-4 h-4" strokeWidth={2.5} />,
      onClick: levelId && onOpenLearn ? () => onOpenLearn(levelId) : undefined,
    },
    {
      id: 'practice',
      num: 3,
      label: "Istima' & Kalam",
      done: practiced,
      icon: <Headphones className="w-4 h-4" strokeWidth={2.5} />,
      onClick: levelId && onOpenPractice ? () => onOpenPractice(levelId) : undefined,
    },
    {
      id: 'play',
      num: 4,
      label: 'Main!',
      done: played,
      icon: <Play className="w-4 h-4 fill-current" strokeWidth={2.5} />,
      onClick: levelId && onStartGame ? () => onStartGame(levelId) : undefined,
    },
    {
      id: 'reward',
      num: 5,
      label: stars > 0 ? `${stars}/5 Bintang` : 'Bintang',
      done: played && stars > 0,
      icon: <Trophy className="w-4 h-4" strokeWidth={2.5} />,
    },
  ];

  return (
    <nav
      aria-label="Panduan Perjalanan Belajar"
      className={`bg-white/95 cartoon-card rounded-3xl ${compact ? 'px-3.5 py-2.5' : 'px-4 py-3 md:px-5 md:py-3.5'}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <span className="font-display text-sm md:text-base font-bold text-[#134E4A]">
          {surahName
            ? `Perjalanan Belajar · ${surahName}`
            : 'Panduan Perjalanan Belajar'}
        </span>
        {!surahName && (
          <span className="text-xs font-extrabold text-[#0F766E]">
            Bebas pilih pulau mana saja!
          </span>
        )}
      </div>

      <ol className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {steps.map((step) => {
          const isActive = activeStage === step.id;
          const clickable = Boolean(step.onClick);

          const toneClass = isActive
            ? 'bg-[#FFD54F] border-[#134E4A] text-[#134E4A] shadow-[0_3px_0_#134E4A]'
            : step.done
            ? 'bg-[#DCFCE7] border-[#166534]/60 text-[#14532D]'
            : 'bg-[#F8FAFC] border-[#134E4A]/20 text-[#134E4A]/70';

          const content = (
            <>
              <span
                className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center text-xs font-extrabold shrink-0 ${
                  isActive
                    ? 'bg-white border-[#134E4A] text-[#134E4A]'
                    : step.done
                    ? 'bg-[#43A047] border-[#14532D] text-white'
                    : 'bg-white border-[#134E4A]/25 text-[#134E4A]/65'
                }`}
              >
                {step.done && !isActive ? (
                  <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={3} />
                ) : (
                  step.num
                )}
              </span>
              <span className="flex items-center gap-1 min-w-0 font-display text-xs md:text-sm font-bold leading-tight truncate">
                <span className="hidden md:inline-flex shrink-0">{step.icon}</span>
                <span className="truncate">{step.label}</span>
              </span>
            </>
          );

          return (
            <li key={step.id} className={step.id === 'reward' ? 'col-span-2 sm:col-span-1' : ''}>
              {clickable ? (
                <button
                  type="button"
                  onClick={step.onClick}
                  className={`w-full cursor-pointer border-[2.5px] rounded-2xl px-2.5 py-2 flex items-center gap-2 transition-transform hover:-translate-y-0.5 ${toneClass}`}
                >
                  {content}
                </button>
              ) : (
                <div
                  className={`w-full border-[2.5px] rounded-2xl px-2.5 py-2 flex items-center gap-2 ${toneClass}`}
                >
                  {content}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
