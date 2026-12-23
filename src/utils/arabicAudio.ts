/**
 * Pure human MP3 audio playback helper.
 * Computer / robotic browser TTS (speechSynthesis) has been completely removed
 * so children only hear clear, natural human Quranic recitation & child-voice murattal.
 */

let currentAudio: HTMLAudioElement | null = null;
let stopRequested = false;

export function normalizeArabic(text: string): string {
  return text
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u08D3-\u08FF]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[^\u0621-\u063A\u0641-\u064A\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function stopArabicAudio(): void {
  stopRequested = true;
  if (currentAudio) {
    try {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    } catch {
      // ignore
    }
    currentAudio = null;
  }
}

export interface PlayAudioCallbacks {
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (message: string) => void;
}

/**
 * Play one or more real human MP3 audio URLs seamlessly in sequence.
 */
export function playArabicAudioSequence(
  urls: string[],
  playbackRate = 1,
  callbacks?: PlayAudioCallbacks
): void {
  stopArabicAudio();
  if (!urls || urls.length === 0) {
    callbacks?.onError?.('Rekaman audio belum tersedia untuk kata ini.');
    return;
  }

  stopRequested = false;
  let index = 0;
  let started = false;

  const playNext = () => {
    if (stopRequested) {
      callbacks?.onEnd?.();
      return;
    }
    if (index >= urls.length) {
      currentAudio = null;
      callbacks?.onEnd?.();
      return;
    }

    const audio = new Audio(urls[index]);
    audio.playbackRate = playbackRate;
    currentAudio = audio;

    audio.onplay = () => {
      if (!started) {
        started = true;
        callbacks?.onStart?.();
      }
    };

    audio.onended = () => {
      index += 1;
      playNext();
    };

    audio.onerror = () => {
      currentAudio = null;
      callbacks?.onEnd?.();
      callbacks?.onError?.(
        'Rekaman audio belum dapat dimuat. Pastikan koneksi internet aktif lalu tekan Putar lagi.'
      );
    };

    audio.play().catch(() => {
      currentAudio = null;
      callbacks?.onEnd?.();
      callbacks?.onError?.(
        'Rekaman audio belum dapat diputar otomatis. Silakan tekan tombol Putar lagi.'
      );
    });
  };

  playNext();
}
