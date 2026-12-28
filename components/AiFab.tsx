import { useEffect, useRef, useState } from 'react'
import { Maximize2, Mic, Plus, RotateCcw, Send, Sparkles, Square, Volume2, VolumeX, X } from 'lucide-react'
import { chatScenarios, sendAiChat, type ChatTurn } from '@/lib/ai-studio'
import { getStoredGeminiKey, saveCorrectionAsCard } from '@/lib/coach'
import { day, grant } from '@/lib/engine'
import type { Page, UI } from '@/lib/ui'
import { Art, Speak } from './Atoms'

type SpeechRec = {
  lang: string
  interimResults: boolean
  maxAlternatives: number
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
  onerror: (() => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
}
type SpeechWindow = Window & { SpeechRecognition?: new () => SpeechRec; webkitSpeechRecognition?: new () => SpeechRec }

const QUICK_STARTS = [
  { label: 'Dizi sohbeti', scenarioId: 'movie-chat', prompt: 'I recently watched a great series and really enjoyed it.' },
  { label: 'Kafe sohbeti', scenarioId: 'coffee-chat', prompt: 'My week was busy, so I am happy to grab a coffee today.' },
  { label: 'Mülakat provası', scenarioId: 'audit-interview', prompt: 'I work on IT controls and enjoy checking how bank systems stay secure.' },
] as const

export function AiFab({ ui, page }: { ui: UI; page: Page }) {
  const [open, setOpen] = useState(false)
  const [scenarioId, setScenarioId] = useState(chatScenarios[0].id)
  const scenario = chatScenarios.find(s => s.id === scenarioId) ?? chatScenarios[0]
  const [turns, setTurns] = useState<ChatTurn[]>(() => [
    { role: 'assistant', text: chatScenarios[0].opening, tr: chatScenarios[0].openingTr },
  ])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [showTr, setShowTr] = useState(true)
  const [autoSpeak, setAutoSpeak] = useState(false)
  const [listening, setListening] = useState(false)
  const [notice, setNotice] = useState('')
  const feedRef = useRef<HTMLDivElement>(null)
  const recRef = useRef<SpeechRec | null>(null)
  const storedKey = getStoredGeminiKey()
  const providerLabel = !storedKey
    ? 'Hızlı İngilizce Asistanı'
    : storedKey.startsWith('gsk_')
      ? 'Groq aktif'
      : storedKey.startsWith('sk-or-')
        ? 'OpenRouter aktif'
        : 'Gemini aktif'
  const speechOk = typeof window !== 'undefined' && Boolean((window as SpeechWindow).SpeechRecognition || (window as SpeechWindow).webkitSpeechRecognition)

  useEffect(() => {
    if (open && feedRef.current) {
      feedRef.current.scrollTop = feedRef.current.scrollHeight
    }
  }, [turns, open, sending])

  // Hide the floating widget on the full-screen AI Koç page to avoid duplication.
  if (page === 'ai') return null

  function switchScenario(nextId: string) {
    const next = chatScenarios.find(s => s.id === nextId) ?? chatScenarios[0]
    setScenarioId(next.id)
    setTurns([{ role: 'assistant', text: next.opening, tr: next.openingTr }])
    setNotice('')
  }

  async function sendMessage(text: string, overrideScenarioId?: string) {
    const cleanText = text.trim()
    if (!cleanText || sending) return
    const targetScenarioId = overrideScenarioId ?? scenarioId
    const targetScenario = chatScenarios.find(s => s.id === targetScenarioId) ?? scenario

    let baseTurns = turns
    if (overrideScenarioId && overrideScenarioId !== scenarioId) {
      setScenarioId(targetScenario.id)
      baseTurns = [{ role: 'assistant', text: targetScenario.opening, tr: targetScenario.openingTr }]
    }

    setInput('')
    setSending(true)
    setNotice('')
    const history = baseTurns.map(t => ({ role: t.role, text: t.text }))
    setTurns([...baseTurns, { role: 'user', text: cleanText }])

    try {
      const res = await sendAiChat({
        scenarioId: targetScenario.id,
        level: ui.s.prefs.level,
        history,
        message: cleanText,
      })
      if (res.notice) setNotice(res.notice)
      setTurns(prev => {
        const next = [...prev]
        const idx = next.length - 1
        if (next[idx]?.role === 'user') {
          next[idx] = { ...next[idx], correction: res.correction, tipTr: res.tipTr }
        }
        next.push({ role: 'assistant', text: res.reply, tr: res.replyTr })
        return next
      })
      ui.update(t => {
        t.bests['ai:chat'] = (t.bests['ai:chat'] ?? 0) + 1
        grant(t, day() + ':ai-chat:' + (t.bests['ai:chat'] <= 3 ? t.bests['ai:chat'] : 'done'), 15, 2, 0)
      })
      if (autoSpeak && res.reply) ui.speak(res.reply)
    } finally {
      setSending(false)
    }
  }

  function dictate() {
    if (listening) { recRef.current?.stop(); return }
    const Ctor = (window as SpeechWindow).SpeechRecognition || (window as SpeechWindow).webkitSpeechRecognition
    if (!Ctor) return
    try {
      const rec = new Ctor()
      recRef.current = rec
      rec.lang = ui.s.prefs.accent
      rec.interimResults = false
      rec.maxAlternatives = 1
      rec.onresult = e => {
        const spoken = e.results[0]?.[0]?.transcript ?? ''
        if (spoken) setInput(prev => (prev ? `${prev} ${spoken}` : spoken))
      }
      rec.onerror = () => { setListening(false); ui.toast('Mikrofon dinlemesi başlatılamadı.') }
      rec.onend = () => setListening(false)
      setListening(true)
      rec.start()
    } catch {
      setListening(false)
    }
  }

  return (
    <>
      {open && (
        <section className="aiWidget" role="dialog" aria-label="AI Koç Hızlı Sohbet">
          <div className="aiWidgetHead">
            <div className="row" style={{ gap: 10 }}>
              <span className="aiHeroAvatar">
                <Art n={6} size={36} />
                <i className="aiOnlineDot" aria-hidden />
              </span>
              <div>
                <strong>AI Koç</strong>
                <small>{providerLabel}</small>
              </div>
            </div>
            <div className="row" style={{ gap: 4 }}>
              <button
                type="button"
                className="icon"
                title={autoSpeak ? 'Otomatik sesli yanıt açık' : 'Otomatik sesli yanıt kapalı'}
                aria-label="Otomatik sesli yanıt"
                aria-pressed={autoSpeak}
                onClick={() => setAutoSpeak(!autoSpeak)}
              >
                {autoSpeak ? <Volume2 size={16} className="mint" /> : <VolumeX size={16} />}
              </button>
              <button
                type="button"
                className="icon"
                title="Tam ekran AI Stüdyo"
                aria-label="Tam ekran AI Stüdyo"
                onClick={() => { setOpen(false); ui.go('ai') }}
              >
                <Maximize2 size={16} />
              </button>
              <button
                type="button"
                className="icon"
                title="Sohbeti sıfırla"
                aria-label="Sohbeti sıfırla"
                onClick={() => switchScenario(scenarioId)}
              >
                <RotateCcw size={16} />
              </button>
              <button
                type="button"
                className="icon"
                title="Kapat"
                aria-label="AI Koç penceresini kapat"
                onClick={() => setOpen(false)}
              >
                <X size={18} />
              </button>
            </div>
          </div>

          <div className="aiWidgetControls">
            <select
              aria-label="Hızlı senaryo"
              value={scenarioId}
              onChange={e => switchScenario(e.target.value)}
            >
              {chatScenarios.map(s => (
                <option key={s.id} value={s.id}>{s.category} · {s.title}</option>
              ))}
            </select>
            <button type="button" className="textLink" onClick={() => setShowTr(!showTr)}>
              {showTr ? 'TR gizle' : 'TR göster'}
            </button>
          </div>

          <div className="aiWidgetFeed" ref={feedRef}>
            {turns.map((turn, i) => (
              <div key={i} className={'aiBubble ' + (turn.role === 'user' ? 'user' : 'bot')}>
                <div className="between" style={{ gap: 6 }}>
                  <small><strong>{turn.role === 'user' ? 'Sen' : scenario.partner}</strong></small>
                  {turn.role === 'assistant' && <Speak ui={ui} value={turn.text} />}
                </div>
                <div lang="en">{turn.text}</div>
                {showTr && turn.tr && <small className="aiTr">{turn.tr}</small>}
                {turn.correction && (
                  <div className="aiFix">
                    <small className="mint"><b>Daha doğal:</b> <span lang="en">{turn.correction}</span></small>
                    {turn.tipTr && <small>{turn.tipTr}</small>}
                    <button
                      type="button"
                      className="textLink"
                      style={{ justifyContent: 'flex-start', padding: '2px 0', minHeight: 26, fontSize: 12 }}
                      onClick={() => {
                        let added = false
                        ui.update(t => {
                          added = saveCorrectionAsCard(t, ui.words, {
                            wrong: turn.text,
                            right: turn.correction!,
                            tip: turn.tipTr,
                            tag: scenario.title,
                          }).added
                        })
                        ui.toast(added ? 'Düzeltme FSRS kartına kaydedildi!' : 'Bu ifade zaten kartlarında var.')
                      }}
                    >
                      <Plus size={13} /> FSRS Kartı Yap
                    </button>
                  </div>
                )}
              </div>
            ))}
            {sending && <div className="aiBubble bot"><small>AI Koç yazıyor…</small></div>}
            {notice && <small style={{ padding: '0 4px' }}>{notice}</small>}
          </div>

          {turns.length <= 1 && (
            <div className="aiQuickChips">
              {QUICK_STARTS.map(q => (
                <button
                  key={q.label}
                  type="button"
                  className="chip"
                  onClick={() => sendMessage(q.prompt, q.scenarioId)}
                >
                  <Sparkles size={13} /> {q.label}
                </button>
              ))}
            </div>
          )}

          <form
            className="aiWidgetInput"
            onSubmit={e => {
              e.preventDefault()
              void sendMessage(input)
            }}
          >
            <input
              aria-label="Hızlı sohbet mesajı"
              placeholder="İngilizce yaz…"
              value={input}
              onChange={e => setInput(e.target.value)}
            />
            {speechOk && (
              <button
                type="button"
                className="icon"
                aria-label="Mikrofonla söyle"
                onClick={dictate}
              >
                {listening ? <Square size={16} /> : <Mic size={16} />}
              </button>
            )}
            <button
              type="submit"
              className="primary aiSendBtn"
              aria-label="Mesaj gönder"
              disabled={sending || !input.trim()}
            >
              <Send size={16} />
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className={'aiFab ' + (open ? 'active' : '')}
        aria-label={open ? 'AI Koç sohbetini kapat' : 'AI Koç sohbetini aç'}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <span className="aiHeroAvatar">
          <Art n={6} size={40} />
          <i className="aiOnlineDot" aria-hidden />
        </span>
        <span className="aiFabText">
          <strong>AI Koç</strong>
          <small>{open ? 'Kapat' : 'İngilizce sor'}</small>
        </span>
      </button>
    </>
  )
}
