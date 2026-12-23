import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Headphones,
  Lightbulb,
  Map,
  Mic,
  RotateCcw,
  Star,
  Volume2,
  XCircle,
} from 'lucide-react';
import { GUIDE_MASCOT_IMAGE } from '../data/levels';
import { SURAH_STUDY_DATA } from '../data/learningContent';
import { LevelConfig, VocabItem } from '../types/game';
import { playArabicAudioSequence, stopArabicAudio } from '../utils/arabicAudio';
import { playCorrectSound, playWrongSound } from '../utils/sound';

interface QuizViewProps {
  level: LevelConfig;
  soundEnabled: boolean;
  onTriggerStarBurst: () => void;
  onBackToMap: () => void;
  onCompleteLevel: (
    starsEarned: number,
    firstTryCount: number,
    totalQuestions: number,
    correctCount: number
  ) => void;
}

type ChallengeKind = 'ayat' | 'listen-meaning' | 'listen-word' | 'speak-repeat';

interface ChallengeItem {
  id: string;
  kind: ChallengeKind;
  surahLabel: string;
  badgeLabel: string;
  arabicPrompt: string;
  latinPrompt?: string;
  meaningPrompt?: string;
  audioUrls?: string[];
  options: string[];
  correctIndex: number;
  hint: string;
}

const OPTION_STYLES = [
  { label: 'A', badge: 'bg-[#4FC3F7] text-[#134E4A]' },
  { label: 'B', badge: 'bg-[#FFD54F] text-[#134E4A]' },
  { label: 'C', badge: 'bg-[#81C784] text-[#134E4A]' },
  { label: 'D', badge: 'bg-[#FFB74D] text-[#134E4A]' },
];

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickFourVocabChoices(target: VocabItem, allVocab: VocabItem[]): VocabItem[] {
  const pool = shuffleArray(allVocab.filter((v) => v.id !== target.id));
  const picked: VocabItem[] = [target];
  const usedMeanings = new Set<string>([target.meaning]);

  for (const candidate of pool) {
    if (picked.length >= 4) break;
    if (!usedMeanings.has(candidate.meaning)) {
      picked.push(candidate);
      usedMeanings.add(candidate.meaning);
    }
  }
  for (const candidate of pool) {
    if (picked.length >= 4) break;
    if (!picked.some((p) => p.id === candidate.id)) {
      picked.push(candidate);
    }
  }
  return shuffleArray(picked);
}

