import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Gift,
  Headphones,
  Heart,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
  Star,
  Sun,
  Users,
  Volume2,
} from 'lucide-react';
import { GUIDE_MASCOT_IMAGE, LEVELS } from '../data/levels';
import { SURAH_STUDY_DATA } from '../data/learningContent';
import { GameProgress, LevelId, SummaryPoint } from '../types/game';
import { playArabicAudioSequence, stopArabicAudio } from '../utils/arabicAudio';
import { QariId } from '../utils/murattal';
import { JourneyGuide } from './JourneyGuide';
import { KastilLahabSvg } from './KastilLahabSvg';
import { MurattalPlayer } from './MurattalPlayer';
import { VocabIcon } from './VocabIcon';

interface LearnDetailViewProps {
  levelId: LevelId;
  progress: GameProgress;
  onMarkLearned: (levelId: LevelId) => void;
  onOpenIstima: (levelId: LevelId) => void;
  onStartGameLevel: (levelId: LevelId) => void;
  onBackToHub: () => void;
}

type StudyStep = 'kenalan' | 'kosakata' | 'ayat' | 'rangkuman';

const STEPS: { id: StudyStep; label: string; short: string }[] = [
  { id: 'kenalan', label: 'A. Kenalan Surat', short: 'A' },
  { id: 'kosakata', label: 'B. Kosakata', short: 'B' },
  { id: 'ayat', label: 'C. Pahami Ayat', short: 'C' },
  { id: 'rangkuman', label: 'D. Rangkuman', short: 'D' },
];

function renderSummaryIcon(icon: SummaryPoint['icon']) {
  const cls = 'w-6 h-6 text-[#134E4A]';
  switch (icon) {
    case 'heart':
      return <Heart className={`${cls} fill-[#FB7185]`} strokeWidth={2.3} />;
    case 'sun':
      return <Sun className={`${cls} fill-[#FFD54F]`} strokeWidth={2.3} />;
    case 'shield':
      return <Shield className={`${cls} fill-[#4FC3F7]`} strokeWidth={2.3} />;
    case 'star':
      return <Star className={`${cls} fill-[#FFD54F]`} strokeWidth={2.3} />;
    case 'clock':
      return <Clock className={`${cls} fill-[#FDBA74]`} strokeWidth={2.3} />;
    case 'gift':
      return <Gift className={`${cls} fill-[#86EFAC]`} strokeWidth={2.3} />;
    case 'users':
      return <Users className={`${cls} fill-[#BAE6FD]`} strokeWidth={2.3} />;
    case 'warning':
      return <AlertTriangle className={`${cls} fill-[#FDE047]`} strokeWidth={2.3} />;
    default:
      return <Sparkles className={cls} />;
  }
}

