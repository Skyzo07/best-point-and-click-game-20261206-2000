// Greyhook Light — audio.js
// Sound, made and not shipped: tiny WebAudio blips, no files, no network.
// Everything is behind a user gesture (a click), so autoplay rules never
// bite. M is mute; the speaker button top-right toggles it too.
export function makeAudio() {
  return { ctx: null, muted: false };
}

function ensure(audio) {
  if (!audio.ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      audio.ctx = new AC();
    } catch {
      audio.ctx = null;
    }
  }
  if (audio.ctx && audio.ctx.state === 'suspended') audio.ctx.resume();
  return audio.ctx;
}

function blip(audio, freq, dur, type, gain) {
  if (audio.muted) return;
  const ac = ensure(audio);
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type || 'sine';
  osc.frequency.value = freq;
  g.gain.setValueAtTime(gain || 0.06, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  osc.connect(g);
  g.connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

export const sfx = {
  click(audio) { blip(audio, 660, 0.07, 'triangle', 0.04); },
  pickup(audio) { blip(audio, 520, 0.09, 'sine', 0.06); blip(audio, 780, 0.12, 'sine', 0.05); },
  use(audio) { blip(audio, 440, 0.1, 'triangle', 0.05); blip(audio, 660, 0.14, 'triangle', 0.05); },
  talk(audio) { blip(audio, 330, 0.12, 'sine', 0.04); },
  bell(audio) {
    blip(audio, 392, 0.5, 'sine', 0.08);
    blip(audio, 587, 0.6, 'sine', 0.05);
  },
  crank(audio) { blip(audio, 220, 0.08, 'square', 0.03); },
  success(audio) {
    blip(audio, 523, 0.12, 'sine', 0.06);
    setTimeout(() => blip(audio, 659, 0.12, 'sine', 0.06), 110);
    setTimeout(() => blip(audio, 784, 0.22, 'sine', 0.06), 220);
  },
  fail(audio) { blip(audio, 180, 0.2, 'sawtooth', 0.03); },
};
