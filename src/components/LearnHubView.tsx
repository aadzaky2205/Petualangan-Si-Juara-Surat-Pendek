import React, { useState } from 'react';
import { BookOpen, CheckCircle2, Headphones, Mic, Play, Star } from 'lucide-react';
import { GUIDE_MASCOT_IMAGE, LEVELS } from '../data/levels';
import { SURAH_STUDY_DATA } from '../data/learningContent';
import { GameProgress, LevelId } from '../types/game';
import { JourneyGuide } from './JourneyGuide';
import { KastilLahabSvg } from './KastilLahabSvg';

interface LearnHubViewProps {
  progress: GameProgress;
  onOpenSurah: (levelId: LevelId) => void;
  onOpenIstima: (levelId: LevelId) => void;
  onOpenKalam: (levelId: LevelId) => void;
  onStartGameLevel: (levelId: LevelId) => void;
  onOpenMap: () => void;
}

export const LearnHubView: React.FC<LearnHubViewProps> = ({
  progress,
  onOpenSurah,
  onOpenIstima,
  onOpenKalam,
  onStartGameLevel,
  onOpenMap,
}) => {
  const [guideFailed, setGuideFailed] = useState(false);

  return (
    <main className="max-w-6xl mx-auto px-4 pt-2 pb-20 space-y-7 animate-pop-in">
      {/* Playful Hub Header */}
      <div className="bg-white/95 cartoon-card-lg rounded-[2rem] p-5 md:p-6 flex flex-col md:flex-row items-center gap-4">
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
              Yuk!
            </div>
          )}
        </div>
        <div className="flex-1 text-center md:text-left">
          <h1 className="font-display text-3xl md:text-4xl font-bold text-[#134E4A] leading-tight">
            Yuk, Belajar Dulu!
          </h1>
          <p className="text-base md:text-lg font-bold text-[#134E4A]/80 mt-1">
            Kenali surat, kosakata, dan artinya sebelum bermain. Lalu latih telinga dan bicaramu!
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onOpenIstima(1)}
            className="cartoon-btn cursor-pointer bg-[#4FC3F7] hover:bg-[#29B6F6] text-[#134E4A] font-display text-base font-bold px-4 py-3 rounded-2xl inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Headphones className="w-5 h-5" strokeWidth={2.5} />
            <span>Ayo Menyimak!</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenKalam(1)}
            className="cartoon-btn cursor-pointer bg-[#FFD54F] hover:bg-[#FFCA28] text-[#134E4A] font-display text-base font-bold px-4 py-3 rounded-2xl inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Mic className="w-5 h-5" strokeWidth={2.5} />
            <span>Ayo Berbicara!</span>
          </button>
        </div>
      </div>

      {/* 5-Step Journey Guide */}
      <JourneyGuide activeStage="choose" />

      {/* 6 Illustrated Surah Study Cards */}
      <section aria-label="Pilih Materi Surat">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {LEVELS.map((level) => {
            const study = SURAH_STUDY_DATA[level.id];
            const learned = progress.learnedSurahs.includes(level.id);
            const practiced =
              progress.istimaCompletedSurahs.includes(level.id) ||
              progress.kalamTriedSurahs.includes(level.id);
            const played = progress.completedLevels.includes(level.id);

            return (
              <div
                key={level.id}
                className="bg-white border-[4px] border-[#134E4A] rounded-[2rem] shadow-[0_8px_0_rgba(19,78,74,0.2)] overflow-hidden flex flex-col"
              >
                <div className="relative aspect-[16/9] border-b-[4px] border-[#134E4A] overflow-hidden bg-[#E0F2FE]">
                  {level.useCustomSvg === 'kastil-lahab' ? (
                    <KastilLahabSvg />
                  ) : (
                    level.image && (
                      <img
                        src={level.image}
                        alt={`Ilustrasi ${study.latinName}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    )
                  )}
                  <div
                    className={`absolute top-3 left-3 ${level.themeAccent} text-white border-[2.5px] border-[#134E4A] rounded-xl px-2.5 py-0.5 font-display text-sm font-bold`}
                  >
                    {study.revelationType} · {study.ayatCount} Ayat
                  </div>
                  {learned && (
                    <div className="absolute top-3 right-3 bg-[#43A047] text-white border-[2.5px] border-[#134E4A] rounded-xl px-2 py-0.5 text-xs font-extrabold inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={2.5} />
                      <span>Dipahami</span>
                    </div>
                  )}
                </div>

                <div className="p-4 flex flex-col flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="font-display text-2xl font-bold text-[#134E4A] leading-tight">
                        {study.latinName}
                      </h2>
                      <p className="text-xs font-extrabold text-[#0F766E] mt-0.5">
                        QS. ke-{study.surahNumber} · {level.name}
                      </p>
                    </div>
                    <span
                      dir="rtl"
                      lang="ar"
                      className="font-arabic text-2xl font-bold text-[#134E4A] leading-none pt-1"
                    >
                      {study.arabicName.replace('سُوْرَةُ ', '')}
                    </span>
                  </div>

                  {/* 3 Simple Per-Surah Status Indicators */}
                  <ul className="space-y-1.5 mt-3 mb-4 text-xs font-extrabold">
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
                        played ? 'text-[#92400E]' : 'text-slate-500'
                      }`}
                    >
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${
                          played ? 'text-[#F59E0B]' : 'text-slate-300'
                        }`}
                        strokeWidth={2.5}
                      />
                      <span>
                        {played
                          ? 'Permainan sudah diselesaikan'
                          : 'Permainan belum diselesaikan'}
                      </span>
                    </li>
                  </ul>

                  <div className="mt-auto space-y-2">
                    <button
                      type="button"
                      onClick={() => onOpenSurah(level.id)}
                      className="cartoon-btn cursor-pointer w-full bg-[#66BB6A] hover:bg-[#57AB5B] text-white font-display text-lg font-bold py-2.5 px-4 rounded-2xl inline-flex items-center justify-center gap-2 whitespace-nowrap"
                    >
                      <BookOpen className="w-5 h-5" strokeWidth={2.5} />
                      <span>{learned ? 'ULANGI MATERI' : 'MULAI BELAJAR'}</span>
                    </button>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenIstima(level.id)}
                        className="cartoon-btn cursor-pointer bg-[#E0F2FE] hover:bg-[#BAE6FD] text-[#075985] font-display text-sm font-bold py-2 px-2 rounded-xl inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                      >
                        <Headphones className="w-4 h-4" strokeWidth={2.5} />
                        <span>Istima&apos;</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenKalam(level.id)}
                        className="cartoon-btn cursor-pointer bg-[#FEF3C7] hover:bg-[#FDE68A] text-[#92400E] font-display text-sm font-bold py-2 px-2 rounded-xl inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                      >
                        <Mic className="w-4 h-4" strokeWidth={2.5} />
                        <span>Kalam</span>
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => onStartGameLevel(level.id)}
                      className="cartoon-btn cursor-pointer w-full bg-[#FF9800] hover:bg-[#FFA726] text-white font-display text-sm font-bold py-2 px-3 rounded-xl inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                    >
                      <Play className="w-4 h-4 fill-white" strokeWidth={2.5} />
                      <span>AKU SIAP BERMAIN!</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Friendly bottom CTA to jump to game map */}
      <div className="flex justify-center">
        <button
          type="button"
          onClick={onOpenMap}
          className="cartoon-btn cursor-pointer bg-[#FF9800] hover:bg-[#FFA726] text-white font-display text-xl font-bold px-8 py-4 rounded-[2rem] inline-flex items-center gap-2.5 whitespace-nowrap"
        >
          <Play className="w-6 h-6 fill-white" strokeWidth={2.5} />
          <span>AKU SIAP BERMAIN!</span>
          <Star className="w-5 h-5 fill-[#FFD54F] text-[#FFD54F]" strokeWidth={2} />
        </button>
      </div>
    </main>
  );
};
