import type { Winner } from './results'

export const STORAGE_KEY = 'luckyspin:v1'
export interface SavedState {
  language: 'en' | 'my'; participants: string; drawCount: number; removeWinners: boolean;
  animation: boolean; duration: number; sound: boolean; winners: Winner[]
}

export const defaults: SavedState = { language: 'en', participants: '', drawCount: 1, removeWinners: true, animation: true, duration: 3, sound: false, winners: [] }

export function restore(): SavedState {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
    if (!data || typeof data !== 'object') return defaults
    const value = data as Record<string, unknown>
    const winners = Array.isArray(value.winners) && value.winners.length <= 10_000 && value.winners.every((w) => w && typeof w.number === 'string' && w.number.length <= 200 && typeof w.at === 'string' && Number.isFinite(Date.parse(w.at)) && Number.isSafeInteger(w.order) && Number.isSafeInteger(w.batch)) ? value.winners as Winner[] : []
    return {
      language: value.language === 'my' ? 'my' : 'en',
      participants: typeof value.participants === 'string' && value.participants.length <= 150_000 ? value.participants : '',
      drawCount: typeof value.drawCount === 'number' && Number.isSafeInteger(value.drawCount) && value.drawCount >= 1 && value.drawCount <= 100 ? value.drawCount : 1,
      removeWinners: typeof value.removeWinners === 'boolean' ? value.removeWinners : true,
      animation: typeof value.animation === 'boolean' ? value.animation : true,
      duration: [0, 2, 3, 5].includes(value.duration as number) ? value.duration as number : 3,
      sound: typeof value.sound === 'boolean' ? value.sound : false,
      winners,
    }
  } catch { return defaults }
}

export function save(state: SavedState): boolean {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); return true } catch { return false }
}
