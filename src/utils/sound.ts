class SoundFX {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  public playTone(
    freq: number,
    duration = 0.09,
    type: OscillatorType = 'triangle',
    volume = 0.1,
    slideToFreq?: number
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideToFreq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideToFreq), now + duration);
      }
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
    } catch {
      // Ignore audio failures
    }
  }

  public playLasso(): void {
    this.playTone(320, 0.12, 'sawtooth', 0.08, 620);
  }

  public playHit(): void {
    this.playTone(170, 0.11, 'square', 0.11, 75);
  }

  public playPickup(): void {
    this.playTone(523, 0.08, 'triangle', 0.1, 784);
  }

  public playJump(): void {
    this.playTone(240, 0.1, 'square', 0.07, 440);
  }

  public playVictory(): void {
    const notes = [392, 493.88, 587.33, 783.99];
    notes.forEach((note, idx) => {
      setTimeout(() => this.playTone(note, 0.14, 'triangle', 0.11), idx * 95);
    });
  }

  public playDefeat(): void {
    const notes = [320, 260, 195];
    notes.forEach((note, idx) => {
      setTimeout(() => this.playTone(note, 0.18, 'sawtooth', 0.09), idx * 120);
    });
  }

  public playShagai(): void {
    this.playTone(480, 0.05, 'triangle', 0.08, 280);
    setTimeout(() => this.playTone(620, 0.05, 'triangle', 0.06, 360), 65);
  }
}

export const soundFX = new SoundFX();
