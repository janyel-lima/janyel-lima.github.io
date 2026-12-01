// ============================================================================
// MOTOR DE ÁUDIO PROCEDURAL (WEB AUDIO API) — DESAFIO AO RECRUTADOR (ETAPA 4)
// 100% sintetizado em tempo real (zero arquivos externos, zero dependências).
// Estética: SNES/PS1 Final Fantasy + Synth Corporativo-Arcano.
// ============================================================================

import { reactive, readonly } from 'vue';

export type BgmTrackId =
  | 'title'
  | 'office'
  | 'boss_p1'
  | 'boss_p2'
  | 'victory'
  | 'gameover';

export interface BgmTrackMeta {
  id: BgmTrackId;
  title: string;
  subtitle: string;
  bpm: number;
}

export const BGM_TRACK_META: Record<BgmTrackId, BgmTrackMeta> = {
  title: {
    id: 'title',
    title: 'Prelúdio da Orion',
    subtitle: 'Menu · Dó Menor Cristalino',
    bpm: 84,
  },
  office: {
    id: 'office',
    title: 'Orion Corp Lo-Fi',
    subtitle: 'Escritório · Synth Corporativo',
    bpm: 96,
  },
  boss_p1: {
    id: 'boss_p1',
    title: 'Entrevista Final',
    subtitle: 'Combate · Fase 1',
    bpm: 138,
  },
  boss_p2: {
    id: 'boss_p2',
    title: 'Pressão Máxima',
    subtitle: 'Combate · Fase 2 (+18% BPM)',
    bpm: Math.round(138 * 1.18), // 163 BPM
  },
  victory: {
    id: 'victory',
    title: 'Fanfarra do Dossiê',
    subtitle: 'Vitória · Contratação',
    bpm: 128,
  },
  gameover: {
    id: 'gameover',
    title: 'Reavaliação',
    subtitle: 'Derrota · Acorde Final',
    bpm: 72,
  },
};

export interface VoiceProfile {
  waveform: OscillatorType;
  baseFreq: number;
  variance: number;
  duration: number;
  filterFreq?: number;
  glideSemitones?: number;
  echo?: boolean;
}

export const VOICE_PROFILES: Record<string, VoiceProfile> = {
  boss: {
    waveform: 'triangle',
    baseFreq: 162,
    variance: 18,
    duration: 0.055,
    filterFreq: 1100,
  },
  kael: {
    waveform: 'triangle',
    baseFreq: 245,
    variance: 26,
    duration: 0.048,
    filterFreq: 1700,
  },
  henrique: {
    waveform: 'triangle',
    baseFreq: 205,
    variance: 20,
    duration: 0.05,
    filterFreq: 1350,
  },
  valdir: {
    waveform: 'sawtooth',
    baseFreq: 132,
    variance: 14,
    duration: 0.058,
    filterFreq: 680,
  },
  helena: {
    waveform: 'sine',
    baseFreq: 350,
    variance: 30,
    duration: 0.045,
  },
  bia: {
    waveform: 'triangle',
    baseFreq: 440,
    variance: 46,
    duration: 0.042,
    filterFreq: 2400,
  },
  cida: {
    waveform: 'sine',
    baseFreq: 305,
    variance: 24,
    duration: 0.052,
  },
  khajiit: {
    waveform: 'sawtooth',
    baseFreq: 275,
    variance: 32,
    duration: 0.058,
    filterFreq: 1450,
    glideSemitones: 3.5,
  },
  espectro: {
    waveform: 'sine',
    baseFreq: 390,
    variance: 22,
    duration: 0.075,
    echo: true,
  },
  fantasma: {
    waveform: 'sine',
    baseFreq: 390,
    variance: 22,
    duration: 0.075,
    echo: true,
  },
  player: {
    waveform: 'triangle',
    baseFreq: 290,
    variance: 24,
    duration: 0.044,
    filterFreq: 1800,
  },
  system: {
    waveform: 'square',
    baseFreq: 520,
    variance: 12,
    duration: 0.028,
    filterFreq: 2000,
  },
};

export interface AudioPrefs {
  muted: boolean;
  masterVolume: number; // 0..1
  bgmVolume: number; // 0..1
  sfxVolume: number; // 0..1
}

export const AUDIO_STORAGE_KEY = 'orion-corp-rpg-audio-v1';

export function clampVolume(v: number): number {
  if (!Number.isFinite(v)) return 0.7;
  return Math.max(0, Math.min(1, Math.round(v * 100) / 100));
}

export function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function loadAudioPrefs(): AudioPrefs {
  const defaults: AudioPrefs = {
    muted: false,
    masterVolume: 0.85,
    bgmVolume: 0.55,
    sfxVolume: 0.75,
  };
  if (typeof window === 'undefined') return defaults;
  try {
    const raw = localStorage.getItem(AUDIO_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<AudioPrefs>;
    return {
      muted: Boolean(parsed.muted),
      masterVolume:
        typeof parsed.masterVolume === 'number'
          ? clampVolume(parsed.masterVolume)
          : defaults.masterVolume,
      bgmVolume:
        typeof parsed.bgmVolume === 'number'
          ? clampVolume(parsed.bgmVolume)
          : defaults.bgmVolume,
      sfxVolume:
        typeof parsed.sfxVolume === 'number'
          ? clampVolume(parsed.sfxVolume)
          : defaults.sfxVolume,
    };
  } catch {
    return defaults;
  }
}

function persistAudioPrefs(prefs: AudioPrefs) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(AUDIO_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignora quota/privacy errors
  }
}

