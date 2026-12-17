import { useEffect, useMemo, useRef, useState } from 'react'
import { Award, Check, ChevronDown, Copy, Download, Expand, Minimize, Moon, Play, RotateCcw, Settings2, ShieldCheck, SkipForward, Square, Sun, Trash2, Trophy, Volume2, VolumeX } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { en, my, type Key } from './i18n'
import { generateRange, MAX_BATCH, MAX_PARTICIPANTS, parseParticipants, selectWinners } from './lib/draw'
import { download, resultsCsv, resultsTxt, type Winner } from './lib/results'
import { DrawSound } from './lib/sound'
import { defaults, restore, save, type SavedState } from './lib/storage'

type ConfirmAction = 'replace' | 'clear' | 'reset' | null
type DrawStatus = 'idle' | 'drawing' | 'completed'

export default function LuckySpin() {
  const [state, setState] = useState<SavedState>(restore)
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try { return localStorage.getItem('luckyspin:theme') === 'dark' ? 'dark' : 'light' } catch { return 'light' }
  })
  const [status, setStatus] = useState<DrawStatus>('idle')
  const [display, setDisplay] = useState('— — — —')
  const [latest, setLatest] = useState<string[]>([])
  const [rangeStart, setRangeStart] = useState('1'), [rangeEnd, setRangeEnd] = useState('100'), [rangeWidth, setRangeWidth] = useState('')
  const [error, setError] = useState(''), [notice, setNotice] = useState('')
  const [confirm, setConfirm] = useState<ConfirmAction>(null), [pendingRange, setPendingRange] = useState<string[]>([])
  const [advancedOpen, setAdvancedOpen] = useState(false), [stageOnly, setStageOnly] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const stageRef = useRef<HTMLElement>(null), timerRef = useRef<ReturnType<typeof setTimeout> | null>(null), rollRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const pendingRef = useRef<string[] | null>(null), busyRef = useRef(false)
  const [sound] = useState(() => new DrawSound())
  const t = (key: Key) => (state.language === 'en' ? en : my)[key]
  const update = (patch: Partial<SavedState>) => setState((current) => ({ ...current, ...patch }))
  const parsed = useMemo(() => parseParticipants(state.participants), [state.participants])
  const removed = useMemo(() => new Set(state.winners.map((winner) => winner.number)), [state.winners])
  const pool = useMemo(() => state.removeWinners ? parsed.unique.filter((number) => !removed.has(number)) : parsed.unique, [state.removeWinners, parsed.unique, removed])
  const cryptoReady = typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function'
  const validCount = Number.isSafeInteger(state.drawCount) && state.drawCount >= 1 && state.drawCount <= MAX_BATCH && state.drawCount <= pool.length
  const canDraw = cryptoReady && parsed.unique.length > 0 && parsed.unique.length <= MAX_PARTICIPANTS && validCount && status !== 'drawing'
  const drawBlockedReason = !cryptoReady ? t('cryptoUnavailable')
    : !parsed.unique.length ? t('noParticipants')
    : parsed.unique.length > MAX_PARTICIPANTS ? t('tooMany')
    : !pool.length ? t('exhausted')
    : !Number.isSafeInteger(state.drawCount) || state.drawCount < 1 || state.drawCount > MAX_BATCH ? t('countInvalid')
    : state.drawCount > pool.length ? `${t('onlyAvailable')} ${pool.length} ${t('eligibleRemaining')}`
    : ''

  useEffect(() => { document.documentElement.lang = state.language; document.title = `LuckySpin — ${(state.language === 'en' ? en : my).tagline}` }, [state.language])
  useEffect(() => { document.documentElement.dataset.theme = theme; document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#11121b' : '#f8f9fc'); try { localStorage.setItem('luckyspin:theme', theme) } catch { /* Appearance still works without storage. */ } }, [theme])
  useEffect(() => { const media = matchMedia('(prefers-reduced-motion: reduce)'); const handler = () => setReducedMotion(media.matches); media.addEventListener('change', handler); return () => media.removeEventListener('change', handler) }, [])
  useEffect(() => { const timer = setTimeout(() => { if (!save(state)) setNotice((state.language === 'en' ? en : my).storageFailed) }, 350); return () => clearTimeout(timer) }, [state])
  useEffect(() => { const handler = () => { if (!document.fullscreenElement) setStageOnly(false) }; document.addEventListener('fullscreenchange', handler); return () => document.removeEventListener('fullscreenchange', handler) }, [])
  useEffect(() => { const handler = (event: KeyboardEvent) => { if (event.key === 'Escape' && stageOnly && !document.fullscreenElement) setStageOnly(false) }; document.addEventListener('keydown', handler); return () => document.removeEventListener('keydown', handler) }, [stageOnly])
  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); if (rollRef.current) clearInterval(rollRef.current); sound.stop() }, [sound])

  function notify(message: string) { setNotice(message); setTimeout(() => setNotice(''), 3500) }
  function showError(key: Key) { setError(t(key)); setTimeout(() => setError(''), 5000) }
  function toggleSound() {
    if (!state.sound && !sound.preview()) return showError('soundUnavailable')
    if (state.sound) sound.stop()
    update({ sound: !state.sound })
  }
  function cancelDraw() {
    if (!busyRef.current) return
    if (timerRef.current) clearTimeout(timerRef.current)
    if (rollRef.current) clearInterval(rollRef.current)
    timerRef.current = null; rollRef.current = null; pendingRef.current = null; busyRef.current = false
    sound.stop(); setDisplay('— — — —'); setLatest([]); setStatus('idle')
  }
  function finishDraw() {
    if (!busyRef.current || !pendingRef.current) return
    if (timerRef.current) clearTimeout(timerRef.current)
    if (rollRef.current) clearInterval(rollRef.current)
    const selected = pendingRef.current; pendingRef.current = null; busyRef.current = false
    const at = new Date().toISOString()
    setState((current) => {
      const batch = (current.winners.at(-1)?.batch ?? 0) + 1
      const items: Winner[] = selected.map((number, index) => ({ number, order: current.winners.length + index + 1, at, batch }))
      return { ...current, winners: [...current.winners, ...items] }
    })
    setDisplay(selected[0]); setLatest(selected); setStatus('completed')
    if (state.sound) sound.reveal()
  }
  function startDraw() {
    if (busyRef.current) return
    if (!cryptoReady) return showError('cryptoUnavailable')
    if (!parsed.unique.length) return showError('noParticipants')
    if (parsed.unique.length > MAX_PARTICIPANTS) return showError('tooMany')
    if (!pool.length) return showError('exhausted')
    if (!validCount) return showError('countInvalid')
    try {
      pendingRef.current = selectWinners(pool, state.drawCount); busyRef.current = true; setLatest([]); setError('')
      const duration = state.animation && !reducedMotion ? state.duration * 1000 : 0
      if (state.sound && !(duration === 0 ? sound.prepare() : sound.start())) showError('soundUnavailable')
      if (duration === 0) { finishDraw(); return }
      setStatus('drawing')
      let index = 0
      rollRef.current = setInterval(() => { setDisplay(pool[index++ % pool.length]); if (state.sound) sound.tick() }, 85)
      timerRef.current = setTimeout(finishDraw, duration)
    } catch { showError('cryptoUnavailable'); busyRef.current = false; pendingRef.current = null }
  }
  function createRange() {
    try {
      const numbers = generateRange(rangeStart.trim(), rangeEnd.trim(), rangeWidth.trim())
      if (state.participants.trim() || state.winners.length) { setPendingRange(numbers); setConfirm('replace') }
      else { update({ participants: numbers.join('\n') }); notify(t('rangeGenerated')) }
      setError('')
    } catch (cause) { showError((cause instanceof Error ? cause.message : 'rangeInteger') as Key) }
  }
  function confirmAction() {
    if (confirm === 'replace') { update({ participants: pendingRange.join('\n'), winners: [] }); setLatest([]); setDisplay('— — — —'); setStatus('idle'); notify(t('rangeGenerated')) }
    if (confirm === 'clear') { update({ winners: [] }); setLatest([]); setDisplay('— — — —'); setStatus('idle'); notify(t('historyCleared')) }
    if (confirm === 'reset') { setState(defaults); setLatest([]); setDisplay('— — — —'); setStatus('idle'); setRangeStart('1'); setRangeEnd('100'); setRangeWidth(''); notify(t('allReset')) }
    setConfirm(null)
  }
  async function copy(text: string) { try { await navigator.clipboard.writeText(text); notify(t('copied')) } catch { showError('copyFailed') } }
  async function toggleFullscreen() {
    if (document.fullscreenElement) { await document.exitFullscreen(); setStageOnly(false); return }
    setStageOnly(true)
    try { if (stageRef.current?.requestFullscreen) await stageRef.current.requestFullscreen(); else notify(t('fullscreenFailed')) }
    catch { notify(t('fullscreenFailed')) }
  }
  const timeFormat = new Intl.DateTimeFormat(state.language === 'my' ? 'my-MM' : 'en-US', { dateStyle: 'medium', timeStyle: 'short' })
  const isFullscreen = stageOnly || Boolean(document.fullscreenElement)

  return <div className={`app-shell ${stageOnly ? 'stage-only' : ''}`}>
    <header className="site-header"><div className="brand"><span className="brand-mark">✦</span><span>LuckySpin</span></div><div className="header-actions"><div className="language-switch" role="group" aria-label={t('language')}><button className={state.language === 'en' ? 'active' : ''} onClick={() => update({ language: 'en' })} aria-pressed={state.language === 'en'}>EN</button><button className={state.language === 'my' ? 'active' : ''} onClick={() => update({ language: 'my' })} aria-pressed={state.language === 'my'}>MY</button></div><Button variant="ghost" size="icon" className="icon-button theme-toggle" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} aria-label={theme === 'light' ? t('darkMode') : t('lightMode')} title={theme === 'light' ? t('darkMode') : t('lightMode')}>{theme === 'light' ? <Moon/> : <Sun/>}</Button><Button variant="ghost" size="icon" className="icon-button header-fullscreen" onClick={toggleFullscreen} aria-label={isFullscreen ? t('exitFullscreen') : t('fullscreen')}>{isFullscreen ? <Minimize/> : <Expand/>}</Button></div></header>
    <main className="main-grid">
      <aside className="panel config-panel" aria-label={t('configuration')}>
        <h2 className="panel-heading"><Settings2 size={21}/>{t('configuration')}</h2>
        <div className="section-block"><label className="field-label" htmlFor="participants">{t('participants')}</label><Textarea id="participants" className="participant-input" value={state.participants} onChange={(e) => update({ participants: e.target.value })} placeholder={t('participantHint')} disabled={status === 'drawing'} spellCheck={false}/><div className="participant-stats"><span>{parsed.entries.length} {t('entered')}</span><span>{parsed.unique.length} {t('unique')}</span><span>{pool.length} {t('remaining')}</span></div>{parsed.duplicates > 0 && <p className="inline-note"><Check size={13}/>{parsed.duplicates} {t('duplicates')}</p>}</div>
        <div className="section-block"><h3 className="subheading">{t('range')}</h3><div className="range-row"><label>{t('from')}<Input inputMode="numeric" value={rangeStart} onChange={(e) => setRangeStart(e.target.value)} disabled={status === 'drawing'}/></label><label>{t('to')}<Input inputMode="numeric" value={rangeEnd} onChange={(e) => setRangeEnd(e.target.value)} disabled={status === 'drawing'}/></label><label>{t('width')}<Input inputMode="numeric" value={rangeWidth} onChange={(e) => setRangeWidth(e.target.value)} placeholder="—" disabled={status === 'drawing'}/></label></div><Button variant="outline" className="secondary-button full-width" onClick={createRange} disabled={status === 'drawing'}>{t('generate')}</Button></div>
        <div className="section-block"><label className="field-label" htmlFor="draw-count">{t('drawCount')}</label><Input id="draw-count" type="number" min={1} max={MAX_BATCH} className="count-input" value={state.drawCount} onChange={(e) => update({ drawCount: Number(e.target.value) })} disabled={status === 'drawing'}/></div>
        <div className="section-block last-section"><h3 className="subheading">{t('options')}</h3><div className="switch-row"><label htmlFor="remove-winners">{t('removeWinners')}</label><Switch id="remove-winners" checked={state.removeWinners} onCheckedChange={(value) => update({ removeWinners: value })} disabled={status === 'drawing'}/></div><button className="advanced-toggle" onClick={() => setAdvancedOpen(!advancedOpen)} aria-expanded={advancedOpen}>{t('settings')}<ChevronDown size={17} className={advancedOpen ? 'rotated' : ''}/></button>{advancedOpen && <div className="advanced-options"><div className="switch-row"><label htmlFor="animation">{t('animation')}</label><Switch id="animation" checked={state.animation} onCheckedChange={(value) => update({ animation: value })} disabled={status === 'drawing'}/></div><label className="field-label" htmlFor="duration">{t('duration')}</label><select id="duration" className="native-select" value={state.duration} onChange={(e) => update({ duration: Number(e.target.value) })} disabled={status === 'drawing' || !state.animation}><option value="0">{t('instant')}</option><option value="2">2 {t('seconds')}</option><option value="3">3 {t('seconds')}</option><option value="5">5 {t('seconds')}</option></select></div>}</div><Button variant="outline" className="secondary-button reset-button" onClick={() => setConfirm('reset')} disabled={status === 'drawing'}><RotateCcw size={16}/>{t('resetAll')}</Button>
      </aside>
      <section className={`stage ${status}`} ref={stageRef} aria-label="LuckySpin"><div className="stage-content"><div className="stage-status"><span className="status-dot"/>{status === 'drawing' ? t('drawing') : status === 'completed' ? latest.length > 1 ? `${latest.length} ${t('winners')}` : t('winner') : parsed.unique.length ? t('ready') : t('addNumbers')}</div>{status !== 'idle' && (status !== 'completed' || latest.length === 1) && <div className={`stage-number ${display.length > 12 ? 'number-long' : display.length > 6 ? 'number-medium' : ''}`} aria-hidden="true"><span className="number-value">{display}</span></div>}{latest.length > 1 && <div className="batch-winners">{latest.map((number) => <span key={number}>{number}</span>)}</div>}<div className="stage-actions">{status === 'drawing' ? <><Button className="draw-button" onClick={cancelDraw}><Square size={19} fill="currentColor"/>{t('stop')}</Button><Button variant="ghost" className="skip-button" onClick={finishDraw}><SkipForward size={17}/>{t('skip')}</Button></> : <Button className="draw-button" onClick={startDraw} disabled={!canDraw} aria-describedby={drawBlockedReason ? 'draw-blocked-reason' : undefined}><Play size={21} fill="currentColor"/>{status === 'completed' ? t('drawAgain') : t('startDraw')}</Button>}<Button variant="ghost" className="sound-control" onClick={toggleSound} disabled={status === 'drawing'} aria-pressed={state.sound} aria-label={state.sound ? t('soundOn') : t('soundOff')}>{state.sound ? <Volume2 size={17}/> : <VolumeX size={17}/>}<span>{state.sound ? t('soundOn') : t('soundOff')}</span></Button></div>{status !== 'drawing' && drawBlockedReason && <p id="draw-blocked-reason" className="stage-hint">{drawBlockedReason}</p>}{error && <p className="stage-error" role="alert">{error}</p>}</div><Button variant="ghost" size="icon" className="stage-fullscreen" onClick={toggleFullscreen} aria-label={isFullscreen ? t('exitFullscreen') : t('fullscreen')}>{isFullscreen ? <Minimize/> : <Expand/>}</Button><div className="sr-only" role="status" aria-live="polite">{status === 'completed' ? `${t('winners')}: ${latest.join(', ')}` : status === 'drawing' ? t('drawing') : ''}</div></section>
      <aside className="panel history-panel" aria-label={t('history')}><div className="history-heading"><h2 className="panel-heading"><Trophy size={22}/>{t('history')}</h2><span>{state.winners.length} {t('records')}</span></div>{state.winners.length === 0 ? <div className="history-empty"><Award size={58} strokeWidth={1.25}/><h3>{t('noWinners')}</h3><p>{t('historyHint')}</p></div> : <div className="winner-list">{[...state.winners].reverse().map((winner) => <div className="winner-card" key={`${winner.batch}-${winner.order}`}><span className="winner-order">#{winner.order}</span><div><strong>{winner.number}</strong><small>{timeFormat.format(new Date(winner.at))} · {t('batch')} {winner.batch}</small></div><Button variant="ghost" size="icon" onClick={() => void copy(winner.number)} aria-label={`${t('copyNumbers')}: ${winner.number}`}><Copy size={16}/></Button></div>)}</div>}<div className="history-actions"><div className="action-grid"><Button variant="outline" className="secondary-button" disabled={!state.winners.length} onClick={() => void copy(state.winners.map((w) => w.number).join('\n'))}><Copy size={15}/>{t('copyNumbers')}</Button><Button variant="outline" className="secondary-button" disabled={!state.winners.length} onClick={() => void copy(resultsTxt(state.winners))}><Copy size={15}/>{t('copyResults')}</Button><Button variant="outline" className="secondary-button" disabled={!state.winners.length} onClick={() => download(resultsTxt(state.winners), 'txt', 'text/plain')}><Download size={15}/>{t('exportTxt')}</Button><Button variant="outline" className="secondary-button" disabled={!state.winners.length} onClick={() => download(resultsCsv(state.winners), 'csv', 'text/csv')}><Download size={15}/>{t('exportCsv')}</Button></div><Button variant="ghost" className="clear-button" disabled={!state.winners.length || status === 'drawing'} onClick={() => setConfirm('clear')}><Trash2 size={14}/>{t('clearHistory')}</Button><p className="export-note">{t('exportNote')}</p></div></aside>
    </main><footer className="site-footer"><div><ShieldCheck size={17}/>{t('privacy')}</div><small>{t('localTrust')}</small></footer>{notice && <div className="toast" role="status">{notice}</div>}
    <AlertDialog open={confirm !== null} onOpenChange={(open) => { if (!open) setConfirm(null) }}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>{confirm ? t(`${confirm}Title` as Key) : ''}</AlertDialogTitle><AlertDialogDescription>{confirm ? t(`${confirm}Description` as Key) : ''}</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>{t('cancel')}</AlertDialogCancel><AlertDialogAction onClick={confirmAction}>{t('confirm')}</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
  </div>
}
