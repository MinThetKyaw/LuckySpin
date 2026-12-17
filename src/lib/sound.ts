/** Short synthesized cues. AudioContext is created only from a user action. */
export class DrawSound {
  private context: AudioContext | null = null
  private lastTick = -1

  private ready(): AudioContext | null {
    try {
      if (typeof AudioContext === 'undefined') return null
      if (!this.context || this.context.state === 'closed') this.context = new AudioContext()
      if (this.context.state === 'suspended') void this.context.resume().catch(() => {})
      return this.context
    } catch { return null }
  }

  private note(context: AudioContext, frequency: number, delay: number, duration: number, volume: number) {
    const start = context.currentTime + delay
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.type = 'sine'
    oscillator.frequency.setValueAtTime(frequency, start)
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.linearRampToValueAtTime(volume, start + 0.018)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
    oscillator.connect(gain).connect(context.destination)
    oscillator.onended = () => { oscillator.disconnect(); gain.disconnect() }
    oscillator.start(start)
    oscillator.stop(start + duration + 0.01)
  }

  prepare(): boolean { return this.ready() !== null }

  preview(): boolean {
    const context = this.ready()
    if (!context) return false
    this.note(context, 660, 0, 0.13, 0.08)
    this.note(context, 880, 0.11, 0.18, 0.08)
    return true
  }

  start(): boolean {
    const context = this.ready()
    if (!context) return false
    this.lastTick = -1
    this.note(context, 392, 0, 0.14, 0.07)
    this.note(context, 523, 0.11, 0.17, 0.07)
    return true
  }

  tick() {
    const context = this.context
    if (!context || context.state !== 'running' || context.currentTime - this.lastTick < 0.18) return
    this.lastTick = context.currentTime
    this.note(context, 520, 0, 0.055, 0.025)
  }

  reveal() {
    const context = this.context
    if (!context || context.state === 'closed') return
    if (context.state === 'suspended') void context.resume().catch(() => {})
    this.note(context, 523, 0, 0.32, 0.10)
    this.note(context, 659, 0.12, 0.34, 0.09)
    this.note(context, 784, 0.24, 0.48, 0.11)
  }

  stop() {
    const context = this.context
    this.context = null
    if (context && context.state !== 'closed') void context.close().catch(() => {})
  }
}
