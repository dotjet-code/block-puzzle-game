let audioCtx: AudioContext | null = null
let muted = false

function getCtx(): AudioContext {
  if (!audioCtx) {
    audioCtx = new AudioContext()
  }
  return audioCtx
}

export function setMuted(value: boolean) {
  muted = value
}

export function isMuted(): boolean {
  return muted
}

function playTone(
  frequency: number,
  duration: number,
  type: OscillatorType = 'square',
  volume = 0.15,
) {
  if (muted) return
  const ctx = getCtx()
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()

  osc.type = type
  osc.frequency.value = frequency
  gain.gain.value = volume
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration)

  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(ctx.currentTime)
  osc.stop(ctx.currentTime + duration)
}

export function playPlace() {
  playTone(520, 0.1, 'sine', 0.12)
  setTimeout(() => playTone(680, 0.08, 'sine', 0.1), 50)
}

export function playClear() {
  playTone(600, 0.1, 'sine', 0.15)
  setTimeout(() => playTone(800, 0.1, 'sine', 0.15), 80)
  setTimeout(() => playTone(1000, 0.15, 'sine', 0.12), 160)
}

export function playInvalid() {
  playTone(200, 0.12, 'square', 0.08)
}

export function playGameOver() {
  playTone(400, 0.2, 'sawtooth', 0.1)
  setTimeout(() => playTone(300, 0.2, 'sawtooth', 0.1), 200)
  setTimeout(() => playTone(200, 0.4, 'sawtooth', 0.08), 400)
}
