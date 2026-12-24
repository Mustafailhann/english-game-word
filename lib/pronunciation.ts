export type PronunciationResult = {
  score: number
  passed: boolean
  matched: string[]
  missed: string[]
  spoken: string
}

const PASS_THRESHOLD = 70

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .normalize('NFC')
    .replace(/[^\p{L}\p{N}'’\s-]/gu, ' ')
    .replace(/[’']/g, "'")
    .split(/[\s-]+/)
    .filter(Boolean)
}

function editDistance(a: string, b: string): number {
  if (a === b) return 0
  if (Math.abs(a.length - b.length) > 1) return 2
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    let diag = prev[0]
    prev[0] = i
    for (let j = 1; j <= b.length; j++) {
      const next = prev[j]
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diag + cost)
      diag = next
    }
  }
  return prev[b.length]
}

function tokenMatches(target: string, candidate: string): boolean {
  if (target === candidate) return true
  if (target.length >= 5 && editDistance(target, candidate) <= 1) return true
  return false
}

/**
 * Score a spoken transcript against the expected English sentence (0–100).
 * Tolerates minor 1-character ASR variations on longer words.
 */
export function scorePronunciation(expected: string, spoken: string): PronunciationResult {
  const targetTokens = tokenize(expected)
  const spokenTokens = tokenize(spoken)
  if (!targetTokens.length) return { score: 0, passed: false, matched: [], missed: [], spoken }

  const used = new Set<number>()
  const matched: string[] = []
  const missed: string[] = []

  for (const word of targetTokens) {
    const idx = spokenTokens.findIndex((cand, i) => !used.has(i) && tokenMatches(word, cand))
    if (idx >= 0) {
      used.add(idx)
      matched.push(word)
    } else {
      missed.push(word)
    }
  }

  const score = Math.round((100 * matched.length) / targetTokens.length)
  return { score, passed: score >= PASS_THRESHOLD, matched, missed, spoken: spoken.trim() }
}
