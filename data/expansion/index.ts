import { auditExpansion } from './audit'
import { bankingExpansion } from './banking'
import { businessExpansion } from './business'
import { computingExpansion } from './computing'
import { dailyA } from './daily-a'
import { dailyB } from './daily-b'
import { networkExpansion } from './network'
import { securityExpansion } from './security'
import type { Word } from '../words'

const sections = [
  { category: 'Günlük İngilizce', level: 'A1', contexts: dailyA },
  { category: 'Günlük İngilizce', level: 'A2', contexts: dailyB },
  { category: 'İş İngilizcesi', level: 'B1', contexts: businessExpansion },
  { category: 'Bilgisayar Bilimleri', level: 'B1', contexts: computingExpansion.slice(0, 10) },
  { category: 'Bilgisayar Bilimleri', level: 'B2', contexts: computingExpansion.slice(10) },
  { category: 'Network', level: 'B2', contexts: networkExpansion },
  { category: 'Siber Güvenlik', level: 'B2', contexts: securityExpansion },
  { category: 'IT Audit', level: 'B2', contexts: auditExpansion },
  { category: 'Bankacılık', level: 'B1', contexts: bankingExpansion },
]

export const expansion: Word[] = sections.flatMap(({ category, level, contexts }) =>
  contexts.flatMap((context, index) => {
    const [pairs, ex, translation, ...rest] = context.trim().split('\n').map(line => line.trim())
    const entries = pairs.split('|')
    if (entries.length !== 10 || !ex || !translation || rest.length) {
      throw new Error('Kart bloğu okunamadı: ' + category + ' / ' + (index + 1))
    }
    return entries.map(entry => {
      const [en, tr, ...extra] = entry.split('=').map(value => value.trim())
      if (!en || !tr || extra.length || !/^[a-z][-a-z0-9 ']*$/i.test(en)) {
        throw new Error('Kelime kaydı okunamadı: ' + entry)
      }
      return {
        id: 'word-exp-' + en.toLowerCase().replaceAll(' ', '-'),
        en, tr, ex, translation, cat: category, level,
        source: 'AuditQuest • genişletilmiş özgün içerik',
        verified: false,
      }
    })
  })
)
