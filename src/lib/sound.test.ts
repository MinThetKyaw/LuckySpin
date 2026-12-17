import { afterEach, expect, it, vi } from 'vitest'
import { DrawSound } from './sound'

afterEach(() => vi.unstubAllGlobals())

it('schedules preview, draw, rolling, and reveal cues, then releases audio', () => {
  const starts: number[] = []
  class FakeAudioContext {
    state = 'running'
    currentTime = 0
    destination = {}
    createOscillator() {
      return {
        type: 'sine', frequency: { setValueAtTime: () => {} },
        connect: (gain: unknown) => gain, start: (at: number) => starts.push(at),
        stop: () => {}, disconnect: () => {}, onended: null,
      }
    }
    createGain() {
      return { gain: { setValueAtTime: () => {}, linearRampToValueAtTime: () => {}, exponentialRampToValueAtTime: () => {} }, connect: () => {}, disconnect: () => {} }
    }
    close() { this.state = 'closed'; return Promise.resolve() }
    resume() { this.state = 'running'; return Promise.resolve() }
  }
  vi.stubGlobal('AudioContext', FakeAudioContext)
  const audio = new DrawSound()
  expect(audio.prepare()).toBe(true)
  expect(audio.preview()).toBe(true)
  expect(audio.start()).toBe(true)
  audio.tick()
  audio.tick() // ticks are throttled
  audio.reveal()
  expect(starts).toHaveLength(8)
  audio.stop()
})
