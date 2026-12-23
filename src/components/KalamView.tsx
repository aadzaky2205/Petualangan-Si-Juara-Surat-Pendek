import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Headphones,
  Lightbulb,
  Mic,
  MicOff,
  Play,
  RotateCcw,
  Square,
  Volume2,
} from 'lucide-react';
import { GUIDE_MASCOT_IMAGE, LEVELS } from '../data/levels';
import { SURAH_STUDY_DATA } from '../data/learningContent';
import { GameProgress, LevelId } from '../types/game';
import { playArabicAudioSequence, stopArabicAudio } from '../utils/arabicAudio';
import {
  analyzePronunciation,
  getDefaultSoundTips,
  PronunciationAnalysis,
} from '../utils/pronunciationCoach';
import { playCorrectSound, playWrongSound } from '../utils/sound';
import { JourneyGuide } from './JourneyGuide';

interface KalamViewProps {
  initialLevelId: LevelId;
  progress: GameProgress;
  soundEnabled: boolean;
  onMarkKalamTried: (levelId: LevelId) => void;
  onTriggerStarBurst: () => void;
  onOpenLearnDetail: (levelId: LevelId) => void;
  onOpenIstima: (levelId: LevelId) => void;
  onStartGameLevel: (levelId: LevelId) => void;
  onBackToLearn: () => void;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}
interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}
interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}
interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
  onend: (() => void) | null;
}

function getSpeechRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export const KalamView: React.FC<KalamViewProps> = ({
  initialLevelId,
  progress,
  soundEnabled,
  onMarkKalamTried,
  onTriggerStarBurst,
  onOpenLearnDetail,
  onOpenIstima,
  onStartGameLevel,
  onBackToLearn,
}) => {
  const [selectedLevelId, setSelectedLevelId] = useState<LevelId>(initialLevelId);
  const [promptIdx, setPromptIdx] = useState(0);
  const [speakingWord, setSpeakingWord] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [transcript, setTranscript] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<PronunciationAnalysis | null>(null);
  const [selectedWordTip, setSelectedWordTip] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [micDenied, setMicDenied] = useState(false);
  const [completedAttempt, setCompletedAttempt] = useState(false);
  const [triedPromptIds, setTriedPromptIds] = useState<Record<string, boolean>>({});
  const [guideFailed, setGuideFailed] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const audioElemRef = useRef<HTMLAudioElement | null>(null);

  const study = SURAH_STUDY_DATA[selectedLevelId];
  const currentPrompt = study.kalamPrompts[promptIdx];
  const correctionTarget =
    currentPrompt.mode === 'jawab' && currentPrompt.sampleAnswerArabic
      ? currentPrompt.sampleAnswerArabic
      : currentPrompt.targetArabic;
  const defaultTips = getDefaultSoundTips(correctionTarget);

  const hasMediaRecorder =
    typeof window !== 'undefined' &&
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof MediaRecorder !== 'undefined';

  const hasSpeechRecognition = Boolean(getSpeechRecognitionCtor());

  const cleanupRecording = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    mediaRecorderRef.current = null;
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    setIsRecording(false);
  };

  const resetAttemptState = () => {
    cleanupRecording();
    stopArabicAudio();
    setSpeakingWord(null);
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
      setAudioUrl(null);
    }
    setTranscript(null);
    setAnalysis(null);
    setSelectedWordTip(null);
    setNotice(null);
    setMicDenied(false);
    setCompletedAttempt(false);
  };

  useEffect(() => {
    return () => {
      cleanupRecording();
      stopArabicAudio();
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePlayUrls = (urls: string[], key = 'main', rate = 0.96) => {
    setNotice(null);
    playArabicAudioSequence(urls, rate, {
      onStart: () => setSpeakingWord(key),
      onEnd: () => setSpeakingWord((cur) => (cur === key ? null : cur)),
      onError: (msg) => {
        setSpeakingWord(null);
        setNotice(msg);
      },
    });
  };

  const handleStartSpeaking = async () => {
    stopArabicAudio();
    resetAttemptState();

    if (!hasMediaRecorder && !hasSpeechRecognition) {
      setNotice(
        'Perangkat atau browser ini belum mendukung mikrofon/rekaman. Kamu tetap bisa menekan "DENGARKAN CONTOH" lalu menirukan dengan suaramu sendiri!'
      );
      return;
    }

    if (hasMediaRecorder) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaStreamRef.current = stream;
        chunksRef.current = [];
        const recorder = new MediaRecorder(stream);
        mediaRecorderRef.current = recorder;

        recorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) chunksRef.current.push(ev.data);
        };

        recorder.onstop = () => {
          if (chunksRef.current.length > 0) {
            const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
            const url = URL.createObjectURL(blob);
            setAudioUrl(url);
          }
          if (mediaStreamRef.current) {
            mediaStreamRef.current.getTracks().forEach((t) => t.stop());
            mediaStreamRef.current = null;
          }
        };

        recorder.start();
        setIsRecording(true);
      } catch (err) {
        const name = (err as { name?: string })?.name;
        if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
          setMicDenied(true);
          setNotice(
            'Izin mikrofon belum dibuka. Izinkan mikrofon pada browser jika ingin merekam suara, atau kamu tetap bisa berlatih menirukan contoh audio!'
          );
        } else {
          setNotice(
            'Mikrofon belum terdeteksi di perangkat ini. Kamu tetap bisa menekan "DENGARKAN CONTOH" lalu menirukan secara langsung.'
          );
        }
        return;
      }
    }

    const RecCtor = getSpeechRecognitionCtor();
    if (RecCtor) {
      try {
        const rec = new RecCtor();
        rec.lang = 'ar-SA';
        rec.interimResults = false;
        rec.maxAlternatives = 1;
        recognitionRef.current = rec;

        rec.onresult = (event) => {
          const recognized = event.results?.[0]?.[0]?.transcript ?? '';
          setTranscript(recognized);
          const result = analyzePronunciation(correctionTarget, recognized);
          setAnalysis(result);
          if (result.overallLevel === 'very-close') {
            playCorrectSound(soundEnabled);
            onTriggerStarBurst();
          } else {
            playWrongSound(soundEnabled);
          }
        };

        rec.onerror = () => {
          recognitionRef.current = null;
        };

        rec.onend = () => {
          recognitionRef.current = null;
          if (!hasMediaRecorder) {
            setIsRecording(false);
          }
        };

        rec.start();
        setIsRecording(true);
      } catch {
        recognitionRef.current = null;
      }
    }
  };

  const handleStopSpeaking = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    setIsRecording(false);
    setCompletedAttempt(true);
    setTriedPromptIds((prev) => ({ ...prev, [currentPrompt.id]: true }));
    onMarkKalamTried(selectedLevelId);
    if (!analysis) {
      playCorrectSound(soundEnabled);
      onTriggerStarBurst();
    }
  };

  const handlePlayRecording = () => {
    if (!audioUrl) return;
    stopArabicAudio();
    if (audioElemRef.current) {
      audioElemRef.current.currentTime = 0;
      audioElemRef.current.play().catch(() => {
        setNotice('Rekaman belum dapat diputar ulang pada browser ini.');
      });
    }
  };

  const handlePracticeWithoutMic = () => {
    onMarkKalamTried(selectedLevelId);
    setCompletedAttempt(true);
    setTriedPromptIds((prev) => ({ ...prev, [currentPrompt.id]: true }));
    playCorrectSound(soundEnabled);
    onTriggerStarBurst();
    setNotice(
      'Keren sekali sudah berlatih menirukan dengan suaramu! Dengarkan koreksi bunyi di bawah agar makin lancar.'
    );
  };

  const goToPrompt = (nextIdx: number) => {
    if (nextIdx < 0 || nextIdx >= study.kalamPrompts.length) return;
    resetAttemptState();
    setPromptIdx(nextIdx);
  };

  const triedCountInSurah = study.kalamPrompts.filter((p) => triedPromptIds[p.id]).length;

  return (
    <main className="max-w-4xl mx-auto px-4 pt-2 pb-20 space-y-5 animate-pop-in">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            resetAttemptState();
            onBackToLearn();
          }}
          className="cartoon-btn cursor-pointer bg-white hover:bg-[#F0F9FF] text-[#134E4A] font-display text-sm md:text-base font-bold px-4 py-2 rounded-2xl inline-flex items-center gap-2 whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4 md:w-5 md:h-5" strokeWidth={2.5} />
          <span>Menu Belajar</span>
        </button>

        <div className="inline-flex items-center gap-2 bg-[#FFD54F] border-[3px] border-[#134E4A] rounded-2xl px-4 py-1.5 font-display text-lg md:text-xl font-bold text-[#134E4A] shadow-[0_4px_0_rgba(19,78,74,0.2)]">
          <Mic className="w-5 h-5" strokeWidth={2.5} />
          <span>AYO BERBICARA! 🎤</span>
        </div>
      </div>

      {/* Per-Surah 5-Step Journey Guide */}
      <JourneyGuide
        activeStage="practice"
        surahName={study.latinName}
        levelId={selectedLevelId}
        progress={progress}
        compact
        onChooseSurah={() => {
          resetAttemptState();
          onBackToLearn();
        }}
        onOpenLearn={(id) => {
          resetAttemptState();
          onOpenLearnDetail(id);
        }}
        onStartGame={(id) => {
          resetAttemptState();
          onStartGameLevel(id);
        }}
      />

      {/* Unified Practice Switcher: Istima' <-> Kalam */}
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={() => {
            resetAttemptState();
            onOpenIstima(selectedLevelId);
          }}
          className="cartoon-btn cursor-pointer bg-white hover:bg-[#E0F2FE] text-[#134E4A] font-display text-sm md:text-base font-bold px-4 py-2 rounded-2xl inline-flex items-center gap-1.5 whitespace-nowrap"
        >
          <Headphones className="w-4 h-4" strokeWidth={2.5} />
          <span>Pindah: Ayo Menyimak! (Istima&apos;)</span>
        </button>
        <span className="bg-[#FFD54F] border-[3px] border-[#134E4A] text-[#134E4A] font-display text-sm md:text-base font-bold px-4 py-2 rounded-2xl inline-flex items-center gap-1.5 shadow-[0_3px_0_#134E4A]">
          <Mic className="w-4 h-4" strokeWidth={2.5} />
          <span>Ayo Berbicara! (Kalam)</span>
        </span>
      </div>

      {/* Surah picker */}
      <div className="bg-white/90 cartoon-card rounded-2xl p-3 flex flex-wrap items-center justify-center gap-2">
        {LEVELS.map((lvl) => {
          const s = SURAH_STUDY_DATA[lvl.id];
          const active = lvl.id === selectedLevelId;
          return (
            <button
              key={lvl.id}
              type="button"
              onClick={() => {
                resetAttemptState();
                setSelectedLevelId(lvl.id);
                setPromptIdx(0);
              }}
              className={`cursor-pointer px-3.5 py-1.5 rounded-xl font-display text-sm font-bold border-[2.5px] transition-all whitespace-nowrap ${
                active
                  ? 'bg-[#FF9800] border-[#134E4A] text-white shadow-[0_3px_0_#134E4A]'
                  : 'bg-white border-[#134E4A]/30 text-[#134E4A] hover:bg-[#FEF3C7]'
              }`}
            >
              {s.latinName}
            </button>
          );
        })}
      </div>

      {/* 6 Kalam Exercise Selector Grid */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <span className="text-xs md:text-sm font-extrabold text-[#134E4A]">
            Pilih Latihan Berbicara ({study.kalamPrompts.length} Soal)
          </span>
          <span className="text-xs md:text-sm font-extrabold text-[#0F766E] tabular-nums">
            Dicoba: {triedCountInSurah}/{study.kalamPrompts.length}
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5" role="tablist">
          {study.kalamPrompts.map((p, idx) => {
            const active = idx === promptIdx;
            const tried = Boolean(triedPromptIds[p.id]);
            const modeTag =
              p.mode === 'tirukan'
                ? 'Tirukan'
                : p.mode === 'ucapkan'
                ? 'Ucapkan'
                : 'Tanya Jawab';
            return (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => goToPrompt(idx)}
                className={`cursor-pointer rounded-2xl py-2.5 px-3 text-left border-[3px] transition-all flex items-start justify-between gap-2 min-h-[60px] ${
                  active
                    ? 'bg-[#66BB6A] border-[#134E4A] text-white shadow-[0_4px_0_#134E4A]'
                    : tried
                    ? 'bg-[#DCFCE7] border-[#166534]/50 text-[#14532D] hover:bg-[#BBF7D0]'
                    : 'bg-white/90 border-[#134E4A]/35 text-[#134E4A]/85 hover:bg-white'
                }`}
              >
                <div className="min-w-0">
                  <div
                    className={`text-[11px] font-extrabold leading-tight ${
                      active ? 'text-[#FEF9C3]' : 'text-[#0F766E]'
                    }`}
                  >
                    {idx + 1}. {modeTag}
                  </div>
                  <div className="font-display text-sm font-bold leading-snug line-clamp-2 mt-0.5">
                    {p.title}
                  </div>
                </div>
                {tried && (
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 mt-0.5 ${
                      active ? 'text-white' : 'text-[#166534]'
                    }`}
                    strokeWidth={3}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Practice Stage */}
      <section className="bg-white cartoon-card-lg rounded-[2.2rem] p-5 md:p-8 space-y-6">
        <div className="text-center space-y-1">
          <p className="text-xs font-extrabold text-[#0F766E] tabular-nums">
            Surat {study.latinName} · Latihan {promptIdx + 1} dari {study.kalamPrompts.length}
          </p>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-[#134E4A]">
            {currentPrompt.title}
          </h1>
          <p className="text-base font-bold text-[#134E4A]/80">
            {currentPrompt.instruction}
          </p>
        </div>

        {/* Target Arabic Display */}
        <div className="bg-[#FEF9C3] border-[3.5px] border-[#134E4A] rounded-3xl px-5 py-6 text-center space-y-2">
          <p
            dir="rtl"
            lang="ar"
            className="font-arabic text-4xl sm:text-5xl font-bold text-[#134E4A] leading-[1.8]"
          >
            {currentPrompt.targetArabic}
          </p>
          <p className="text-base font-extrabold italic text-[#0F766E]">
            {currentPrompt.targetLatin}
          </p>
          <p className="font-display text-lg font-bold text-[#92400E]">
            Artinya: {currentPrompt.targetMeaning}
          </p>
        </div>

        {/* Sample Answer Box for Q&A mode */}
        {currentPrompt.mode === 'jawab' && currentPrompt.sampleAnswerArabic && (
          <div className="bg-[#E0F2FE] border-[3px] border-[#0288D1] rounded-2xl p-4 text-center space-y-1.5">
            <div className="text-xs font-extrabold text-[#075985]">
              Contoh Jawaban untuk Ditirukan:
            </div>
            <p
              dir="rtl"
              lang="ar"
              className="font-arabic text-3xl font-bold text-[#134E4A]"
            >
              {currentPrompt.sampleAnswerArabic}
            </p>
            <p className="text-sm font-extrabold italic text-[#0F766E]">
              {currentPrompt.sampleAnswerLatin} — {currentPrompt.sampleAnswerMeaning}
            </p>
            <button
              type="button"
              onClick={() =>
                handlePlayUrls(
                  currentPrompt.ayahAudioUrl
                    ? [currentPrompt.ayahAudioUrl]
                    : currentPrompt.audioUrls,
                  'answer',
                  1
                )
              }
              className="cartoon-btn cursor-pointer mt-1 bg-white hover:bg-[#FEF3C7] text-[#134E4A] font-display text-sm font-bold px-4 py-1.5 rounded-xl inline-flex items-center gap-1.5"
            >
              <Volume2 className="w-4 h-4" strokeWidth={2.5} />
              <span>Dengarkan Bacaan Anak</span>
            </button>
          </div>
        )}

        {/* Required Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() =>
              handlePlayUrls(
                currentPrompt.ayahAudioUrl
                  ? [currentPrompt.ayahAudioUrl]
                  : currentPrompt.audioUrls,
                'main',
                1
              )
            }
            className="cartoon-btn cursor-pointer bg-[#4FC3F7] hover:bg-[#29B6F6] text-[#134E4A] font-display text-base font-bold px-5 py-3 rounded-2xl inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Volume2 className="w-5 h-5" strokeWidth={2.5} />
            <span>{speakingWord === 'main' ? 'MEMUTAR...' : 'DENGARKAN CONTOH'}</span>
          </button>

          {!isRecording ? (
            <button
              type="button"
              onClick={handleStartSpeaking}
              className="cartoon-btn cursor-pointer bg-[#FF9800] hover:bg-[#FFA726] text-white font-display text-base font-bold px-6 py-3 rounded-2xl inline-flex items-center gap-2 whitespace-nowrap"
            >
              <Mic className="w-5 h-5" strokeWidth={2.5} />
              <span>MULAI BERBICARA</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleStopSpeaking}
              className="cartoon-btn cursor-pointer bg-[#EF4444] hover:bg-[#DC2626] text-white font-display text-base font-bold px-6 py-3 rounded-2xl inline-flex items-center gap-2 whitespace-nowrap"
            >
              <Square className="w-5 h-5 fill-white" strokeWidth={2.5} />
              <span>SELESAI</span>
            </button>
          )}

          {audioUrl && (
            <button
              type="button"
              onClick={handlePlayRecording}
              className="cartoon-btn cursor-pointer bg-[#66BB6A] hover:bg-[#57AB5B] text-white font-display text-base font-bold px-5 py-3 rounded-2xl inline-flex items-center gap-2 whitespace-nowrap"
            >
              <Play className="w-5 h-5 fill-white" strokeWidth={2.5} />
              <span>PUTAR REKAMAN</span>
            </button>
          )}

          {(completedAttempt || transcript || audioUrl || notice) && !isRecording && (
            <button
              type="button"
              onClick={resetAttemptState}
              className="cartoon-btn cursor-pointer bg-white hover:bg-[#F0F9FF] text-[#134E4A] font-display text-base font-bold px-5 py-3 rounded-2xl inline-flex items-center gap-2 whitespace-nowrap"
            >
              <RotateCcw className="w-5 h-5" strokeWidth={2.5} />
              <span>COBA LAGI</span>
            </button>
          )}
        </div>

        {/* Hidden audio player for playback */}
        {audioUrl && <audio ref={audioElemRef} src={audioUrl} className="hidden" />}

        {/* Recording indicator */}
        {isRecording && (
          <div
            role="status"
            aria-live="polite"
            className="text-center font-display text-lg font-bold text-[#DC2626] bg-[#FEE2E2] border-[3px] border-[#DC2626] rounded-2xl py-3 px-4"
          >
            Sedang mendengarkan suaramu... Ucapkan perlahan lalu tekan SELESAI!
          </div>
        )}

        {/* Fallback button when mic denied or unavailable */}
        {(!hasMediaRecorder || micDenied) && !completedAttempt && !isRecording && (
          <div className="bg-[#F0F9FF] border-[3px] border-[#0288D1] rounded-2xl p-4 text-center space-y-2">
            <div className="flex items-center justify-center gap-2 font-display text-base font-bold text-[#075985]">
              <MicOff className="w-5 h-5" strokeWidth={2.5} />
              <span>Alternatif Latihan Tanpa Mikrofon</span>
            </div>
            <p className="text-sm font-bold text-[#134E4A]/80">
              Dengarkan contoh di atas, ucapkan dengan lantang 3 kali, lalu tekan tombol ini!
            </p>
            <button
              type="button"
              onClick={handlePracticeWithoutMic}
              className="cartoon-btn cursor-pointer bg-[#66BB6A] text-white font-display text-sm font-bold px-5 py-2 rounded-xl"
            >
              Saya Sudah Menirukan!
            </button>
          </div>
        )}

        {/* Gentle notice message */}
        {notice && (
          <div
            role="status"
            className="bg-[#FEF3C7] border-[3px] border-[#D97706] rounded-2xl p-4 text-sm md:text-base font-bold text-[#92400E] text-center"
          >
            {notice}
          </div>
        )}

        {/* SOUND CORRECTIONS PANEL (appears right after practice or speaking) */}
        {(completedAttempt || transcript) && !isRecording && (
          <div
            className={`rounded-3xl border-[3.5px] p-4 md:p-5 space-y-4 animate-pop-in ${
              analysis?.overallLevel === 'very-close'
                ? 'bg-[#DCFCE7] border-[#166534]'
                : 'bg-[#FFF7ED] border-[#EA580C]'
            }`}
          >
            {/* Friendly Mascot Header */}
            <div className="flex flex-col sm:flex-row items-center gap-4">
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
                  <div className="w-full h-full flex items-center justify-center font-display font-bold">
                    :)
                  </div>
                )}
              </div>
              <div className="flex-1 text-center sm:text-left space-y-1">
                <div
                  className={`font-display text-xl md:text-2xl font-bold flex items-center justify-center sm:justify-start gap-2 ${
                    analysis?.overallLevel === 'very-close'
                      ? 'text-[#14532D]'
                      : 'text-[#9A3412]'
                  }`}
                >
                  {analysis?.overallLevel === 'very-close' ? (
                    <CheckCircle2 className="w-6 h-6 shrink-0" strokeWidth={2.5} />
                  ) : (
                    <Lightbulb className="w-6 h-6 shrink-0" strokeWidth={2.5} />
                  )}
                  <span>
                    {analysis
                      ? analysis.headline
                      : 'Hebat! Ayo Dengarkan Koreksi Bunyi & Bandingkan Suaramu'}
                  </span>
                </div>

                {transcript && (
                  <p className="text-sm font-bold text-[#134E4A]">
                    Suara yang tertangkap:{' '}
                    <span
                      dir="rtl"
                      lang="ar"
                      className="font-arabic text-2xl font-bold text-[#0F766E]"
                    >
                      {transcript}
                    </span>
                  </p>
                )}

                <p className="text-sm font-bold text-[#134E4A]/85">
                  {analysis
                    ? analysis.summary
                    : 'Tekan "Putar Contoh Benar" lalu "Putar Rekamanmu" untuk mencocokkan bunyi setiap kata.'}
                </p>
              </div>
            </div>

            {/* Side-by-Side Audio Comparison */}
            <div className="bg-white/90 border-[2.5px] border-[#134E4A]/40 rounded-2xl p-3.5 space-y-2.5">
              <div className="text-xs font-extrabold text-[#134E4A]">
                Bandingkan Suaramu (Sound Correction Audio):
              </div>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    handlePlayUrls(
                      currentPrompt.ayahAudioUrl
                        ? [currentPrompt.ayahAudioUrl]
                        : currentPrompt.audioUrls,
                      'compare-normal',
                      1
                    )
                  }
                  className="cartoon-btn cursor-pointer bg-[#4FC3F7] hover:bg-[#29B6F6] text-[#134E4A] font-display text-sm font-bold px-4 py-2 rounded-xl inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Volume2 className="w-4 h-4" strokeWidth={2.5} />
                  <span>{speakingWord === 'compare-normal' ? 'Memutar...' : '1. Contoh Benar (Suara Anak)'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handlePlayUrls(currentPrompt.audioUrls, 'compare-slow', 0.8)}
                  className="cartoon-btn cursor-pointer bg-[#FEF3C7] hover:bg-[#FDE68A] text-[#92400E] font-display text-sm font-bold px-4 py-2 rounded-xl inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Volume2 className="w-4 h-4" strokeWidth={2.5} />
                  <span>{speakingWord === 'compare-slow' ? 'Memutar...' : 'Contoh Pelan'}</span>
                </button>
                {audioUrl && (
                  <button
                    type="button"
                    onClick={handlePlayRecording}
                    className="cartoon-btn cursor-pointer bg-[#66BB6A] hover:bg-[#57AB5B] text-white font-display text-sm font-bold px-4 py-2 rounded-xl inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Play className="w-4 h-4 fill-white" strokeWidth={2.5} />
                    <span>2. Putar Rekamanmu</span>
                  </button>
                )}
              </div>
            </div>

            {/* Word-by-word clickable sound correction chips (REAL HUMAN WBW MP3!) */}
            <div className="space-y-2">
              <div className="text-xs font-extrabold text-[#134E4A]">
                Ketuk Kata untuk Mendengar Koreksi Bunyi Asli Per Kata:
              </div>
              <div className="flex flex-wrap gap-2 justify-center sm:justify-start" dir="rtl">
                {currentPrompt.wordAudios.map((wa, i) => {
                  const key = `word-${i}`;
                  const matchedInfo = analysis?.wordResults[i];
                  const isOk = analysis ? Boolean(matchedInfo?.matched) : true;
                  const tipText =
                    matchedInfo?.tip ?? 'Ketuk kata ini untuk mendengar pelafalan aslinya.';
                  return (
                    <button
                      key={`${wa.arabic}-${i}`}
                      type="button"
                      onClick={() => {
                        setSelectedWordTip(tipText);
                        handlePlayUrls([wa.audioUrl], key, 0.9);
                      }}
                      className={`cursor-pointer border-[2.5px] rounded-2xl px-4 py-2 inline-flex items-center gap-2 transition-transform hover:-translate-y-0.5 ${
                        analysis
                          ? isOk
                            ? 'bg-[#DCFCE7] border-[#166534] text-[#14532D]'
                            : 'bg-[#FFEDD5] border-[#EA580C] text-[#9A3412]'
                          : 'bg-white border-[#134E4A] text-[#134E4A]'
                      } ${speakingWord === key ? 'ring-4 ring-[#FFD54F]' : ''}`}
                    >
                      <span lang="ar" className="font-arabic text-2xl font-bold leading-none">
                        {wa.arabic}
                      </span>
                      <Volume2 className="w-4 h-4 shrink-0" strokeWidth={2.5} />
                    </button>
                  );
                })}
              </div>

              {selectedWordTip && (
                <p className="text-sm font-bold text-[#9A3412] bg-white border-2 border-[#EA580C]/50 rounded-xl px-3.5 py-2">
                  Tip Koreksi: {selectedWordTip}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Always-visible gentle Makhraj & Tajwid Sound Tips */}
        <div className="bg-[#F0F9FF] border-[3px] border-[#0288D1] rounded-2xl p-4 space-y-1.5">
          <div className="flex items-center gap-2 font-display text-base font-bold text-[#075985]">
            <Lightbulb className="w-5 h-5 fill-[#FFD54F] text-[#92400E]" strokeWidth={2.5} />
            <span>Tips Bunyi &amp; Makhraj untuk {currentPrompt.targetLatin}</span>
          </div>
          <ul className="space-y-1 text-sm font-bold text-[#134E4A] list-disc list-inside">
            {(analysis ? analysis.soundTips : defaultTips).map((tip, i) => (
              <li key={i}>{tip}</li>
            ))}
          </ul>
        </div>

        {/* Exercise Prev/Next + Continue to game button */}
        <div className="pt-3 border-t-[3px] border-dashed border-[#134E4A]/20 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={promptIdx === 0}
              onClick={() => goToPrompt(promptIdx - 1)}
              className="cartoon-btn cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed bg-white hover:bg-[#F0F9FF] text-[#134E4A] font-display text-sm md:text-base font-bold px-4 py-2.5 rounded-2xl inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" strokeWidth={2.5} />
              <span>Sebelumnya</span>
            </button>
            <button
              type="button"
              disabled={promptIdx === study.kalamPrompts.length - 1}
              onClick={() => goToPrompt(promptIdx + 1)}
              className="cartoon-btn cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed bg-[#FFD54F] hover:bg-[#FFCA28] text-[#134E4A] font-display text-sm md:text-base font-bold px-4 py-2.5 rounded-2xl inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <span>Latihan Berikutnya</span>
              <ArrowRight className="w-4 h-4" strokeWidth={2.5} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              resetAttemptState();
              onStartGameLevel(selectedLevelId);
            }}
            className="cartoon-btn cursor-pointer bg-[#FF9800] hover:bg-[#FFA726] text-white font-display text-lg md:text-xl font-bold px-6 py-3 rounded-[2rem] inline-flex items-center gap-2 whitespace-nowrap ml-auto"
          >
            <Play className="w-5 h-5 fill-white" strokeWidth={2.5} />
            <span>AKU SIAP BERMAIN!</span>
          </button>
        </div>

        {!hasSpeechRecognition && (
          <p className="text-xs font-bold text-[#134E4A]/65 text-center">
            Catatan: Browser ini memakai mode rekam &amp; koreksi audio bandingkan sendiri.
          </p>
        )}
      </section>
    </main>
  );
};
