import { useEffect, useMemo, useRef, useState } from 'react'
import { FastForward, Mic, Play, RotateCcw, Square, Timer, Volume2 } from 'lucide-react'
import { everydaySpeakingTopics } from '@/data/everyday'
import { interviewQuestions } from '@/data/interviews'
import { answer, day, grant, studyPool } from '@/lib/engine'
import { sentenceParts } from '@/lib/term'
import type { UI } from '@/lib/ui'
import { Bar, Toggle } from './Atoms'

const SHADOW_SPEEDS = [
  { rate: 0.75, label: '0.75× Yavaş' },
  { rate: 1, label: '1.0× Doğal' },
  { rate: 1.15, label: '1.15× Akıcı' },
] as const

const ROUNDS_432 = [
  { seconds: 90, title: 'Tur 1 · 90 sn', hint: 'Fikirlerini rahatça toparla ve temel yapıyı kur.' },
  { seconds: 60, title: 'Tur 2 · 60 sn', hint: 'Aynı fikirleri daha az duraksayarak ve daha net anlat.' },
  { seconds: 45, title: 'Tur 3 · 45 sn', hint: 'Tereddütsüz, akıcı ve yüksek tempoda son sunumu yap.' },
] as const

/** Split a sentence into short rhythmic chunks for shadowing karaoke highlight. */
export function shadowingChunks(text: string): string[] {
  const byClause = text
    .split(/(?<=[,;:.!?])\s+/)
    .flatMap(part => (part.split(/\s+/).length > 6 ? sentenceParts(part, 3) : [part]))
    .map(p => p.trim())
    .filter(Boolean)
  return byClause.length ? byClause : [text.trim()]
}

export function FluencyStudio({ ui }: { ui: UI }) {
  const [mode, setMode] = useState<'shadow' | '432'>('shadow')

  return (
    <div className="stack">
      <div className="row wrap">
        <Toggle active={mode === 'shadow'} onClick={() => setMode('shadow')}>
          <FastForward size={15} /> Gölgeleme (Shadowing)
        </Toggle>
        <Toggle active={mode === '432'} onClick={() => setMode('432')}>
          <Timer size={15} /> 4/3/2 Akıcılık Konuşması
        </Toggle>
      </div>
      {mode === 'shadow' ? <ShadowingView ui={ui} /> : <FourThreeTwoView ui={ui} />}
    </div>
  )
}

