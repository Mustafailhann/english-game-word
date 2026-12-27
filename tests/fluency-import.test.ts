import { test } from 'node:test'
import assert from 'node:assert/strict'
import { initial, newLesson, vocabulary } from '../lib/engine'
import { parseSmartImport } from '../lib/smart-import'
import { fourStrands } from '../lib/strands'

test('parseSmartImport parses Gemini fenced JSON with surrounding prose', () => {
  const raw = `İşte YouTube videosundan çıkardığım kelimeler:
\`\`\`json
[
  {"en": "zero trust", "tr": "sıfır güven", "ex": "Banks adopt zero trust architecture.", "translation": "Bankalar sıfır güven mimarisini benimsiyor."},
  {"word": "blast radius", "meaning": "etki alanı", "example": "Segmentation limits the blast radius."}
]
\`\`\`
İyi çalışmalar!`
  const words = parseSmartImport(raw, { category: 'YouTube', tag: 'Cloud Video' })
  assert.equal(words.length, 2)
  assert.equal(words[0].en, 'zero trust')
  assert.equal(words[0].tr, 'sıfır güven')
  assert.equal(words[0].cat, 'YouTube')
  assert.deepEqual(words[0].tags, ['Cloud Video'])
  assert.equal(words[1].en, 'blast radius')
  assert.equal(words[1].tr, 'etki alanı')
})

test('parseSmartImport parses Markdown tables and bullet lists', () => {
  const md = `| English | Türkçe | Example | Çeviri |
| --- | --- | --- | --- |
| **immutable** | değiştirilemez | Audit logs must be immutable. | Denetim kayıtları değiştirilemez olmalıdır. |
| **exfiltration** | veri sızdırma | Alerts detected data exfiltration. | Uyarılar veri sızdırmayı tespit etti. |`
  const fromTable = parseSmartImport(md)
  assert.equal(fromTable.length, 2)
  assert.equal(fromTable[0].en, 'immutable')
  assert.equal(fromTable[0].translation, 'Denetim kayıtları değiştirilemez olmalıdır.')

  const bullets = `1. **attestation** - tasdik, doğrulama | Annual SOC attestation is required.
- **drift**: yapılandırma sapması`
  const fromBullets = parseSmartImport(bullets)
  assert.equal(fromBullets.length, 2)
  assert.equal(fromBullets[0].en, 'attestation')
  assert.equal(fromBullets[0].ex, 'Annual SOC attestation is required.')
  assert.equal(fromBullets[1].en, 'drift')
  assert.equal(fromBullets[1].tr, 'yapılandırma sapması')
})

test('imported personal words launch immediately in a Kişisel lesson', () => {
  const s = initial()
  const imported = parseSmartImport('- attestation: doğrulama\n- drift: sapma', { tag: 'YouTube' })
  s.words.push(...imported)
  assert.equal(newLesson(s, vocabulary(s), 'Kişisel'), true)
  assert.ok(s.lesson)
  const importedIds = new Set(imported.map(w => w.id))
  assert.ok(s.lesson.queue.every(q => importedIds.has(q.id)))
})

test('fluency studio drills increase the Fluency strand in fourStrands', () => {
  const s = initial()
  s.bests['fluency:shadowing'] = 2
  s.bests['fluency:432'] = 1
  const report = fourStrands(s)
  const fluency = report.strands.find(st => st.id === 'akicilik')!
  assert.ok(fluency.points >= 12)
  assert.equal(fluency.percent, 100)
})
