import type { SoundChoice } from '../types';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType,
  gainPeak: number
): void {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playNotificationSound(choice: SoundChoice): void {
  if (choice === 'none') return;
  const ctx = getAudioContext();
  if (!ctx) return;

  switch (choice) {
    case 'chime':
      playTone(ctx, 523.25, 0, 0.35, 'sine', 0.14);
      playTone(ctx, 659.25, 0.11, 0.4, 'sine', 0.13);
      playTone(ctx, 783.99, 0.22, 0.55, 'sine', 0.12);
      break;
    case 'bell':
      playTone(ctx, 880, 0, 0.65, 'triangle', 0.16);
      playTone(ctx, 1318.5, 0, 0.38, 'sine', 0.08);
      playTone(ctx, 880, 0.45, 0.55, 'triangle', 0.1);
      break;
    case 'pulse':
      playTone(ctx, 587.33, 0, 0.16, 'sine', 0.16);
      playTone(ctx, 587.33, 0.22, 0.16, 'sine', 0.16);
      playTone(ctx, 880, 0.44, 0.28, 'sine', 0.14);
      break;
    case 'soft':
      playTone(ctx, 440, 0, 0.55, 'sine', 0.09);
      playTone(ctx, 554.37, 0.18, 0.65, 'sine', 0.08);
      break;
    default:
      break;
  }
}