// ============================================================================
// TABELAS DE PADRÕES MUSICAIS PROCEDURAIS (MIDI NOTES)
// ============================================================================

// Title: Prelúdio em Dó menor (C minor arpeggio + pad)
const TITLE_ARP_NOTES = [
  60, 63, 67, 72, 70, 67, 63, 60,
  56, 60, 63, 68, 67, 63, 60, 56,
  58, 62, 65, 70, 67, 65, 62, 58,
  55, 59, 62, 67, 71, 67, 62, 59,
];
const TITLE_PAD_ROOTS = [48, 44, 46, 43]; // Cm -> Ab -> Bb -> G

// Office: Lo-Fi Synth Corporativo-Arcano (Fmaj7 -> Em7 -> Dm7 -> Cmaj7)
const OFFICE_CHORDS: number[][] = [
  [53, 57, 60, 64], // Fmaj7
  [52, 55, 59, 62], // Em7
  [50, 53, 57, 60], // Dm7
  [48, 52, 55, 59], // Cmaj7
];
const OFFICE_BASS_PATTERN = [
  41, 0, 41, 45, 40, 0, 40, 43,
  38, 0, 38, 41, 36, 0, 36, 43,
];
const OFFICE_MELODY: number[] = [
  0, 72, 0, 69, 67, 0, 64, 0,
  0, 67, 69, 0, 71, 0, 67, 0,
  0, 69, 0, 65, 64, 0, 60, 0,
  62, 0, 64, 0, 67, 0, 0, 0,
];

// Boss Phase 1 & 2: Batalha JRPG em Ré menor (Dm -> Bb -> C -> A7)
const BOSS_BASS = [
  38, 38, 50, 38, 38, 38, 45, 38,
  34, 34, 46, 34, 36, 36, 48, 36,
  38, 38, 50, 38, 41, 41, 53, 41,
  36, 36, 48, 36, 33, 33, 45, 37,
];
const BOSS_LEAD = [
  62, 0, 65, 69, 70, 0, 69, 65,
  62, 64, 65, 0, 67, 0, 64, 0,
  62, 0, 69, 72, 74, 0, 72, 69,
  70, 0, 69, 67, 69, 0, 61, 0,
];
const BOSS_P2_SHIMMER = [
  74, 77, 81, 77, 74, 77, 81, 86,
  70, 74, 77, 74, 72, 76, 79, 84,
];

// Victory: Fanfarra inicial (16 steps) + loop celebratório (16 steps)
const VICTORY_STINGER = [
  60, 60, 60, 64, 0, 67, 0, 72,
  0, 71, 72, 74, 76, 0, 79, 0,
];
const VICTORY_LOOP_MELODY = [
  72, 0, 76, 79, 76, 0, 72, 0,
  69, 0, 72, 76, 74, 0, 71, 0,
];
const VICTORY_LOOP_BASS = [
  48, 0, 55, 0, 48, 0, 55, 0,
  45, 0, 52, 0, 43, 0, 50, 0,
];

// Gameover: Acorde descendente melancólico (toca 1 vez e sustenta)
const GAMEOVER_CHORDS: number[][] = [
  [57, 60, 64], // Am
  [55, 59, 62], // G
  [53, 57, 60], // F
  [52, 55, 59], // Em
  [48, 52, 55], // C baixo suave
];

