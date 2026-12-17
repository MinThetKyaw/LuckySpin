import { describe, expect, it } from 'vitest'
import { generateRange, parseParticipants, selectWinners, uniformIndex } from './draw'
import { csvCell, resultsCsv } from './results'

describe('participant input', () => {
  it('preserves leading zeros and removes duplicates without weighting', () => {
    expect(parseParticipants('0001, 0002\n0001\t3')).toEqual({ entries: ['0001', '0002', '0001', '3'], unique: ['0001', '0002', '3'], duplicates: 1 })
  })
  it('generates padded ranges and rejects unsafe ranges', () => {
    expect(generateRange('1', '3', '4')).toEqual(['0001', '0002', '0003'])
    expect(() => generateRange('5', '3', '')).toThrow('rangeOrder')
    expect(() => generateRange('1.5', '3', '')).toThrow('rangeInteger')
    expect(() => generateRange('1', '10001', '')).toThrow('rangeLimit')
  })
})

describe('secure selection', () => {
  it('rejects out-of-range random words rather than applying biased modulo', () => {
    const words = [0xffff_ffff, 5]
    expect(uniformIndex(3, (array) => { array[0] = words.shift()!; return array })).toBe(2)
    expect(words).toHaveLength(0)
  })
  it('selects distinct winners and validates quantity', () => {
    const zero = (array: Uint32Array<ArrayBuffer>) => { array[0] = 0; return array }
    expect(selectWinners(['a', 'b', 'c'], 3, zero)).toEqual(['a', 'c', 'b'])
    expect(() => selectWinners([], 1, zero)).toThrow()
    expect(() => selectWinners(['a'], 2, zero)).toThrow()
  })
})

describe('export safety', () => {
  it('quotes CSV and neutralizes spreadsheet formula prefixes', () => {
    expect(csvCell('=1+1')).toBe('"\'=1+1"')
    expect(csvCell('a,"b"')).toBe('"a,""b"""')
    expect(resultsCsv([{ number: '0001', order: 1, at: '2026-12-17T00:00:00Z', batch: 1 }])).toContain('"0001"')
  })
})
