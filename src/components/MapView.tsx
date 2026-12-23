import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Headphones,
  Lock,
  Map,
  Mic,
  Play,
  Star,
} from 'lucide-react';
import { GUIDE_MASCOT_IMAGE, LEVELS } from '../data/levels';
import { BadgeId, GameProgress, LevelConfig, LevelId } from '../types/game';
import { isLevelUnlocked } from '../utils/storage';
import { BadgesStrip } from './BadgesStrip';
import { JourneyGuide } from './JourneyGuide';
import { KastilLahabSvg } from './KastilLahabSvg';

interface MapViewProps {
  progress: GameProgress;
  unlockedBadgeIds: BadgeId[];
  totalBestStars: number;
  maxStars: number;
  onSelectLevel: (levelId: LevelId) => void;
  onOpenLearn: (levelId?: LevelId) => void;
  onOpenIstima: (levelId?: LevelId) => void;
  onOpenKalam: (levelId?: LevelId) => void;
}

const LevelThumbnail: React.FC<{ level: LevelConfig; unlocked: boolean }> = ({
  level,
  unlocked,
}) => {
  const [failed, setFailed] = useState(false);

  if (level.useCustomSvg === 'kastil-lahab') {
    return (
      <div className="relative w-full aspect-[4/3] overflow-hidden bg-[#FEF3C7]">
        <KastilLahabSvg className={unlocked ? '' : 'grayscale-[70%] brightness-90'} />
      </div>
    );
  }

  if (level.image && !failed) {
    return (
      <div className="relative w-full aspect-[4/3] overflow-hidden bg-[#E0F2FE]">
        <img
          src={level.image}
          alt={`Ilustrasi ${level.name}`}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={`w-full h-full object-cover transition-transform duration-300 ${
            unlocked ? 'group-hover:scale-105' : 'grayscale-[75%] brightness-90'
          }`}
        />
      </div>
    );
  }

  return (
    <div
      className={`w-full aspect-[4/3] flex flex-col items-center justify-center ${level.themeBg} text-[#134E4A]`}
    >
      <Map className="w-12 h-12 mb-1 opacity-70" />
      <span className="font-display text-lg font-bold">{level.name}</span>
    </div>
  );
};

