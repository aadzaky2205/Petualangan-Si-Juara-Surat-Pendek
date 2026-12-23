let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioContextClass =
    window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {
      // Ignore browser autoplay restrictions until user interacts
    });
  }
  return audioCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startTime: number,
  duration: number,
  type: OscillatorType = 'triangle',
  volume = 0.14
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, startTime);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.03);
}

export function playClickSound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  playTone(ctx, 540, now, 0.08, 'sine', 0.1);
}

export function playCorrectSound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  // Cheerful rising arpeggio (C5 - E5 - G5 - C6)
  playTone(ctx, 523.25, now, 0.16, 'triangle', 0.16);
  playTone(ctx, 659.25, now + 0.09, 0.16, 'triangle', 0.16);
  playTone(ctx, 783.99, now + 0.18, 0.2, 'triangle', 0.16);
  playTone(ctx, 1046.5, now + 0.27, 0.34, 'sine', 0.18);
}

export function playWrongSound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  // Gentle friendly low boop (never harsh or scary for kids)
  playTone(ctx, 310, now, 0.14, 'sine', 0.12);
  playTone(ctx, 250, now + 0.11, 0.2, 'sine', 0.12);
}

export function playVictorySound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99, 659.25, 1046.5];
  const delays = [0, 0.11, 0.22, 0.33, 0.46];
  const durs = [0.14, 0.14, 0.16, 0.14, 0.5];
  notes.forEach((freq, i) => {
    playTone(ctx, freq, now + delays[i], durs[i], i === 4 ? 'sine' : 'triangle', 0.16);
  });
}
