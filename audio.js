// 高质感轻量级 Web Audio API 音效引擎（车载多频道电台 + 多层电车声浪/胎噪/风噪 + 车内外声场 + 雨声环境音，零外部音频依赖）
export const RADIO_CHANNELS = [
  { id: 'lofi', name: '晴空Lo-Fi', short: 'Lo-Fi', bpm: 76 },
  { id: 'jazz', name: '海风爵士', short: '爵士', bpm: 88 },
  { id: 'synth', name: '落日合成器', short: '合成器', bpm: 96 },
  { id: 'off', name: '已关闭', short: '关', bpm: 0 },
];

export class SoundManager {
  constructor() {
    this.ctx = null;
    this.enabled = true;

    // 独立音量参数（支持 UI 滑块实时调节并持久化）
    this.masterVolume = 0.9;
    this.sfxVolume = 1.0;
    this.radioVolume = 0.8;

    // 母线压缩与总控（防止多音效叠加破音，整体更温暖紧实）
    this.masterComp = null;
    this.masterGain = null;
    this.sfxBus = null;
    this.sfxGain = null;

    // 多层电车动力声浪（基频 + 二次谐波 + 温暖低通）
    this.motorOsc = null;
    this.motorHarmOsc = null;
    this.motorFilter = null;
    this.motorGain = null;

    // 速度联动胎噪 / 风噪
    this.roadSource = null;
    this.roadFilter = null;
    this.roadGain = null;

    // 雨天车窗白噪音节点
    this.rainSource = null;
    this.rainFilter = null;
    this.rainGain = null;
    // 城市海风与街市环境底噪层
    this.citySource = null;
    this.cityFilter = null;
    this.cityGain = null;
    this.noiseBuffer = null;

    // 车载电台调度器 + 智能闪避（Ducking）
    this.radioIndex = 0;
    this.radioMaster = null;
    this.radioDuckGain = null;
    this.radioWarmFilter = null;
    this.radioStep = 0;
    this.nextNoteTime = 0;
    this._schedulerTimer = null;

    // 节流与状态记录
    this._lastScreechTime = 0;
    this._lastReverseBeep = 0;
  }

