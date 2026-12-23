import React, { useState } from 'react';
import { ArrowRight, Award, Map, RotateCcw, Star, Trophy } from 'lucide-react';
import { BADGES, GUIDE_MASCOT_IMAGE, LEVELS } from '../data/levels';
import { SURAH_STUDY_DATA } from '../data/learningContent';
import { GameProgress, LevelConfig, LevelResultSummary } from '../types/game';
import { JourneyGuide } from './JourneyGuide';

interface ResultViewProps {
  level: LevelConfig;
  summary: LevelResultSummary;
  progress: GameProgress;
  totalBestStars: number;
  maxStars: number;
  onPlayAgain: () => void;
  onBackToMap: () => void;
  onNextLevel: () => void;
}

export const ResultView: React.FC<ResultViewProps> = ({
  level,
  summary,
  progress,
  totalBestStars,
  maxStars,
  onPlayAgain,
  onBackToMap,
  onNextLevel,
}) => {
  const [guideFailed, setGuideFailed] = useState(false);
  const nextLevel = LEVELS.find((l) => l.id === level.id + 1);
  const newBadges = BADGES.filter((b) => summary.newlyUnlockedBadgeIds.includes(b.id));
  const study = SURAH_STUDY_DATA[level.id];

  return (
    <main className="min-h-[calc(100vh-88px)] flex flex-col items-center justify-center gap-4 px-4 py-6 md:py-10">
      <div className="w-full max-w-2xl">
        <JourneyGuide
          activeStage="reward"
          surahName={study.latinName}
          levelId={level.id}
          progress={progress}
          compact
        />
      </div>
      <div className="w-full max-w-2xl bg-white cartoon-card-lg rounded-[2.5rem] p-6 md:p-9 text-center animate-pop-in">
        {/* Trophy + Mascot Header */}
        <div className="flex items-center justify-center gap-4 mb-4">
          <div className="w-20 h-20 rounded-3xl border-[4px] border-[#134E4A] bg-[#FFD54F] flex items-center justify-center shadow-[0_6px_0_rgba(19,78,74,0.2)] animate-float">
            <Trophy className="w-11 h-11 text-[#134E4A]" strokeWidth={2.5} />
          </div>
          <div className="w-20 h-20 rounded-3xl border-[4px] border-[#134E4A] bg-[#B3E5FC] overflow-hidden shadow-[0_6px_0_rgba(19,78,74,0.2)]">
            {!guideFailed ? (
              <img
                src={GUIDE_MASCOT_IMAGE}
                alt="Pemandu cilik merayakan keberhasilanmu"
                referrerPolicy="no-referrer"
                onError={() => setGuideFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center font-display font-bold text-[#134E4A]">
                Hebat!
              </div>
            )}
          </div>
        </div>

        <p className="text-sm md:text-base font-extrabold text-[#0F766E]">
          {level.name} · {level.surahName}
        </p>
        <h1 className="font-display text-3xl md:text-5xl font-bold text-[#134E4A] leading-tight mt-1">
          MASYAALLAH, HEBAT!
        </h1>

        {/* Earned 5 Stars Display */}
        <div className="bg-[#FEF9C3] border-[3.5px] border-[#134E4A] rounded-3xl p-5 my-6">
          <div className="flex items-center justify-center gap-2 sm:gap-3 mb-2">
            {[1, 2, 3, 4, 5].map((num) => (
              <Star
                key={num}
                className={`w-10 h-10 sm:w-12 sm:h-12 animate-pop-in ${
                  num <= summary.starsEarned
                    ? 'text-[#B45309] fill-[#FFD54F]'
                    : 'text-slate-300 fill-slate-200'
                }`}
                style={{ animationDelay: `${num * 90}ms` }}
                strokeWidth={2.5}
              />
            ))}
          </div>
          <div className="font-display text-2xl md:text-3xl font-bold text-[#134E4A] tabular-nums">
            +{summary.starsEarned} Bintang Diraih!
          </div>
          <p className="text-sm md:text-base font-bold text-[#92400E] mt-1 tabular-nums">
            {summary.correctCount !== undefined
              ? `Skor ${summary.correctCount}/${summary.totalQuestions ?? 10} · `
              : ''}
            {summary.firstTryCount} dari {summary.totalQuestions ?? 10} benar di percobaan pertama · Total bintangmu: {totalBestStars} / {maxStars}
          </p>
        </div>

        {/* Suggested next level note */}
        {summary.unlockedNextLevel && nextLevel && (
          <div className="bg-[#E0F2FE] border-[3px] border-[#0288D1] rounded-2xl px-4 py-3 mb-5 font-display text-lg font-bold text-[#075985]">
            Siap lanjut ke {nextLevel.name} atau pilih pulau lain di Peta!
          </div>
        )}

        {/* Newly Unlocked Badges Celebration */}
        {newBadges.length > 0 && (
          <div className="bg-[#DCFCE7] border-[3px] border-[#166534] rounded-3xl p-4 mb-6 text-left">
            <div className="flex items-center justify-center gap-2 font-display text-xl font-bold text-[#14532D] mb-2.5">
              <Award className="w-6 h-6" strokeWidth={2.5} />
              <span>Lencana Baru Terbuka!</span>
            </div>
            <div className="flex flex-wrap justify-center gap-2.5">
              {newBadges.map((badge) => (
                <div
                  key={badge.id}
                  className="bg-white border-[2.5px] border-[#134E4A] rounded-2xl px-4 py-2 text-center"
                >
                  <div className="font-display text-base font-bold text-[#134E4A]">
                    {badge.name}
                  </div>
                  <div className="text-xs font-bold text-[#0F766E]">
                    {badge.requirement}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* All-level victory message when completing level 6 */}
        {!nextLevel && (
          <p className="font-display text-lg font-bold text-[#14532D] bg-[#DCFCE7] border-[3px] border-[#166534] rounded-2xl px-4 py-3 mb-6">
            Selamat! Kamu sudah menamatkan seluruh petualangan surat pendek!
          </p>
        )}

        {/* Exact requested navigation buttons */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
          <button
            type="button"
            onClick={onPlayAgain}
            className="cartoon-btn cursor-pointer bg-[#4FC3F7] hover:bg-[#29B6F6] text-[#134E4A] font-display text-lg font-bold px-5 py-3.5 rounded-2xl inline-flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <RotateCcw className="w-5 h-5" strokeWidth={2.5} />
            <span>Main Lagi</span>
          </button>

          <button
            type="button"
            onClick={onBackToMap}
            className="cartoon-btn cursor-pointer bg-white hover:bg-[#F0F9FF] text-[#134E4A] font-display text-lg font-bold px-5 py-3.5 rounded-2xl inline-flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <Map className="w-5 h-5" strokeWidth={2.5} />
            <span>Kembali ke Peta</span>
          </button>

          {nextLevel && (
            <button
              type="button"
              onClick={onNextLevel}
              className="cartoon-btn cursor-pointer bg-[#FF9800] hover:bg-[#FFA726] text-white font-display text-lg font-bold px-6 py-3.5 rounded-2xl inline-flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <span>Lanjut Level</span>
              <ArrowRight className="w-5 h-5" strokeWidth={3} />
            </button>
          )}
        </div>
      </div>
    </main>
  );
};
