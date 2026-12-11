import type { Cue } from './simulation.ts'

let audio: AudioContext | undefined
let lastHit = -1
export let muted = false
export function unlock() {
  if (!muted && window.AudioContext) {
    audio ??= new AudioContext()
    if (audio.state === 'suspended') void audio.resume()
  }
}
export function toggle() {
  muted = !muted
  unlock()
  play('ding')
}
export function play(cue: Cue) {
  if (!audio || muted) return
  const now = audio.currentTime
  if (cue === 'clack') {
    if (now - lastHit < 0.05) return
    lastHit = now
  }
  const notes = { clack: [345], bounce: [240], pop: [525], ding: [523, 659, 784, 1046] }[cue]
  notes.forEach((frequency, i) => {
    const t = now + i * 0.095
    const duration = cue === 'clack' ? 0.065 : 0.32
    const osc = audio!.createOscillator()
    const volume = audio!.createGain()
    osc.type = cue === 'ding' ? 'sine' : 'triangle'
    osc.frequency.setValueAtTime(frequency, t)
    osc.frequency.exponentialRampToValueAtTime(
      frequency * (cue === 'ding' ? 1 : cue === 'clack' ? 0.3 : 2.6),
      t + duration,
    )
    volume.gain.setValueAtTime(0.085, t)
    volume.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    osc.connect(volume).connect(audio!.destination)
    osc.start(t)
    osc.stop(t + duration)
  })
}
