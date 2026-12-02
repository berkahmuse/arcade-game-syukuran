// All sound is synthesized with WebAudio — no audio files. A small
// pentatonic pluck for tile hits (pitch climbs with the combo), a low thud
// for the paddle, a bright arpeggio for power-ups, and a sad fall for a
// lost ball. Mute with M; the context starts on the first user gesture.
export function createAudio() {
  let ctx = null;
  let muted = false;
  // Slendro-ish pentatonic ladder for the tile pluck.
  const LADDER = [523.25, 587.33, 698.46, 783.99, 880.0, 1046.5, 1174.7, 1396.9];

  function ensure() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, seconds, type, gain, when = 0) {
    const c = ensure();
    if (!c || muted) return;
    const t = c.currentTime + when;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(t);
    osc.stop(t + seconds + 0.02);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted: () => muted,
    // Tile hit: pluck climbs the ladder with the combo.
    tile(combo) {
      const idx = Math.min(LADDER.length - 1, Math.max(0, combo - 1));
      tone(LADDER[idx], 0.16, 'triangle', 0.16);
      tone(LADDER[idx] * 2, 0.08, 'sine', 0.05);
    },
    paddle() {
      tone(180, 0.09, 'sine', 0.18);
    },
    wall() {
      tone(140, 0.05, 'sine', 0.08);
    },
    power() {
      [660, 880, 1320].forEach((f, i) => tone(f, 0.14, 'triangle', 0.12, i * 0.06));
    },
    launch() {
      tone(392, 0.12, 'triangle', 0.12);
      tone(523.25, 0.16, 'triangle', 0.1, 0.05);
    },
    waveClear() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.22, 'triangle', 0.13, i * 0.09));
    },
    lost() {
      tone(330, 0.3, 'sawtooth', 0.1);
      tone(220, 0.4, 'sawtooth', 0.1, 0.12);
    },
    over() {
      [392, 330, 262, 196].forEach((f, i) => tone(f, 0.35, 'triangle', 0.12, i * 0.16));
    },
  };
}
