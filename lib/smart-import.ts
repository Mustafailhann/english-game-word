import Papa from 'papaparse'
import type { Word } from '../data/words'
import { clean } from './engine'

export const GEMINI_YOUTUBE_PROMPT = `Bu YouTube videosundaki en önemli İngilizce kelimeleri ve mesleki ifadeleri çıkar. Yanıtı yalnızca aşağıdaki JSON dizisi formatında ver (ekstra açıklama yazma):
[
  {
    "en": "İngilizce kelime veya ifade",
    "tr": "Türkçe karşılığı",
    "ex": "Videodaki veya doğal bir İngilizce örnek cümle",
    "translation": "Örnek cümlenin Türkçe çevirisi"
  }
]`

export type SmartImportOptions = {
  category?: string
  tag?: string
}

type RawEntry = {
  en: string
  tr: string
  cat?: string
  ex?: string
  translation?: string
  tags?: string[]
}

function stripMarkdown(s: string): string {
  return s
    .replace(/^\s*(?:[-*•]+|\d+[.)])\s+/, '')
    .replace(/\*\*|__|`/g, '')
    .trim()
}

function pickString(obj: Record<string, unknown>, keys: string[]): string {
  for (const key of keys) {
    const val = obj[key]
    if (typeof val === 'string' && val.trim()) return val.trim()
  }
  return ''
}

function normalizeObject(raw: unknown): RawEntry | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const lower: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    lower[k.toLowerCase().trim()] = v
  }
  const en = stripMarkdown(pickString(lower, ['en', 'english', 'word', 'term', 'phrase', 'ingilizce']))
  const tr = stripMarkdown(pickString(lower, ['tr', 'turkish', 'meaning', 'anlam', 'turkce', 'türkçe']))
  if (!en || !tr) return null
  const ex = stripMarkdown(pickString(lower, ['ex', 'example', 'sentence', 'ornek', 'örnek']))
  const translation = stripMarkdown(pickString(lower, ['translation', 'example_tr', 'ex_tr', 'ceviri', 'çeviri', 'tr_example']))
  const cat = stripMarkdown(pickString(lower, ['cat', 'category', 'kategori']))
  const rawTags = lower.tags
  const tags = Array.isArray(rawTags)
    ? rawTags.map(t => String(t).trim()).filter(Boolean)
    : typeof rawTags === 'string'
      ? rawTags.split(/[,;]/).map(t => t.trim()).filter(Boolean)
      : []
  return { en, tr, cat: cat || undefined, ex, translation, tags }
}

function tryParseJson(input: string): RawEntry[] | null {
  // Extract fenced ```json ... ``` block or outermost [...] array even if Gemini added prose around it.
  const fenced = input.match(/```(?:json)?\s*([\s\S]*?)```/i)
  const candidates = [fenced?.[1]?.trim(), input.trim()].filter(Boolean) as string[]
  for (const text of candidates) {
    const start = text.indexOf('[')
    const end = text.lastIndexOf(']')
    if (start < 0 || end <= start) continue
    try {
      const parsed = JSON.parse(text.slice(start, end + 1))
      if (Array.isArray(parsed)) {
        const items = parsed.map(normalizeObject).filter((x): x is RawEntry => x !== null)
        if (items.length) return items
      }
    } catch {
      // Fall through to table / line parsers
    }
  }
  return null
}

function tryParseMarkdownTable(input: string): RawEntry[] | null {
  const lines = input.split(/\r?\n/).map(l => l.trim()).filter(l => l.includes('|'))
  if (lines.length < 2) return null
  const splitRow = (line: string) =>
    line.replace(/^\|/, '').replace(/\|$/, '').split('|').map(cell => stripMarkdown(cell))
  const rows = lines.map(splitRow).filter(cells => cells.length >= 2)
  const isSeparator = (cells: string[]) => cells.every(c => /^:?-{2,}:?$/.test(c.replace(/\s+/g, '')))
  const headerLike = /^(en|english|word|term|ingilizce|kelime)$/i

  const items: RawEntry[] = []
  for (let i = 0; i < rows.length; i++) {
    const cells = rows[i]
    if (isSeparator(cells)) continue
    if (i === 0 && headerLike.test(cells[0])) continue
    const [en, tr, ex = '', translation = ''] = cells
    if (en && tr) items.push({ en, tr, ex, translation })
  }
  return items.length ? items : null
}

function tryParseCsv(input: string): RawEntry[] | null {
  const firstLine = input.trim().split(/\r?\n/)[0] ?? ''
  if (!firstLine.includes(',') || !/\ben\b/i.test(firstLine) || !/\btr\b/i.test(firstLine)) return null
  const res = Papa.parse<Record<string, string>>(input.trim(), { header: true, skipEmptyLines: 'greedy' })
  if (!Array.isArray(res.data) || !res.data.length) return null
  const items = res.data.map(normalizeObject).filter((x): x is RawEntry => x !== null)
  return items.length ? items : null
}

function tryParseLines(input: string): RawEntry[] {
  const items: RawEntry[] = []
  for (const rawLine of input.split(/\r?\n/)) {
    const trimmed = rawLine.trim()
    if (!trimmed || trimmed.startsWith('```')) continue
    const cleaned = stripMarkdown(trimmed)
    if (!cleaned) continue

    // Tab-separated or pipe-separated
    if (cleaned.includes('\t')) {
      const [en, tr, ex = '', translation = ''] = cleaned.split('\t').map(stripMarkdown)
      if (en && tr) { items.push({ en, tr, ex, translation }); continue }
    }
    if (cleaned.includes('|')) {
      const cols = cleaned.split('|').map(stripMarkdown)
      const pair = cols[0].match(/^([^:=–—-]+?)\s*(?::|=|—|–|\s-\s)\s*(.+)$/)
      if (pair) {
        const en = stripMarkdown(pair[1])
        const tr = stripMarkdown(pair[2])
        const ex = cols[1] ?? ''
        const translation = cols[2] ?? ''
        if (en && tr) { items.push({ en, tr, ex, translation }); continue }
      }
      const [en, tr, ex = '', translation = ''] = cols
      if (en && tr) { items.push({ en, tr, ex, translation }); continue }
    }

    // Common AI bullet styles: "word — anlam", "word - anlam", "word: anlam", "word = anlam"
    const sep = cleaned.match(/^([^:=–—-]+?)\s*(?::|=|—|–|\s-\s)\s*(.+)$/)
    if (sep) {
      const en = stripMarkdown(sep[1])
      const rest = sep[2].trim()
      // Optional inline example separated by " | " or " / " or " — "
      const parts = rest.split(/\s+[—|]\s+/)
      const tr = stripMarkdown(parts[0])
      const ex = parts[1] ? stripMarkdown(parts[1]) : ''
      const translation = parts[2] ? stripMarkdown(parts[2]) : ''
      if (en && tr) items.push({ en, tr, ex, translation })
    }
  }
  return items
}

