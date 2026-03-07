let audioCtx: AudioContext | null = null
let compressor: DynamicsCompressorNode | null = null
let muted = false

function getCtx(): AudioContext {
  if (!audioCtx) {
    audioCtx = new AudioContext()
    compressor = audioCtx.createDynamicsCompressor()
    compressor.threshold.value = -24
    compressor.knee.value = 12
    compressor.ratio.value = 4
    compressor.attack.value = 0.003
    compressor.release.value = 0.15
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

function lpf(ctx: AudioContext, freq: number): BiquadFilterNode {
  const f = ctx.createBiquadFilter()
  f.type = 'lowpass'
  f.frequency.value = freq
  f.Q.value = 1
  return f
}

// --- Effects ---

export function playPlace() {
  if (muted) return
  const ctx = getCtx()
  const t = ctx.currentTime
  const master = getMaster()

  // Layer 1: punchy sine with pitch drop
  const o1 = osc(ctx, 'sine', 880, t, t + 0.12)
  o1.frequency.exponentialRampToValueAtTime(440, t + 0.12)
  const g1 = env(ctx, 0.005, 0.25, 0.11, t)
  o1.connect(g1)
  g1.connect(master)

  // Layer 2: click transient
  const o2 = osc(ctx, 'square', 1200, t, t + 0.03)
  const g2 = env(ctx, 0.001, 0.12, 0.025, t)
  const f2 = lpf(ctx, 2000)
  o2.connect(f2)
  f2.connect(g2)
  g2.connect(master)

  // Layer 3: body sine
  const o3 = osc(ctx, 'triangle', 520, t + 0.01, t + 0.1)
  const g3 = env(ctx, 0.005, 0.15, 0.08, t + 0.01)
  o3.connect(g3)
  g3.connect(master)
}

export function playClear() {
  if (muted) return
  const ctx = getCtx()
  const t = ctx.currentTime
  const master = getMaster()

  const notes = [523, 659, 784, 1047, 1319]
  const noteLen = 0.07
  const spacing = 0.06

  // Stereo delay for shimmer
  const delay = ctx.createDelay(0.5)
  delay.delayTime.value = 0.12
  const delayGain = ctx.createGain()
  delayGain.gain.value = 0.3
  const panL = ctx.createStereoPanner()
  panL.pan.value = -0.6
  const panR = ctx.createStereoPanner()
  panR.pan.value = 0.6

  delay.connect(delayGain)
  delayGain.connect(panR)
  panR.connect(master)

  notes.forEach((freq, i) => {
    const start = t + i * spacing
    const end = start + noteLen + 0.08

    // Main tone
    const o1 = osc(ctx, 'sine', freq, start, end)
    const g1 = env(ctx, 0.005, 0.2, noteLen + 0.06, start)
    const pan1 = ctx.createStereoPanner()
    pan1.pan.value = (i / (notes.length - 1)) * 1.2 - 0.6
    o1.connect(g1)
    g1.connect(pan1)
    pan1.connect(master)

    // Octave shimmer
    const o2 = osc(ctx, 'sine', freq * 2, start, end)
    const g2 = env(ctx, 0.005, 0.08, noteLen + 0.04, start)
    o2.connect(g2)
    g2.connect(panL)
    panL.connect(master)
    g2.connect(delay)

    // Triangle sub
    const o3 = osc(ctx, 'triangle', freq * 0.5, start, end)
    const g3 = env(ctx, 0.01, 0.1, noteLen + 0.04, start)
    o3.connect(g3)
    g3.connect(master)
  })

  // Final sparkle burst
  const sparkleTime = t + notes.length * spacing
  const sparkle = osc(ctx, 'sine', 2637, sparkleTime, sparkleTime + 0.15)
  sparkle.frequency.exponentialRampToValueAtTime(3520, sparkleTime + 0.05)
  sparkle.frequency.exponentialRampToValueAtTime(2093, sparkleTime + 0.15)
  const sg = env(ctx, 0.005, 0.12, 0.14, sparkleTime)
  const sf = lpf(ctx, 4000)
  sparkle.connect(sf)
  sf.connect(sg)
  sg.connect(master)
}

export function playInvalid() {
  if (muted) return
  const ctx = getCtx()
  const t = ctx.currentTime
  const master = getMaster()

  // Two quick low buzzes
  for (let i = 0; i < 2; i++) {
    const start = t + i * 0.08
    const o1 = osc(ctx, 'square', 150, start, start + 0.06)
    const g1 = env(ctx, 0.002, 0.15, 0.05, start)
    const f1 = lpf(ctx, 800)
    o1.connect(f1)
    f1.connect(g1)
    g1.connect(master)

    const o2 = osc(ctx, 'sawtooth', 120, start, start + 0.06)
    const g2 = env(ctx, 0.002, 0.08, 0.05, start)
    const f2 = lpf(ctx, 600)
    o2.connect(f2)
    f2.connect(g2)
    g2.connect(master)
  }
}

export function playGameOver() {
  if (muted) return
  const ctx = getCtx()
  const t = ctx.currentTime
  const master = getMaster()

  // Dramatic descending chord
  const chordNotes = [
    { freq: 440, endFreq: 110, type: 'sawtooth' as OscillatorType },
    { freq: 554, endFreq: 138, type: 'sawtooth' as OscillatorType },
    { freq: 330, endFreq: 82, type: 'square' as OscillatorType },
  ]

  const duration = 1.2

  chordNotes.forEach(({ freq, endFreq, type }, i) => {
    const o1 = osc(ctx, type, freq, t, t + duration)
    o1.frequency.exponentialRampToValueAtTime(endFreq, t + duration)
    const g1 = env(ctx, 0.01, 0.12, duration - 0.02, t)
    const f1 = lpf(ctx, 1500)
    f1.frequency.exponentialRampToValueAtTime(200, t + duration)
    const pan = ctx.createStereoPanner()
    pan.pan.value = (i - 1) * 0.5
    o1.connect(f1)
    f1.connect(g1)
    g1.connect(pan)
    pan.connect(master)
  })

  // Sub rumble
  const sub = osc(ctx, 'sine', 80, t, t + duration)
  sub.frequency.exponentialRampToValueAtTime(30, t + duration)
  const subG = env(ctx, 0.02, 0.18, duration - 0.05, t)
  sub.connect(subG)
  subG.connect(master)

  // Impact hit
  const hit = osc(ctx, 'square', 600, t, t + 0.08)
  hit.frequency.exponentialRampToValueAtTime(100, t + 0.08)
  const hitG = env(ctx, 0.001, 0.2, 0.07, t)
  const hitF = lpf(ctx, 2000)
  hit.connect(hitF)
  hitF.connect(hitG)
  hitG.connect(master)
}
