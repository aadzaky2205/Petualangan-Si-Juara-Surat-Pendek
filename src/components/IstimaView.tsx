import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Headphones,
  Mic,
  Play,
  RotateCcw,
  Volume2,
  XCircle,
} from 'lucide-react';
import { GUIDE_MASCOT_IMAGE, LEVELS } from '../data/levels';
import { SURAH_STUDY_DATA } from '../data/learningContent';
import { GameProgress, LevelId, VocabItem } from '../types/game';
import { playArabicAudioSequence, stopArabicAudio } from '../utils/arabicAudio';
import { playCorrectSound, playWrongSound } from '../utils/sound';
import { JourneyGuide } from './JourneyGuide';
import { VocabIcon } from './VocabIcon';

interface IstimaViewProps {
  initialLevelId: LevelId;
  progress: GameProgress;
  soundEnabled: boolean;
  onMarkIstimaDone: (levelId: LevelId) => void;
  onTriggerStarBurst: () => void;
  onOpenLearnDetail: (levelId: LevelId) => void;
  onOpenKalam: (levelId: LevelId) => void;
  onStartGameLevel: (levelId: LevelId) => void;
  onBackToLearn: () => void;
}

type IstimaMode = 'arti' | 'kata' | 'gambar';

interface IstimaTask {
  id: string;
  mode: IstimaMode;
  target: VocabItem;
  choices: VocabItem[];
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickFourChoices(
  target: VocabItem,
  allVocab: VocabItem[],
  mode: IstimaMode
): VocabItem[] {
  const pool = shuffle(allVocab.filter((v) => v.id !== target.id));
  const picked: VocabItem[] = [target];
  const usedMeanings = new Set<string>([target.meaning]);
  const usedVisuals = new Set<string>([target.visual]);

  // First pass: for gambar mode, prefer distinct visual AND meaning
  if (mode === 'gambar') {
    for (const candidate of pool) {
      if (picked.length >= 4) break;
      if (!usedVisuals.has(candidate.visual) && !usedMeanings.has(candidate.meaning)) {
        picked.push(candidate);
        usedVisuals.add(candidate.visual);
        usedMeanings.add(candidate.meaning);
      }
    }
  }

  // Second pass: prefer distinct meanings
  for (const candidate of pool) {
    if (picked.length >= 4) break;
    if (
      !picked.some((p) => p.id === candidate.id) &&
      !usedMeanings.has(candidate.meaning)
    ) {
      picked.push(candidate);
      usedMeanings.add(candidate.meaning);
    }
  }

  // Fallback fill to ensure exactly 4 choices
  for (const candidate of pool) {
    if (picked.length >= 4) break;
    if (!picked.some((p) => p.id === candidate.id)) {
      picked.push(candidate);
    }
  }

  return shuffle(picked);
}

function buildTasksForMode(levelId: LevelId, mode: IstimaMode): IstimaTask[] {
  const vocab = SURAH_STUDY_DATA[levelId].vocab;
  return shuffle(vocab).map((target) => ({
    id: `${levelId}-${mode}-${target.id}`,
    mode,
    target,
    choices: pickFourChoices(target, vocab, mode),
  }));
}

const MODE_TABS: { id: IstimaMode; label: string }[] = [
  { id: 'arti', label: '1. Pilih Artinya' },
  { id: 'kata', label: '2. Pilih Katanya' },
  { id: 'gambar', label: '3. Pilih Gambar' },
];

export const IstimaView: React.FC<IstimaViewProps> = ({
  initialLevelId,
  progress,
  soundEnabled,
  onMarkIstimaDone,
  onTriggerStarBurst,
  onOpenLearnDetail,
  onOpenKalam,
  onStartGameLevel,
  onBackToLearn,
}) => {
  const [selectedLevelId, setSelectedLevelId] = useState<LevelId>(initialLevelId);
  const [mode, setMode] = useState<IstimaMode>('arti');
  const [sessionSeed, setSessionSeed] = useState(0);
  const [taskIdx, setTaskIdx] = useState(0);
  const [wrongIds, setWrongIds] = useState<string[]>([]);
  const [answeredRight, setAnsweredRight] = useState(false);
  const [modeCompleted, setModeCompleted] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [audioNotice, setAudioNotice] = useState<string | null>(null);
  const [guideFailed, setGuideFailed] = useState(false);

  const tasks = useMemo(
    () => buildTasksForMode(selectedLevelId, mode),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selectedLevelId, mode, sessionSeed]
  );