/**
 * Parse vocabulary copied from Gemini, ChatGPT, YouTube summaries, Markdown tables,
 * bullet lists, JSON code blocks, or CSV into AuditQuest Word entries.
 */
export function parseSmartImport(raw: string, opts: SmartImportOptions = {}): Word[] {
  const trimmed = raw.trim()
  if (!trimmed) return []

  const parsed =
    tryParseJson(trimmed) ??
    tryParseMarkdownTable(trimmed) ??
    tryParseCsv(trimmed) ??
    tryParseLines(trimmed)

  const defaultCat = opts.category?.trim() || 'YouTube'
  const extraTag = opts.tag?.trim()
  const seen = new Set<string>()
  const result: Word[] = []

  for (const item of parsed) {
    const key = clean(item.en)
    if (!key || seen.has(key) || item.en.length > 300 || item.tr.length > 300) continue
    seen.add(key)
    const tags = Array.from(new Set([...(item.tags ?? []), ...(extraTag ? [extraTag] : [])]))
    result.push({
      id: 'user-' + crypto.randomUUID(),
      en: item.en.slice(0, 300),
      tr: item.tr.slice(0, 300),
      cat: item.cat || defaultCat,
      level: 'Özel',
      ex: (item.ex ?? '').slice(0, 1200),
      translation: (item.translation ?? '').slice(0, 1200),
      source: 'Kişisel',
      verified: false,
      tags: tags.length ? tags : undefined,
    })
  }
  return result
}