function buildUnifiedChallenges(level: LevelConfig): ChallengeItem[] {
  const study = SURAH_STUDY_DATA[level.id];

  // 4 Ayat translation questions (verified Kemenag RI 2019)
  const ayatItems: ChallengeItem[] = shuffleArray(level.questions)
    .slice(0, 4)
    .map((q) => {
      const tagged = shuffleArray(
        q.options.map((text, idx) => ({ text, isCorrect: idx === q.correctIndex }))
      );
      return {
        id: `mix-ayat-${q.id}`,
        kind: 'ayat',
        surahLabel: q.surahLabel,
        badgeLabel: q.ayatLabel,
        arabicPrompt: q.arabic,
        options: tagged.map((t) => t.text),
        correctIndex: tagged.findIndex((t) => t.isCorrect),
        hint: q.hint,
      };
    });

  // 4 distinct vocab targets: 2 listen-meaning + 2 listen-word
  const pickedVocab = shuffleArray(study.vocab).slice(0, 4);
  const listenMeaningItems: ChallengeItem[] = pickedVocab.slice(0, 2).map((v, i) => {
    const choices = pickFourVocabChoices(v, study.vocab);
    return {
      id: `mix-listen-arti-${level.id}-${v.id}-${i}`,
      kind: 'listen-meaning',
      surahLabel: `QS. ${study.latinName}`,
      badgeLabel: "Istima' · Pilih Arti",
      arabicPrompt: v.arabic,
      latinPrompt: v.latin,
      audioUrls: v.audioUrls,
      options: choices.map((c) => c.meaning),
      correctIndex: choices.findIndex((c) => c.id === v.id),
      hint: `Dengarkan pelan-pelan kata "${v.latin}".`,
    };
  });

  const listenWordItems: ChallengeItem[] = pickedVocab.slice(2, 4).map((v, i) => {
    const choices = pickFourVocabChoices(v, study.vocab);
    return {
      id: `mix-listen-kata-${level.id}-${v.id}-${i}`,
      kind: 'listen-word',
      surahLabel: `QS. ${study.latinName}`,
      badgeLabel: "Istima' · Pilih Kata",
      arabicPrompt: v.arabic,
      latinPrompt: v.latin,
      audioUrls: v.audioUrls,
      options: choices.map((c) => c.arabic),
      correctIndex: choices.findIndex((c) => c.id === v.id),
      hint: `Kata yang diputar adalah "${v.latin}" (${v.meaning}).`,
    };
  });

  // 2 speaking/repeat prompts (pick 1 tirukan + 1 ucapkan so target matches child-voice audio exactly)
  const tirukanPool = study.kalamPrompts.filter((k) => k.mode === 'tirukan');
  const ucapkanPool = study.kalamPrompts.filter((k) => k.mode === 'ucapkan');
  const selectedKalam = [
    shuffleArray(tirukanPool)[0] ?? study.kalamPrompts[0],
    shuffleArray(ucapkanPool)[0] ?? study.kalamPrompts[1] ?? study.kalamPrompts[0],
  ];
  const speakItems: ChallengeItem[] = selectedKalam.map((k, i) => ({
    id: `mix-kalam-${level.id}-${k.id}-${i}`,
    kind: 'speak-repeat',
    surahLabel: `QS. ${study.latinName}`,
    badgeLabel: 'Kalam · Tirukan Bacaan',
    arabicPrompt: k.targetArabic,
    latinPrompt: k.targetLatin,
    meaningPrompt: k.targetMeaning,
    audioUrls: k.ayahAudioUrl ? [k.ayahAudioUrl] : k.audioUrls,
    options: [],
    correctIndex: 0,
    hint: 'Dengarkan contoh suara anak lalu tirukan bacaan Arab dengan lantang!',
  }));

  // Interleave playfully into 10 varied challenges
  return [
    ayatItems[0],
    listenMeaningItems[0],
    ayatItems[1],
    listenWordItems[0],
    speakItems[0],
    ayatItems[2],
    listenMeaningItems[1],
    listenWordItems[1],
    ayatItems[3],
    speakItems[1],
  ].filter(Boolean);
}

function scoreToFiveStars(completedCount: number, totalQuestions: number): number {
  if (totalQuestions <= 0 || completedCount <= 0) return 0;
  const ratio = completedCount / totalQuestions;
  if (ratio >= 1) return 5;
  if (ratio >= 0.8) return 4;
  if (ratio >= 0.6) return 3;
  if (ratio >= 0.4) return 2;
  return 1;
}

