import { read, write } from './state.js';

const options = { mute: false, music: false, musicVolume: 35, effectsVolume: 65, ...read('audio', {}) };
let context;
let interval;
let beats = 0;
let musicGain;
let effectsGain;
const lead = [67, 64, 62, 64, 67, 69, 72, 69, 65, 64, 60, 64, 62, 65, 67, 0];
const bass = [48, 48, 53, 55];
function initialize() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  if (!context) {
    context = new Audio();
    musicGain = context.createGain();
    effectsGain = context.createGain();
    musicGain.connect(context.destination);
    effectsGain.connect(context.destination);
  }
  context.resume().catch(() => {});
  volumes();
}
function volumes() {
  if (!context) return;
  musicGain.gain.value = options.mute ? 0 : options.musicVolume / 100;
  effectsGain.gain.value = options.mute ? 0 : options.effectsVolume / 100;
}
function note(midi, duration, amplitude, destination, delay = 0, wave = 'sine') {
  if (!context || context.state === 'closed') return;
  const start = context.currentTime + delay;
  const oscillator = context.createOscillator();
  const envelope = context.createGain();
  oscillator.type = wave;
  oscillator.frequency.value = 440 * 2 ** ((midi - 69) / 12);
  envelope.gain.setValueAtTime(.0001, start);
  envelope.gain.exponentialRampToValueAtTime(amplitude, start + .018);
  envelope.gain.exponentialRampToValueAtTime(.0001, start + duration);
  oscillator.connect(envelope).connect(destination);
  oscillator.start(start);
  oscillator.stop(start + duration);
  oscillator.addEventListener('ended', () => { oscillator.disconnect(); envelope.disconnect(); }, { once:true });
}
function tick() {
  const i = beats++ % lead.length;
  if (lead[i]) note(lead[i], .37, .085, musicGain, 0, 'triangle');
  if (i % 4 === 0) {
    note(bass[i / 4], .55, .11, musicGain);
    note(bass[i / 4] + 19, .32, .035, musicGain, .12);
  }
}
function manageMusic() {
  clearInterval(interval);
  if (!context || options.mute || !options.music || document.hidden) return;
  tick();
  interval = setInterval(tick, 315);
}
export function sound(kind) {
  if (options.mute) return;
  if (!context) { initialize(); manageMusic(); }
  const scale = { open:[52,60,67], hit:[77], miss:[45,41], win:[60,64,67,72], spin:[52,55,59,64] }[kind] ?? [64];
  scale.forEach((pitch, i) => note(pitch, .18, .09, effectsGain, i * .07, 'triangle'));
}
export function bindAudio() {
  for (const [id, key] of Object.entries({ mute:'mute', music:'music', 'music-volume':'musicVolume', 'effects-volume':'effectsVolume' })) {
    const input = document.getElementById(id);
    if (input.type === 'checkbox') input.checked = options[key];
    else input.value = options[key];
    input.addEventListener('input', () => {
      options[key] = input.type === 'checkbox' ? input.checked : Number(input.value);
      write('audio', options);
      const hadContext = Boolean(context);
      initialize();
      if (!hadContext || input.type === 'checkbox') manageMusic();
    });
  }
  document.addEventListener('visibilitychange', manageMusic);
  document.addEventListener('pointerdown', () => { initialize(); manageMusic(); }, { once:true });
  document.addEventListener('keydown', () => { if (!context) { initialize(); manageMusic(); } }, { once:true });
  window.addEventListener('pagehide', () => clearInterval(interval));
  window.addEventListener('pageshow', manageMusic);
}