function ShadowingView({ ui }: { ui: UI }) {
  const [scope, setScope] = useState<'all' | 'daily' | 'pro'>('all')
  const [allWords] = useState(() => {
    const seen = new Set<string>()
    return studyPool(ui.s, ui.words).filter(w => {
      const sentence = w.technical || w.ex
      if (!sentence || seen.has(sentence)) return false
      seen.add(sentence)
      return true
    })
  })
  const list = useMemo(() => {
    if (scope === 'daily') return allWords.filter(w => w.cat === 'Günlük İngilizce' || w.cat === 'YouTube')
    if (scope === 'pro') return allWords.filter(w => w.cat !== 'Günlük İngilizce' && w.cat !== 'YouTube')
    return allWords
  }, [allWords, scope])
  const [pos, setPos] = useState(0)
  const [speedIndex, setSpeedIndex] = useState(0)
  const [doneSpeeds, setDoneSpeeds] = useState<number[]>([])
  const [activeChunk, setActiveChunk] = useState(-1)
  const [recording, setRecording] = useState(false)
  const [audioUrl, setAudioUrl] = useState('')
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const recRef = useRef<MediaRecorder | null>(null)
  const mounted = useRef(true)

  const word = list[pos % Math.max(1, list.length)]
  const sentence = word?.technical || word?.ex || ''
  const translation = word?.technical ? (word.technicalTr || word.translation) : (word?.translation || '')
  const chunks = useMemo(() => shadowingChunks(sentence), [sentence])
  const speed = SHADOW_SPEEDS[speedIndex]
  const canRecord = typeof MediaRecorder !== 'undefined' && Boolean(navigator.mediaDevices?.getUserMedia)

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      if (timerRef.current) clearInterval(timerRef.current)
      recRef.current?.stream.getTracks().forEach(t => t.stop())
    }
  }, [])

  useEffect(() => () => { if (audioUrl) URL.revokeObjectURL(audioUrl) }, [audioUrl])

  if (!word) return <p>Gölgeleme için örnek cümle bulunamadı.</p>

  function clearHighlight() {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
    setActiveChunk(-1)
  }

  function playShadow() {
    clearHighlight()
    ui.speak(sentence, speed.rate)
    setActiveChunk(0)
    // Approximate pacing per chunk (~380ms per word scaled by rate)
    const wordsPerChunk = Math.max(2, sentence.split(/\s+/).length / chunks.length)
    const stepMs = Math.max(600, Math.round((wordsPerChunk * 390) / speed.rate))
    let idx = 0
    timerRef.current = setInterval(() => {
      idx++
      if (idx >= chunks.length) {
        clearHighlight()
        setDoneSpeeds(prev => (prev.includes(speedIndex) ? prev : [...prev, speedIndex]))
      } else {
        setActiveChunk(idx)
      }
    }, stepMs)
  }

  async function toggleRecord() {
    if (recording) {
      recRef.current?.stop()
      return
    }
    let stream: MediaStream | undefined
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (!mounted.current) { stream.getTracks().forEach(t => t.stop()); return }
      const recorder = new MediaRecorder(stream)
      recRef.current = recorder
      const data: Blob[] = []
      recorder.ondataavailable = e => data.push(e.data)
      recorder.onstop = () => {
        recorder.stream.getTracks().forEach(t => t.stop())
        if (mounted.current) {
          setAudioUrl(URL.createObjectURL(new Blob(data, { type: recorder.mimeType })))
          setRecording(false)
        }
      }
      recorder.start()
      setRecording(true)
      playShadow()
    } catch {
      stream?.getTracks().forEach(t => t.stop())
      ui.toast('Mikrofon açılamadı. Yine de sesle birlikte gölgeleme yapabilirsin.')
    }
  }

  function completeRound() {
    clearHighlight()
    ui.update(t => {
      answer(t, word, 5, true, false, 3000)
      t.bests['fluency:shadowing'] = (t.bests['fluency:shadowing'] ?? 0) + 1
      grant(t, day() + ':shadow:' + word.id, 20, 2, 0)
    })
    ui.toast('Gölgeleme turu kaydedildi! (+20 XP)')
    setPos(p => p + 1)
    setSpeedIndex(0)
    setDoneSpeeds([])
    setAudioUrl('')
  }

  return (
    <div className="stack">
      <div className="between wrap">
        <span className="tag">{word.cat} · Gölgeleme</span>
        <small>Tamamlanan hızlar: {doneSpeeds.length}/3</small>
      </div>
      <div className="row wrap">
        {([['all', 'Tümü'], ['daily', 'Günlük / Medya'], ['pro', 'Mesleki']] as const).map(([key, label]) => (
          <Toggle key={key} active={scope === key} onClick={() => { clearHighlight(); setScope(key); setPos(0); setDoneSpeeds([]) }}>
            {label}
          </Toggle>
        ))}
      </div>
      <p>Sesi başlat ve yarım saniye gecikmeyle eşzamanlı tekrar et. Ritmi oturttukça hızı artır.</p>
      <div className="row wrap">
        {SHADOW_SPEEDS.map((s, i) => (
          <Toggle key={s.label} active={speedIndex === i} onClick={() => setSpeedIndex(i)}>
            {s.label}{doneSpeeds.includes(i) ? ' ✓' : ''}
          </Toggle>
        ))}
      </div>
      <div className="example stack">
        <div className="row wrap" lang="en" style={{ fontSize: 20, lineHeight: 1.7 }}>
          {chunks.map((chunk, i) => (
            <span
              key={i}
              style={{
                padding: '2px 6px',
                borderRadius: 6,
                background: i === activeChunk ? 'var(--tint)' : 'transparent',
                color: i === activeChunk ? 'var(--mint)' : undefined,
                transition: 'background 150ms ease',
              }}
            >
              {chunk}
            </span>
          ))}
        </div>
        <p>{translation}</p>
      </div>
      <div className="row wrap">
        <button className="primary" onClick={playShadow}>
          <Volume2 size={18} /> Dinle ve Gölgele ({speed.label})
        </button>
        {canRecord && (
          <button className="ghost" onClick={toggleRecord}>
            {recording ? <><Square size={17} /> Kaydı Bitir</> : <><Mic size={17} /> Sesimle Birlikte Kaydet</>}
          </button>
        )}
      </div>
      {audioUrl && <audio controls src={audioUrl} />}
      <div className="row wrap">
        <button className="ghost" onClick={completeRound}>Turu Tamamla ve Sonraki Cümle</button>
        <button className="textLink" onClick={() => { clearHighlight(); setPos(p => p + 1); setDoneSpeeds([]); setAudioUrl('') }}>
          Cümleyi Değiştir
        </button>
      </div>
    </div>
  )
}

