export type LlmResult =
  | { ok: true; data: Record<string, unknown>; provider: 'gemini' | 'groq' | 'openrouter'; model: string }
  | { ok: false; error: string }

export function detectProvider(apiKey: string): 'groq' | 'openrouter' | 'gemini' {
  if (apiKey.startsWith('gsk_')) return 'groq'
  if (apiKey.startsWith('sk-or-')) return 'openrouter'
  return 'gemini'
}

function parseJsonLoose(raw: string): Record<string, unknown> | null {
  const stripped = raw.replace(/^```(?:json)?\s*|\s*```$/gi, '').trim()
  const start = stripped.indexOf('{')
  const end = stripped.lastIndexOf('}')
  if (start < 0 || end <= start) return null
  try {
    const parsed = JSON.parse(stripped.slice(start, end + 1))
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : null
  } catch {
    return null
  }
}

async function callOpenAiCompatible(
  url: string,
  apiKey: string,
  model: string,
  provider: 'groq' | 'openrouter',
  systemInstruction: string,
  userPrompt: string,
  maxTokens: number,
): Promise<LlmResult> {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 22000)
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      signal: controller.signal,
      body: JSON.stringify({
        model,
        temperature: 0.35,
        max_tokens: maxTokens,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: systemInstruction },
          { role: 'user', content: userPrompt },
        ],
      }),
    })
    if (!res.ok) {
      let detail = ''
      try {
        const err = await res.json()
        detail = err?.error?.message ? `: ${String(err.error.message).slice(0, 90)}` : ''
      } catch { /* ignore */ }
      return { ok: false, error: `${provider === 'groq' ? 'Groq' : 'OpenRouter'} API hatası (${res.status})${detail}` }
    }
    const payload = await res.json()
    const content = payload?.choices?.[0]?.message?.content
    if (typeof content !== 'string') return { ok: false, error: 'Model yanıtı okunamadı' }
    const data = parseJsonLoose(content)
    if (!data) return { ok: false, error: 'Model JSON yanıtı çözülemedi' }
    return { ok: true, data, provider, model }
  } catch {
    return { ok: false, error: 'AI sunucusuna ulaşılamadı' }
  } finally {
    clearTimeout(timeout)
  }
}

async function callGeminiSingle(
  apiKey: string,
  model: string,
  systemInstruction: string,
  userPrompt: string,
  maxTokens: number,
): Promise<{ ok: true; data: Record<string, unknown> } | { ok: false; status: number; detail: string }> {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 20000)
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
          generationConfig: {
            temperature: 0.35,
            maxOutputTokens: maxTokens,
            responseMimeType: 'application/json',
          },
        }),
      },
    )
    if (!res.ok) {
      let detail = ''
      try {
        const err = await res.json()
        detail = err?.error?.message ? String(err.error.message).slice(0, 120) : ''
      } catch { /* ignore */ }
      return { ok: false, status: res.status, detail }
    }
    const payload = await res.json()
    const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text
    if (typeof rawText !== 'string') return { ok: false, status: 502, detail: 'Yanıt metni boş' }
    const data = parseJsonLoose(rawText)
    if (!data) return { ok: false, status: 502, detail: 'JSON çözülemedi' }
    return { ok: true, data }
  } catch {
    return { ok: false, status: 0, detail: 'Bağlantı zaman aşımı' }
  } finally {
    clearTimeout(timeout)
  }
}

/**
 * Call the configured LLM provider (Gemini, Groq, or OpenRouter) expecting a JSON object.
 * Auto-detects provider from key prefix: gsk_ -> Groq (free tier), sk-or- -> OpenRouter, AIza... -> Gemini.
 */
export async function callLlmJson(params: {
  apiKey: string
  systemInstruction: string
  userPrompt: string
  maxTokens?: number
}): Promise<LlmResult> {
  const maxTokens = params.maxTokens ?? 900
  const provider = detectProvider(params.apiKey)

  if (provider === 'groq') {
    const model = process.env.GROQ_MODEL?.trim() || 'llama-3.3-70b-versatile'
    return callOpenAiCompatible(
      'https://api.groq.com/openai/v1/chat/completions',
      params.apiKey,
      model,
      'groq',
      params.systemInstruction,
      params.userPrompt,
      maxTokens,
    )
  }

  if (provider === 'openrouter') {
    const model = process.env.OPENROUTER_MODEL?.trim() || 'meta-llama/llama-3.3-70b-instruct:free'
    return callOpenAiCompatible(
      'https://openrouter.ai/api/v1/chat/completions',
      params.apiKey,
      model,
      'openrouter',
      params.systemInstruction,
      params.userPrompt,
      maxTokens,
    )
  }

  const primary = process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash-lite'
  const candidates = Array.from(new Set([primary, 'gemini-2.0-flash']))
  let lastError = 'Gemini API hatası'

  for (const model of candidates) {
    const attempt = await callGeminiSingle(params.apiKey, model, params.systemInstruction, params.userPrompt, maxTokens)
    if (attempt.ok) return { ok: true, data: attempt.data, provider: 'gemini', model }
    if (attempt.status === 402) {
      lastError = 'Google AI Studio faturalandırma/bakiye istiyor (402). Kredi kartsız ücretsiz kullanım için Profil → AI Koç’a Groq anahtarı (gsk_...) girebilirsin'
      // Try secondary free model once before giving up
      continue
    }
    if (attempt.status === 401 || attempt.status === 403) {
      return { ok: false, error: `API anahtarı geçersiz veya yetkisiz (${attempt.status})` }
    }
    if (attempt.status === 429) {
      return { ok: false, error: 'Ücretsiz istek limiti doldu (429). Bir dakika sonra tekrar dene' }
    }
    lastError = `Gemini API hatası (${attempt.status || 'ağ'})${attempt.detail ? `: ${attempt.detail}` : ''}`
    if (attempt.status !== 404) break
  }

  return { ok: false, error: lastError }
}
