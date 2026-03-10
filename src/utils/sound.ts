let audioCtx: AudioContext | null = null
let compressor: DynamicsCompressorNode | null = null
let muted = false

function getCtx(): AudioContext {
  if (!audioCtx) {
    audioCtx = new AudioContext()
    compressor = audioCtx.createDynamicsCompressor()
    compressor.threshold.value = -20
    compressor.knee.value = 8
    compressor.ratio.value = 6
    compressor.attack.value = 0.002
    compressor.release.value = 0.1
    compressor.connect(audioCtx.destination)
  }
  return audioCtx
}

function getMaster(): AudioNode {
  getCtx()
  return compressor!
}

export function setMuted(value: boolean) {
  muted = value
}

export function isMuted(): boolean {
  return muted
}

// --- Building blocks ---

function osc(
  ctx: AudioContext,
  type: OscillatorType,
  freq: number,
  startTime: number,
  stopTime: number,
): OscillatorNode {
  const o = ctx.createOscillator()
  o.type = type
  o.frequency.setValueAtTime(freq, startTime)
  o.start(startTime)
  o.stop(stopTime)
  return o
}

function env(
  ctx: AudioContext,
  attack: number,
  peak: number,
  decay: number,
  startTime: number,
): GainNode {
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.001, startTime)
  g.gain.linearRampToValueAtTime(peak, startTime + attack)
  g.gain.exponentialRampToValueAtTime(0.001, startTime + attack + decay)
  return g
}

function lpf(ctx: AudioContext, freq: number, q = 1): BiquadFilterNode {
  const f = ctx.createBiquadFilter()
  f.type = 'lowpass'
  f.frequency.value = freq
  f.Q.value = q
  return f
}

function hpf(ctx: AudioContext, freq: number): BiquadFilterNode {
  const f = ctx.createBiquadFilter()
  f.type = 'highpass'
  f.frequency.value = freq
  f.Q.value = 0.7
  return f
}

