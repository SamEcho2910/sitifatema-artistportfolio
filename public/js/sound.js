/**
 * sound.js — Web Audio Brush Sound Effect
 * Generates a paintbrush-sweep sound via filtered white noise.
 * Lazy-initialises AudioContext on first user gesture.
 */

const STORAGE_KEY = 'sf_sound_enabled';

let audioContext = null;
let soundEnabled = localStorage.getItem(STORAGE_KEY) !== 'false'; // on by default

// ── Lazy AudioContext init ────────────────────────────────────────────────────

function getAudioContext() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }
  // Resume if suspended (autoplay policy)
  if (audioContext.state === 'suspended') {
    audioContext.resume();
  }
  return audioContext;
}

// ── White noise buffer ────────────────────────────────────────────────────────

function createNoiseBuffer(ctx, durationSeconds) {
  const sampleRate  = ctx.sampleRate;
  const frameCount  = Math.ceil(sampleRate * durationSeconds);
  const buffer      = ctx.createBuffer(1, frameCount, sampleRate);
  const channelData = buffer.getChannelData(0);
  for (let i = 0; i < frameCount; i++) {
    channelData[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

// ── Brush stroke sound ────────────────────────────────────────────────────────

export function playBrushStroke(options = {}) {
  if (!soundEnabled) return;

  const ctx          = getAudioContext();
  const duration     = options.duration ?? 1.2;
  const freqStart    = options.frequencyStart ?? 200;
  const freqEnd      = options.frequencyEnd ?? 2000;
  const maxGain      = options.gain ?? 0.18;
  const now          = ctx.currentTime;

  // Noise source
  const source       = ctx.createBufferSource();
  source.buffer      = createNoiseBuffer(ctx, duration + 0.5);

  // Bandpass filter — sweeps frequency over the duration
  const filter       = ctx.createBiquadFilter();
  filter.type        = 'bandpass';
  filter.Q.value     = 1.8;
  filter.frequency.setValueAtTime(freqStart, now);
  filter.frequency.exponentialRampToValueAtTime(freqEnd, now + duration);

  // High-shelf to soften harshness
  const shelf        = ctx.createBiquadFilter();
  shelf.type         = 'highshelf';
  shelf.frequency.value = 4000;
  shelf.gain.value   = -6;

  // Gain envelope: fade-in → sustain → fade-out
  const gainNode     = ctx.createGain();
  gainNode.gain.setValueAtTime(0, now);
  gainNode.gain.linearRampToValueAtTime(maxGain, now + 0.03);           // attack
  gainNode.gain.setValueAtTime(maxGain, now + duration - 0.15);         // sustain
  gainNode.gain.linearRampToValueAtTime(0, now + duration);             // release

  // Graph: source → filter → shelf → gain → output
  source.connect(filter);
  filter.connect(shelf);
  shelf.connect(gainNode);
  gainNode.connect(ctx.destination);

  source.start(now);
  source.stop(now + duration + 0.05);
}

// ── Hover paint sweep sound ──
export function playHoverSound() {
  playBrushStroke({
    duration: 0.16,
    frequencyStart: 600,
    frequencyEnd: 1500,
    gain: 0.05
  });
}

// ── Page Transition paint sweep sound ──
export function playPageTransitionSound() {
  playBrushStroke({
    duration: 0.3,
    frequencyStart: 200,
    frequencyEnd: 1200,
    gain: 0.15
  });
}

// ── Sound toggle ─────────────────────────────────────────────────────────────

export function toggleSound() {
  soundEnabled = !soundEnabled;
  localStorage.setItem(STORAGE_KEY, String(soundEnabled));

  const btn  = document.querySelector('[data-js-sound-toggle]');
  const icon = document.querySelector('[data-js-sound-icon]');

  if (btn)  btn.setAttribute('aria-pressed', String(soundEnabled));
  if (icon) icon.textContent = soundEnabled ? '🔊' : '🔇';

  return soundEnabled;
}

export function isSoundEnabled() {
  return soundEnabled;
}
