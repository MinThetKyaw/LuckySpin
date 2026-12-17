export interface Winner { number: string; order: number; at: string; batch: number }

const spreadsheetPrefix = /^[\s\x00-\x1f]*[-=+@]/u // oxlint-disable-line no-control-regex
export function csvCell(value: string): string {
  const safe = spreadsheetPrefix.test(value) ? `'${value}` : value
  return `"${safe.replaceAll('"', '""')}"`
}

export function resultsCsv(winners: Winner[]): string {
  return '\uFEFF' + ['Order,Winner,Drawn at,Batch', ...winners.map((winner) => [winner.order, csvCell(winner.number), csvCell(winner.at), winner.batch].join(','))].join('\r\n')
}

export function resultsTxt(winners: Winner[]): string {
  return ['LuckySpin — Winner results', '', ...winners.map((winner) => `${winner.order}. ${winner.number} — ${winner.at} (Batch ${winner.batch})`)].join('\n')
}

export function download(content: string, extension: 'txt' | 'csv', mime: string) {
  const blob = new Blob([content], { type: `${mime};charset=utf-8` })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `luckyspin-winners-${new Date().toISOString().slice(0, 10)}.${extension}`
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