  ensureCtx() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this._initSharedNodes();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this._startRadioScheduler();
    return this.ctx;
  }

  setSuspended(paused) {
    if (!this.ctx) return;
    if (paused) {
      if (this.ctx.state === 'running') {
        this.ctx.suspend().catch(() => {});
      }
    } else if (this.enabled && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  _initSharedNodes() {
    if (!this.ctx) return;

    // 母线动态压缩器：多路声音并发时不刺耳、不破音
    this.masterComp = this.ctx.createDynamicsCompressor();
    this.masterComp.threshold.value = -16;
    this.masterComp.knee.value = 18;
    this.masterComp.ratio.value = 4.5;
    this.masterComp.attack.value = 0.006;
    this.masterComp.release.value = 0.16;

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.enabled ? this.masterVolume : 0;

    this.masterComp.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);

    // 音效与车声子母线（统一响应“音效与车声”滑块）
    this.sfxBus = this.ctx.createGain();
    this.sfxBus.gain.value = this.sfxVolume;
    this.sfxBus.connect(this.masterComp);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = 1.0;
    this.sfxGain.connect(this.sfxBus);

    // 电台总音量 -> 智能闪避节点 -> 温暖低通滤波（营造车厢音响包围感）
    this.radioMaster = this.ctx.createGain();
    this.radioMaster.gain.value = this.enabled ? 0.28 * this.radioVolume : 0;

    this.radioDuckGain = this.ctx.createGain();
    this.radioDuckGain.gain.value = 1.0;

    this.radioWarmFilter = this.ctx.createBiquadFilter();
    this.radioWarmFilter.type = 'lowpass';
    this.radioWarmFilter.frequency.value = 2300;
    this.radioWarmFilter.Q.value = 0.65;

    this.radioMaster.connect(this.radioDuckGain);
    this.radioDuckGain.connect(this.radioWarmFilter);
    this.radioWarmFilter.connect(this.masterComp);

    // 预生成柔和粉红/棕噪底噪 Buffer（复用给雨声、胎噪风噪、急刹、车门闷响、鼓刷，零 GC 分配）
    const sr = this.ctx.sampleRate;
    const len = Math.floor(sr * 2.5);
    this.noiseBuffer = this.ctx.createBuffer(1, len, sr);
    const data = this.noiseBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.052;
      b6 = white * 0.115926;
    }

    // 持续循环的雨天挡风玻璃环境声
    this.rainSource = this.ctx.createBufferSource();
    this.rainSource.buffer = this.noiseBuffer;
    this.rainSource.loop = true;

    this.rainFilter = this.ctx.createBiquadFilter();
    this.rainFilter.type = 'bandpass';
    this.rainFilter.frequency.value = 860;
    this.rainFilter.Q.value = 0.65;

    this.rainGain = this.ctx.createGain();
    this.rainGain.gain.value = 0;

    this.rainSource.connect(this.rainFilter);
    this.rainFilter.connect(this.rainGain);
    this.rainGain.connect(this.sfxBus);
    this.rainSource.start();

    // 持续循环的胎噪与风噪环境层
    this.roadSource = this.ctx.createBufferSource();
    this.roadSource.buffer = this.noiseBuffer;
    this.roadSource.loop = true;

    this.roadFilter = this.ctx.createBiquadFilter();
    this.roadFilter.type = 'lowpass';
    this.roadFilter.frequency.value = 320;
    this.roadFilter.Q.value = 0.7;

    this.roadGain = this.ctx.createGain();
    this.roadGain.gain.value = 0;

    this.roadSource.connect(this.roadFilter);
    this.roadFilter.connect(this.roadGain);
    this.roadGain.connect(this.sfxBus);
    this.roadSource.start(0, 0.7);

    // 城市海风与街市氛围底噪（座舱内极轻柔，下车行走时自然放大）
    this.citySource = this.ctx.createBufferSource();
    this.citySource.buffer = this.noiseBuffer;
    this.citySource.loop = true;

    this.cityFilter = this.ctx.createBiquadFilter();
    this.cityFilter.type = 'lowpass';
    this.cityFilter.frequency.value = 360;
    this.cityFilter.Q.value = 0.55;

    this.cityGain = this.ctx.createGain();
    this.cityGain.gain.value = 0;

    this.citySource.connect(this.cityFilter);
    this.cityFilter.connect(this.cityGain);
    this.cityGain.connect(this.sfxBus);
    this.citySource.start(0, 1.3);
  }

  // 提示音/结算音响起时，车载电台自动轻柔压低再回升（真实车机体验）
  _duckRadio(holdSec = 0.75, duckLevel = 0.44) {
    if (!this.ctx || !this.radioDuckGain) return;
    const now = this.ctx.currentTime;
    try {
      this.radioDuckGain.gain.cancelScheduledValues(now);
      this.radioDuckGain.gain.setTargetAtTime(duckLevel, now, 0.04);
      this.radioDuckGain.gain.setTargetAtTime(1.0, now + holdSec, 0.22);
    } catch (_) {}
  }

  getCurrentRadio() {
    return RADIO_CHANNELS[this.radioIndex] || RADIO_CHANNELS[0];
  }

  cycleRadio() {
    this.ensureCtx();
    this.radioIndex = (this.radioIndex + 1) % RADIO_CHANNELS.length;
    this.radioStep = 0;
    this.playSwitchClick(true);
    if (this.ctx) {
      this.nextNoteTime = this.ctx.currentTime + 0.06;
      const ch = this.getCurrentRadio();
      if (this.radioMaster) {
        const target = this.enabled && ch.id !== 'off' ? 0.28 * this.radioVolume : 0;
        this.radioMaster.gain.setTargetAtTime(target, this.ctx.currentTime, 0.08);
      }
    }
    return this.getCurrentRadio();
  }

  _startRadioScheduler() {
    if (this._schedulerTimer || !this.ctx) return;
    this.nextNoteTime = this.ctx.currentTime + 0.08;
    this._schedulerTimer = setInterval(() => {
      if (!this.ctx) return;
      if (!this.enabled || this.ctx.state !== 'running') {
        this.nextNoteTime = this.ctx.currentTime + 0.12;
        return;
      }
      const ch = this.getCurrentRadio();
      if (ch.id === 'off' || ch.bpm <= 0) {
        this.nextNoteTime = this.ctx.currentTime + 0.2;
        return;
      }
      if (this.nextNoteTime < this.ctx.currentTime - 0.1) {
        this.nextNoteTime = this.ctx.currentTime + 0.05;
      }
      const stepDur = 60 / ch.bpm / 2; // 八分音符步进
      let safety = 0;
      while (this.nextNoteTime < this.ctx.currentTime + 0.22 && safety < 8) {
        this._scheduleRadioStep(ch.id, this.radioStep, this.nextNoteTime, stepDur);
        this.nextNoteTime += stepDur;
        this.radioStep = (this.radioStep + 1) % 32;
        safety++;
      }
    }, 80);
  }

  _playSoftNote(freq, startTime, duration, peakGain = 0.08, type = 'triangle', detune = 0) {
    if (!this.ctx || !this.radioMaster) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    if (detune) osc.detune.setValueAtTime(detune, startTime);
    g.gain.setValueAtTime(0.0005, startTime);
    g.gain.linearRampToValueAtTime(peakGain, startTime + 0.024);
    g.gain.exponentialRampToValueAtTime(0.0006, startTime + duration);
    osc.connect(g);
    g.connect(this.radioMaster);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.03);
  }

  _playSoftKick(startTime, peak = 0.14) {
    if (!this.ctx || !this.radioMaster) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(108, startTime);
    osc.frequency.exponentialRampToValueAtTime(42, startTime + 0.09);
    g.gain.setValueAtTime(0.001, startTime);
    g.gain.linearRampToValueAtTime(peak, startTime + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0008, startTime + 0.14);
    osc.connect(g);
    g.connect(this.radioMaster);
    osc.start(startTime);
    osc.stop(startTime + 0.16);
  }

  _playBrushTick(startTime, peak = 0.035) {
    if (!this.ctx || !this.noiseBuffer || !this.radioMaster) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 3400;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(peak, startTime);
    g.gain.exponentialRampToValueAtTime(0.0008, startTime + 0.055);
    src.connect(hp);
    hp.connect(g);
    g.connect(this.radioMaster);
    src.start(startTime, (this.radioStep * 0.07) % 1.8, 0.07);
  }

  _scheduleRadioStep(channelId, step, t, stepDur) {
    const bar = Math.floor(step / 8) % 4;
    const beatInBar = step % 8;

    if (channelId === 'lofi') {
      // Fmaj7 -> Em7 -> Dm7 -> Cmaj7 温暖电钢和弦 + 柔和 Lo-Fi 鼓点
      const chords = [
        [174.61, 220.0, 261.63, 329.63],
        [164.81, 196.0, 246.94, 293.66],
        [146.83, 174.61, 220.0, 261.63],
        [130.81, 164.81, 196.0, 246.94],
      ];
      const melody = [
        523.25, 0, 440.0, 392.0, 0, 329.63, 349.23, 0,
        493.88, 0, 392.0, 0, 329.63, 293.66, 0, 0,
        440.0, 0, 349.23, 392.0, 0, 523.25, 440.0, 0,
        392.0, 0, 329.63, 293.66, 261.63, 0, 0, 0,
      ];
      if (beatInBar === 0) {
        chords[bar].forEach((f, idx) => {
          this._playSoftNote(f, t + idx * 0.018, stepDur * 7.2, 0.052, 'sine', (idx - 1.5) * 3);
        });
        this._playSoftKick(t, 0.12);
      }
      if (beatInBar === 5) {
        this._playSoftKick(t, 0.085);
      }
      if (beatInBar === 2 || beatInBar === 6) {
        this._playBrushTick(t, 0.036);
      }
      if (melody[step] > 0) {
        this._playSoftNote(melody[step], t + 0.012, stepDur * 1.9, 0.044, 'triangle', 4);
      }
    } else if (channelId === 'jazz') {
      // 海风 Bossa 爵士：Cmaj9 -> Am7 -> Dm9 -> G13
      const bassWalk = [
        [130.81, 164.81, 196.0, 164.81],
        [110.0, 130.81, 164.81, 146.83],
        [146.83, 174.61, 220.0, 196.0],
        [98.0, 123.47, 146.83, 164.81],
      ];
      const compChords = [
        [261.63, 329.63, 392.0, 493.88],
        [220.0, 261.63, 329.63, 392.0],
        [293.66, 349.23, 440.0, 523.25],
        [196.0, 246.94, 329.63, 349.23],
      ];
      if (beatInBar === 0 || beatInBar === 3) {
        this._playSoftKick(t, 0.09);
      }
      if (beatInBar % 2 === 0) {
        const bassFreq = bassWalk[bar][Math.floor(beatInBar / 2)];
        this._playSoftNote(bassFreq, t, stepDur * 1.85, 0.088, 'triangle');
      }
      if (beatInBar === 0 || beatInBar === 3 || beatInBar === 6) {
        compChords[bar].forEach((f, idx) => {
          this._playSoftNote(f, t + idx * 0.01, stepDur * 1.6, 0.035, 'sine', (idx - 1.5) * 2.5);
        });
      }
      if (beatInBar % 2 === 1) {
        this._playBrushTick(t, 0.028);
      }
    } else if (channelId === 'synth') {
      // 落日合成器：Am7 -> Fmaj7 -> C -> G 温暖琶音 + 律动低鼓
      const arpNotes = [
        [220.0, 261.63, 329.63, 392.0, 440.0, 392.0, 329.63, 261.63],
        [174.61, 220.0, 261.63, 329.63, 349.23, 329.63, 261.63, 220.0],
        [196.0, 261.63, 329.63, 392.0, 523.25, 392.0, 329.63, 261.63],
        [196.0, 246.94, 293.66, 392.0, 493.88, 392.0, 293.66, 246.94],
      ];
      const padRoots = [110.0, 87.31, 130.81, 98.0];
      if (beatInBar === 0) {
        this._playSoftNote(padRoots[bar], t, stepDur * 7.6, 0.072, 'triangle');
        this._playSoftNote(padRoots[bar] * 1.5, t, stepDur * 7.6, 0.042, 'sine', 5);
      }
      if (beatInBar === 0 || beatInBar === 4) {
        this._playSoftKick(t, 0.13);
      }
      if (beatInBar === 2 || beatInBar === 6) {
        this._playBrushTick(t, 0.03);
      }
      const f = arpNotes[bar][beatInBar];
      this._playSoftNote(f, t, stepDur * 1.35, 0.038, 'sawtooth');
    }
  }

  getVolumes() {
    return {
      enabled: this.enabled,
      master: this.masterVolume,
      sfx: this.sfxVolume,
      radio: this.radioVolume,
    };
  }

  applyVolumes(vols = {}) {
    if (typeof vols.master === 'number') this.masterVolume = Math.max(0, Math.min(1, vols.master));
    if (typeof vols.sfx === 'number') this.sfxVolume = Math.max(0, Math.min(1, vols.sfx));
    if (typeof vols.radio === 'number') this.radioVolume = Math.max(0, Math.min(1, vols.radio));
    if (typeof vols.enabled === 'boolean') this.enabled = vols.enabled;
    this._syncMixGains();
  }

  setMasterVolume(v) {
    this.masterVolume = Math.max(0, Math.min(1, v));
    if (this.masterVolume > 0 && !this.enabled) this.enabled = true;
    this.ensureCtx();
    this._syncMixGains();
  }

  setSfxVolume(v) {
    this.sfxVolume = Math.max(0, Math.min(1, v));
    this.ensureCtx();
    this._syncMixGains();
  }

  setRadioVolume(v) {
    this.radioVolume = Math.max(0, Math.min(1, v));
    this.ensureCtx();
    this._syncMixGains();
  }

  _syncMixGains() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.enabled ? this.masterVolume : 0, now, 0.05);
    }
    if (this.sfxBus) {
      this.sfxBus.gain.setTargetAtTime(this.sfxVolume, now, 0.05);
    }
    if (this.radioMaster) {
      const ch = this.getCurrentRadio();
      const targetRadio = this.enabled && ch.id !== 'off' ? 0.28 * this.radioVolume : 0;
      this.radioMaster.gain.setTargetAtTime(targetRadio, now, 0.08);
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.ctx) {
      const now = this.ctx.currentTime;
      if (!this.enabled) {
        if (this.motorGain) this.motorGain.gain.setTargetAtTime(0, now, 0.05);
        if (this.roadGain) this.roadGain.gain.setTargetAtTime(0, now, 0.06);
        if (this.rainGain) this.rainGain.gain.setTargetAtTime(0, now, 0.08);
        if (this.cityGain) this.cityGain.gain.setTargetAtTime(0, now, 0.08);
      } else {
        this.nextNoteTime = now + 0.08;
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
      }
      this._syncMixGains();
    }
    return this.enabled;
  }

  // 辅助：精致钟琴/电子提示音（基频 + 柔和泛音）
  _playBellTone(freq, startTime, duration, peak = 0.11, overtoneRatio = 2.0, overtoneGain = 0.25) {
    if (!this.ctx || !this.sfxGain) return;
    const osc1 = this.ctx.createOscillator();
    const g1 = this.ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, startTime);
    g1.gain.setValueAtTime(0.0008, startTime);
    g1.gain.linearRampToValueAtTime(peak, startTime + 0.012);
    g1.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);
    osc1.connect(g1);
    g1.connect(this.sfxGain);
    osc1.start(startTime);
    osc1.stop(startTime + duration + 0.02);

    if (overtoneGain > 0) {
      const osc2 = this.ctx.createOscillator();
      const g2 = this.ctx.createGain();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * overtoneRatio, startTime);
      g2.gain.setValueAtTime(0.0005, startTime);
      g2.gain.linearRampToValueAtTime(peak * overtoneGain, startTime + 0.008);
      g2.gain.exponentialRampToValueAtTime(0.0005, startTime + duration * 0.55);
      osc2.connect(g2);
      g2.connect(this.sfxGain);
      osc2.start(startTime);
      osc2.stop(startTime + duration * 0.6);
    }
  }

  // 网约车派单提示音：清脆晶莹双音 + 柔和泛音 + 电台自动闪避
  playOrderDing() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    this._duckRadio(0.75, 0.45);
    const now = ctx.currentTime;
    this._playBellTone(880, now, 0.32, 0.13, 2.0, 0.28);
    this._playBellTone(1174.66, now + 0.105, 0.44, 0.14, 2.0, 0.24);
  }

  // 真实车门闷响关门声（乘客上车/下车时触发）
  playDoorClose() {
    const ctx = this.ensureCtx();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;

    // 低频门板沉稳“嘭”
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(125, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.095);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.22, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.14);

    // 门锁扣合轻“咔”
    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 620;
      bp.Q.value = 1.4;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.001, now);
      ng.gain.linearRampToValueAtTime(0.18, now + 0.008);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
      src.connect(bp);
      bp.connect(ng);
      ng.connect(this.sfxGain);
      src.start(now, 0.3, 0.09);
    }
  }

  // 乘客上车：车门轻关 + 温暖欢迎三连音
  playPickup() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    this._duckRadio(0.7, 0.5);
    this.playDoorClose();
    const now = ctx.currentTime + 0.09;
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      this._playBellTone(freq, now + idx * 0.068, 0.28, 0.105, 2.0, 0.22);
    });
  }

  // 订单收款：清脆大九和弦爬音 + 金属亮泽尾韵
  playCash() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    this._duckRadio(0.95, 0.4);
    const now = ctx.currentTime;
    const notes = [659.25, 880.0, 1174.66, 1318.51];
    notes.forEach((freq, idx) => {
      this._playBellTone(freq, now + idx * 0.055, idx === 3 ? 0.52 : 0.3, 0.115, 2.5, 0.26);
    });
  }

  // 喜提新车 / 乔迁新居 / 达成目标：温暖上扬庆祝和弦
  playMilestone() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    this._duckRadio(1.3, 0.32);
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((freq, idx) => {
      this._playBellTone(freq, now + idx * 0.075, idx === 4 ? 0.75 : 0.38, 0.12, 2.0, 0.25);
    });
  }

  // 半山悬崖庄园海景三角钢琴即兴琶音
  playPianoArpeggio() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    this._duckRadio(1.8, 0.25);
    const now = ctx.currentTime;
    const notes = [261.63, 329.63, 392.0, 493.88, 523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      this._playBellTone(freq, now + idx * 0.11, idx === notes.length - 1 ? 1.1 : 0.55, 0.095, 2.0, 0.19);
    });
  }

  // 完美靠边 / 礼让行人 / 规范打灯小费提示：轻盈叮咚
  playBonusChime() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    this._playBellTone(1046.5, now, 0.22, 0.085, 2.0, 0.2);
    this._playBellTone(1567.98, now + 0.075, 0.3, 0.09, 2.0, 0.18);
  }

  // 汽车双音蜗牛喇叭（经温暖带通/低通滤波，告别刺耳锯齿）
  playHorn() {
    const ctx = this.ensureCtx();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1480, now);
    filter.Q.value = 1.6;
    filter.connect(this.sfxGain);

    [410, 515].forEach((freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq * 0.985, now);
      osc.frequency.exponentialRampToValueAtTime(freq, now + 0.025);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.075, now + 0.02);
      gain.gain.setValueAtTime(0.072, now + 0.2);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.29);
      osc.connect(gain);
      gain.connect(filter);
      osc.start(now);
      osc.stop(now + 0.31);
    });
  }

  // 擦碰/碰撞沉稳闷响（按撞击强度分层：低频冲击 + 滤波噪声摩擦）
  playBump(intensity = 0.7) {
    const ctx = this.ensureCtx();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const amt = Math.max(0.35, Math.min(1.1, intensity));

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(98 + amt * 22, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.16);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.24 * amt, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.21);

    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 460 + amt * 260;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.001, now);
      ng.gain.linearRampToValueAtTime(0.18 * amt, now + 0.01);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      src.connect(lp);
      lp.connect(ng);
      ng.connect(this.sfxGain);
      src.start(now, 0.5, 0.15);
    }
  }

  // 现代智能座舱 ADAS 红灯/违章警示音（克制不刺耳）
  playAlert() {
    const ctx = this.ensureCtx();
    if (!ctx || !this.sfxGain) return;
    this._duckRadio(0.65, 0.45);
    const now = ctx.currentTime;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1500;
    filter.connect(this.sfxGain);

    [620, 480].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.115);
      gain.gain.setValueAtTime(0.001, now + idx * 0.115);
      gain.gain.linearRampToValueAtTime(0.1, now + idx * 0.115 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.115 + 0.105);
      osc.connect(gain);
      gain.connect(filter);
      osc.start(now + idx * 0.115);
      osc.stop(now + idx * 0.115 + 0.12);
    });
  }

  // 交警拦停双音警笛（拘留过渡动画前半段）
  playPoliceSiren() {
    const ctx = this.ensureCtx();
    if (!ctx || !this.sfxGain) return;
    this._duckRadio(2.0, 0.22);
    const now = ctx.currentTime;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1650;
    filter.Q.value = 1.4;
    filter.connect(this.sfxGain);

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.linearRampToValueAtTime(980, now + 0.26);
    osc.frequency.linearRampToValueAtTime(620, now + 0.52);
    osc.frequency.linearRampToValueAtTime(980, now + 0.78);
    osc.frequency.linearRampToValueAtTime(600, now + 1.04);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.095, now + 0.06);
    gain.gain.setValueAtTime(0.09, now + 0.92);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.08);

    osc.connect(gain);
    gain.connect(filter);
    osc.start(now);
    osc.stop(now + 1.12);
  }

  // 拘留所厚重铁门合拢闷响 + 金属震颤
  playJailGateSlam() {
    const ctx = this.ensureCtx();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;

    // 低频重击
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(118, now);
    osc.frequency.exponentialRampToValueAtTime(32, now + 0.22);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.32, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.28);

    // 铁栅栏金属撞击余韵
    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1120;
      bp.Q.value = 4.2;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.001, now);
      ng.gain.linearRampToValueAtTime(0.24, now + 0.012);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      src.connect(bp);
      bp.connect(ng);
      ng.connect(this.sfxGain);
      src.start(now, 0.2, 0.26);
    }
  }

  // 充电枪插入/开始补电提示音
  playChargeStart() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    this._playBellTone(440, now, 0.18, 0.08, 2.0, 0.2);
    this._playBellTone(659.25, now + 0.075, 0.24, 0.09, 2.0, 0.22);
  }

  // 充电完成提示音
  playChargeDone() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    this._duckRadio(0.7, 0.55);
    const now = ctx.currentTime;
    this._playBellTone(587.33, now, 0.28, 0.105, 2.0, 0.22);
    this._playBellTone(880, now + 0.09, 0.38, 0.12, 2.0, 0.24);
  }

  // 机械拨杆/车灯开关轻脆“咔嗒”
  playSwitchClick(bright = true) {
    const ctx = this.ensureCtx();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(bright ? 1480 : 1020, now);
    osc.frequency.exponentialRampToValueAtTime(bright ? 640 : 460, now + 0.022);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.026);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.03);
  }

  // 真实转向灯继电器“哒-咔”声（短瞬态噪声 + 腔体共振）
  playTurnTick(isOn = true) {
    const ctx = this.ensureCtx();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(isOn ? 1280 : 940, now);
    osc.frequency.exponentialRampToValueAtTime(isOn ? 520 : 410, now + 0.024);
    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.028);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.032);

    if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = isOn ? 2400 : 1750;
      bp.Q.value = 2.6;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.055, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.018);
      src.connect(bp);
      bp.connect(ng);
      ng.connect(this.sfxGain);
      src.start(now, isOn ? 0.12 : 0.44, 0.025);
    }
  }

  // 倒车雷达轻柔座舱提示音
  _playReverseBeep(now) {
    if (!this.ctx || !this.sfxGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(980, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.036, now + 0.012);
    gain.gain.setValueAtTime(0.036, now + 0.085);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  // 急刹/急弯轮胎抓地声（复用共享 noiseBuffer，零临时内存分配）
  playTireScreech(intensity = 0.6) {
    const ctx = this.ensureCtx();
    if (!ctx || !this.sfxGain || !this.noiseBuffer) return;
    const now = ctx.currentTime;
    if (now - this._lastScreechTime < 0.42) return;
    this._lastScreechTime = now;

    const dur = 0.25;
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1720, now);
    filter.frequency.exponentialRampToValueAtTime(1160, now + dur);
    filter.Q.value = 6.0;

    const gain = ctx.createGain();
    const vol = Math.min(0.11, 0.075 * Math.max(0.35, intensity));
    gain.gain.setValueAtTime(0.002, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    noise.start(now, (now * 0.37) % 1.8, dur + 0.02);
  }

  // 雨刮器柔和刮水胶条声（雨天驾驶时与雨刮节拍同步）
  playWiperSweep() {
    const ctx = this.ensureCtx();
    if (!ctx || !this.sfxGain || !this.noiseBuffer) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1080, now);
    bp.frequency.exponentialRampToValueAtTime(680, now + 0.16);
    bp.Q.value = 1.6;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.032, now + 0.035);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.17);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.sfxGain);
    src.start(now, (now * 0.23) % 1.6, 0.19);
  }

  // 实时更新：多层电车声浪 + 胎噪风噪 + 城市氛围音 + 车内外声场 + 雨声 + 倒车雷达
  updateMotor(speedAbs, isRaining = false, opts = {}) {
    if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;
    if (!this.motorOsc) {
      this.motorOsc = this.ctx.createOscillator();
      this.motorHarmOsc = this.ctx.createOscillator();
      this.motorFilter = this.ctx.createBiquadFilter();
      this.motorGain = this.ctx.createGain();

      this.motorOsc.type = 'triangle';
      this.motorHarmOsc.type = 'sine';
      this.motorOsc.frequency.value = 68;
      this.motorHarmOsc.frequency.value = 136;

      this.motorFilter.type = 'lowpass';
      this.motorFilter.frequency.value = 420;
      this.motorFilter.Q.value = 1.1;

      this.motorGain.gain.value = 0;

      const harmGain = this.ctx.createGain();
      harmGain.gain.value = 0.32;

      this.motorOsc.connect(this.motorFilter);
      this.motorHarmOsc.connect(harmGain);
      harmGain.connect(this.motorFilter);
      this.motorFilter.connect(this.motorGain);
      this.motorGain.connect(this.sfxBus);

      this.motorOsc.start();
      this.motorHarmOsc.start();
    }

    const now = this.ctx.currentTime;
    const clampedSpeed = Math.min(speedAbs, 38);
    const isCockpit = opts.isCockpit !== false;
    const isAccel = Boolean(opts.isAccelerating);
    const kit = opts.carKit || 'compact';

    // 不同级别车型的专属电驱音色（超跑高亢未来感 / 豪车静谧低沉 / 赛博深厚共振）
    let baseFreq = 64;
    let pitchSlope = 4.3;
    let harmRatio = 2.0;
    let motorMaxVol = 0.018;
    if (kit === 'supercar' || kit === 'sport') {
      baseFreq = 78;
      pitchSlope = 5.8;
      harmRatio = 2.5;
      motorMaxVol = 0.023;
    } else if (kit === 'luxury' || kit === 'flagship') {
      baseFreq = 54;
      pitchSlope = 3.2;
      harmRatio = 2.0;
      motorMaxVol = 0.014;
    } else if (kit === 'cyber') {
      baseFreq = 58;
      pitchSlope = 4.6;
      harmRatio = 1.5;
      motorMaxVol = 0.02;
    }

    const accelBoost = isAccel ? 1.12 : 1.0;
    const targetFreq = (baseFreq + clampedSpeed * pitchSlope) * accelBoost;
    const targetGain =
      speedAbs > 0.5
        ? Math.min(motorMaxVol, 0.0045 + clampedSpeed * 0.00042) * (isAccel ? 1.15 : 0.82)
        : 0;

    this.motorOsc.frequency.setTargetAtTime(targetFreq, now, 0.08);
    this.motorHarmOsc.frequency.setTargetAtTime(targetFreq * harmRatio, now, 0.08);
    this.motorFilter.frequency.setTargetAtTime(
      (isCockpit ? 320 : 480) + clampedSpeed * (isAccel ? 16 : 10),
      now,
      0.1
    );
    this.motorGain.gain.setTargetAtTime(targetGain, now, 0.08);

    // 速度联动胎噪 & 风噪（柔化巡航底噪，避免耳机久听发闷）
    if (this.roadGain && this.roadFilter) {
      const roadBase = speedAbs > 2.5 ? Math.min(0.1, (clampedSpeed - 2.5) * 0.0032) : 0;
      const wetBoost = isRaining ? 1.3 : 1.0;
      const cabinScale = isCockpit ? 0.72 : 1.05;
      this.roadGain.gain.setTargetAtTime(roadBase * wetBoost * cabinScale, now, 0.14);
      this.roadFilter.frequency.setTargetAtTime(
        (isCockpit ? 260 : 420) + clampedSpeed * (isRaining ? 26 : 18),
        now,
        0.14
      );
    }

    // 雨滴打在挡风玻璃与湿滑路面的环境声（座舱内偏闷暖，车外更清脆）
    if (this.rainGain && this.rainFilter) {
      const rainVol = isRaining
        ? (isCockpit ? 0.14 : 0.19) + Math.min(0.08, clampedSpeed * 0.0025)
        : 0;
      const rainFreq = (isCockpit ? 720 : 1120) + Math.min(550, clampedSpeed * 15);
      this.rainGain.gain.setTargetAtTime(rainVol, now, 0.25);
      this.rainFilter.frequency.setTargetAtTime(rainFreq, now, 0.2);
    }

    // 城市海风与街市底噪（车内微弱隔音，步行下车时自然打开）
    if (this.cityGain && this.cityFilter) {
      const isWalk = Boolean(opts.isWalking);
      const targetCityVol = isWalk ? 0.036 : isCockpit ? 0.011 : 0.022;
      this.cityGain.gain.setTargetAtTime(targetCityVol, now, 0.28);
      this.cityFilter.frequency.setTargetAtTime(isWalk ? 780 : isCockpit ? 340 : 560, now, 0.25);
    }

    // 车内电台音色微调（座舱内温暖厚实，车外略微透亮）
    if (this.radioWarmFilter) {
      this.radioWarmFilter.frequency.setTargetAtTime(isCockpit ? 2150 : 2750, now, 0.25);
    }

    // 倒车雷达提示音（挂 R 档倒车时轻声“滴…滴…”）
    if (typeof opts.rawSpeed === 'number' && opts.rawSpeed < -0.65) {
      if (now - this._lastReverseBeep > 0.62) {
        this._lastReverseBeep = now;
        this._playReverseBeep(now);
      }
    }
  }
}