function noise(ctx: AudioContext, duration: number, startTime: number): AudioBufferSourceNode {
  const len = Math.ceil(ctx.sampleRate * duration)
  const buf = ctx.createBuffer(1, len, ctx.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1
  const src = ctx.createBufferSource()
  src.buffer = buf
  src.start(startTime)
  src.stop(startTime + duration)
  return src
}

// --- パキッ + キラッ ---

export function playPlace() {
  if (muted) return
  const ctx = getCtx()
  const t = ctx.currentTime
  const master = getMaster()

  // パキッ: sharp noise crack
  const crack = noise(ctx, 0.03, t)
  const crackG = env(ctx, 0.001, 0.3, 0.025, t)
  const crackBP = ctx.createBiquadFilter()
  crackBP.type = 'bandpass'
  crackBP.frequency.value = 3500
  crackBP.Q.value = 2
  crack.connect(crackBP)
  crackBP.connect(crackG)
  crackG.connect(master)

  // パキッ: sharp attack tone
  const snap = osc(ctx, 'square', 2400, t, t + 0.025)
  snap.frequency.exponentialRampToValueAtTime(800, t + 0.025)
  const snapG = env(ctx, 0.001, 0.18, 0.02, t)
  const snapF = lpf(ctx, 5000, 2)
  snap.connect(snapF)
  snapF.connect(snapG)
  snapG.connect(master)

  // キラッ: bright sparkle after the snap
  const sparkle = osc(ctx, 'sine', 1800, t + 0.02, t + 0.12)
  sparkle.frequency.setValueAtTime(1800, t + 0.02)
  sparkle.frequency.exponentialRampToValueAtTime(2800, t + 0.05)
  sparkle.frequency.exponentialRampToValueAtTime(2200, t + 0.12)
  const sparkleG = env(ctx, 0.003, 0.15, 0.09, t + 0.02)
  sparkle.connect(sparkleG)
  sparkleG.connect(master)

  // キラッ: octave shimmer
  const shimmer = osc(ctx, 'sine', 3600, t + 0.025, t + 0.09)
  const shimmerG = env(ctx, 0.003, 0.06, 0.06, t + 0.025)
  const shimmerHP = hpf(ctx, 2000)
  shimmer.connect(shimmerHP)
  shimmerHP.connect(shimmerG)
  shimmerG.connect(master)

  // Body: warm thud
  const body = osc(ctx, 'triangle', 400, t, t + 0.06)
  body.frequency.exponentialRampToValueAtTime(200, t + 0.06)
  const bodyG = env(ctx, 0.002, 0.12, 0.05, t)
  body.connect(bodyG)
  bodyG.connect(master)
}

// --- アーケード消去音 ---

export function playClear() {
  if (muted) return
  const ctx = getCtx()
  const t = ctx.currentTime
  const master = getMaster()

  // Fast arcade arpeggio: C5-E5-G5-C6-E6-G6
  const notes = [523, 659, 784, 1047, 1319, 1568]
  const spacing = 0.045
  const noteLen = 0.06

  // Ping-pong delay
  const delayL = ctx.createDelay(0.5)
  delayL.delayTime.value = 0.09
  const delayR = ctx.createDelay(0.5)
  delayR.delayTime.value = 0.13
  const delayGL = ctx.createGain()
  delayGL.gain.value = 0.25
  const delayGR = ctx.createGain()
  delayGR.gain.value = 0.2
  const panDelayL = ctx.createStereoPanner()
  panDelayL.pan.value = -0.8
  const panDelayR = ctx.createStereoPanner()
  panDelayR.pan.value = 0.8

  delayL.connect(delayGL)
  delayGL.connect(panDelayL)
  panDelayL.connect(master)
  delayR.connect(delayGR)
  delayGR.connect(panDelayR)
  panDelayR.connect(master)

  notes.forEach((freq, i) => {
    const start = t + i * spacing
    const end = start + noteLen + 0.06

    // Bright square lead (arcade feel)
    const lead = osc(ctx, 'square', freq, start, end)
    const leadG = env(ctx, 0.002, 0.18, noteLen + 0.03, start)
    const leadF = lpf(ctx, Math.min(freq * 3, 8000), 1.5)
    const pan = ctx.createStereoPanner()
    pan.pan.value = (i / (notes.length - 1)) * 1.4 - 0.7
    lead.connect(leadF)
    leadF.connect(leadG)
    leadG.connect(pan)
    pan.connect(master)
    leadG.connect(i % 2 === 0 ? delayL : delayR)

    // Sine sweetener
    const sweet = osc(ctx, 'sine', freq, start, end)
    const sweetG = env(ctx, 0.003, 0.12, noteLen + 0.04, start)
    sweet.connect(sweetG)
    sweetG.connect(pan)

    // High octave ping
    const ping = osc(ctx, 'sine', freq * 2, start, start + 0.03)
    const pingG = env(ctx, 0.001, 0.06, 0.025, start)
    ping.connect(pingG)
    pingG.connect(master)
  })

  // Finale: crash shimmer + rising sweep
  const finaleT = t + notes.length * spacing
  const sweep = osc(ctx, 'sawtooth', 800, finaleT, finaleT + 0.25)
  sweep.frequency.exponentialRampToValueAtTime(4000, finaleT + 0.12)
  sweep.frequency.exponentialRampToValueAtTime(2000, finaleT + 0.25)
  const sweepG = env(ctx, 0.003, 0.1, 0.24, finaleT)
  const sweepF = lpf(ctx, 6000, 3)
  sweep.connect(sweepF)
  sweepF.connect(sweepG)
  sweepG.connect(master)

  // White noise sizzle
  const sizzle = noise(ctx, 0.15, finaleT)
  const sizzleG = env(ctx, 0.002, 0.08, 0.14, finaleT)
  const sizzleF = hpf(ctx, 6000)
  const sizzlePan = ctx.createStereoPanner()
  sizzlePan.pan.value = 0
  sizzle.connect(sizzleF)
  sizzleF.connect(sizzleG)
  sizzleG.connect(sizzlePan)
  sizzlePan.connect(master)

  // Final chord hit
  const chordFreqs = [1047, 1319, 1568]
  chordFreqs.forEach((f) => {
    const ch = osc(ctx, 'sine', f, finaleT, finaleT + 0.2)
    const chG = env(ctx, 0.002, 0.1, 0.18, finaleT)
    ch.connect(chG)
    chG.connect(master)
  })
}

// --- 低く短い失敗音 ---

export function playInvalid() {
  if (muted) return
  const ctx = getCtx()
  const t = ctx.currentTime
  const master = getMaster()

  // Single dull thud
  const o1 = osc(ctx, 'square', 100, t, t + 0.08)
  o1.frequency.exponentialRampToValueAtTime(60, t + 0.08)
  const g1 = env(ctx, 0.002, 0.2, 0.07, t)
  const f1 = lpf(ctx, 400)
  o1.connect(f1)
  f1.connect(g1)
  g1.connect(master)

  // Sub sine
  const o2 = osc(ctx, 'sine', 80, t, t + 0.06)
  const g2 = env(ctx, 0.002, 0.15, 0.05, t)
  o2.connect(g2)
  g2.connect(master)
}

// --- 寂しいが品のあるゲームオーバー ---

export function playGameOver() {
  if (muted) return
  const ctx = getCtx()
  const t = ctx.currentTime
  const master = getMaster()

  const duration = 1.8

  // Sad minor chord: Am (A3-C4-E4) slowly fading
  const voices = [
    { freq: 220, type: 'sine' as OscillatorType, vol: 0.14, pan: -0.3 },
    { freq: 262, type: 'triangle' as OscillatorType, vol: 0.12, pan: 0.0 },
    { freq: 330, type: 'sine' as OscillatorType, vol: 0.1, pan: 0.3 },
  ]

  voices.forEach(({ freq, type, vol, pan: panVal }) => {
    const o1 = osc(ctx, type, freq, t + 0.05, t + duration)
    // Slow vibrato for melancholy
    const lfo = osc(ctx, 'sine', 4.5, t, t + duration)
    const lfoG = ctx.createGain()
    lfoG.gain.value = 3
    lfo.connect(lfoG)
    lfoG.connect(o1.frequency)

    const g1 = env(ctx, 0.08, vol, duration - 0.15, t + 0.05)
    const f1 = lpf(ctx, 1200)
    f1.frequency.setValueAtTime(1200, t)
    f1.frequency.exponentialRampToValueAtTime(300, t + duration)
    const pan = ctx.createStereoPanner()
    pan.pan.value = panVal
    o1.connect(f1)
    f1.connect(g1)
    g1.connect(pan)
    pan.connect(master)
  })

  // Opening impact: soft thud
  const hit = osc(ctx, 'sine', 180, t, t + 0.15)
  hit.frequency.exponentialRampToValueAtTime(60, t + 0.15)
  const hitG = env(ctx, 0.003, 0.2, 0.14, t)
  const hitF = lpf(ctx, 600)
  hit.connect(hitF)
  hitF.connect(hitG)
  hitG.connect(master)

  // Descending bell tones: E5 → C5 → A4
  const bellNotes = [
    { freq: 659, time: 0.3 },
    { freq: 523, time: 0.7 },
    { freq: 440, time: 1.1 },
  ]

  bellNotes.forEach(({ freq, time }) => {
    const bell = osc(ctx, 'sine', freq, t + time, t + time + 0.5)
    const bellG = env(ctx, 0.005, 0.08, 0.45, t + time)
    const bellOvertone = osc(ctx, 'sine', freq * 2.02, t + time, t + time + 0.3)
    const bellOG = env(ctx, 0.003, 0.03, 0.25, t + time)
    bell.connect(bellG)
    bellG.connect(master)
    bellOvertone.connect(bellOG)
    bellOG.connect(master)
  })

  // Reverb-like tail using filtered delay
  const dly = ctx.createDelay(0.5)
  dly.delayTime.value = 0.2
  const dlyG = ctx.createGain()
  dlyG.gain.value = 0.15
  const dlyF = lpf(ctx, 800)
  dly.connect(dlyF)
  dlyF.connect(dlyG)
  dlyG.connect(master)
  dlyG.connect(dly) // feedback loop

  // Feed the last bell into delay
  const lastBell = bellNotes[bellNotes.length - 1]
  const feedBell = osc(ctx, 'sine', lastBell.freq, t + lastBell.time, t + lastBell.time + 0.3)
  const feedG = env(ctx, 0.005, 0.06, 0.25, t + lastBell.time)
  feedBell.connect(feedG)
  feedG.connect(dly)
}

export function playClearVoice() {
  if (muted) return
  const utterance = new SpeechSynthesisUtterance('おめでとうございます')
  utterance.lang = 'ja-JP'
  utterance.pitch = 1.2
  utterance.rate = 1.0
  const voices = speechSynthesis.getVoices()
  const jaVoice = voices.find(v => v.lang.startsWith('ja'))
  if (jaVoice) utterance.voice = jaVoice
  speechSynthesis.speak(utterance)
}
