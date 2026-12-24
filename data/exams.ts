import { examBank } from './questions'

export const difficulties = ['Kolay', 'Orta', 'Zor', 'Uzman'] as const
type Difficulty = typeof difficulties[number]

type Question = {
  id: string
  category: string
  difficulty: Difficulty
  format: string
  passage?: string
  prompt: string
  choices: string[]
  explanation: string
}

type Item = [
  id: string, category: string, difficulty: Difficulty, format: string, passage: string,
  prompt: string, choices: string[], explanation: string,
]

const items: Item[] = [
  ['schedule', 'İngilizce kelime', 'Kolay', 'Dört seçenekli', '',
    '“The meeting was rescheduled.” What changed?',
    ['The meeting time or date', 'The meeting agenda', 'The name of the organizer', 'The number of attendees'],
    'Reschedule, bir etkinliği farklı bir tarih veya saate planlamak anlamına gelir.'],
  ['pending', 'İngilizce kelime', 'Kolay', 'Dört seçenekli', '',
    'The request is “pending.” What does that mean?',
    ['It is still waiting for a decision.', 'It was approved.', 'It was closed.', 'It was never sent.'],
    'Pending, beklemede veya henüz sonuçlanmamış anlamına gelir.'],
  ['draft', 'İş İngilizcesi', 'Orta', 'Paragraf', '“Please send me the draft by noon. We can share the final report with the client after I review it.”',
    'What should you send before lunch?',
    ['An unfinished copy for internal review', 'The final report to the client', 'A meeting cancellation', 'A client approval request'],
    'Draft, düzenleme ve incelemeye açık bir taslaktır. Müşteriye gönderilecek kopya incelemeden sonra hazırlanır.'],
  ['retention', 'Teknik İngilizce', 'Orta', 'Teknik doküman', '“Logs are retained for 90 days. Requests for older records must be sent to the archive team.”',
    'What should you do if you need records that are 100 days old?',
    ['Contact the archive team.', 'Wait ten more days.', 'Ask the client to recreate the log.', 'Search only in the recent log view.'],
    'Talimat, 90 günden eski kayıtlar için arşiv ekibiyle iletişim kurulmasını istiyor.'],
  ['latency', 'Network', 'Orta', 'Senaryo', 'The branch sends 100 requests. Every reply arrives. Replies now take 700 ms instead of 40 ms.',
    'Which symptom does this evidence show?',
    ['Increased latency', 'Measured packet loss', 'An expired DHCP lease', 'A missing DNS record'],
    'Ölçüm yanıtın ulaşma süresinin arttığını gösteriyor. Bu örnekte kayıp paket gözlenmedi.'],
  ['range', 'Network', 'Zor', 'Teknik doküman',
    'A branch reserves .1 through .20 for shared devices. The dynamic pool was changed from .21–.100 to .15–.100. A printer uses .18.',
    'What is the most direct issue to resolve?',
    ['The dynamic pool overlaps the reserved range.', 'The pool cannot contain more than 80 addresses.', 'The printer must use .100.', 'The network name does not match.', 'The routing table excludes .20.'],
    '.15 ile .20 arasındaki adresler iki aralıkta da yer alıyor. Atamalar öncesinde örtüşme giderilmeli.'],
  ['recon', 'Bankacılık', 'Zor', 'Vaka analizi',
    'The payment system shows a successful debit at 23:58. The settlement file generated at 23:55 does not include that payment. The next file is due at 00:05.',
    'What should the analyst verify before treating the item as missing?',
    ['Whether it appears in the next settlement file', 'Whether the branch closed early', 'Whether the customer has a credit card', 'Whether the payment was authorized by two managers', 'Whether the bank issued a new fee schedule'],
    'İşlemin zamanı dosyanın üretiminden sonra. İlk adım, sonraki dosyada yer alıp almadığını kontrol etmek.'],
  ['report-only', 'Veritabanı', 'Orta', 'Senaryo',
    'Analysts need account IDs and status. The base table also contains customer contact data.',
    'Which approach gives them the needed data with the narrowest access?',
    ['Expose a view with the requested columns.', 'Give write access to the entire database.', 'Copy every column to a shared folder.', 'Give direct access to all tables.'],
    'Görünüm yalnızca ilgili alanları sunabilir. Yetkiler, tablonun tamamına erişim verilmeden görünümle sınırlandırılır.'],
  ['left-join', 'SQL', 'Zor', 'Teknik doküman',
    'The report must list all branches, including branches with no payments this week. A payment row has one branch_id.',
    'Which query pattern preserves branches with zero payments?',
    ['Start from branches and LEFT JOIN this week’s payments.', 'INNER JOIN branches and payments.', 'Start from payments and group by branch_id.', 'INNER JOIN after removing null references.', 'List payment IDs without joining branches.'],
    'LEFT JOIN, eşleşen ödeme olmasa da sol taraftaki şubeyi korur. Tarih filtresi ödeme tarafında birleşmeden önce veya ON içinde uygulanır.'],
  ['duplicate', 'SQL', 'Uzman', 'Vaka analizi',
    'A payment report joins each payment to all status-history rows. A payment with three status rows appears three times. The report should sum the amount once per payment and show its last status.',
    'Which change directly solves both requirements?',
    ['Choose one latest status row per payment, then join.', 'Use SUM(DISTINCT amount) across the report.', 'Group by status and sum all joined rows.', 'Pick any status row per branch.', 'Use a broader date filter.'],
    'Ödeme başına son durum satırını seçmek birleşmenin çoklamasını engeller. SUM(DISTINCT amount) eşit tutarlı ayrı ödemeleri birleştirip hatalı toplam verebilir.'],
  ['owner', 'İşletim sistemi', 'Zor', 'Teknik doküman',
    'The backup job runs as the backup service account. It can read older files. New files created by the report job are readable only by their owner.',
    'What should support check first?',
    ['Permissions on new files and the backup account’s required read access', 'The backup server screen settings', 'The name of the network share', 'The age of the oldest retained backup', 'The clock format in the report'],
    'Dosya sahipliği ve erişim izinleri yeni dosya ile eski dosya arasındaki farkı açıklayabilir. Hizmete yalnızca gereken erişim verilmelidir.'],
  ['fallback', 'Bulut', 'Zor', 'Teknik doküman',
    'A service runs in two availability zones. Its shared data store is deployed in only one zone with no automatic failover. The resilience goal requires the whole service to survive a zone outage.',
    'What remains the most direct concern?',
    ['The data store is a single point of failure.', 'Two zones require identical host names.', 'The client needs a larger cache.', 'Zone redundancy prevents every kind of outage.', 'Database backups must run every minute.'],
    'Uygulama katmanının iki bölgede bulunması, tek bölgeye bağlı veri deposunu korumaz.'],
  ['release', 'Yazılım', 'Zor', 'Senaryo',
    'A release changed how payments are rounded. Unit tests cover the new function, but the old end-of-day report now differs from the payment ledger by a cent on some items.',
    'What would best catch this issue before the next release?',
    ['An integration test that reconciles both outputs using boundary values', 'A larger unit test timeout', 'An automatic code formatter', 'A new naming scheme', 'A weekly dependency update'],
    'Sınır değerlerle uçtan uca karşılaştırma, iki parçanın aynı iş kuralını uygulayıp uygulamadığını sınar.'],
  ['least-privilege', 'Bilgi güvenliği', 'Orta', 'Senaryo', 'A contractor must read one project folder for three days.',
    'Which access plan best follows least privilege?',
    ['Read-only access to that folder with an expiry date', 'Permanent administrator access', 'Write access to every project', 'A shared account with no owner'],
    'Erişimi gereken klasörle, işlem türüyle ve süreyle sınırlamak en az ayrıcalık ilkesine uygundur.'],
  ['alerts', 'Bilgi güvenliği', 'Uzman', 'Vaka analizi',
    'The monitoring dashboard shows no alerts for two days. The application activity report shows normal user activity, but the log collector received no events during that period.',
    'What conclusion does the available evidence support?',
    ['Monitoring coverage is incomplete for those two days.', 'There were no relevant incidents.', 'There was a confirmed data breach.', 'Every user signed in successfully.', 'The records can safely be deleted.'],
    'Olay akışı kesildiğinde uyarının olmaması güvenliğin kanıtı sayılamaz. Bulguyu gözlenen kapsam boşluğuyla sınırla.'],
  ['working-control', 'IT Audit', 'Zor', 'Vaka analizi',
    'Policy requires independent approval before production deployment. All approvals in the sample are signed. Two were recorded after deployment.',
    'What is the most precise finding?',
    ['Two sampled changes did not receive recorded approval before deployment.', 'No changes were approved.', 'The deployment process caused financial loss.', 'All sampled changes broke the policy.', 'The approvers were never allowed to sign.'],
    'Sorun onayların varlığı değil, iki örnekte onay zamanının kuralı karşılamaması.'],
  ['population', 'IT Audit', 'Uzman', 'Vaka analizi',
    'An auditor tests a sample drawn from a report of approved changes. The objective is to assess whether all production changes received approval.',
    'Which action best addresses the evidence gap?',
    ['Obtain the production deployment population and reconcile it to approvals.', 'Increase the sample using only the approved-change report.', 'Interview one approver and accept their statement.', 'Remove failed changes from the sample.', 'Count the signed reports by month.'],
    'Onaylı değişiklik raporu onaysız kayıtları dışarıda bırakabilir. Önce gerçek üretim değişikliklerinin evreni belirlenmeli.'],
  ['residual', 'Risk', 'Zor', 'Paragraf',
    'A control reduces the chance of duplicate payments. It does not cover manually initiated refunds. Management wants to understand the risk that still exists.',
    'Which term describes the remaining risk?',
    ['Residual risk', 'Inherent risk', 'Risk appetite', 'Gross revenue', 'Control frequency'],
    'Residual risk, kontroller uygulandıktan sonra devam eden risktir.'],
  ['owner-review', 'Risk', 'Uzman', 'Vaka analizi',
    'Two divisions score the same issue differently. One assumes a working reconciliation control. The other scored the issue before any controls. The reports do not state which assumptions were used.',
    'What should the reviewer do before comparing the scores?',
    ['Align the scoring basis and document the control assumptions.', 'Average the scores as they are.', 'Use only the highest division score.', 'Change the impact rating to low.', 'Compare the findings by title.'],
    'Kontroller hesaba katılmadan ölçülen risk ile kontrollerden sonra kalan risk aynı temelde karşılaştırılmalı.'],
  ['cutoff', 'Bankacılık', 'Uzman', 'Teknik doküman',
    'The reconciliation procedure groups payments by settlement date in UTC. A new report groups them by the local date of customer authorization. Differences cluster near midnight.',
    'What should the reviewer check first?',
    ['Whether the reports use the same event and time-zone cutoff.', 'Whether every difference represents fraud.', 'Whether the report font changed.', 'Whether the settlement total should be rounded.', 'Whether two payments have the same amount.'],
    'Yetkilendirme ile mutabakat farklı olaylar. Tarih ve saat dilimi kuralları da farklı olduğu için karşılaştırma temeli eşitlenmeli.'],
]

export const examQuestions: Question[] = [
  ...examBank.map(([category, prompt, a, b, c, d, explanation], i) => ({
    id: 'starter-' + (i + 1),
    difficulty: (i < 5 || i === 10 || i === 11) ? 'Kolay' as const : 'Orta' as const,
    format: 'Dört seçenekli',
    category, prompt, choices: [a, b, c, d], explanation,
  })),
  ...items.map(([id, category, difficulty, format, passage, prompt, choices, explanation]) => ({
    id, category, difficulty, format, passage, prompt, choices, explanation,
  })),
]

export function examErrorsToIds(errors: string[]) {
  const existing = new Set(errors)
  return examQuestions.filter(q => existing.has(q.id) || existing.has(q.prompt)).map(q => q.id)
}

export function filterExam(category: string, difficulty: string) {
  return examQuestions.filter(question =>
    (!category || question.category === category) && (!difficulty || question.difficulty === difficulty)
  )
}