type SpeechRecEvent = {
  results: ArrayLike<{ isFinal?: boolean } & ArrayLike<{ transcript: string }>>
}
type ContinuousSpeechRec = {
  lang: string
  continuous: boolean
  interimResults: boolean
  onresult: ((e: SpeechRecEvent) => void) | null
  onerror: (() => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
}
type SpeechWindow = Window & {
  SpeechRecognition?: new () => ContinuousSpeechRec
  webkitSpeechRecognition?: new () => ContinuousSpeechRec
}

function FourThreeTwoView({ ui }: { ui: UI }) {
  const [track, setTrack] = useState<'daily' | 'audit'>('daily')
  const topics = track === 'daily' ? everydaySpeakingTopics : interviewQuestions
  const [promptIndex, setPromptIndex] = useState(0)
  const [round, setRound] = useState(0)
  const [running, setRunning] = useState(false)
  const [remaining, setRemaining] = useState<number>(ROUNDS_432[0].seconds)
  const [completedRounds, setCompletedRounds] = useState<number[]>([])
  const [measureWpm, setMeasureWpm] = useState(false)
  const [spokenWords, setSpokenWords] = useState(0)
  const [roundStats, setRoundStats] = useState<Record<number, { words: number; wpm: number; seconds: number }>>({})
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const recRef = useRef<ContinuousSpeechRec | null>(null)
  const speechOk = typeof window !== 'undefined' && Boolean((window as SpeechWindow).SpeechRecognition || (window as SpeechWindow).webkitSpeechRecognition)

  const prompt = topics[promptIndex % topics.length]
  const currentRound = ROUNDS_432[round]

  useEffect(() => () => {
    if (intervalRef.current) clearInterval(intervalRef.current)
    recRef.current?.stop()
  }, [])

  function stopSpeech() {
    try { recRef.current?.stop() } catch { /* ignore */ }
    recRef.current = null
  }

  function startSpeech() {
    if (!measureWpm || !speechOk) return
    const Ctor = (window as SpeechWindow).SpeechRecognition || (window as SpeechWindow).webkitSpeechRecognition
    if (!Ctor) return
    stopSpeech()
    try {
      const rec = new Ctor()
      recRef.current = rec
      rec.lang = ui.s.prefs.accent
      rec.continuous = true
      rec.interimResults = true
      rec.onresult = e => {
        let total = 0
        for (let i = 0; i < e.results.length; i++) {
          const text = e.results[i]?.[0]?.transcript?.trim() ?? ''
          if (text) total += text.split(/\s+/).filter(Boolean).length
        }
        setSpokenWords(total)
      }
      rec.onerror = () => { recRef.current = null }
      rec.start()
    } catch {
      recRef.current = null
    }
  }

  function stopTimer() {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
    stopSpeech()
    setRunning(false)
  }

  function finishCurrentRound() {
    stopTimer()
    const spent = Math.max(1, currentRound.seconds - remaining)
    if (spokenWords > 0) {
      const wpm = Math.round((spokenWords * 60) / spent)
      setRoundStats(prev => ({ ...prev, [round]: { words: spokenWords, wpm, seconds: spent } }))
    }
    setSpokenWords(0)
    const nextDone = completedRounds.includes(round) ? completedRounds : [...completedRounds, round]
    setCompletedRounds(nextDone)
    if (round < ROUNDS_432.length - 1) {
      const nextRound = round + 1
      setRound(nextRound)
      setRemaining(ROUNDS_432[nextRound].seconds)
      ui.toast(`Tur ${round + 1} tamamlandı! Şimdi aynı fikri ${ROUNDS_432[nextRound].seconds} saniyede daha akıcı anlat.`)
    } else {
      ui.update(t => {
        t.bests['fluency:432'] = (t.bests['fluency:432'] ?? 0) + 1
        grant(t, day() + ':fluency432:' + prompt.id, 40, 5, 0)
      })
      ui.toast('4/3/2 akıcılık döngüsü tamamlandı! (+40 XP)')
    }
  }

  function startTimer() {
    if (running) { stopTimer(); return }
    setRunning(true)
    startSpeech()
    intervalRef.current = setInterval(() => {
      setRemaining(prev => {
        if (prev <= 1) {
          if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null }
          stopSpeech()
          setRunning(false)
          return 0
        }
        return prev - 1
      })
    }, 1000)
  }

  function selectPrompt(nextIdx: number) {
    stopTimer()
    setPromptIndex(nextIdx)
    setRound(0)
    setRemaining(ROUNDS_432[0].seconds)
    setCompletedRounds([])
    setSpokenWords(0)
    setRoundStats({})
  }

  function resetAll() {
    stopTimer()
    setRound(0)
    setRemaining(ROUNDS_432[0].seconds)
    setCompletedRounds([])
    setSpokenWords(0)
    setRoundStats({})
  }

  const elapsed = currentRound.seconds - remaining
  const liveWpm = elapsed >= 3 && spokenWords > 0 ? Math.round((spokenWords * 60) / elapsed) : 0

  return (
    <div className="stack">
      <div className="row wrap">
        <Toggle active={track === 'daily'} onClick={() => { stopTimer(); setTrack('daily'); setPromptIndex(0); setRound(0); setRemaining(ROUNDS_432[0].seconds); setCompletedRounds([]); setSpokenWords(0); setRoundStats({}) }}>
          Günlük & Medya ({everydaySpeakingTopics.length})
        </Toggle>
        <Toggle active={track === 'audit'} onClick={() => { stopTimer(); setTrack('audit'); setPromptIndex(0); setRound(0); setRemaining(ROUNDS_432[0].seconds); setCompletedRounds([]); setSpokenWords(0); setRoundStats({}) }}>
          Mülakat & Denetim ({interviewQuestions.length})
        </Toggle>
        {speechOk && (
          <Toggle active={measureWpm} onClick={() => setMeasureWpm(!measureWpm)}>
            <Mic size={14} /> Hız Ölçümü (WPM)
          </Toggle>
        )}
      </div>
      <label>
        Konuşma konusu
        <select value={promptIndex} onChange={e => selectPrompt(Number(e.target.value))}>
          {topics.map((q, i) => <option key={q.id} value={i}>{q.title}</option>)}
        </select>
      </label>
      <div className="example stack">
        <div lang="en"><strong>{prompt.question}</strong></div>
        <small>{prompt.hint}</small>
      </div>
      <div className="row wrap">
        {ROUNDS_432.map((r, i) => (
          <Toggle
            key={r.title}
            active={round === i}
            onClick={() => { stopTimer(); setRound(i); setRemaining(r.seconds); setSpokenWords(0) }}
          >
            {r.title}{completedRounds.includes(i) ? ' ✓' : ''}{roundStats[i] ? ` · ${roundStats[i].wpm} WPM` : ''}
          </Toggle>
        ))}
      </div>
      <div className="panel stack center">
        <small>{currentRound.hint}</small>
        <h2 style={{ fontSize: 36, fontVariantNumeric: 'tabular-nums' }}>
          {String(Math.floor(remaining / 60)).padStart(2, '0')}:{String(remaining % 60).padStart(2, '0')}
        </h2>
        {measureWpm && (spokenWords > 0 || running) && (
          <small className="mint">Algılanan: {spokenWords} kelime{liveWpm > 0 ? ` · ~${liveWpm} WPM` : ''}</small>
        )}
        <Bar value={elapsed} max={currentRound.seconds} />
        <div className="row wrap">
          <button className="primary" onClick={startTimer}>
            {running ? <><Square size={17} /> Duraklat</> : <><Play size={17} fill="currentColor" /> {remaining === currentRound.seconds ? 'Konuşmaya Başla' : 'Devam Et'}</>}
          </button>
          <button className="ghost" onClick={finishCurrentRound}>
            {round < 2 ? 'Turu Bitir ve Hızlan' : 'Döngüyü Tamamla'}
          </button>
          <button className="textLink" onClick={resetAll}>
            <RotateCcw size={15} /> Sıfırla
          </button>
        </div>
      </div>
      <small>Paul Nation 4/3/2 tekniği: Aynı konuyu kısalan sürelerde üç kez anlatmak duraksamayı ve zihinsel çeviriyi hızla azaltır.</small>
    </div>
  )
}
