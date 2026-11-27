// audio.js — all sound is WebAudio beeps and chirps, no audio files.
export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        ctx = new AC();
      } catch (err) {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, ac.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
    gain.gain.setValueAtTime(vol || 0.12, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + dur);
  }

  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    get muted() { return muted; },
    gobble() {
      // A cheerful two-note turkey gobble.
      tone(520, 0.09, 'square', 0.08, 340);
      setTimeout(() => tone(660, 0.12, 'square', 0.08, 420), 90);
    },
    pickup() { tone(880, 0.1, 'sine', 0.12, 1320); },
    jump() { tone(300, 0.16, 'sine', 0.1, 620); },
    spotted() {
      tone(180, 0.25, 'sawtooth', 0.14, 520);
      setTimeout(() => tone(180, 0.2, 'sawtooth', 0.12, 480), 140);
    },
    hurt() { tone(220, 0.3, 'sawtooth', 0.16, 90); },
    caught() {
      tone(392, 0.18, 'triangle', 0.14);
      setTimeout(() => tone(311, 0.18, 'triangle', 0.14), 170);
      setTimeout(() => tone(233, 0.4, 'triangle', 0.14), 340);
    },
    escaped() {
      [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.13), i * 130));
    },
    sizzle() { tone(1400, 0.12, 'sawtooth', 0.03, 900); },
  };
}
