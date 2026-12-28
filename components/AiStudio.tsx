import { useMemo, useRef, useState } from 'react'
import { BookOpen, Bot, KeyRound, MessageCircle, Mic, Plus, RotateCcw, Send, Sparkles, Square, Wand2 } from 'lucide-react'
import {
  chatScenarios,
  extractVocabWithAi,
  generateStoryWithAi,
  sendAiChat,
  type ChatTurn,
  type ExtractedVocabItem,
  type GeneratedStory,
} from '@/lib/ai-studio'
import { getStoredGeminiKey, saveCorrectionAsCard } from '@/lib/coach'
import { day, grant, shuffle, weakWords } from '@/lib/engine'
import { uniqueWords } from '@/lib/storage'
import type { Word } from '@/data/words'
import type { UI } from '@/lib/ui'
import { Speak, Toggle } from './Atoms'
import { Feedback } from './Learn'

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

export function AiStudio({ ui }: { ui: UI }) {
  const [tab, setTab] = useState<'chat' | 'extract' | 'story'>('chat')
  const hasKey = Boolean(getStoredGeminiKey())

  return (
    <div className="focus stack">
      <div className="between wrap">
        <div className="row wrap">
          <Toggle active={tab === 'chat'} onClick={() => setTab('chat')}>
            <MessageCircle size={15} /> Canlı Sohbet Partneri
          </Toggle>
          <Toggle active={tab === 'extract'} onClick={() => setTab('extract')}>
            <Wand2 size={15} /> Altyazı / Metinden Kelime Çıkar
          </Toggle>
          <Toggle active={tab === 'story'} onClick={() => setTab('story')}>
            <BookOpen size={15} /> Kişisel i+1 Hikâye Üret
          </Toggle>
        </div>
        <button className="textLink" onClick={() => ui.go('profile')}>
          <KeyRound size={15} /> {hasKey ? 'Gemini anahtarı aktif' : 'Gemini anahtarı ekle'}
        </button>
      </div>

      {tab === 'chat' && <LiveChatView ui={ui} />}
      {tab === 'extract' && <AiExtractView ui={ui} />}
      {tab === 'story' && <AiStoryView ui={ui} />}
    </div>
  )
}