  const currentTask = tasks[taskIdx];
  const activeStudy = SURAH_STUDY_DATA[selectedLevelId];

  useEffect(() => {
    return () => {
      stopArabicAudio();
    };
  }, []);

  const resetRound = (nextLevel?: LevelId, nextMode?: IstimaMode) => {
    stopArabicAudio();
    setAudioNotice(null);
    if (nextLevel) setSelectedLevelId(nextLevel);
    if (nextMode) setMode(nextMode);
    setTaskIdx(0);
    setWrongIds([]);
    setAnsweredRight(false);
    setModeCompleted(false);
    setSessionSeed((s) => s + 1);
  };

  const handlePlayAudio = () => {
    if (!currentTask) return;
    setAudioNotice(null);
    playArabicAudioSequence(currentTask.target.audioUrls, 0.94, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: (msg) => {
        setIsSpeaking(false);
        setAudioNotice(msg);
      },
    });
  };

  const handlePlayChildAyah = () => {
    if (!currentTask?.target.ayahAudioUrl) return;
    setAudioNotice(null);
    playArabicAudioSequence([currentTask.target.ayahAudioUrl], 1, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: (msg) => {
        setIsSpeaking(false);
        setAudioNotice(msg);
      },
    });
  };

  const handleChoose = (chosen: VocabItem) => {
    if (!currentTask || answeredRight || wrongIds.includes(chosen.id)) return;
    if (chosen.id === currentTask.target.id) {
      playCorrectSound(soundEnabled);
      onTriggerStarBurst();
      setAnsweredRight(true);
      onMarkIstimaDone(selectedLevelId);
    } else {
      playWrongSound(soundEnabled);
      setWrongIds((prev) => [...prev, chosen.id]);
    }
  };

  const handleNext = () => {
    stopArabicAudio();
    if (taskIdx === tasks.length - 1) {
      setModeCompleted(true);
      onMarkIstimaDone(selectedLevelId);
    } else {
      setTaskIdx((prev) => prev + 1);
      setWrongIds([]);
      setAnsweredRight(false);
      setAudioNotice(null);
    }
  };

  const showWrongFeedback = !answeredRight && wrongIds.length > 0;

  return (
    <main className="max-w-4xl mx-auto px-4 pt-2 pb-20 space-y-5 animate-pop-in">
      {/* Top nav + title */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            stopArabicAudio();
            onBackToLearn();
          }}
          className="cartoon-btn cursor-pointer bg-white hover:bg-[#F0F9FF] text-[#134E4A] font-display text-sm md:text-base font-bold px-4 py-2 rounded-2xl inline-flex items-center gap-2 whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4 md:w-5 md:h-5" strokeWidth={2.5} />
          <span>Menu Belajar</span>
        </button>

        <div className="inline-flex items-center gap-2 bg-[#4FC3F7] border-[3px] border-[#134E4A] rounded-2xl px-4 py-1.5 font-display text-lg md:text-xl font-bold text-[#134E4A] shadow-[0_4px_0_rgba(19,78,74,0.2)]">
          <Headphones className="w-5 h-5" strokeWidth={2.5} />
          <span>AYO MENYIMAK! 🎧</span>
        </div>
      </div>

      {/* Per-Surah 5-Step Journey Guide */}
      <JourneyGuide
        activeStage="practice"
        surahName={activeStudy.latinName}
        levelId={selectedLevelId}
        progress={progress}
        compact
        onChooseSurah={() => {
          stopArabicAudio();
          onBackToLearn();
        }}
        onOpenLearn={(id) => {
          stopArabicAudio();
          onOpenLearnDetail(id);
        }}
        onStartGame={(id) => {
          stopArabicAudio();
          onStartGameLevel(id);
        }}
      />

      {/* Unified Practice Switcher: Istima' <-> Kalam + Quick Play for SAME surah */}
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <span className="bg-[#4FC3F7] border-[3px] border-[#134E4A] text-[#134E4A] font-display text-sm md:text-base font-bold px-4 py-2 rounded-2xl inline-flex items-center gap-1.5 shadow-[0_3px_0_#134E4A]">
          <Headphones className="w-4 h-4" strokeWidth={2.5} />
          <span>Ayo Menyimak! (Istima&apos;)</span>
        </span>
        <button
          type="button"
          onClick={() => {
            stopArabicAudio();
            onOpenKalam(selectedLevelId);
          }}
          className="cartoon-btn cursor-pointer bg-white hover:bg-[#FEF3C7] text-[#134E4A] font-display text-sm md:text-base font-bold px-4 py-2 rounded-2xl inline-flex items-center gap-1.5 whitespace-nowrap"
        >
          <Mic className="w-4 h-4" strokeWidth={2.5} />
          <span>Pindah: Ayo Berbicara! (Kalam)</span>
        </button>
        <button
          type="button"
          onClick={() => {
            stopArabicAudio();
            onStartGameLevel(selectedLevelId);
          }}
          className="cartoon-btn cursor-pointer bg-[#FF9800] hover:bg-[#FFA726] text-white font-display text-sm md:text-base font-bold px-4 py-2 rounded-2xl inline-flex items-center gap-1.5 whitespace-nowrap"
        >
          <Play className="w-4 h-4 fill-white" strokeWidth={2.5} />
          <span>AKU SIAP BERMAIN!</span>
        </button>
      </div>

      {/* Surah picker pills */}
      <div className="bg-white/90 cartoon-card rounded-2xl p-3 flex flex-wrap items-center justify-center gap-2">
        {LEVELS.map((lvl) => {
          const study = SURAH_STUDY_DATA[lvl.id];
          const active = lvl.id === selectedLevelId;
          return (
            <button
              key={lvl.id}
              type="button"
              onClick={() => resetRound(lvl.id, mode)}
              className={`cursor-pointer px-3.5 py-1.5 rounded-xl font-display text-sm font-bold border-[2.5px] transition-all whitespace-nowrap ${
                active
                  ? 'bg-[#FF9800] border-[#134E4A] text-white shadow-[0_3px_0_#134E4A]'
                  : 'bg-white border-[#134E4A]/30 text-[#134E4A] hover:bg-[#FEF3C7]'
              }`}
            >
              {study.latinName}
            </button>
          );
        })}
      </div>

      {/* 3 Exercise Modes */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5" role="tablist">
        {MODE_TABS.map((t) => {
          const active = mode === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => resetRound(selectedLevelId, t.id)}
              className={`cursor-pointer rounded-2xl py-2.5 px-3 font-display text-base font-bold border-[3px] whitespace-nowrap transition-all ${
                active
                  ? 'bg-[#FFD54F] border-[#134E4A] text-[#134E4A] shadow-[0_4px_0_#134E4A]'
                  : 'bg-white/90 border-[#134E4A]/35 text-[#134E4A]/75 hover:bg-white'
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {audioNotice && (
        <div
          role="status"
          className="bg-[#FEF3C7] border-[3px] border-[#D97706] rounded-2xl px-4 py-2.5 text-sm font-bold text-[#92400E]"
        >
          {audioNotice}
        </div>
      )}

      {/* Main Exercise Card */}
      <section className="bg-white cartoon-card-lg rounded-[2.2rem] p-5 md:p-8">
        {!modeCompleted && currentTask ? (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="font-display text-xl md:text-2xl font-bold text-[#134E4A]">
                {mode === 'arti' && 'Dengarkan lalu pilih artinya!'}
                {mode === 'kata' && 'Dengarkan lalu pilih kata Arabnya!'}
                {mode === 'gambar' && 'Dengarkan lalu pilih gambarnya!'}
              </h1>
              <span className="text-sm font-extrabold text-[#0F766E] tabular-nums">
                {activeStudy.latinName} · Soal {taskIdx + 1}/{tasks.length}
              </span>
            </div>

            {/* Big Audio Play / Replay Zone */}
            <div className="bg-[#E0F2FE] border-[3.5px] border-[#134E4A] rounded-3xl p-6 text-center space-y-3">
              <button
                type="button"
                onClick={handlePlayAudio}
                className={`cartoon-btn cursor-pointer inline-flex items-center justify-center gap-3 font-display text-xl md:text-2xl font-bold px-8 py-4 rounded-[2rem] whitespace-nowrap ${
                  isSpeaking
                    ? 'bg-[#66BB6A] text-white'
                    : 'bg-[#FF9800] hover:bg-[#FFA726] text-white'
                }`}
              >
                <Volume2 className="w-7 h-7" strokeWidth={2.5} />
                <span>{isSpeaking ? 'MEMUTAR SUARA...' : 'PUTAR AUDIO'}</span>
              </button>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handlePlayAudio}
                  className="cursor-pointer inline-flex items-center gap-1.5 text-sm font-extrabold text-[#075985] hover:underline"
                >
                  <RotateCcw className="w-4 h-4" strokeWidth={2.5} />
                  <span>Putar Ulang Audio</span>
                </button>
                {currentTask.target.ayahAudioUrl && (
                  <button
                    type="button"
                    onClick={handlePlayChildAyah}
                    className="cursor-pointer inline-flex items-center gap-1.5 text-sm font-extrabold text-[#0F766E] hover:underline"
                  >
                    <Volume2 className="w-4 h-4" strokeWidth={2.5} />
                    <span>Dengar di Ayat (Suara Anak)</span>
                  </button>
                )}
              </div>

              {/* Reveal target Arabic gently only AFTER correct or if audio unavailable */}
              {(answeredRight || audioNotice) && (
                <div className="pt-2 animate-pop-in">
                  <p
                    dir="rtl"
                    lang="ar"
                    className="font-arabic text-3xl md:text-4xl font-bold text-[#134E4A]"
                  >
                    {currentTask.target.arabic}
                  </p>
                  <p className="text-sm font-extrabold italic text-[#0F766E]">
                    {currentTask.target.latin}
                  </p>
                </div>
              )}
            </div>

            {/* 4 Choices tailored by mode */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {currentTask.choices.map((item) => {
                const isWrong = wrongIds.includes(item.id);
                const isRight = answeredRight && item.id === currentTask.target.id;

                let cls =
                  'cartoon-btn cursor-pointer bg-white hover:bg-[#F0F9FF] text-[#134E4A]';
                if (isRight) {
                  cls =
                    'border-[3.5px] border-[#14532D] bg-[#66BB6A] text-white shadow-[0_6px_0_#14532D]';
                } else if (isWrong) {
                  cls =
                    'border-[3px] border-[#9A3412]/70 bg-[#FFEDD5] text-[#9A3412] opacity-80 cursor-not-allowed';
                } else if (answeredRight) {
                  cls =
                    'border-[3px] border-slate-300 bg-slate-100 text-slate-400 cursor-not-allowed';
                }

                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={answeredRight || isWrong}
                    onClick={() => handleChoose(item)}
                    className={`rounded-2xl p-4 flex items-center justify-center gap-3 min-h-[82px] transition-all ${cls}`}
                  >
                    {mode === 'arti' && (
                      <span className="font-display text-lg md:text-xl font-bold text-center">
                        {item.meaning}
                      </span>
                    )}

                    {mode === 'kata' && (
                      <span
                        dir="rtl"
                        lang="ar"
                        className="font-arabic text-3xl md:text-4xl font-bold"
                      >
                        {item.arabic}
                      </span>
                    )}

                    {mode === 'gambar' && (
                      <div className="flex flex-col items-center gap-1.5">
                        <div className="w-16 h-16 rounded-2xl bg-white border-[2.5px] border-[#134E4A] flex items-center justify-center">
                          <VocabIcon visual={item.visual} size="md" />
                        </div>
                        <span className="text-xs font-extrabold">{item.meaning}</span>
                      </div>
                    )}

                    {isRight && (
                      <CheckCircle2 className="w-6 h-6 shrink-0" strokeWidth={3} />
                    )}
                    {isWrong && (
                      <XCircle className="w-6 h-6 shrink-0" strokeWidth={2.5} />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Feedback Banner */}
            {(answeredRight || showWrongFeedback) && (
              <div
                role="status"
                aria-live="polite"
                className={`rounded-3xl border-[3.5px] p-4 flex flex-col sm:flex-row items-center gap-4 animate-pop-in ${
                  answeredRight
                    ? 'bg-[#DCFCE7] border-[#166534]'
                    : 'bg-[#FEF3C7] border-[#D97706]'
                }`}
              >
                <div className="w-14 h-14 rounded-2xl border-[3px] border-[#134E4A] overflow-hidden shrink-0 bg-[#B3E5FC]">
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
                      :)
                    </div>
                  )}
                </div>

                <div className="flex-1 text-center sm:text-left">
                  <div
                    className={`font-display text-2xl font-bold ${
                      answeredRight ? 'text-[#14532D]' : 'text-[#9A3412]'
                    }`}
                  >
                    {answeredRight
                      ? 'HEBAT! TELINGAMU TAJAM!'
                      : 'BELUM TEPAT, AYO DENGARKAN LAGI!'}
                  </div>
                  <p
                    className={`text-sm md:text-base font-bold ${
                      answeredRight ? 'text-[#166534]' : 'text-[#92400E]'
                    }`}
                  >
                    {answeredRight
                      ? `"${currentTask.target.latin}" artinya ${currentTask.target.meaning}.`
                      : 'Tekan tombol Putar Ulang Audio, lalu pilih jawaban yang cocok.'}
                  </p>
                </div>

                {answeredRight && (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="cartoon-btn cursor-pointer bg-[#FF9800] hover:bg-[#FFA726] text-white font-display text-lg font-bold px-6 py-3 rounded-2xl inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                  >
                    <span>{taskIdx === tasks.length - 1 ? 'SELESAI' : 'LANJUT'}</span>
                    <ArrowRight className="w-5 h-5" strokeWidth={3} />
                  </button>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="text-center space-y-5 py-4 animate-pop-in">
            <div className="w-20 h-20 mx-auto rounded-3xl bg-[#FFD54F] border-[4px] border-[#134E4A] flex items-center justify-center shadow-[0_6px_0_rgba(19,78,74,0.2)]">
              <Headphones className="w-10 h-10 text-[#134E4A]" strokeWidth={2.5} />
            </div>
            <h2 className="font-display text-3xl font-bold text-[#134E4A]">
              HEBAT! TELINGAMU TAJAM!
            </h2>
            <p className="text-base md:text-lg font-bold text-[#134E4A]/80">
              Kamu berhasil menyelesaikan latihan menyimak untuk Surat {activeStudy.latinName}!
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => resetRound(selectedLevelId, mode)}
                className="cartoon-btn cursor-pointer bg-white hover:bg-[#F0F9FF] text-[#134E4A] font-display text-base font-bold px-5 py-3 rounded-2xl inline-flex items-center gap-2 whitespace-nowrap"
              >
                <RotateCcw className="w-5 h-5" strokeWidth={2.5} />
                <span>Ulangi Mode Ini</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenKalam(selectedLevelId)}
                className="cartoon-btn cursor-pointer bg-[#FFD54F] hover:bg-[#FFCA28] text-[#134E4A] font-display text-base font-bold px-5 py-3 rounded-2xl inline-flex items-center gap-2 whitespace-nowrap"
              >
                <Mic className="w-5 h-5" strokeWidth={2.5} />
                <span>Lanjut: Ayo Berbicara!</span>
              </button>
              <button
                type="button"
                onClick={() => onStartGameLevel(selectedLevelId)}
                className="cartoon-btn cursor-pointer bg-[#FF9800] hover:bg-[#FFA726] text-white font-display text-lg font-bold px-6 py-3 rounded-2xl inline-flex items-center gap-2 whitespace-nowrap"
              >
                <Play className="w-5 h-5 fill-white" strokeWidth={2.5} />
                <span>AKU SIAP BERMAIN!</span>
              </button>
            </div>
          </div>
        )}
      </section>
    </main>
  );
};
