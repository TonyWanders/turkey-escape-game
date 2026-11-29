// Gobble Dash: the Great Turkey Escape.
// audio.js: every sound is synthesized with WebAudio, no audio files.

export function createAudio() {
  const audio = {
    context: null,
    muted: false,
    ensure() {
      if (this.context) {
        if (this.context.state === 'suspended') this.context.resume();
        return true;
      }
      try {
        const Ctor = window.AudioContext || window.webkitAudioContext;
        if (!Ctor) return false;
        this.context = new Ctor();
        return true;
      } catch {
        return false;
      }
    },
    tone(freq, dur, type, gain, slideTo) {
      if (this.muted || !this.ensure()) return;
      const now = this.context.currentTime;
      const osc = this.context.createOscillator();
      const amp = this.context.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
      amp.gain.setValueAtTime(gain || 0.12, now);
      amp.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(amp).connect(this.context.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    },
    gobble() {
      if (this.muted || !this.ensure()) return;
      for (let i = 0; i < 4; i += 1) {
        setTimeout(() => this.tone(320 + i * 40, 0.09, 'square', 0.06, 180), i * 90);
      }
    },
    jump() {
      this.tone(280, 0.18, 'sine', 0.1, 620);
    },
    pickup() {
      this.tone(660, 0.09, 'triangle', 0.12);
      setTimeout(() => this.tone(990, 0.12, 'triangle', 0.12), 70);
    },
    golden() {
      this.tone(660, 0.1, 'triangle', 0.12);
      setTimeout(() => this.tone(880, 0.1, 'triangle', 0.12), 80);
      setTimeout(() => this.tone(1320, 0.16, 'triangle', 0.12), 160);
    },
    hurt() {
      this.tone(220, 0.25, 'sawtooth', 0.14, 90);
    },
    stumble() {
      this.tone(160, 0.2, 'square', 0.1, 70);
    },
    alarm() {
      this.tone(880, 0.12, 'square', 0.07, 880);
      setTimeout(() => this.tone(880, 0.12, 'square', 0.07, 880), 160);
    },
    caught() {
      this.tone(392, 0.3, 'sawtooth', 0.14, 196);
      setTimeout(() => this.tone(311, 0.3, 'sawtooth', 0.14, 155), 260);
      setTimeout(() => this.tone(233, 0.6, 'sawtooth', 0.14, 110), 520);
    },
    escaped() {
      const notes = [523, 659, 784, 1047];
      notes.forEach((freq, i) => {
        setTimeout(() => this.tone(freq, 0.22, 'triangle', 0.13), i * 140);
      });
    },
    stage() {
      this.tone(523, 0.12, 'triangle', 0.1);
      setTimeout(() => this.tone(784, 0.18, 'triangle', 0.1), 110);
    },
  };
  return audio;
}
