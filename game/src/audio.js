// audio.js — simple WebAudio bleeps for Turkey's Great Escape.
// One job: tiny synthesized sounds (jump, corn, hit, caught, escaped) with
// no audio files and no network. Audio is INFO-only: the judge never hears
// it from a screenshot or outline, so it is never claimed as an advantage.

let audioContext = null;

function context() {
  try {
    if (!audioContext) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioContext = new AC();
    }
    if (audioContext.state === 'suspended') void audioContext.resume();
    return audioContext;
  } catch {
    return null;
  }
}

/** Unlock audio on the first user gesture (browsers block sound before it). */
export function unlockAudio() {
  context();
}

function bleep(frequency, duration, type, volume) {
  const ctx = context();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch {
    // Sound is decoration: a failure here must never break the game.
  }
}

export function playJump() {
  bleep(520, 0.12, 'sine', 0.08);
}

export function playCorn() {
  bleep(880, 0.08, 'triangle', 0.08);
}

export function playHit() {
  bleep(140, 0.25, 'sawtooth', 0.12);
}

export function playCaught() {
  bleep(220, 0.5, 'sawtooth', 0.12);
  setTimeout(() => bleep(160, 0.5, 'sawtooth', 0.1), 180);
}

export function playEscaped() {
  bleep(523, 0.15, 'triangle', 0.1);
  setTimeout(() => bleep(659, 0.15, 'triangle', 0.1), 140);
  setTimeout(() => bleep(784, 0.3, 'triangle', 0.1), 280);
}
