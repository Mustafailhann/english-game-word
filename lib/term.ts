/** Locate the whole term, rather than a substring inside another word. */
export function findTerm(example: string, expression: string): number {
  if (!expression.trim()) return -1
  const escaped = expression.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = new RegExp('(^|[^\\p{L}\\p{N}])' + escaped + '(?![\\p{L}\\p{N}])', 'iu').exec(example)
  return match ? match.index + match[1].length : -1
}

export function maskTerm(example: string, expression: string) {
  let output = ''
  let remaining = example
  let index = findTerm(remaining, expression)
  while (index >= 0) {
    output += remaining.slice(0, index) + '____'
    remaining = remaining.slice(index + expression.length)
    index = findTerm(remaining, expression)
  }
  return output + remaining
}

export function sentenceParts(example: string, maxParts = 18) {
  const tokens = example.trim().split(/\s+/)
  // Multi-sentence contexts can be long. Preserve the full translation and let
  // the player order short groups instead of dozens of individual words.
  const span = Math.ceil(tokens.length / maxParts)
  const parts: string[] = []
  for (let index = 0; index < tokens.length; index += span) {
    parts.push(tokens.slice(index, index + span).join(' '))
  }
  return parts
}