function LiveChatView({ ui }: { ui: UI }) {
  const [scenarioId, setScenarioId] = useState(chatScenarios[0].id)
  const scenario = chatScenarios.find(s => s.id === scenarioId) ?? chatScenarios[0]
  const [turns, setTurns] = useState<ChatTurn[]>(() => [
    { role: 'assistant', text: scenario.opening, tr: scenario.openingTr },
  ])
  const [input, setInput] = useState('')
  const [showTr, setShowTr] = useState(true)
  const [autoSpeak, setAutoSpeak] = useState(false)
  const [sending, setSending] = useState(false)
  const [listening, setListening] = useState(false)
  const [notice, setNotice] = useState('')
  const recRef = useRef<SpeechRec | null>(null)
  const speechOk = typeof window !== 'undefined' && Boolean((window as SpeechWindow).SpeechRecognition || (window as SpeechWindow).webkitSpeechRecognition)

  function switchScenario(nextId: string) {
    const next = chatScenarios.find(s => s.id === nextId) ?? chatScenarios[0]
    setScenarioId(next.id)
    setTurns([{ role: 'assistant', text: next.opening, tr: next.openingTr }])
    setInput('')
    setNotice('')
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

  async function send(e: React.FormEvent) {
    e.preventDefault()
    const message = input.trim()
    if (!message || sending) return
    setInput('')
    setSending(true)
    setNotice('')

    const history = turns.map(t => ({ role: t.role, text: t.text }))
    setTurns(prev => [...prev, { role: 'user', text: message }])

    try {
      const res = await sendAiChat({
        scenarioId: scenario.id,
        level: ui.s.prefs.level,
        history,
        message,
      })
      if (res.notice) setNotice(res.notice)
      setTurns(prev => {
        const updated = [...prev]
        const lastUserIdx = updated.length - 1
        if (updated[lastUserIdx]?.role === 'user') {
          updated[lastUserIdx] = {
            ...updated[lastUserIdx],
            correction: res.correction,
            tipTr: res.tipTr,
          }
        }
        updated.push({ role: 'assistant', text: res.reply, tr: res.replyTr })
        return updated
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

  return (
    <section className="panel stack" aria-label="Canlı AI sohbet">
      <div className="between wrap">
        <h2><Bot className="mint" /> {scenario.title}</h2>
        <div className="row wrap">
          <Toggle active={autoSpeak} onClick={() => setAutoSpeak(!autoSpeak)}>Otomatik sesli yanıt</Toggle>
          <Toggle active={showTr} onClick={() => setShowTr(!showTr)}>Türkçe çeviri</Toggle>
          <button className="textLink" onClick={() => switchScenario(scenarioId)}>
            <RotateCcw size={15} /> Yeni sohbet
          </button>
        </div>
      </div>

      <label>
        Sohbet senaryosu (Günlük veya Mesleki)
        <select value={scenarioId} onChange={e => switchScenario(e.target.value)}>
          {chatScenarios.map(s => (
            <option key={s.id} value={s.id}>{s.category} · {s.title}</option>
          ))}
        </select>
      </label>

      {notice && <small>{notice}</small>}

      <div className="stack">
        {turns.map((turn, i) => (
          <div
            key={i}
            className="example stack"
            style={turn.role === 'user' ? { borderColor: 'var(--mint)' } : undefined}
          >
            <div className="between wrap">
              <strong>{turn.role === 'user' ? 'Sen' : scenario.partner}</strong>
              {turn.role === 'assistant' && <Speak ui={ui} value={turn.text} />}
            </div>
            <div lang="en">{turn.text}</div>
            {showTr && turn.tr && <p>{turn.tr}</p>}
            {turn.correction && (
              <div className="stack" style={{ paddingTop: 6, borderTop: '1px solid var(--line)' }}>
                <small className="mint"><strong>Daha doğal söyleniş:</strong> <span lang="en">{turn.correction}</span></small>
                {turn.tipTr && <small>{turn.tipTr}</small>}
                <button
                  type="button"
                  className="textLink"
                  style={{ alignSelf: 'flex-start', padding: '2px 0', minHeight: 28 }}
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
                    ui.toast(added ? 'Düzeltme kişisel FSRS kartı olarak kaydedildi!' : 'Bu ifade zaten kartlarında var.')
                  }}
                >
                  <Plus size={14} /> FSRS Kartı Yap
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      <form className="stack" onSubmit={send}>
        <textarea
          rows={3}
          aria-label="İngilizce mesajın"
          placeholder="İngilizce cevabını yaz (veya mikrofonla söyle)…"
          value={input}
          onChange={e => setInput(e.target.value)}
        />
        <div className="row wrap">
          <button className="primary" disabled={sending || !input.trim()}>
            <Send size={16} /> {sending ? 'Yanıt bekleniyor…' : 'Gönder'}
          </button>
          {speechOk && (
            <button type="button" className="ghost" onClick={dictate}>
              {listening ? <><Square size={16} /> Dinlemeyi Durdur</> : <><Mic size={16} /> Mikrofonla Söyle</>}
            </button>
          )}
        </div>
      </form>
    </section>
  )
}

function AiExtractView({ ui }: { ui: UI }) {
  const [sourceText, setSourceText] = useState('')
  const [tag, setTag] = useState('YouTube')
  const [loading, setLoading] = useState(false)
  const [notice, setNotice] = useState('')
  const [items, setItems] = useState<ExtractedVocabItem[]>([])

  async function runExtract(e: React.FormEvent) {
    e.preventDefault()
    if (sourceText.trim().length < 15 || loading) return
    setLoading(true)
    setNotice('')
    try {
      const res = await extractVocabWithAi(sourceText, ui.s.prefs.level)
      setItems(res.items)
      if (res.notice) setNotice(res.notice)
      else ui.toast(`${res.items.length} kelime ve deyim çıkarıldı!`)
    } finally {
      setLoading(false)
    }
  }

  function addAll(startNow: boolean) {
    const asWords: Word[] = items.map(it => ({
      id: 'user-' + crypto.randomUUID(),
      en: it.en,
      tr: it.tr,
      cat: it.cat || 'YouTube',
      level: ui.s.prefs.level,
      ex: it.ex,
      translation: it.translation,
      source: 'Kişisel',
      verified: false,
      tags: tag.trim() ? [tag.trim()] : ['YouTube'],
    }))
    const fresh = uniqueWords(asWords, ui.words)
    if (!fresh.length) {
      ui.toast('Çıkarılan tüm kelimeler zaten kütüphanende var.')
      return
    }
    ui.update(t => {
      t.words = [...fresh, ...t.words]
      for (const w of fresh) {
        if (!t.hard.includes(w.id)) t.hard.push(w.id)
      }
    })
    ui.toast(`${fresh.length} kelime FSRS destene eklendi!`)
    if (startNow) ui.start('Kişisel')
  }

  return (
    <section className="panel stack" aria-label="Altyazıdan kelime çıkarıcı">
      <h2><Wand2 className="mint" /> YouTube Altyazısı veya Metinden Kelime Çıkar</h2>
      <p>İzlediğin bir YouTube videosunun İngilizce altyazısını, dizi repliğini veya makale paragrafını yapıştır. Gemini en faydalı kelime ve deyimleri Türkçe anlam ve örneklerle FSRS destene hazırlar.</p>
      <form className="stack" onSubmit={runExtract}>
        <label>
          Liste / Video etiketi
          <input value={tag} onChange={e => setTag(e.target.value)} maxLength={80} placeholder="Ör. YouTube · Tech Review" />
        </label>
        <label>
          İngilizce altyazı veya metin
          <textarea
            rows={7}
            placeholder="YouTube transkriptini veya İngilizce bir paragrafı buraya yapıştır…"
            value={sourceText}
            onChange={e => setSourceText(e.target.value)}
          />
        </label>
        <button className="primary" disabled={loading || sourceText.trim().length < 15}>
          <Sparkles size={16} /> {loading ? 'Kelimeler çıkarılıyor…' : 'Gemini ile Kelimeleri Çıkar'}
        </button>
      </form>
      {notice && <small>{notice}</small>}
      {items.length > 0 && (
        <div className="stack">
          <h3>Çıkarılan ifadeler ({items.length})</h3>
          {items.map((it, i) => (
            <div key={i} className="example stack">
              <div className="between wrap">
                <strong lang="en">{it.en}</strong>
                <span>{it.tr}</span>
              </div>
              {it.ex && <small lang="en">{it.ex}</small>}
              {it.translation && <small>{it.translation}</small>}
            </div>
          ))}
          <div className="row wrap">
            <button className="primary" onClick={() => addAll(true)}>
              <Plus size={16} /> FSRS Desteme Ekle ve Hemen Çalış
            </button>
            <button className="ghost" onClick={() => addAll(false)}>
              Sadece Kütüphaneye Ekle
            </button>
          </div>
        </div>
      )}
    </section>
  )
}

function AiStoryView({ ui }: { ui: UI }) {
  const [topic, setTopic] = useState('A funny weekend movie night with friends')
  const [loading, setLoading] = useState(false)
  const [story, setStory] = useState<GeneratedStory>()
  const [showTr, setShowTr] = useState(false)
  const [step, setStep] = useState(0)
  const [picked, setPicked] = useState('')
  const [score, setScore] = useState(0)

  const targetWeak = useMemo(() => weakWords(ui.s, ui.words).slice(0, 5).map(w => w.en), [ui.s, ui.words])
  const shuffledOpts = useMemo(
    () => (story ? story.questions.map(q => shuffle([...q.options])) : []),
    [story],
  )

  async function buildStory(e: React.FormEvent) {
    e.preventDefault()
    if (topic.trim().length < 2 || loading) return
    setLoading(true)
    setStep(0)
    setPicked('')
    setScore(0)
    setShowTr(false)
    try {
      const res = await generateStoryWithAi(topic, ui.s.prefs.level, targetWeak)
      setStory(res)
    } finally {
      setLoading(false)
    }
  }

  const currentQ = story?.questions[step]

  return (
    <section className="panel stack" aria-label="Kişiselleştirilmiş okuma üretici">
      <h2><BookOpen className="mint" /> Kişiselleştirilmiş i+1 Okuma & Diyalog Üret</h2>
      <p>İstediğin herhangi bir günlük veya mesleki konuyu yaz; Gemini seviyene ({ui.s.prefs.level}) uygun doğal bir metin ve 3 anlama sorusu üretsin.</p>
      {targetWeak.length > 0 && (
        <small>Zayıf kelimelerinden otomatik eklenecekler: <strong>{targetWeak.join(', ')}</strong></small>
      )}
      <div className="row wrap">
        {['A funny weekend movie night', 'Ordering street food while traveling', 'A favorite tech YouTube video', 'Explaining a bank IT audit finding'].map(preset => (
          <Toggle key={preset} active={topic === preset} onClick={() => setTopic(preset)}>{preset}</Toggle>
        ))}
      </div>
      <form className="row wrap" onSubmit={buildStory}>
        <input
          aria-label="Hikâye konusu"
          value={topic}
          onChange={e => setTopic(e.target.value)}
          placeholder="İstediğin bir konu yaz (ör. Football match, Coffee shop, Cloud outage)…"
          style={{ flex: 1, minWidth: 200 }}
        />
        <button className="primary" disabled={loading || topic.trim().length < 2}>
          <Sparkles size={16} /> {loading ? 'Üretiliyor…' : 'Metin Üret'}
        </button>
      </form>

      {story && (
        <div className="stack">
          {story.notice && <small>{story.notice}</small>}
          <div className="between wrap">
            <h3 lang="en">{story.title}</h3>
            <div className="row">
              <Speak ui={ui} value={story.story} />
              <Toggle active={showTr} onClick={() => setShowTr(!showTr)}>Türkçe çeviri</Toggle>
            </div>
          </div>
          <div className="example stack">
            <div lang="en" style={{ fontSize: 18, lineHeight: 1.7 }}>{story.story}</div>
            {showTr && <p>{story.storyTr}</p>}
          </div>
          {currentQ ? (
            <div className="stack">
              <small>Anlama sorusu {step + 1} / {story.questions.length}</small>
              <h3 lang="en">{currentQ.q}</h3>
              {picked ? (
                <Feedback
                  ok={picked === currentQ.options[0]}
                  expected={currentQ.options[0]}
                  next={() => {
                    const nextStep = step + 1
                    setPicked('')
                    setStep(nextStep)
                    if (nextStep >= story.questions.length) {
                      ui.update(t => { grant(t, day() + ':ai-story', 30, 4, 0) })
                    }
                  }}
                />
              ) : (
                <div className="options single">
                  {shuffledOpts[step]?.map(opt => (
                    <button key={opt} lang="en" onClick={() => {
                      setPicked(opt)
                      if (opt === currentQ.options[0]) setScore(s => s + 1)
                    }}>{opt}</button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="example between wrap">
              <strong>Tebrikler! {score} / {story.questions.length} doğru.</strong>
              <button className="ghost" onClick={() => { setStep(0); setScore(0); setPicked('') }}>Soruları Tekrar Çöz</button>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