// ============================================================================
// CLASSE SINGLETON DO MOTOR DE ÁUDIO PROCEDURAL
// ============================================================================
class ProceduralSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bgmGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private schedulerTimer: ReturnType<typeof setInterval> | null = null;
  private nextNoteTime = 0;
  private currentStep = 0;
  private victoryStingerDone = false;
  private gameoverPlayed = false;
  private unlocked = false;
  private hasUserGesture = false;
  private unlockListenersBound = false;
  private pausedTrack: BgmTrackId | null = null;
  private lastVoiceAt = 0;
  private lastHoverAt = 0;
  private lastFootstepAt = 0;

  public readonly state = reactive<{
    muted: boolean;
    masterVolume: number;
    bgmVolume: number;
    sfxVolume: number;
    currentTrack: BgmTrackId | null;
    isPlaying: boolean;
    isUnlocked: boolean;
  }>({
    ...loadAudioPrefs(),
    currentTrack: null,
    isPlaying: false,
    isUnlocked: false,
  });

  constructor() {
    this.bindAutoUnlock();
  }

  public bindAutoUnlock() {
    if (typeof window === 'undefined' || this.unlockListenersBound) return;
    this.unlockListenersBound = true;

    const unlock = () => {
      this.hasUserGesture = true;
      this.ensureContext();
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume().then(() => {
          this.unlocked = true;
          this.state.isUnlocked = true;
          this.applyGainLevels();
          if (this.state.currentTrack && this.state.isPlaying && !this.schedulerTimer && !this.pausedTrack) {
            this.startSequencer();
          }
        });
      } else if (this.ctx && this.ctx.state === 'running') {
        this.unlocked = true;
        this.state.isUnlocked = true;
        if (this.state.currentTrack && this.state.isPlaying && !this.schedulerTimer && !this.pausedTrack) {
          this.startSequencer();
        }
      }
    };

    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    try {
      const ctx = new AudioCtx();
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -16;
      compressor.knee.value = 18;
      compressor.ratio.value = 6;
      compressor.attack.value = 0.005;
      compressor.release.value = 0.14;

      const masterGain = ctx.createGain();
      const bgmGain = ctx.createGain();
      const sfxGain = ctx.createGain();

      bgmGain.connect(masterGain);
      sfxGain.connect(masterGain);
      masterGain.connect(compressor);
      compressor.connect(ctx.destination);

      this.ctx = ctx;
      this.compressor = compressor;
      this.masterGain = masterGain;
      this.bgmGain = bgmGain;
      this.sfxGain = sfxGain;
      this.noiseBuffer = this.createNoiseBuffer(ctx);

      this.applyGainLevels();
      if (ctx.state === 'running') {
        this.unlocked = true;
        this.state.isUnlocked = true;
      }
      return ctx;
    } catch {
      return null;
    }
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = ctx.sampleRate * 1.5;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  private applyGainLevels(rampSeconds = 0.04) {
    if (!this.ctx || !this.masterGain || !this.bgmGain || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    const masterTarget = this.state.muted ? 0.0001 : Math.max(0.0001, this.state.masterVolume);
    const bgmTarget = Math.max(0.0001, this.state.bgmVolume * 0.42);
    const sfxTarget = Math.max(0.0001, this.state.sfxVolume * 0.72);

    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(masterTarget, now, rampSeconds);

    this.bgmGain.gain.cancelScheduledValues(now);
    this.bgmGain.gain.setTargetAtTime(bgmTarget, now, rampSeconds);

    this.sfxGain.gain.cancelScheduledValues(now);
    this.sfxGain.gain.setTargetAtTime(sfxTarget, now, rampSeconds);
  }

  private savePrefs() {
    persistAudioPrefs({
      muted: this.state.muted,
      masterVolume: this.state.masterVolume,
      bgmVolume: this.state.bgmVolume,
      sfxVolume: this.state.sfxVolume,
    });
  }

  // --------------------------------------------------------------------------
  // CONTROLES DE VOLUME & MUTE
  // --------------------------------------------------------------------------
  public setMuted(muted: boolean) {
    this.state.muted = muted;
    this.savePrefs();
    this.applyGainLevels(0.03);
  }

  public toggleMute(): boolean {
    this.setMuted(!this.state.muted);
    return this.state.muted;
  }

  public setMasterVolume(val: number) {
    this.state.masterVolume = clampVolume(val);
    if (this.state.masterVolume > 0 && this.state.muted) {
      this.state.muted = false;
    }
    this.savePrefs();
    this.applyGainLevels();
  }

  public setBgmVolume(val: number) {
    this.state.bgmVolume = clampVolume(val);
    this.savePrefs();
    this.applyGainLevels();
  }

  public setSfxVolume(val: number) {
    this.state.sfxVolume = clampVolume(val);
    this.savePrefs();
    this.applyGainLevels();
  }

  // --------------------------------------------------------------------------
  // SEQUENCIADOR BGM COM CROSSFADE SUAVE
  // --------------------------------------------------------------------------
  public playBgm(track: BgmTrackId) {
    if (this.state.currentTrack === track && this.schedulerTimer && !this.pausedTrack) {
      return;
    }
    this.pausedTrack = null;
    this.state.currentTrack = track;
    this.state.isPlaying = true;
    this.currentStep = 0;
    this.victoryStingerDone = false;
    this.gameoverPlayed = false;

    if (!this.hasUserGesture && !this.ctx) {
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.bgmGain) return;

    // Crossfade suave no barramento BGM
    const now = ctx.currentTime;
    this.bgmGain.gain.cancelScheduledValues(now);
    this.bgmGain.gain.setTargetAtTime(0.0001, now, 0.08);
    setTimeout(() => {
      if (this.state.currentTrack !== track) return;
      this.stopSequencerOnly();
      this.startSequencer();
      this.applyGainLevels(0.22);
    }, 140);
  }

  public pauseBgm() {
    if (this.state.currentTrack) {
      this.pausedTrack = this.state.currentTrack;
    }
    this.state.isPlaying = false;
    if (this.ctx && this.bgmGain) {
      const now = this.ctx.currentTime;
      this.bgmGain.gain.cancelScheduledValues(now);
      this.bgmGain.gain.setTargetAtTime(0.0001, now, 0.12);
    }
    this.stopSequencerOnly();
  }

  public resumeBgm() {
    const track = this.pausedTrack ?? this.state.currentTrack;
    if (!track) return;
    this.pausedTrack = null;
    this.state.currentTrack = track;
    this.state.isPlaying = true;
    this.ensureContext();
    if (!this.schedulerTimer) {
      this.startSequencer();
    }
    this.applyGainLevels(0.18);
  }

  public stopBgm() {
    this.pausedTrack = null;
    this.state.currentTrack = null;
    this.state.isPlaying = false;
    this.stopSequencerOnly();
  }

  private stopSequencerOnly() {
    if (this.schedulerTimer) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
  }

  private startSequencer() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.stopSequencerOnly();
    this.nextNoteTime = ctx.currentTime + 0.05;

    const lookaheadSec = 0.12;
    this.schedulerTimer = setInterval(() => {
      if (!this.ctx || !this.state.currentTrack || this.ctx.state !== 'running') return;
      while (this.nextNoteTime < this.ctx.currentTime + lookaheadSec) {
        this.scheduleBgmStep(this.state.currentTrack, this.currentStep, this.nextNoteTime);
        const bpm = BGM_TRACK_META[this.state.currentTrack].bpm;
        const stepDuration = 60 / bpm / 2; // colcheias (eighth notes)
        this.nextNoteTime += stepDuration;
        this.currentStep += 1;
      }
    }, 35);
  }

  private scheduleBgmStep(track: BgmTrackId, step: number, time: number) {
    if (!this.ctx || !this.bgmGain) return;

    if (track === 'title') {
      const arpNote = TITLE_ARP_NOTES[step % TITLE_ARP_NOTES.length];
      this.playBgmTone(midiToFreq(arpNote), time, 0.42, 'sine', 0.16, 2600);
      this.playBgmTone(midiToFreq(arpNote + 12), time + 0.008, 0.25, 'triangle', 0.05, 3400);

      if (step % 8 === 0) {
        const root = TITLE_PAD_ROOTS[Math.floor(step / 8) % TITLE_PAD_ROOTS.length];
        this.playBgmTone(midiToFreq(root), time, 2.5, 'triangle', 0.14, 700);
        this.playBgmTone(midiToFreq(root + 7), time, 2.4, 'sine', 0.09, 900);
      }
      return;
    }

    if (track === 'office') {
      const idx16 = step % 16;
      const idx32 = step % 32;
      // Acorde suave de piano elétrico a cada 8 steps
      if (idx32 % 8 === 0) {
        const chord = OFFICE_CHORDS[Math.floor(idx32 / 8) % OFFICE_CHORDS.length];
        for (const n of chord) {
          this.playBgmTone(midiToFreq(n), time, 1.45, 'triangle', 0.065, 1400);
        }
      }
      // Baixo elétrico suave
      const bass = OFFICE_BASS_PATTERN[idx16];
      if (bass > 0) {
        this.playBgmTone(midiToFreq(bass), time, 0.28, 'sine', 0.18, 420);
      }
      // Melodia Lo-Fi leve
      const mel = OFFICE_MELODY[idx32];
      if (mel > 0) {
        this.playBgmTone(midiToFreq(mel), time, 0.34, 'sine', 0.09, 2200);
      }
      // Chimbal sutil em noise filtrado
      if (idx16 % 2 === 1) {
        this.playBgmHiHat(time, idx16 % 4 === 3 ? 0.045 : 0.024);
      }
      if (idx16 % 8 === 0) {
        this.playBgmKick(time, 0.12);
      }
      return;
    }

    if (track === 'boss_p1' || track === 'boss_p2') {
      const idx32 = step % 32;
      const idx16 = step % 16;
      const bass = BOSS_BASS[idx32];
      this.playBgmTone(midiToFreq(bass), time, 0.19, 'sawtooth', 0.14, 520);

      const lead = BOSS_LEAD[idx32];
      if (lead > 0) {
        this.playBgmTone(midiToFreq(lead), time, 0.26, 'square', 0.09, 2100, true);
      }

      // Percussão sintetizada JRPG
      if (idx16 % 4 === 0 || idx16 === 10) {
        this.playBgmKick(time, 0.2);
      }
      if (idx16 === 4 || idx16 === 12) {
        this.playBgmSnare(time, 0.12);
      }
      if (idx16 % 2 === 1) {
        this.playBgmHiHat(time, 0.035);
      }

      // Fase 2 (< 30% HP): camada de arpejo rápido agudo
      if (track === 'boss_p2') {
        const arp = BOSS_P2_SHIMMER[idx16];
        this.playBgmTone(midiToFreq(arp), time, 0.14, 'triangle', 0.085, 3600);
      }
      return;
    }

    if (track === 'victory') {
      if (!this.victoryStingerDone) {
        const note = VICTORY_STINGER[step];
        if (note && note > 0) {
          this.playBgmTone(midiToFreq(note), time, 0.3, 'square', 0.11, 2400);
          this.playBgmTone(midiToFreq(note - 12), time, 0.3, 'triangle', 0.11, 1400);
        }
        if (step >= VICTORY_STINGER.length - 1) {
          this.victoryStingerDone = true;
          this.currentStep = -1;
        }
        return;
      }

      const idx16 = step % 16;
      const mel = VICTORY_LOOP_MELODY[idx16];
      const bass = VICTORY_LOOP_BASS[idx16];
      if (mel > 0) {
        this.playBgmTone(midiToFreq(mel), time, 0.34, 'triangle', 0.11, 2600);
      }
      if (bass > 0) {
        this.playBgmTone(midiToFreq(bass), time, 0.38, 'sine', 0.13, 600);
      }
      return;
    }

    if (track === 'gameover') {
      if (this.gameoverPlayed) return;
      if (step % 4 === 0) {
        const chordIdx = Math.floor(step / 4);
        if (chordIdx < GAMEOVER_CHORDS.length) {
          const chord = GAMEOVER_CHORDS[chordIdx];
          for (const n of chord) {
            this.playBgmTone(midiToFreq(n), time, 1.5, 'triangle', 0.095, 1100);
          }
        } else {
          this.gameoverPlayed = true;
        }
      }
    }
  }

  private playBgmTone(
    freq: number,
    time: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    cutoffFreq = 2000,
    vibrato = false,
  ) {
    if (!this.ctx || !this.bgmGain) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, time);

    let lfo: OscillatorNode | null = null;
    let lfoGain: GainNode | null = null;
    if (vibrato) {
      lfo = this.ctx.createOscillator();
      lfoGain = this.ctx.createGain();
      lfo.frequency.setValueAtTime(5.5, time);
      lfoGain.gain.setValueAtTime(3.2, time);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfo.start(time);
      lfo.stop(time + duration + 0.02);
    }

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoffFreq, time);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(volume, time + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.bgmGain);

    osc.start(time);
    osc.stop(time + duration + 0.03);
    osc.onended = () => {
      osc.disconnect();
      filter.disconnect();
      gain.disconnect();
      lfo?.disconnect();
      lfoGain?.disconnect();
    };
  }

  private playBgmKick(time: number, volume: number) {
    if (!this.ctx || !this.bgmGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(130, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.11);

    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.13);

    osc.connect(gain);
    gain.connect(this.bgmGain);
    osc.start(time);
    osc.stop(time + 0.14);
    osc.onended = () => {
      osc.disconnect();
      gain.disconnect();
    };
  }

  private playBgmSnare(time: number, volume: number) {
    if (!this.ctx || !this.bgmGain || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1750, time);
    filter.Q.value = 1.2;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.1);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.bgmGain);
    src.start(time);
    src.stop(time + 0.11);
    src.onended = () => {
      src.disconnect();
      filter.disconnect();
      gain.disconnect();
    };
  }

  private playBgmHiHat(time: number, volume: number) {
    if (!this.ctx || !this.bgmGain || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(6500, time);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.045);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.bgmGain);
    src.start(time);
    src.stop(time + 0.055);
    src.onended = () => {
      src.disconnect();
      filter.disconnect();
      gain.disconnect();
    };
  }

  // --------------------------------------------------------------------------
  // HELPERS DE SÍNTESE SFX (LIMPEZA AUTOMÁTICA DE NÓS)
  // --------------------------------------------------------------------------
  private triggerSfxOsc(opts: {
    type: OscillatorType;
    freqStart: number;
    freqEnd?: number;
    duration: number;
    volume: number;
    delay?: number;
    filterFreq?: number;
    filterType?: BiquadFilterType;
  }) {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.state.muted) return;
    const now = ctx.currentTime + (opts.delay ?? 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = opts.type;
    osc.frequency.setValueAtTime(Math.max(20, opts.freqStart), now);
    if (opts.freqEnd !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, opts.freqEnd),
        now + opts.duration,
      );
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(opts.volume, now + Math.min(0.012, opts.duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + opts.duration);

    let filter: BiquadFilterNode | null = null;
    if (opts.filterFreq) {
      filter = ctx.createBiquadFilter();
      filter.type = opts.filterType ?? 'lowpass';
      filter.frequency.setValueAtTime(opts.filterFreq, now);
      osc.connect(filter);
      filter.connect(gain);
    } else {
      osc.connect(gain);
    }

    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + opts.duration + 0.025);
    osc.onended = () => {
      osc.disconnect();
      filter?.disconnect();
      gain.disconnect();
    };
  }

  private triggerSfxNoise(opts: {
    duration: number;
    volume: number;
    delay?: number;
    filterType: BiquadFilterType;
    freqStart: number;
    freqEnd?: number;
    q?: number;
  }) {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || !this.noiseBuffer || this.state.muted) return;
    const now = ctx.currentTime + (opts.delay ?? 0);

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = opts.filterType;
    filter.frequency.setValueAtTime(opts.freqStart, now);
    if (opts.freqEnd !== undefined) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, opts.freqEnd), now + opts.duration);
    }
    if (opts.q !== undefined) {
      filter.Q.value = opts.q;
    }

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(opts.volume, now + Math.min(0.01, opts.duration * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + opts.duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    src.start(now);
    src.stop(now + opts.duration + 0.02);
    src.onended = () => {
      src.disconnect();
      filter.disconnect();
      gain.disconnect();
    };
  }

  // --------------------------------------------------------------------------
  // SFX — UI & NAVEGAÇÃO
  // --------------------------------------------------------------------------
  public uiHover() {
    const now = performance.now();
    if (now - this.lastHoverAt < 55) return;
    this.lastHoverAt = now;
    this.triggerSfxOsc({
      type: 'sine',
      freqStart: 760,
      freqEnd: 880,
      duration: 0.04,
      volume: 0.08,
    });
  }

  public uiConfirm() {
    this.triggerSfxOsc({ type: 'triangle', freqStart: 660, freqEnd: 880, duration: 0.07, volume: 0.18 });
    this.triggerSfxOsc({
      type: 'sine',
      freqStart: 990,
      freqEnd: 1320,
      duration: 0.11,
      volume: 0.14,
      delay: 0.045,
    });
  }

  public uiCancel() {
    this.triggerSfxOsc({ type: 'triangle', freqStart: 420, freqEnd: 240, duration: 0.095, volume: 0.16 });
  }

  public saveGame() {
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((f, idx) => {
      this.triggerSfxOsc({
        type: 'triangle',
        freqStart: f,
        duration: 0.28,
        volume: 0.14,
        delay: idx * 0.055,
      });
    });
  }

  public shopBuy() {
    // Tilintar metálico de moedas G
    this.triggerSfxOsc({ type: 'sine', freqStart: 1318, freqEnd: 1396, duration: 0.075, volume: 0.18 });
    this.triggerSfxOsc({
      type: 'sine',
      freqStart: 1760,
      freqEnd: 2093,
      duration: 0.16,
      volume: 0.16,
      delay: 0.06,
    });
  }

  // --------------------------------------------------------------------------
  // SFX — EXPLORAÇÃO NO MAPA
  // --------------------------------------------------------------------------
  public footstep() {
    const now = performance.now();
    if (now - this.lastFootstepAt < 180) return;
    this.lastFootstepAt = now;
    const pitchJitter = 0.88 + Math.random() * 0.26;
    this.triggerSfxNoise({
      duration: 0.045,
      volume: 0.09,
      filterType: 'bandpass',
      freqStart: 750 * pitchJitter,
      freqEnd: 420 * pitchJitter,
      q: 2.2,
    });
  }

  public doorLocked() {
    // Buzzer grave duplo + clique metálico
    this.triggerSfxOsc({ type: 'sawtooth', freqStart: 120, freqEnd: 95, duration: 0.09, volume: 0.18, filterFreq: 480 });
    this.triggerSfxOsc({
      type: 'sawtooth',
      freqStart: 112,
      freqEnd: 85,
      duration: 0.12,
      volume: 0.18,
      delay: 0.11,
      filterFreq: 460,
    });
    this.triggerSfxNoise({
      duration: 0.03,
      volume: 0.14,
      filterType: 'highpass',
      freqStart: 2800,
    });
  }

  public doorUnlock() {
    // Bipe de crachá eletrônico aprovado + deslize de trava
    this.triggerSfxOsc({ type: 'sine', freqStart: 880, duration: 0.06, volume: 0.16 });
    this.triggerSfxOsc({ type: 'sine', freqStart: 1320, duration: 0.1, volume: 0.18, delay: 0.065 });
    this.triggerSfxNoise({
      duration: 0.14,
      volume: 0.11,
      delay: 0.12,
      filterType: 'bandpass',
      freqStart: 1100,
      freqEnd: 2400,
      q: 3,
    });
  }

  public bossTeleport() {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain || this.state.muted) return;
    const now = ctx.currentTime;

    // Oscilador FM roxo + noise bandpass subindo e descendo
    const carrier = ctx.createOscillator();
    const mod = ctx.createOscillator();
    const modGain = ctx.createGain();
    const gain = ctx.createGain();

    carrier.type = 'sine';
    carrier.frequency.setValueAtTime(140, now);
    carrier.frequency.exponentialRampToValueAtTime(620, now + 0.24);
    carrier.frequency.exponentialRampToValueAtTime(180, now + 0.46);

    mod.type = 'triangle';
    mod.frequency.setValueAtTime(38, now);
    modGain.gain.setValueAtTime(95, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);

    mod.connect(modGain);
    modGain.connect(carrier.frequency);
    carrier.connect(gain);
    gain.connect(this.sfxGain);

    carrier.start(now);
    mod.start(now);
    carrier.stop(now + 0.5);
    mod.stop(now + 0.5);
    carrier.onended = () => {
      carrier.disconnect();
      mod.disconnect();
      modGain.disconnect();
      gain.disconnect();
    };

    this.triggerSfxNoise({
      duration: 0.44,
      volume: 0.16,
      filterType: 'bandpass',
      freqStart: 420,
      freqEnd: 2800,
      q: 2.5,
    });
  }

  public artifactGet() {
    // Fanfarra épica de 4 notas ascendentes com shimmer
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => {
      const delay = i * 0.095;
      const dur = i === notes.length - 1 ? 0.52 : 0.16;
      this.triggerSfxOsc({ type: 'triangle', freqStart: f, duration: dur, volume: 0.2, delay });
      this.triggerSfxOsc({ type: 'sine', freqStart: f * 2, duration: dur * 0.9, volume: 0.08, delay: delay + 0.01 });
    });
  }

  // --------------------------------------------------------------------------
  // SFX — VOZES DE DIÁLOGO (TYPEWRITER BLIPS POR PERSONAGEM)
  // --------------------------------------------------------------------------
  public playVoiceBlip(speakerId: string) {
    const now = performance.now();
    if (now - this.lastVoiceAt < 46) return;
    this.lastVoiceAt = now;

    const key = speakerId.toLowerCase();
    const profile = VOICE_PROFILES[key] ?? VOICE_PROFILES.player;
    const jitter = (Math.random() * 2 - 1) * profile.variance;
    const startFreq = Math.max(80, profile.baseFreq + jitter);
    const endFreq = profile.glideSemitones
      ? startFreq * Math.pow(2, profile.glideSemitones / 12)
      : undefined;

    this.triggerSfxOsc({
      type: profile.waveform,
      freqStart: startFreq,
      freqEnd: endFreq,
      duration: profile.duration,
      volume: 0.11,
      filterFreq: profile.filterFreq,
    });

    if (profile.echo) {
      this.triggerSfxOsc({
        type: profile.waveform,
        freqStart: startFreq * 1.03,
        duration: profile.duration * 1.15,
        volume: 0.045,
        delay: 0.08,
      });
    }
  }

  // --------------------------------------------------------------------------
  // SFX — COMBATE EM TURNOS
  // --------------------------------------------------------------------------
  public attackMelee() {
    this.triggerSfxNoise({
      duration: 0.14,
      volume: 0.22,
      filterType: 'bandpass',
      freqStart: 3200,
      freqEnd: 700,
      q: 1.8,
    });
    this.triggerSfxOsc({
      type: 'triangle',
      freqStart: 220,
      freqEnd: 75,
      duration: 0.11,
      volume: 0.22,
      delay: 0.04,
    });
  }

  public attackBow(shots = 1) {
    const count = Math.max(1, Math.min(4, shots));
    for (let i = 0; i < count; i++) {
      const delay = i * 0.11;
      // Corda tensionando
      this.triggerSfxOsc({
        type: 'triangle',
        freqStart: 190,
        freqEnd: 460,
        duration: 0.06,
        volume: 0.13,
        delay,
      });
      // Assobio rápido da flecha
      this.triggerSfxNoise({
        duration: 0.11,
        volume: 0.18,
        delay: delay + 0.045,
        filterType: 'bandpass',
        freqStart: 2600,
        freqEnd: 4800,
        q: 4.5,
      });
    }
  }

  public attackMagic() {
    // Brilho arcano ressonante (acorde bell + sweep ascendente)
    const freqs = [440, 659.25, 880, 1318.5];
    freqs.forEach((f, idx) => {
      this.triggerSfxOsc({
        type: 'sine',
        freqStart: f,
        freqEnd: f * 1.18,
        duration: 0.26,
        volume: 0.11,
        delay: idx * 0.035,
      });
    });
    this.triggerSfxNoise({
      duration: 0.24,
      volume: 0.1,
      filterType: 'bandpass',
      freqStart: 900,
      freqEnd: 3800,
      q: 3,
    });
  }

  public bossSlash() {
    // Corte de esgrima roxa mais profundo e cortante
    this.triggerSfxNoise({
      duration: 0.19,
      volume: 0.26,
      filterType: 'bandpass',
      freqStart: 2400,
      freqEnd: 340,
      q: 1.4,
    });
    this.triggerSfxOsc({
      type: 'sawtooth',
      freqStart: 185,
      freqEnd: 52,
      duration: 0.18,
      volume: 0.24,
      filterFreq: 680,
    });
  }

  public dodge() {
    this.triggerSfxNoise({
      duration: 0.16,
      volume: 0.18,
      filterType: 'bandpass',
      freqStart: 600,
      freqEnd: 2400,
      q: 2.2,
    });
  }

  public hitDamage() {
    this.triggerSfxOsc({ type: 'sine', freqStart: 155, freqEnd: 42, duration: 0.14, volume: 0.3 });
    this.triggerSfxNoise({
      duration: 0.09,
      volume: 0.2,
      filterType: 'lowpass',
      freqStart: 1200,
      freqEnd: 300,
    });
  }

  public hitCrit() {
    // Impacto duplo com estalo agudo de destaque
    this.hitDamage();
    this.triggerSfxOsc({
      type: 'square',
      freqStart: 1046,
      freqEnd: 1568,
      duration: 0.12,
      volume: 0.18,
      delay: 0.04,
      filterFreq: 3200,
    });
    this.triggerSfxOsc({
      type: 'sine',
      freqStart: 135,
      freqEnd: 38,
      duration: 0.18,
      volume: 0.26,
      delay: 0.07,
    });
  }

  public heal() {
    // Arpejo ascendente suave e reconfortante
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5];
    notes.forEach((f, idx) => {
      this.triggerSfxOsc({
        type: 'sine',
        freqStart: f,
        duration: 0.22,
        volume: 0.13,
        delay: idx * 0.05,
      });
    });
  }

  public buff() {
    this.triggerSfxOsc({ type: 'triangle', freqStart: 330, freqEnd: 660, duration: 0.2, volume: 0.17 });
    this.triggerSfxOsc({ type: 'sine', freqStart: 495, freqEnd: 990, duration: 0.24, volume: 0.14, delay: 0.06 });
  }

  public debuff() {
    this.triggerSfxOsc({
      type: 'sawtooth',
      freqStart: 360,
      freqEnd: 140,
      duration: 0.28,
      volume: 0.16,
      filterFreq: 750,
    });
  }

  public limitBreak() {
    // Riser de 0.8s seguido de explosão sub-grave + shimmer épico
    this.triggerSfxOsc({
      type: 'sawtooth',
      freqStart: 110,
      freqEnd: 880,
      duration: 0.78,
      volume: 0.17,
      filterFreq: 2400,
    });
    this.triggerSfxNoise({
      duration: 0.78,
      volume: 0.14,
      filterType: 'bandpass',
      freqStart: 350,
      freqEnd: 4200,
      q: 2.5,
    });
    // Explosão sub-grave aos 0.78s
    this.triggerSfxOsc({
      type: 'sine',
      freqStart: 160,
      freqEnd: 32,
      duration: 0.55,
      volume: 0.36,
      delay: 0.78,
    });
    this.triggerSfxNoise({
      duration: 0.45,
      volume: 0.28,
      delay: 0.78,
      filterType: 'lowpass',
      freqStart: 1800,
      freqEnd: 240,
    });
    // Shimmer épico
    [523.25, 783.99, 1046.5, 1567.98].forEach((f, idx) => {
      this.triggerSfxOsc({
        type: 'triangle',
        freqStart: f,
        duration: 0.55,
        volume: 0.12,
        delay: 0.82 + idx * 0.04,
      });
    });
  }

  public diceRoll() {
    // 6 cliques rápidos de dado de cristal/madeira seguidos por brilho de pouso
    const ticks = [0, 0.075, 0.155, 0.245, 0.345, 0.46];
    ticks.forEach((delay, idx) => {
      const pitch = 680 + ((idx * 173) % 340);
      this.triggerSfxNoise({
        duration: 0.032,
        volume: 0.14,
        delay,
        filterType: 'bandpass',
        freqStart: pitch * 2.1,
        freqEnd: pitch,
        q: 4.2,
      });
      this.triggerSfxOsc({
        type: 'triangle',
        freqStart: pitch,
        freqEnd: pitch * 0.72,
        duration: 0.045,
        volume: 0.11,
        delay,
      });
    });
    // Pouso final do d20
    this.triggerSfxOsc({
      type: 'sine',
      freqStart: 880,
      freqEnd: 1174.66,
      duration: 0.18,
      volume: 0.16,
      delay: 0.58,
    });
  }
}

