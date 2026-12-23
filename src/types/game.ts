export type GameView =
  | 'home'
  | 'learn-hub'
  | 'learn-detail'
  | 'istima'
  | 'kalam'
  | 'map'
  | 'play'
  | 'result';

export interface QuizQuestion {
  id: string;
  surahLabel: string;
  ayatLabel: string;
  arabic: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  hint: string;
}

export type LevelId = 1 | 2 | 3 | 4 | 5 | 6;

export interface LevelConfig {
  id: LevelId;
  name: string;
  surahName: string;
  surahMeta: string;
  image?: string;
  useCustomSvg?: 'kastil-lahab';
  themeBg: string;
  themeAccent: string;
  questions: QuizQuestion[];
}

export type VocabVisualKey =
  | 'one'
  | 'hands-pray'
  | 'star-shine'
  | 'shield-protect'
  | 'sunrise'
  | 'moon-night'
  | 'knot'
  | 'sad-heart'
  | 'people'
  | 'crown'
  | 'heart-whisper'
  | 'mosque'
  | 'gift'
  | 'pray'
  | 'sheep'
  | 'hourglass'
  | 'smile-good'
  | 'handshake'
  | 'clock'
  | 'flame'
  | 'coins'
  | 'wood'
  | 'rope';

export interface VocabItem {
  id: string;
  arabic: string;
  latin: string;
  meaning: string;
  visual: VocabVisualKey;
  bgColor: string;
  /** Verified real human MP3 audio URLs (played sequentially if multi-word) */
  audioUrls: string[];
  /** Optional real child-voice murattal ayat URL for extra context */
  ayahAudioUrl?: string;
}

export interface VerseStudyItem {
  ayatNumber: number;
  arabic: string;
  latin: string;
  translation: string;
  kidExplanation: string;
}

export interface SummaryPoint {
  icon: 'heart' | 'sun' | 'shield' | 'star' | 'clock' | 'gift' | 'users' | 'warning';
  text: string;
}

export interface KalamWordAudio {
  arabic: string;
  audioUrl: string;
}

export interface KalamPromptItem {
  id: string;
  mode: 'tirukan' | 'ucapkan' | 'jawab';
  title: string;
  instruction: string;
  targetArabic: string;
  targetLatin: string;
  targetMeaning: string;
  /** Real human audio sequence (WBW or full verse with child-voice Al-Minshawi Muallim) */
  audioUrls: string[];
  /** Optional real child-voice murattal ayat URL */
  ayahAudioUrl?: string;
  /** Per-word real human MP3 clips for sound correction buttons */
  wordAudios: KalamWordAudio[];
  sampleAnswerArabic?: string;
  sampleAnswerLatin?: string;
  sampleAnswerMeaning?: string;
}

export interface SurahStudyData {
  levelId: LevelId;
  arabicName: string;
  latinName: string;
  surahNumber: number;
  ayatCount: number;
  revelationType: 'Makkiyah' | 'Madaniyah';
  revelationNote: string;
  introSummary: string;
  vocab: VocabItem[];
  verses: VerseStudyItem[];
  summaryPoints: SummaryPoint[];
  kalamPrompts: KalamPromptItem[];
}

export type BadgeId =
  | 'pemula-hebat'
  | 'jago-al-ikhlas'
  | 'penjelajah-surat-pendek'
  | 'juara-terjemahan'
  | 'si-pintar-alquran';

export interface BadgeConfig {
  id: BadgeId;
  name: string;
  requirement: string;
  color: string;
  icon: 'star' | 'shield' | 'compass' | 'trophy' | 'crown';
}

export interface GameProgress {
  completedLevels: LevelId[];
  levelStars: Partial<Record<LevelId, number>>;
  totalStarsEarnedAllTime: number;
  soundEnabled: boolean;
  learnedSurahs: LevelId[];
  istimaCompletedSurahs: LevelId[];
  kalamTriedSurahs: LevelId[];
}

export interface LevelResultSummary {
  levelId: LevelId;
  starsEarned: number;
  firstTryCount: number;
  totalQuestions?: number;
  correctCount?: number;
  newlyUnlockedBadgeIds: BadgeId[];
  unlockedNextLevel: boolean;
}