export const LearnDetailView: React.FC<LearnDetailViewProps> = ({
  levelId,
  progress,
  onMarkLearned,
  onOpenIstima,
  onStartGameLevel,
  onBackToHub,
}) => {
  const level = LEVELS.find((l) => l.id === levelId) ?? LEVELS[0];
  const study = SURAH_STUDY_DATA[levelId];
  const [step, setStep] = useState<StudyStep>('kenalan');
  const [verseIdx, setVerseIdx] = useState(0);
  const [qari, setQari] = useState<QariId>('minshawi-anak');
  const [speakingKey, setSpeakingKey] = useState<string | null>(null);
  const [audioNotice, setAudioNotice] = useState<string | null>(null);
  const [guideFailed, setGuideFailed] = useState(false);

  useEffect(() => {
    return () => {
      stopArabicAudio();
    };
  }, []);

  useEffect(() => {
    if (step === 'rangkuman') {
      onMarkLearned(levelId);
    }
  }, [step, levelId, onMarkLearned]);

  const handlePlayVocabAudio = (urls: string[], key: string, rate = 0.92) => {
    setAudioNotice(null);
    playArabicAudioSequence(urls, rate, {
      onStart: () => setSpeakingKey(key),
      onEnd: () => setSpeakingKey((cur) => (cur === key ? null : cur)),
      onError: (msg) => {
        setSpeakingKey(null);
        setAudioNotice(msg);
      },
    });
  };

  const currentVerse = study.verses[verseIdx];
  const stepIndex = STEPS.findIndex((s) => s.id === step);

  const goNextStep = () => {
    stopArabicAudio();
    setAudioNotice(null);
    if (stepIndex < STEPS.length - 1) {
      setStep(STEPS[stepIndex + 1].id);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const goPrevStep = () => {
    stopArabicAudio();
    setAudioNotice(null);
    if (stepIndex > 0) {
      setStep(STEPS[stepIndex - 1].id);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <main className="max-w-4xl mx-auto px-4 pt-2 pb-20 space-y-5 animate-pop-in">
      {/* Header + Back to hub */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            stopArabicAudio();
            onBackToHub();
          }}
          className="cartoon-btn cursor-pointer bg-white hover:bg-[#F0F9FF] text-[#134E4A] font-display text-sm md:text-base font-bold px-4 py-2 rounded-2xl inline-flex items-center gap-2 whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4 md:w-5 md:h-5" strokeWidth={2.5} />
          <span>Pilih Surat Lain</span>
        </button>

        <div className="bg-white/90 border-[3px] border-[#134E4A] rounded-2xl px-4 py-1.5 font-display text-base md:text-lg font-bold text-[#134E4A] flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-[#43A047]" strokeWidth={2.5} />
          <span>Ruang Belajar · {study.latinName}</span>
        </div>
      </div>

      {/* Per-Surah 5-Step Journey Guide */}
      <JourneyGuide
        activeStage="learn"
        surahName={study.latinName}
        levelId={levelId}
        progress={progress}
        compact
        onChooseSurah={() => {
          stopArabicAudio();
          onBackToHub();
        }}
        onOpenPractice={(id) => {
          stopArabicAudio();
          onOpenIstima(id);
        }}
        onStartGame={(id) => {
          stopArabicAudio();
          onStartGameLevel(id);
        }}
      />

      {/* 4 Step Tabs (Storybook Chapters A-B-C-D) */}
      <div
        role="tablist"
        aria-label="Bagian Materi Surat"
        className="grid grid-cols-2 sm:grid-cols-4 gap-2.5"
      >
        {STEPS.map((tab) => {
          const active = step === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                stopArabicAudio();
                setAudioNotice(null);
                setStep(tab.id);
              }}
              className={`rounded-2xl py-2.5 px-3 font-display text-sm md:text-base font-bold whitespace-nowrap transition-all cursor-pointer border-[3px] ${
                active
                  ? 'bg-[#FFD54F] border-[#134E4A] text-[#134E4A] shadow-[0_4px_0_#134E4A] -translate-y-0.5'
                  : 'bg-white/90 border-[#134E4A]/40 text-[#134E4A]/75 hover:bg-white'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Audio notice if browser lacks Arabic voice */}
      {audioNotice && (
        <div
          role="status"
          className="bg-[#FEF3C7] border-[3px] border-[#D97706] rounded-2xl px-4 py-2.5 text-sm font-bold text-[#92400E]"
        >
          {audioNotice}
        </div>
      )}

      {/* Content Card */}
      <section className="bg-white cartoon-card-lg rounded-[2.2rem] p-5 md:p-8">
        {/* A. KENALAN DENGAN SURAT */}
        {step === 'kenalan' && (
          <div className="space-y-6 animate-pop-in">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-5 rounded-3xl border-[4px] border-[#134E4A] overflow-hidden aspect-[4/3] bg-[#E0F2FE] shadow-[0_6px_0_rgba(19,78,74,0.18)]">
                {level.useCustomSvg === 'kastil-lahab' ? (
                  <KastilLahabSvg />
                ) : (
                  level.image && (
                    <img
                      src={level.image}
                      alt={`Ilustrasi ${level.name}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  )
                )}
              </div>

              <div className="md:col-span-7 text-center md:text-left space-y-3">
                <p
                  dir="rtl"
                  lang="ar"
                  className="font-arabic text-4xl md:text-5xl font-bold text-[#0F766E] leading-normal"
                >
                  {study.arabicName}
                </p>
                <h1 className="font-display text-3xl md:text-4xl font-bold text-[#134E4A]">
                  Surat {study.latinName}
                </h1>
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 text-sm md:text-base font-extrabold text-[#134E4A]">
                  <span>QS. ke-{study.surahNumber}</span>
                  <span aria-hidden="true">·</span>
                  <span>{study.ayatCount} Ayat</span>
                  <span aria-hidden="true">·</span>
                  <span>Golongan {study.revelationType}</span>
                </div>
                <p className="text-sm font-bold text-[#0F766E]">
                  {study.revelationNote}
                </p>
                <div className={`${level.themeBg} border-[3px] border-[#134E4A] rounded-2xl p-4`}>
                  <p className="text-base md:text-lg font-bold text-[#134E4A] leading-relaxed">
                    {study.introSummary}
                  </p>
                </div>
              </div>
            </div>

            {/* Full Surah Murattal / Child-Voice Player */}
            <MurattalPlayer
              mode="full-surah"
              surahNumber={study.surahNumber}
              ayatCount={study.ayatCount}
              surahName={study.latinName}
              qari={qari}
              onChangeQari={setQari}
              title={`Pembacaan Lengkap Surat ${study.latinName}`}
            />
          </div>
        )}

        {/* B. KENALAN DENGAN KOSAKATA */}
        {step === 'kosakata' && (
          <div className="space-y-5 animate-pop-in">
            <div className="text-center">
              <h1 className="font-display text-2xl md:text-3xl font-bold text-[#134E4A]">
                Kenalan dengan Kosakata Penting
              </h1>
              <p className="text-base font-bold text-[#134E4A]/75 mt-1">
                Tekan tombol audio untuk mendengarkan pengucapan setiap kata!
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {study.vocab.map((item) => {
                const isSpeaking = speakingKey === item.id;
                return (
                  <div
                    key={item.id}
                    className={`${item.bgColor} border-[3.5px] border-[#134E4A] rounded-3xl p-4 flex flex-col items-center text-center shadow-[0_5px_0_rgba(19,78,74,0.16)]`}
                  >
                    <div className="w-20 h-20 rounded-2xl bg-white border-[3px] border-[#134E4A] flex items-center justify-center mb-3">
                      <VocabIcon visual={item.visual} size="md" />
                    </div>
                    <p
                      dir="rtl"
                      lang="ar"
                      className="font-arabic text-4xl font-bold text-[#134E4A] leading-[1.6]"
                    >
                      {item.arabic}
                    </p>
                    <p className="text-sm font-extrabold text-[#0F766E] italic">
                      {item.latin}
                    </p>
                    <p className="font-display text-lg font-bold text-[#134E4A] mt-1 mb-3">
                      {item.meaning}
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => handlePlayVocabAudio(item.audioUrls, item.id, 0.92)}
                        className={`cartoon-btn cursor-pointer inline-flex items-center gap-1.5 font-display text-sm font-bold px-4 py-2 rounded-xl whitespace-nowrap ${
                          isSpeaking
                            ? 'bg-[#FF9800] text-white'
                            : 'bg-white hover:bg-[#FEF3C7] text-[#134E4A]'
                        }`}
                      >
                        <Volume2 className="w-4 h-4" strokeWidth={2.5} />
                        <span>{isSpeaking ? 'Memutar...' : 'Dengar Kata'}</span>
                      </button>

                      {item.ayahAudioUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            handlePlayVocabAudio([item.ayahAudioUrl!], `${item.id}-ayat`, 1)
                          }
                          className={`cartoon-btn cursor-pointer inline-flex items-center gap-1.5 font-display text-xs font-bold px-3 py-2 rounded-xl whitespace-nowrap ${
                            speakingKey === `${item.id}-ayat`
                              ? 'bg-[#4FC3F7] text-[#134E4A]'
                              : 'bg-[#E0F2FE] hover:bg-[#BAE6FD] text-[#075985]'
                          }`}
                        >
                          <Play className="w-3.5 h-3.5 fill-current" strokeWidth={2.5} />
                          <span>{speakingKey === `${item.id}-ayat` ? 'Memutar...' : 'Suara Anak (Ayat)'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* C. YUK, PAHAMI AYAT! */}
        {step === 'ayat' && (
          <div className="space-y-5 animate-pop-in">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="font-display text-2xl md:text-3xl font-bold text-[#134E4A]">
                Yuk, Pahami Ayat!
              </h1>
              <span className="font-display text-base font-bold text-[#0F766E] tabular-nums">
                Ayat {currentVerse.ayatNumber} dari {study.verses.length}
              </span>
            </div>

            {/* Verse number quick switcher */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              {study.verses.map((v, i) => (
                <button
                  key={v.ayatNumber}
                  type="button"
                  onClick={() => {
                    stopArabicAudio();
                    setVerseIdx(i);
                  }}
                  className={`w-10 h-10 rounded-xl font-display text-base font-bold border-[3px] cursor-pointer transition-transform ${
                    i === verseIdx
                      ? 'bg-[#4FC3F7] border-[#134E4A] text-[#134E4A] shadow-[0_3px_0_#134E4A] scale-105'
                      : 'bg-slate-100 border-slate-300 text-slate-600 hover:bg-slate-200'
                  }`}
                  aria-label={`Lihat ayat ${v.ayatNumber}`}
                >
                  {v.ayatNumber}
                </button>
              ))}
            </div>

            {/* Giant clear Arabic verse card */}
            <div className={`${level.themeBg} border-[3.5px] border-[#134E4A] rounded-[2rem] px-5 py-6 md:py-8 text-center space-y-4`}>
              <p
                dir="rtl"
                lang="ar"
                className="font-arabic font-bold text-3xl sm:text-4xl md:text-5xl text-[#134E4A] leading-[2.15]"
              >
                {currentVerse.arabic}
              </p>

              <p className="font-body text-base md:text-lg font-extrabold italic text-[#0F766E]">
                {currentVerse.latin}
              </p>
            </div>

            {/* Real Per-Ayat Murattal / Child-Voice Player */}
            <MurattalPlayer
              mode="single-ayat"
              surahNumber={study.surahNumber}
              ayatCount={study.ayatCount}
              ayatNumber={currentVerse.ayatNumber}
              surahName={study.latinName}
              qari={qari}
              onChangeQari={setQari}
              title={`Murattal Ayat ${currentVerse.ayatNumber} · ${study.latinName}`}
            />

            {/* Translation & kid-friendly note */}
            <div className="bg-[#F0F9FF] border-[3px] border-[#0288D1] rounded-2xl p-4 space-y-2">
              <div className="text-xs font-extrabold text-[#075985]">
                Terjemahan Resmi Kemenag RI:
              </div>
              <p className="font-display text-xl md:text-2xl font-bold text-[#134E4A] leading-snug">
                “{currentVerse.translation}”
              </p>
            </div>

            <div className="bg-[#FEF9C3] border-[3px] border-[#D97706] rounded-2xl p-4 flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl border-[2.5px] border-[#134E4A] overflow-hidden shrink-0 bg-[#B3E5FC]">
                {!guideFailed ? (
                  <img
                    src={GUIDE_MASCOT_IMAGE}
                    alt="Pemandu cilik"
                    referrerPolicy="no-referrer"
                    onError={() => setGuideFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center font-display font-bold">
                    !
                  </div>
                )}
              </div>
              <p className="text-base font-bold text-[#92400E] leading-snug">
                {currentVerse.kidExplanation}
              </p>
            </div>

            {/* Prev/Next Verse Buttons */}
            <div className="flex items-center justify-between gap-3 pt-1">
              <button
                type="button"
                disabled={verseIdx === 0}
                onClick={() => {
                  stopArabicAudio();
                  setVerseIdx((v) => Math.max(0, v - 1));
                }}
                className={`font-display text-base font-bold px-5 py-2.5 rounded-2xl inline-flex items-center gap-2 whitespace-nowrap ${
                  verseIdx === 0
                    ? 'bg-slate-200 text-slate-400 border-[3px] border-slate-300 cursor-not-allowed'
                    : 'cartoon-btn cursor-pointer bg-white hover:bg-[#F0F9FF] text-[#134E4A]'
                }`}
              >
                <ArrowLeft className="w-5 h-5" strokeWidth={2.5} />
                <span>Ayat Sebelumnya</span>
              </button>

              <button
                type="button"
                disabled={verseIdx === study.verses.length - 1}
                onClick={() => {
                  stopArabicAudio();
                  setVerseIdx((v) => Math.min(study.verses.length - 1, v + 1));
                }}
                className={`font-display text-base font-bold px-5 py-2.5 rounded-2xl inline-flex items-center gap-2 whitespace-nowrap ${
                  verseIdx === study.verses.length - 1
                    ? 'bg-slate-200 text-slate-400 border-[3px] border-slate-300 cursor-not-allowed'
                    : 'cartoon-btn cursor-pointer bg-[#4FC3F7] hover:bg-[#29B6F6] text-[#134E4A]'
                }`}
              >
                <span>Ayat Berikutnya</span>
                <ArrowRight className="w-5 h-5" strokeWidth={2.5} />
              </button>
            </div>
          </div>
        )}

        {/* D. RANGKUMAN */}
        {step === 'rangkuman' && (
          <div className="space-y-6 animate-pop-in">
            <div className="text-center space-y-1">
              <div className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#166534] bg-[#DCFCE7] border-2 border-[#166534] rounded-xl px-3 py-1 mb-1">
                <CheckCircle2 className="w-4 h-4" strokeWidth={2.5} />
                <span>Surat {study.latinName} sudah selesai dipelajari!</span>
              </div>
              <h1 className="font-display text-3xl font-bold text-[#134E4A]">
                Rangkuman Penting
              </h1>
              <p className="text-base font-bold text-[#134E4A]/75">
                Ingat baik-baik pesan hebat dari Surat {study.latinName} ini, ya!
              </p>
            </div>

            <div className="space-y-3">
              {study.summaryPoints.map((pt, idx) => (
                <div
                  key={idx}
                  className={`${level.themeBg} border-[3px] border-[#134E4A] rounded-2xl p-4 flex items-center gap-4`}
                >
                  <div className="w-12 h-12 rounded-2xl bg-white border-[2.5px] border-[#134E4A] flex items-center justify-center shrink-0">
                    {renderSummaryIcon(pt.icon)}
                  </div>
                  <p className="font-display text-lg md:text-xl font-bold text-[#134E4A] leading-snug">
                    {pt.text}
                  </p>
                </div>
              ))}
            </div>

            {/* Exact 3 Requested Big End-of-Lesson Action Buttons */}
            <div className="space-y-3 pt-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    stopArabicAudio();
                    setAudioNotice(null);
                    setVerseIdx(0);
                    setStep('kenalan');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="cartoon-btn cursor-pointer bg-white hover:bg-[#F0F9FF] text-[#134E4A] font-display text-lg md:text-xl font-bold py-4 px-5 rounded-2xl inline-flex items-center justify-center gap-2.5 whitespace-nowrap"
                >
                  <RotateCcw className="w-6 h-6" strokeWidth={2.5} />
                  <span>ULANGI MATERI</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    stopArabicAudio();
                    onOpenIstima(levelId);
                  }}
                  className="cartoon-btn cursor-pointer bg-[#4FC3F7] hover:bg-[#29B6F6] text-[#134E4A] font-display text-base md:text-lg font-bold py-4 px-5 rounded-2xl inline-flex items-center justify-center gap-2 text-center leading-tight"
                >
                  <Headphones className="w-6 h-6 shrink-0" strokeWidth={2.5} />
                  <span>LATIHAN ISTIMA&apos; &amp; KALAM</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  stopArabicAudio();
                  onStartGameLevel(levelId);
                }}
                className="cartoon-btn cursor-pointer w-full bg-[#FF9800] hover:bg-[#FFA726] text-white font-display text-2xl font-bold px-8 py-4 rounded-[2rem] inline-flex items-center justify-center gap-3 whitespace-nowrap"
              >
                <Play className="w-7 h-7 fill-white" strokeWidth={2.5} />
                <span>AKU SIAP BERMAIN!</span>
              </button>
            </div>
          </div>
        )}

        {/* Step Navigation Footer inside card */}
        <div className="mt-7 pt-5 border-t-[3px] border-dashed border-[#134E4A]/20 flex items-center justify-between gap-3">
          {stepIndex > 0 ? (
            <button
              type="button"
              onClick={goPrevStep}
              className="cartoon-btn cursor-pointer bg-white hover:bg-[#F0F9FF] text-[#134E4A] font-display text-base font-bold px-5 py-2.5 rounded-2xl inline-flex items-center gap-2 whitespace-nowrap"
            >
              <ArrowLeft className="w-5 h-5" strokeWidth={2.5} />
              <span>Sebelumnya</span>
            </button>
          ) : (
            <span />
          )}

          {stepIndex < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={goNextStep}
              className="cartoon-btn cursor-pointer bg-[#66BB6A] hover:bg-[#57AB5B] text-white font-display text-base md:text-lg font-bold px-6 py-2.5 rounded-2xl inline-flex items-center gap-2 whitespace-nowrap"
            >
              <span>Lanjut: {STEPS[stepIndex + 1].label}</span>
              <ArrowRight className="w-5 h-5" strokeWidth={2.5} />
            </button>
          ) : (
            <span className="text-sm font-extrabold text-[#166534]">
              Hebat! Semua bagian selesai dibaca.
            </span>
          )}
        </div>
      </section>
    </main>
  );
};