export const soundEngine = new ProceduralSoundEngine();

export function useSoundEngine() {
  return {
    state: readonly(soundEngine.state),
    BGM_TRACK_META,
    playBgm: (track: BgmTrackId) => soundEngine.playBgm(track),
    pauseBgm: () => soundEngine.pauseBgm(),
    resumeBgm: () => soundEngine.resumeBgm(),
    stopBgm: () => soundEngine.stopBgm(),
    setMuted: (muted: boolean) => soundEngine.setMuted(muted),
    toggleMute: () => soundEngine.toggleMute(),
    setMasterVolume: (v: number) => soundEngine.setMasterVolume(v),
    setBgmVolume: (v: number) => soundEngine.setBgmVolume(v),
    setSfxVolume: (v: number) => soundEngine.setSfxVolume(v),
    uiHover: () => soundEngine.uiHover(),
    uiConfirm: () => soundEngine.uiConfirm(),
    uiCancel: () => soundEngine.uiCancel(),
    saveGame: () => soundEngine.saveGame(),
    shopBuy: () => soundEngine.shopBuy(),
    footstep: () => soundEngine.footstep(),
    doorLocked: () => soundEngine.doorLocked(),
    doorUnlock: () => soundEngine.doorUnlock(),
    bossTeleport: () => soundEngine.bossTeleport(),
    artifactGet: () => soundEngine.artifactGet(),
    playVoiceBlip: (speakerId: string) => soundEngine.playVoiceBlip(speakerId),
    attackMelee: () => soundEngine.attackMelee(),
    attackBow: (shots?: number) => soundEngine.attackBow(shots),
    attackMagic: () => soundEngine.attackMagic(),
    bossSlash: () => soundEngine.bossSlash(),
    dodge: () => soundEngine.dodge(),
    hitDamage: () => soundEngine.hitDamage(),
    hitCrit: () => soundEngine.hitCrit(),
    heal: () => soundEngine.heal(),
    buff: () => soundEngine.buff(),
    debuff: () => soundEngine.debuff(),
    limitBreak: () => soundEngine.limitBreak(),
    diceRoll: () => soundEngine.diceRoll(),
  };
}
