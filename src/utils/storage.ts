import { BadgeId, GameProgress, LevelId } from '../types/game';

const STORAGE_KEY = 'si_juara_surat_pendek_progress_v1';

export const DEFAULT_PROGRESS: GameProgress = {
  completedLevels: [],
  levelStars: {},
  totalStarsEarnedAllTime: 0,
  soundEnabled: true,
  learnedSurahs: [],
  istimaCompletedSurahs: [],
  kalamTriedSurahs: [],
};

function sanitizeLevelIds(input: unknown): LevelId[] {
  if (!Array.isArray(input)) return [];
  const valid = input.filter((n): n is LevelId => typeof n === 'number' && n >= 1 && n <= 6);
  return Array.from(new Set(valid)).sort((a, b) => a - b);
}

export function loadProgress(): GameProgress {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<GameProgress>;
    const levelStars: Partial<Record<LevelId, number>> = {};
    if (parsed.levelStars && typeof parsed.levelStars === 'object') {
      ([1, 2, 3, 4, 5, 6] as LevelId[]).forEach((id) => {
        const val = (parsed.levelStars as Record<string, unknown>)[String(id)];
        if (typeof val === 'number' && Number.isFinite(val)) {
          levelStars[id] = Math.max(0, Math.min(5, Math.floor(val)));
        }
      });
    }
    return {
      completedLevels: sanitizeLevelIds(parsed.completedLevels),
      levelStars,
      totalStarsEarnedAllTime:
        typeof parsed.totalStarsEarnedAllTime === 'number' && parsed.totalStarsEarnedAllTime >= 0
          ? Math.floor(parsed.totalStarsEarnedAllTime)
          : getBestTotalStars(levelStars),
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
      learnedSurahs: sanitizeLevelIds(parsed.learnedSurahs),
      istimaCompletedSurahs: sanitizeLevelIds(parsed.istimaCompletedSurahs),
      kalamTriedSurahs: sanitizeLevelIds(parsed.kalamTriedSurahs),
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: GameProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota or private mode failures
  }
}

export function getBestTotalStars(levelStars: Partial<Record<LevelId, number>>): number {
  return ([1, 2, 3, 4, 5, 6] as LevelId[]).reduce((sum, id) => sum + (levelStars[id] ?? 0), 0);
}

export function isLevelUnlocked(_levelId: LevelId, _completedLevels: LevelId[]): boolean {
  return true;
}

export function computeUnlockedBadges(progress: GameProgress): BadgeId[] {
  const unlocked: BadgeId[] = [];
  const totalBest = getBestTotalStars(progress.levelStars);
  const completedCount = progress.completedLevels.length;

  if (completedCount >= 1 || totalBest >= 1) {
    unlocked.push('pemula-hebat');
  }
  if (progress.completedLevels.includes(1)) {
    unlocked.push('jago-al-ikhlas');
  }
  if (completedCount >= 3) {
    unlocked.push('penjelajah-surat-pendek');
  }
  if (totalBest >= 20) {
    unlocked.push('juara-terjemahan');
  }
  if (completedCount >= 6) {
    unlocked.push('si-pintar-alquran');
  }
  return unlocked;
}
