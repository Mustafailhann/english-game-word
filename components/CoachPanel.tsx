import { useState } from 'react'
import { Bot, KeyRound, Plus, Sparkles, Trash2 } from 'lucide-react'
import {
  getStoredGeminiKey,
  requestCoach,
  saveCorrectionAsCard,
  setStoredGeminiKey,
  type CoachFeedback,
  type CoachMode,
} from '@/lib/coach'
import type { UI } from '@/lib/ui'
import { Bar, Speak } from './Atoms'

export function CoachButton({
  ui,
  mode,
  prompt,
  draft,
  context,
}: {
  ui: UI
  mode: CoachMode
  prompt: string
  draft: string
  context?: string
}) {
  const [loading, setLoading] = useState(false)
  const [feedback, setFeedback] = useState<CoachFeedback>()

  async function evaluate() {
    if (draft.trim().length < 5) {
      ui.toast('Önce kısa bir İngilizce taslak yaz.')
      return
    }
    setLoading(true)
    try {
      const res = await requestCoach({ mode, prompt, draft, context })
      setFeedback(res)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="stack">
      <button type="button" className="ghost" disabled={loading || draft.trim().length < 5} onClick={evaluate}>
        <Sparkles size={16} /> {loading ? 'Değerlendiriliyor…' : 'AI Koç ile Değerlendir'}
      </button>
      {feedback && (
        <section className="panel stack" aria-label="AI Koç geri bildirimi">
          <div className="between wrap">
            <strong><Bot size={16} className="mint" /> Koç Değerlendirmesi</strong>
            <span className="tag">
              {feedback.source === 'gemini' ? `Gemini · ${feedback.model}` : 'Çevrimdışı Rubrik'}
            </span>
          </div>
          {feedback.notice && <small>{feedback.notice}</small>}
          <div className="fields">
            <div>
              <div className="between"><small>Teknik</small><small>%{feedback.scores.technical}</small></div>
              <Bar value={feedback.scores.technical} max={100} />
            </div>
            <div>
              <div className="between"><small>Netlik</small><small>%{feedback.scores.clarity}</small></div>
              <Bar value={feedback.scores.clarity} max={100} />
            </div>
            <div>
              <div className="between"><small>Kurumsal Ton</small><small>%{feedback.scores.tone}</small></div>
              <Bar value={feedback.scores.tone} max={100} />
            </div>
          </div>
          <div className="stack">
            <strong className="mint">Güçlü yönler</strong>
            {feedback.strengths.map(line => <p key={line}>• {line}</p>)}
            <strong>Geliştirme önerileri</strong>
            {feedback.improvements.map(line => <p key={line}>• {line}</p>)}
          </div>
          <div className="example stack">
            <div className="between wrap">
              <strong>Kıdemli Denetçi Önerisi</strong>
              <Speak ui={ui} value={feedback.rewritten} />
            </div>
            <div lang="en">{feedback.rewritten}</div>
            <button
              type="button"
              className="ghost"
              style={{ alignSelf: 'flex-start' }}
              onClick={() => {
                let added = false
                ui.update(t => {
                  added = saveCorrectionAsCard(t, ui.words, {
                    wrong: draft,
                    right: feedback.rewritten,
                    tip: feedback.improvements[0],
                    tag: mode,
                  }).added
                })
                ui.toast(added ? 'Önerilen ifade FSRS kartı olarak kaydedildi!' : 'Bu ifade zaten kartlarında var.')
              }}
            >
              <Plus size={15} /> FSRS Kartı Yap
            </button>
          </div>
          <div className="example stack">
            <div className="between wrap">
              <strong>Takip sorusu (canlı prova)</strong>
              <Speak ui={ui} value={feedback.followUp} />
            </div>
            <div lang="en">{feedback.followUp}</div>
          </div>
        </section>
      )}
    </div>
  )
}

export function CoachSettingsCard({ ui }: { ui: UI }) {
  const [saved, setSaved] = useState(() => Boolean(getStoredGeminiKey()))
  const [input, setInput] = useState('')

  function saveKey(e: React.FormEvent) {
    e.preventDefault()
    if (!input.trim()) return
    setStoredGeminiKey(input)
    setSaved(true)
    setInput('')
    ui.toast('Gemini API anahtarı yalnızca bu tarayıcıda kaydedildi.')
  }

  function clearKey() {
    setStoredGeminiKey('')
    setSaved(false)
    ui.toast('Yerel Gemini API anahtarı silindi.')
  }

  return (
    <section className="panel stack" aria-labelledby="ai-coach-settings-title">
      <div className="between wrap">
        <h2 id="ai-coach-settings-title"><KeyRound size={19} /> AI Koç (Groq / Gemini)</h2>
        <span className="tag">{saved ? 'Kişisel anahtar aktif' : 'İsteğe bağlı'}</span>
      </div>
      <p>Canlı sohbet, altyazıdan kelime çıkarma ve yazma değerlendirmesi için ücretsiz <strong>Groq</strong> (<code>gsk_…</code>, kredi kartsız), <strong>OpenRouter</strong> (<code>sk-or-…</code>) veya <strong>Gemini</strong> (<code>AIza…</code>) API anahtarını yapıştır. Sağlayıcı otomatik algılanır.</p>
      <form className="row wrap" onSubmit={saveKey}>
        <input
          type="password"
          aria-label="AI API anahtarı"
          placeholder={saved ? 'Yeni anahtarla değiştir…' : 'gsk_… (Groq) veya AIza… (Gemini)'}
          value={input}
          onChange={e => setInput(e.target.value)}
          style={{ flex: 1, minWidth: 180 }}
        />
        <button className="ghost" disabled={!input.trim()}>Kaydet</button>
        {saved && (
          <button type="button" className="icon danger" aria-label="Anahtarı sil" onClick={clearKey}>
            <Trash2 size={17} />
          </button>
        )}
      </form>
      <small>Anahtar yalnızca bu tarayıcının yerel depolamasında kalır; JSON yedeklerine ve bulut eşitlemesine yazılmaz.</small>
      <button type="button" className="primary" onClick={() => ui.go('ai')}>
        <Sparkles size={16} /> AI Koç ve Sohbet Stüdyosunu Aç
      </button>
    </section>
  )
}