export const MapView: React.FC<MapViewProps> = ({
  progress,
  unlockedBadgeIds,
  totalBestStars,
  maxStars,
  onSelectLevel,
  onOpenLearn,
  onOpenIstima,
  onOpenKalam,
}) => {
  const [guideFailed, setGuideFailed] = useState(false);
  const completedCount = progress.completedLevels.length;

  return (
    <main className="max-w-6xl mx-auto px-4 pt-2 pb-20 md:pb-24 space-y-7 animate-pop-in">
      {/* Compact playful map header with mascot tip */}
      <div className="bg-white/95 cartoon-card-lg rounded-[2rem] p-4 md:p-6 flex flex-col sm:flex-row items-center gap-4">
        <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl border-[3px] border-[#134E4A] overflow-hidden shrink-0 bg-[#B3E5FC]">
          {!guideFailed ? (
            <img
              src={GUIDE_MASCOT_IMAGE}
              alt="Pemandu cilik"
              referrerPolicy="no-referrer"
              onError={() => setGuideFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-[#DCFCE7] font-display font-bold text-[#134E4A]">
              Hai!
            </div>
          )}
        </div>
        <div className="text-center sm:text-left flex-1">
          <h1 className="font-display text-3xl md:text-4xl font-bold text-[#134E4A] leading-tight">
            Peta Petualangan
          </h1>
          <p className="text-base md:text-lg font-bold text-[#134E4A]/80 mt-0.5">
            {completedCount === 6
              ? 'MasyaAllah, semua 6 pulau berhasil kamu selesaikan! Ayo ulangi untuk kumpulkan 30 bintang!'
              : 'Bebas pilih pulau atau surat mana saja yang ingin kamu pelajari dan mainkan!'}
          </p>
        </div>
        <div className="shrink-0 bg-[#FEF3C7] border-[3px] border-[#134E4A] rounded-2xl px-4 py-2 text-center">
          <div className="flex items-center justify-center gap-1.5 font-display text-2xl font-bold text-[#134E4A] tabular-nums">
            <Star className="w-6 h-6 text-[#F59E0B] fill-[#FFD54F]" strokeWidth={2.5} />
            <span>{totalBestStars}/{maxStars}</span>
          </div>
          <div className="text-xs font-extrabold text-[#92400E]">Bintang Terbaik</div>
        </div>
      </div>

      {/* 5-Step Journey Guide */}
      <JourneyGuide activeStage="choose" />

      {/* Quick shortcut bar to Belajar / Istima' / Kalam */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => onOpenLearn()}
          className="cartoon-btn cursor-pointer bg-[#66BB6A] hover:bg-[#57AB5B] text-white font-display text-base font-bold px-5 py-2.5 rounded-2xl inline-flex items-center gap-2 whitespace-nowrap"
        >
          <BookOpen className="w-5 h-5" strokeWidth={2.5} />
          <span>Yuk, Belajar Dulu!</span>
        </button>
        <button
          type="button"
          onClick={() => onOpenIstima(1)}
          className="cartoon-btn cursor-pointer bg-[#4FC3F7] hover:bg-[#29B6F6] text-[#134E4A] font-display text-base font-bold px-5 py-2.5 rounded-2xl inline-flex items-center gap-2 whitespace-nowrap"
        >
          <Headphones className="w-5 h-5" strokeWidth={2.5} />
          <span>Ayo Menyimak! 🎧</span>
        </button>
        <button
          type="button"
          onClick={() => onOpenKalam(1)}
          className="cartoon-btn cursor-pointer bg-[#FFD54F] hover:bg-[#FFCA28] text-[#134E4A] font-display text-base font-bold px-5 py-2.5 rounded-2xl inline-flex items-center gap-2 whitespace-nowrap"
        >
          <Mic className="w-5 h-5" strokeWidth={2.5} />
          <span>Ayo Berbicara! 🎤</span>
        </button>
      </div>

      {/* 6 Adventure Island / Place Cards */}
      <section aria-label="Daftar Level Petualangan">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {LEVELS.map((level) => {
            const unlocked = isLevelUnlocked(level.id, progress.completedLevels);
            const completed = progress.completedLevels.includes(level.id);
            const stars = progress.levelStars[level.id] ?? 0;
            const learned = progress.learnedSurahs.includes(level.id);
            const practiced =
              progress.istimaCompletedSurahs.includes(level.id) ||
              progress.kalamTriedSurahs.includes(level.id);

            return (
              <div
                key={level.id}
                className={`group relative rounded-[2rem] border-[4px] overflow-hidden flex flex-col transition-transform duration-150 ${
                  unlocked
                    ? 'bg-white border-[#134E4A] shadow-[0_8px_0_rgba(19,78,74,0.22)] hover:-translate-y-1'
                    : 'bg-slate-100/95 border-slate-500 shadow-[0_6px_0_rgba(71,85,105,0.2)]'
                }`}
              >
                {/* Illustration */}
                <div className="relative border-b-[4px] border-inherit">
                  <LevelThumbnail level={level} unlocked={unlocked} />

                  {/* Locked overlay */}
                  {!unlocked && (
                    <div className="absolute inset-0 bg-[#0F172A]/45 flex flex-col items-center justify-center p-4 text-center">
                      <div className="w-14 h-14 rounded-2xl bg-white border-[3px] border-[#134E4A] flex items-center justify-center mb-2 shadow-md">
                        <Lock className="w-7 h-7 text-[#134E4A]" strokeWidth={2.5} />
                      </div>
                      <span className="font-display text-base font-bold text-white drop-shadow">
                        Selesaikan Level {level.id - 1} dulu
                      </span>
                    </div>
                  )}

                  {/* Level number marker */}
                  <div
                    className={`absolute top-3 left-3 w-11 h-11 rounded-2xl border-[3px] flex items-center justify-center font-display text-xl font-bold shadow ${
                      unlocked
                        ? `${level.themeAccent} text-white border-[#134E4A]`
                        : 'bg-slate-400 text-white border-slate-700'
                    }`}
                  >
                    {level.id}
                  </div>

                  {/* Completed checkmark */}
                  {completed && (
                    <div className="absolute top-3 right-3 bg-[#43A047] text-white border-[3px] border-[#134E4A] rounded-2xl px-2.5 py-1 flex items-center gap-1 text-xs font-extrabold shadow">
                      <CheckCircle2 className="w-4 h-4" strokeWidth={2.5} />
                      <span>Selesai</span>
                    </div>
                  )}
                </div>

                {/* Card Body */}
                <div className="p-4 flex flex-col flex-1">
                  <div className="text-xs font-extrabold text-[#0F766E] mb-0.5">
                    {level.surahName} · {level.surahMeta}
                  </div>
                  <h2 className="font-display text-2xl font-bold text-[#134E4A] leading-tight">
                    {level.name}
                  </h2>

                  {/* 5-Star row */}
                  <div
                    className="flex items-center gap-1 mt-2.5 mb-2"
                    aria-label={`${stars} dari 5 bintang`}
                  >
                    {[1, 2, 3, 4, 5].map((num) => (
                      <Star
                        key={num}
                        className={`w-6 h-6 ${
                          num <= stars
                            ? 'text-[#D97706] fill-[#FFD54F]'
                            : 'text-slate-300 fill-slate-200'
                        }`}
                        strokeWidth={2.5}
                      />
                    ))}
                    <span className="ml-1.5 text-sm font-extrabold text-[#134E4A]/75 tabular-nums">
                      {stars}/5
                    </span>
                  </div>

                  {/* 3 Simple Per-Surah Status Indicators */}
                  <ul className="space-y-1.5 mb-4 text-xs font-extrabold">
                    <li
                      className={`flex items-center gap-1.5 ${
                        learned ? 'text-[#166534]' : 'text-slate-500'
                      }`}
                    >
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${
                          learned ? 'text-[#16A34A]' : 'text-slate-300'
                        }`}
                        strokeWidth={2.5}
                      />
                      <span>
                        {learned ? 'Materi sudah dipelajari' : 'Materi belum dipelajari'}
                      </span>
                    </li>
                    <li
                      className={`flex items-center gap-1.5 ${
                        practiced ? 'text-[#075985]' : 'text-slate-500'
                      }`}
                    >
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${
                          practiced ? 'text-[#0284C7]' : 'text-slate-300'
                        }`}
                        strokeWidth={2.5}
                      />
                      <span>
                        {practiced ? 'Latihan sudah dicoba' : 'Latihan belum dicoba'}
                      </span>
                    </li>
                    <li
                      className={`flex items-center gap-1.5 ${
                        completed ? 'text-[#92400E]' : 'text-slate-500'
                      }`}
                    >
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${
                          completed ? 'text-[#F59E0B]' : 'text-slate-300'
                        }`}
                        strokeWidth={2.5}
                      />
                      <span>
                        {completed
                          ? 'Permainan sudah diselesaikan'
                          : 'Permainan belum diselesaikan'}
                      </span>
                    </li>
                  </ul>

                  {/* Play & Learn Buttons */}
                  <div className="mt-auto space-y-2">
                    <button
                      type="button"
                      onClick={() => onOpenLearn(level.id)}
                      className="cartoon-btn cursor-pointer w-full py-2.5 px-4 rounded-2xl font-display text-base font-bold flex items-center justify-center gap-2 whitespace-nowrap bg-[#66BB6A] hover:bg-[#57AB5B] text-white"
                    >
                      <BookOpen className="w-5 h-5" strokeWidth={2.5} />
                      <span>{learned ? 'ULANGI MATERI' : 'MULAI BELAJAR'}</span>
                    </button>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenIstima(level.id)}
                        className="cartoon-btn cursor-pointer bg-[#E0F2FE] hover:bg-[#BAE6FD] text-[#075985] font-display text-xs sm:text-sm font-bold py-2 px-2 rounded-xl inline-flex items-center justify-center gap-1 whitespace-nowrap"
                      >
                        <Headphones className="w-4 h-4 shrink-0" strokeWidth={2.5} />
                        <span>Istima&apos; &amp; Kalam</span>
                      </button>

                      <button
                        type="button"
                        disabled={!unlocked}
                        onClick={() => onSelectLevel(level.id)}
                        className={`cartoon-btn cursor-pointer py-2 px-2 rounded-xl font-display text-xs sm:text-sm font-bold flex items-center justify-center gap-1 whitespace-nowrap ${
                          completed
                            ? 'bg-[#FFD54F] hover:bg-[#FFCA28] text-[#134E4A]'
                            : 'bg-[#FF9800] hover:bg-[#FFA726] text-white'
                        }`}
                      >
                        {completed ? (
                          <Play className="w-4 h-4 fill-current shrink-0" strokeWidth={2.5} />
                        ) : (
                          <ArrowRight className="w-4 h-4 shrink-0" strokeWidth={3} />
                        )}
                        <span>{completed ? 'MAIN LAGI' : 'MAIN!'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Badges showcase */}
      <BadgesStrip
        unlockedBadgeIds={unlockedBadgeIds}
        totalBestStars={totalBestStars}
        maxStars={maxStars}
      />
    </main>
  );
};
