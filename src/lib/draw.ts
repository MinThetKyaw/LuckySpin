export const MAX_PARTICIPANTS = 10_000
export const MAX_BATCH = 100

export function parseParticipants(raw: string) {
  const entries = raw.split(/[\s,]+/u).map((value) => value.trim()).filter(Boolean)
  const unique = [...new Set(entries)]
  return { entries, unique, duplicates: entries.length - unique.length }
}

export function generateRange(startText: string, endText: string, widthText: string): string[] {
  if (!/^\d+$/.test(startText) || !/^\d+$/.test(endText)) throw new Error('rangeInteger')
  const start = Number(startText), end = Number(endText)
  const width = widthText === '' ? 0 : Number(widthText)
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || !Number.isSafeInteger(width) || width < 0 || width > 20) throw new Error('rangeInteger')
  if (end < start) throw new Error('rangeOrder')
  if (end - start + 1 > MAX_PARTICIPANTS) throw new Error('rangeLimit')
  return Array.from({ length: end - start + 1 }, (_, index) => String(start + index).padStart(width, '0'))
}

export type RandomBytes = (array: Uint32Array<ArrayBuffer>) => Uint32Array<ArrayBuffer>
export const browserRandom: RandomBytes = (array) => crypto.getRandomValues(array)

export function uniformIndex(length: number, random: RandomBytes = browserRandom): number {
  if (!Number.isSafeInteger(length) || length < 1 || length > 0x1_0000_0000) throw new RangeError('Invalid pool length')
  const space = 0x1_0000_0000
  const limit = Math.floor(space / length) * length
  const bytes = new Uint32Array(new ArrayBuffer(4))
  let value: number
  do { value = random(bytes)[0] } while (value >= limit)
  return value % length
}

export function selectWinners(pool: string[], count: number, random: RandomBytes = browserRandom): string[] {
  if (!Number.isSafeInteger(count) || count < 1 || count > pool.length || count > MAX_BATCH) throw new RangeError('Invalid draw count')
  const available = [...pool]
  const selected: string[] = []
  for (let i = 0; i < count; i++) {
    const index = uniformIndex(available.length, random)
    selected.push(available[index])
    available[index] = available[available.length - 1]
    available.pop()
  }
  return selected
}