export const QuizView: React.FC<QuizViewProps> = ({
  level,
  soundEnabled,
  onTriggerStarBurst,
  onBackToMap,
  onCompleteLevel,
}) => {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [wrongSelectedIndices, setWrongSelectedIndices] = useState<number[]>([]);
  const [isCorrectAnswered, setIsCorrectAnswered] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [firstTryCount, setFirstTryCount] = useState(0);
  const [lastWrongShake, setLastWrongShake] = useState<number | null>(null);
  const [guideFailed, setGuideFailed] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [audioNotice, setAudioNotice] = useState<string | null>(null);

  const preparedQuestions = useMemo(() => buildUnifiedChallenges(level), [level]);
  const totalQuestions = preparedQuestions.length;
  const starsEarned = Math.floor((correctCount * 5) / Math.max(1, totalQuestions));

  useEffect(() => {
    return () => {
      stopArabicAudio();
    };
  }, []);

  const currentQuestion = preparedQuestions[questionIndex];
  const isLastQuestion = questionIndex === totalQuestions - 1;
  const isListenKind =
    currentQuestion.kind === 'listen-meaning' || currentQuestion.kind === 'listen-word';
  const isSpeakKind = currentQuestion.kind === 'speak-repeat';

  const handlePlayPromptAudio = () => {
    if (!currentQuestion.audioUrls || currentQuestion.audioUrls.length === 0) return;
    setAudioNotice(null);
    playArabicAudioSequence(currentQuestion.audioUrls, isListenKind ? 0.94 : 1, {
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: (msg) => {
        setIsSpeaking(false);
        setAudioNotice(msg);
      },
    });
  };

  const handleSelectOption = (optionIdx: number) => {
    if (isCorrectAnswered || wrongSelectedIndices.includes(optionIdx)) return;

    if (optionIdx === currentQuestion.correctIndex) {
      playCorrectSound(soundEnabled);
      onTriggerStarBurst();
      setIsCorrectAnswered(true);
      setCorrectCount((prev) => prev + 1);
      if (wrongSelectedIndices.length === 0) {
        setFirstTryCount((prev) => prev + 1);
      }
    } else {
      playWrongSound(soundEnabled);
      setWrongSelectedIndices((prev) => [...prev, optionIdx]);
      setLastWrongShake(optionIdx);
      window.setTimeout(() => setLastWrongShake(null), 420);
    }
  };

  const handleCompleteSpeakChallenge = () => {
    if (isCorrectAnswered) return;
    playCorrectSound(soundEnabled);
    onTriggerStarBurst();
    setIsCorrectAnswered(true);
    setCorrectCount((prev) => prev + 1);
    setFirstTryCount((prev) => prev + 1);
  };

  const handleNext = () => {
    stopArabicAudio();
    setAudioNotice(null);
    if (isLastQuestion) {
      const finalStars = scoreToFiveStars(correctCount, totalQuestions);
      onCompleteLevel(finalStars, firstTryCount, totalQuestions, correctCount);
      return;
    }
    setQuestionIndex((prev) => prev + 1);
    setWrongSelectedIndices([]);
    setIsCorrectAnswered(false);
    setLastWrongShake(null);
  };

  const showWrongFeedback = !isCorrectAnswered && wrongSelectedIndices.length > 0;

  return (
    <main className="max-w-4xl mx-auto px-4 pt-2 pb-16 md:pb-20 animate-pop-in">
      {/* Level header bar */}
      <div className="bg-white/95 cartoon-card rounded-3xl px-4 py-3 mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`w-10 h-10 rounded-2xl border-[3px] border-[#134E4A] flex items-center justify-center font-display text-lg font-bold text-white shrink-0 ${level.themeAccent}`}
          >
            {level.id}
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-xl md:text-2xl font-bold text-[#134E4A] truncate">
              {level.name}
            </h1>
            <p className="text-xs md:text-sm font-extrabold text-[#0F766E] tabular-nums">
              Soal {questionIndex + 1} dari {totalQuestions} · {currentQuestion.surahLabel}
            </p>
          </div>
        </div>

        {/* Live score + 5-star progress indicator */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="bg-[#E0F2FE] border-[2.5px] border-[#134E4A] rounded-2xl px-3 py-1 font-display text-sm md:text-base font-bold text-[#134E4A] tabular-nums">
            Skor: {correctCount}/{totalQuestions}
          </span>
          <div
            className="flex items-center gap-1 bg-[#FEF3C7] border-[2.5px] border-[#134E4A] rounded-2xl px-3 py-1.5"
            aria-label={`Bintang terkumpul di level ini: ${starsEarned} dari 5`}
          >
            {[1, 2, 3, 4, 5].map((num) => (
              <Star
                key={num}
                className={`w-5 h-5 md:w-6 md:h-6 transition-transform duration-200 ${
                  num <= starsEarned
                    ? 'text-[#D97706] fill-[#FFD54F] scale-110'
                    : 'text-slate-300 fill-slate-200'
                }`}
                strokeWidth={2.5}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Compact mission composition line (no toggle!) */}
      <div className="flex items-center justify-center gap-2 mb-4 text-xs md:text-sm font-extrabold text-[#134E4A] bg-white/85 border-[2.5px] border-[#134E4A]/30 rounded-2xl px-4 py-1.5 w-fit mx-auto">
        <Headphones className="w-4 h-4 text-[#0288D1] shrink-0" strokeWidth={2.5} />
        <span>Misi Campuran {totalQuestions} Soal: Ayat · Istima&apos; · Kalam</span>
        <Mic className="w-4 h-4 text-[#EA580C] shrink-0" strokeWidth={2.5} />
      </div>

      {audioNotice && (
        <div
          role="status"
          className="mb-4 bg-[#FEF3C7] border-[3px] border-[#D97706] rounded-2xl px-4 py-2 text-sm font-bold text-[#92400E]"
        >
          {audioNotice}
        </div>
      )}

      {/* Main Quiz Stage Card */}
      <section className="bg-white cartoon-card-lg rounded-[2.2rem] p-5 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <span className="font-display text-lg md:text-xl font-bold text-[#134E4A]">
            {currentQuestion.kind === 'ayat' && 'Apa arti ayat berikut?'}
            {currentQuestion.kind === 'listen-meaning' && 'Dengarkan audio, lalu pilih artinya!'}
            {currentQuestion.kind === 'listen-word' && 'Dengarkan audio, lalu pilih kosakatanya!'}
            {currentQuestion.kind === 'speak-repeat' && 'Dengarkan contoh, lalu tirukan kata ini!'}
          </span>
          <span className="text-sm font-extrabold text-[#0F766E]">
            {currentQuestion.badgeLabel}
          </span>
        </div>

        {/* Prompt Stage */}
        {isListenKind ? (
          <div className="bg-[#E0F2FE] border-[3.5px] border-[#134E4A] rounded-[1.8rem] px-5 py-7 mb-6 text-center space-y-3">
            <button
              type="button"
              onClick={handlePlayPromptAudio}
              className={`cartoon-btn cursor-pointer inline-flex items-center justify-center gap-3 font-display text-xl md:text-2xl font-bold px-8 py-4 rounded-[2rem] whitespace-nowrap ${
                isSpeaking
                  ? 'bg-[#66BB6A] text-white'
                  : 'bg-[#FF9800] hover:bg-[#FFA726] text-white'
              }`}
            >
              <Volume2 className="w-7 h-7" strokeWidth={2.5} />
              <span>{isSpeaking ? 'MEMUTAR SUARA...' : 'PUTAR AUDIO'}</span>
            </button>
            <div>
              <button
                type="button"
                onClick={handlePlayPromptAudio}
                className="cursor-pointer inline-flex items-center gap-1.5 text-sm font-extrabold text-[#075985] hover:underline"
              >
                <RotateCcw className="w-4 h-4" strokeWidth={2.5} />
                <span>Putar Ulang</span>
              </button>
            </div>
            {(isCorrectAnswered || audioNotice) && (
              <p
                dir="rtl"
                lang="ar"
                className="font-arabic font-bold text-3xl md:text-4xl text-[#134E4A] pt-1"
              >
                {currentQuestion.arabicPrompt}
              </p>
            )}
          </div>
        ) : (
          <div
            className={`${level.themeBg} border-[3.5px] border-[#134E4A] rounded-[1.8rem] px-5 py-7 md:py-9 mb-6 text-center shadow-inner space-y-2`}
          >
            <p
              dir="rtl"
              lang="ar"
              className="font-arabic font-bold text-3xl sm:text-4xl md:text-5xl text-[#134E4A] leading-[2.15] tracking-normal"
            >
              {currentQuestion.arabicPrompt}
            </p>
            {isSpeakKind && currentQuestion.latinPrompt && (
              <>
                <p className="text-base font-extrabold italic text-[#0F766E]">
                  {currentQuestion.latinPrompt}
                </p>
                <p className="font-display text-lg font-bold text-[#134E4A]/85">
                  Artinya: {currentQuestion.meaningPrompt}
                </p>
              </>
            )}
          </div>
        )}

        {/* Answer Area */}
        {isSpeakKind ? (
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handlePlayPromptAudio}
              className="cartoon-btn cursor-pointer bg-[#4FC3F7] hover:bg-[#29B6F6] text-[#134E4A] font-display text-lg font-bold px-6 py-3.5 rounded-2xl inline-flex items-center gap-2 whitespace-nowrap"
            >
              <Volume2 className="w-5 h-5" strokeWidth={2.5} />
              <span>{isSpeaking ? 'MEMUTAR...' : 'DENGARKAN CONTOH'}</span>
            </button>

            {!isCorrectAnswered && (
              <button
                type="button"
                onClick={handleCompleteSpeakChallenge}
                className="cartoon-btn cursor-pointer bg-[#66BB6A] hover:bg-[#57AB5B] text-white font-display text-lg font-bold px-7 py-3.5 rounded-2xl inline-flex items-center gap-2 whitespace-nowrap"
              >
                <Mic className="w-5 h-5" strokeWidth={2.5} />
                <span>SAYA SUDAH MENIRUKAN!</span>
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 md:gap-4">
            {currentQuestion.options.map((optionText, idx) => {
              const isWrong = wrongSelectedIndices.includes(idx);
              const isRight = isCorrectAnswered && idx === currentQuestion.correctIndex;
              const style = OPTION_STYLES[idx];
              const isDisabled = isCorrectAnswered || isWrong;

              let btnClass =
                'cartoon-btn cursor-pointer bg-white hover:bg-[#F0F9FF] text-[#134E4A]';
              if (isRight) {
                btnClass =
                  'border-[3.5px] border-[#14532D] bg-[#66BB6A] text-white shadow-[0_6px_0_#14532D] scale-[1.01]';
              } else if (isWrong) {
                btnClass =
                  'border-[3px] border-[#9A3412]/70 bg-[#FFEDD5] text-[#9A3412] opacity-85 cursor-not-allowed';
              } else if (isCorrectAnswered) {
                btnClass =
                  'border-[3px] border-slate-300 bg-slate-100 text-slate-400 cursor-not-allowed';
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={isDisabled}
                  onClick={() => handleSelectOption(idx)}
                  className={`rounded-2xl p-4 text-left flex items-center gap-3.5 min-h-[72px] transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#FFD54F] ${btnClass} ${
                    lastWrongShake === idx ? 'animate-shake' : ''
                  }`}
                >
                  <span
                    className={`w-10 h-10 rounded-xl border-[2.5px] border-[#134E4A] font-display text-xl font-bold flex items-center justify-center shrink-0 ${
                      isRight
                        ? 'bg-white text-[#14532D]'
                        : isWrong
                        ? 'bg-[#FB923C] text-white border-[#9A3412]'
                        : style.badge
                    }`}
                  >
                    {isRight ? (
                      <CheckCircle2 className="w-6 h-6" strokeWidth={3} />
                    ) : isWrong ? (
                      <XCircle className="w-6 h-6" strokeWidth={2.5} />
                    ) : (
                      style.label
                    )}
                  </span>
                  {currentQuestion.kind === 'listen-word' ? (
                    <span
                      dir="rtl"
                      lang="ar"
                      className="font-arabic text-3xl font-bold leading-snug"
                    >
                      {optionText}
                    </span>
                  ) : (
                    <span className="font-body text-base md:text-lg font-extrabold leading-snug">
                      {optionText}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Guide Feedback Area */}
        {(isCorrectAnswered || showWrongFeedback) && (
          <div
            role="status"
            aria-live="polite"
            className={`mt-6 rounded-3xl border-[3.5px] p-4 md:p-5 flex flex-col sm:flex-row items-center gap-4 animate-pop-in ${
              isCorrectAnswered
                ? 'bg-[#DCFCE7] border-[#166534]'
                : 'bg-[#FEF3C7] border-[#D97706]'
            }`}
          >
            <div className="w-16 h-16 rounded-2xl border-[3px] border-[#134E4A] overflow-hidden shrink-0 bg-[#B3E5FC]">
              {!guideFailed ? (
                <img
                  src={GUIDE_MASCOT_IMAGE}
                  alt="Pemandu cilik"
                  referrerPolicy="no-referrer"
                  onError={() => setGuideFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-white font-display font-bold text-[#134E4A]">
                  :)
                </div>
              )}
            </div>

            <div className="flex-1 text-center sm:text-left">
              {isCorrectAnswered ? (
                <>
                  <div className="font-display text-2xl font-bold text-[#14532D] flex items-center justify-center sm:justify-start gap-2">
                    <CheckCircle2 className="w-7 h-7 fill-[#4ADE80] text-[#14532D]" strokeWidth={2.5} />
                    <span>
                      {isListenKind
                        ? 'HEBAT! TELINGAMU TAJAM!'
                        : isSpeakKind
                        ? 'KEREN, SUARAMU HEBAT!'
                        : 'HEBAT! JAWABANMU BENAR!'}
                    </span>
                  </div>
                  <p className="text-base font-bold text-[#166534] mt-1">
                    {isSpeakKind
                      ? correctCount % 2 === 0
                        ? 'Keren, kamu berani menirukan! +1 bintang baru menyala!'
                        : 'Keren, kamu berani menirukan! Skor +1 poin.'
                      : correctCount % 2 === 0
                      ? 'Skor +1 poin dan +1 bintang baru menyala! Ayo lanjut.'
                      : 'Skor +1 poin! Jawab 1 soal lagi untuk menyalakan bintang berikutnya.'}
                  </p>
                </>
              ) : (
                <>
                  <div className="font-display text-2xl font-bold text-[#9A3412] flex items-center justify-center sm:justify-start gap-2">
                    <Lightbulb className="w-7 h-7 fill-[#FFD54F] text-[#9A3412]" strokeWidth={2.5} />
                    <span>
                      {isListenKind
                        ? 'BELUM TEPAT, AYO DENGARKAN LAGI!'
                        : 'YUK, COBA LAGI!'}
                    </span>
                  </div>
                  <p className="text-base font-bold text-[#92400E] mt-1">
                    Petunjuk: {currentQuestion.hint}
                  </p>
                </>
              )}
            </div>

            {isCorrectAnswered && (
              <button
                type="button"
                onClick={handleNext}
                className="cartoon-btn cursor-pointer bg-[#FF9800] hover:bg-[#FFA726] text-white font-display text-xl font-bold px-6 py-3.5 rounded-2xl flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <span>{isLastQuestion ? 'LIHAT HADIAH' : 'LANJUT SOAL'}</span>
                <ArrowRight className="w-5 h-5" strokeWidth={3} />
              </button>
            )}
          </div>
        )}
      </section>

      {/* Bottom quick return button */}
      <div className="mt-5 flex justify-center">
        <button
          type="button"
          onClick={onBackToMap}
          className="cartoon-btn cursor-pointer bg-white hover:bg-[#F0F9FF] text-[#134E4A] font-display text-base font-bold px-5 py-2.5 rounded-2xl inline-flex items-center gap-2 whitespace-nowrap"
        >
          <Map className="w-5 h-5" strokeWidth={2.5} />
          <span>Kembali ke Peta</span>
        </button>
      </div>
    </main>
  );
};
