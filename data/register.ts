export type ToneChallenge = {
  id: string
  situation: string
  blunt: string
  targetTone: string
  /** Index 0 is always the diplomatic corporate audit phrasing. */
  choices: [string, string, string]
  keyChunks: { en: string; tr: string }[]
  explanation: string
}

export type LexicalChunk = {
  id: string
  chunk: string
  tr: string
  category: string
  example: string
  exampleTr: string
  cloze: string
}

export const toneChallenges: ToneChallenge[] = [
  {
    id: 'active-leaver',
    situation: 'Eski çalışan hesabı',
    blunt: 'Your team forgot to close two old accounts. This is a big security failure.',
    targetTone: 'Suçlayıcı olmadan gözlemi aktar ve tarihli kanıt iste.',
    choices: [
      'During our review, we noted two terminated accounts remained active. Could you share dated evidence confirming their disablement?',
      'Why did your team leave two ex-employee accounts open? Close them immediately.',
      'Maybe two old accounts are still there, let us know whenever you have time.',
    ],
    keyChunks: [
      { en: 'during our review, we noted', tr: 'incelememiz sırasında tespit ettik' },
      { en: 'dated evidence', tr: 'tarihli kanıt' },
    ],
    explanation: 'Denetimde kişileri suçlamak (“forgot”) yerine nesnel gözlem (“we noted”) ve somut kanıt talebi (“dated evidence”) kullanılır.',
  },
  {
    id: 'missing-approval',
    situation: 'Eksik değişiklik onayı',
    blunt: 'There is no manager approval on ticket 412, so you broke the policy.',
    targetTone: 'Kanıt eksikliğini kesin ihlal gibi sunmadan doğrulama iste.',
    choices: [
      'We could not locate manager approval for change ticket 412 in the evidence provided. Could you share the approval record if it exists elsewhere?',
      'Ticket 412 has zero approval and violates every change rule we have.',
      'Ticket 412 looks a bit weird; please check if anything is missing.',
    ],
    keyChunks: [
      { en: 'could not locate', tr: 'kayıtlarda rastlayamadık / bulamadık' },
      { en: 'in the evidence provided', tr: 'sağlanan kanıtlar içinde' },
    ],
    explanation: '“Could not locate in the evidence provided” ifadesi denetçiyi haksız suçlamadan korur ve karşı tarafa ek kanıt sunma alanı bırakır.',
  },
  {
    id: 'pushback-response',
    situation: 'Yönetici itirazına yanıt',
    blunt: 'No, you are wrong. Saying it worked is not proof.',
    targetTone: 'Karşı görüşü dinlediğini göster ama kanıt standardını koru.',
    choices: [
      'I appreciate the context. However, to conclude that the control operated effectively, we need independent, dated evidence for the sampled period.',
      'That explanation is not acceptable and we cannot trust verbal claims.',
      'Okay, if you say it worked, we can probably skip this finding.',
    ],
    keyChunks: [
      { en: 'I appreciate the context', tr: 'paylaştığınız bağlam için teşekkür ederim' },
      { en: 'operated effectively', tr: 'etkin biçimde işledi' },
    ],
    explanation: '“I appreciate the context. However…” kalıbı gerilimi düşürürken denetim standardından taviz vermemenizi sağlar.',
  },
  {
    id: 'deadline-extension',
    situation: 'Geciken düzeltme aksiyonu',
    blunt: 'You missed the deadline again. Fix this by tomorrow or I will tell the board.',
    targetTone: 'Süre aşımını resmileştir, telafi edici kontrol ve yeni tarih sor.',
    choices: [
      'As the remediation target has passed, could you confirm a revised completion date and outline any compensating controls in place?',
      'You are late on this high-risk issue and management will not be happy.',
      'No problem about the delay, just finish it whenever the team is free.',
    ],
    keyChunks: [
      { en: 'revised completion date', tr: 'güncellenmiş tamamlanma tarihi' },
      { en: 'compensating controls in place', tr: 'devredeki telafi edici kontroller' },
    ],
    explanation: 'Gecikmede tehdit yerine “revised completion date” ve “compensating controls in place” istemek profesyonel risk yönetimi dilidir.',
  },
  {
    id: 'break-glass',
    situation: 'Acil durum (break-glass) hesabı',
    blunt: 'Someone used the admin account at 2 AM and nobody checked it.',
    targetTone: 'Kullanım sonrası inceleme eksikliğini nesnel ve yapıcı bildir.',
    choices: [
      'We observed emergency admin activity at 02:14 linked to incident 88, without a documented post-use review. Could you confirm when the review and password rotation will be completed?',
      'Using an admin account at night without a review is completely unacceptable.',
      'Someone logged in at night; was everything okay on the server?',
    ],
    keyChunks: [
      { en: 'post-use review', tr: 'kullanım sonrası inceleme' },
      { en: 'password rotation', tr: 'parola yenileme / rotasyonu' },
    ],
    explanation: 'Acil kullanımın kendisine değil, eksik olan “post-use review” ve “password rotation” adımlarına odaklanmak bulguyu netleştirir.',
  },
  {
    id: 'patch-sla',
    situation: 'Kritik yama gecikmesi',
    blunt: 'These two servers are unpatched for a month and can be hacked easily.',
    targetTone: 'Politika SLA farkını ve maruz kalınan riski sakin bir dille özetle.',
    choices: [
      'Two external web servers remain unpatched 30 days after release, exceeding the 7-day critical patch SLA. Please share the deployment schedule and interim mitigations.',
      'Your servers are wide open to attackers because nobody installed the patch.',
      'Those two servers might need an update soon when you get a chance.',
    ],
    keyChunks: [
      { en: 'exceeding the SLA', tr: 'SLA süresini aşarak' },
      { en: 'interim mitigations', tr: 'geçici risk azaltıcı önlemler' },
    ],
    explanation: 'Abartılı korku dili (“wide open”) yerine ölçülebilir politika farkı (“exceeding the 7-day SLA”) ve geçici önlem talebi kullanılır.',
  },
  {
    id: 'recon-cutoff',
    situation: 'Gece yarısı mutabakat farkı',
    blunt: 'Your new report is broken; three payments are missing at midnight.',
    targetTone: 'Kesin hata demeden kesim saati (cutoff) farkını teyit et.',
    choices: [
      'We noticed three late-night transactions appear in the ledger but not in the new report. Could you confirm whether both reports apply the same UTC cutoff?',
      'Your report lost three payments and cannot be trusted for accounting.',
      'The numbers do not match, maybe check the spreadsheet formulas.',
    ],
    keyChunks: [
      { en: 'could you confirm whether', tr: '… olup olmadığını teyit edebilir misiniz' },
      { en: 'same UTC cutoff', tr: 'aynı UTC kesim saati' },
    ],
    explanation: '“Could you confirm whether…” kalıbı olası zamanlama farkını suçlamadan doğrulamanın en temiz yoludur.',
  },
  {
    id: 'sod-conflict',
    situation: 'Görevler ayrılığı çakışması',
    blunt: 'One person has both developer and approver roles. Remove one now.',
    targetTone: 'Rol çakışmasını iş riskine bağlayıp aksiyon planı talep et.',
    choices: [
      'Our access analysis identified a segregation-of-duties conflict where one user holds both change development and production approval rights. Please confirm the remediation plan.',
      'Giving one user both roles is against the rules and must be fixed today.',
      'One user seems to have two roles; is that supposed to happen?',
    ],
    keyChunks: [
      { en: 'segregation-of-duties conflict', tr: 'görevler ayrılığı çakışması' },
      { en: 'remediation plan', tr: 'düzeltme / iyileştirme planı' },
    ],
    explanation: 'Teknik erişim bulgusunu “segregation-of-duties conflict” olarak adlandırmak hem yönetim hem BT için konuyu anında netleştirir.',
  },
  {
    id: 'cloud-bucket',
    situation: 'Herkese açık bulut depolama',
    blunt: 'You left a cloud bucket public. Anyone on the internet can steal data.',
    targetTone: 'Aciliyeti koruyarak anlık kısıtlama ve erişim kaydı incelemesi iste.',
    choices: [
      'We identified a cloud storage bucket configured with public read access. Given the potential data exposure, please restrict access immediately and review recent access logs.',
      'Everyone on the internet has our files because of your cloud mistake.',
      'The storage bucket looks public; maybe tighten the settings next sprint.',
    ],
    keyChunks: [
      { en: 'potential data exposure', tr: 'olası veri ifşası / maruziyeti' },
      { en: 'restrict access immediately', tr: 'erişimi derhal kısıtlayın' },
    ],
    explanation: 'Acil güvenlik bulgularında bile panik değil; “potential data exposure” ve net iki adım (“restrict access” + “review logs”) verilir.',
  },
  {
    id: 'vendor-escalation',
    situation: 'Tedarikçi kesinti bildirimi',
    blunt: 'The service is down and your support is ignoring our tickets.',
    targetTone: 'Sözleşme SLA’sına atıf yaparak üst kademeye (escalation) taşı.',
    choices: [
      'Incident 305 has exceeded the 15-minute P1 acknowledgment SLA. We are escalating this issue to your duty manager and request an immediate status update.',
      'Nobody from your team is replying and our bank is losing money right now.',
      'Hi, just checking in again to see if anyone saw our urgent ticket.',
    ],
    keyChunks: [
      { en: 'escalating this issue to', tr: 'bu konuyu … kademesine yükseltiyoruz' },
      { en: 'immediate status update', tr: 'acilen durum güncellemesi' },
    ],
    explanation: 'Tedarikçi yönetiminde duygusal şikâyet yerine SLA eşiği + resmi escalation ifadesi hızlı aksiyon getirir.',
  },
  {
    id: 'scope-alignment',
    situation: 'Denetim kapsamı netleştirme',
    blunt: 'We need every single server log from last year by Monday.',
    targetTone: 'Kapsamı ve makul teslim tarihini işbirliği içinde hizala.',
    choices: [
      'To align on the audit scope, could we focus on production payment servers for Q4 and confirm whether the log extracts can be shared by Wednesday?',
      'Send us all logs from every server immediately so we can start.',
      'Just send whatever logs are easiest for your team to export.',
    ],
    keyChunks: [
      { en: 'align on the audit scope', tr: 'denetim kapsamında mutabık kalmak' },
      { en: 'log extracts', tr: 'kayıt (log) dökümleri' },
    ],
    explanation: '“Align on the scope” kalıbı gereksiz veri talebini önler ve sistem sahibinin işbirliğini artırır.',
  },
  {
    id: 'executive-summary',
    situation: 'Yönetici özeti kapanışı',
    blunt: 'We found five problems in banking IT and they need to fix all of them.',
    targetTone: 'Bulguları risk önceliğine göre özetle ve yönetim taahhüdünü belirt.',
    choices: [
      'Overall, controls are largely effective, with two high-risk findings in privileged access and patching. Management has agreed on targeted remediation dates through Q2.',
      'Banking IT failed five tests and has serious operational weaknesses everywhere.',
      'We checked several things and wrote down some notes for the IT team.',
    ],
    keyChunks: [
      { en: 'controls are largely effective', tr: 'kontroller büyük ölçüde etkindir' },
      { en: 'targeted remediation dates', tr: 'hedeflenen düzeltme tarihleri' },
    ],
    explanation: 'Üst yönetime sunumda dengeli genel görüş + yüksek risk vurgusu + yönetim mutabakatı birlikte verilir.',
  },
]

export const lexicalChunks: LexicalChunk[] = [
  { id: 'c-sod', chunk: 'segregation of duties', tr: 'görevler ayrılığı', category: 'IT Audit', example: 'Segregation of duties prevents one person from creating and approving a payment.', exampleTr: 'Görevler ayrılığı tek bir kişinin hem ödeme oluşturup hem onaylamasını önler.', cloze: '____ prevents one person from creating and approving a payment.' },
  { id: 'c-dated-ev', chunk: 'dated evidence', tr: 'tarihli kanıt', category: 'IT Audit', example: 'Please provide dated evidence showing when the account was disabled.', exampleTr: 'Lütfen hesabın ne zaman devre dışı bırakıldığını gösteren tarihli kanıt paylaşın.', cloze: 'Please provide ____ showing when the account was disabled.' },
  { id: 'c-comp-ctrl', chunk: 'compensating control', tr: 'telafi edici kontrol', category: 'Risk', example: 'A daily log review served as a temporary compensating control.', exampleTr: 'Günlük log incelemesi geçici bir telafi edici kontrol görevi gördü.', cloze: 'A daily log review served as a temporary ____.' },
  { id: 'c-root-cause', chunk: 'root cause analysis', tr: 'kök neden analizi', category: 'IT Audit', example: 'Management completed a root cause analysis after the payment outage.', exampleTr: 'Yönetim, ödeme kesintisinin ardından kök neden analizini tamamladı.', cloze: 'Management completed a ____ after the payment outage.' },
  { id: 'c-remediation', chunk: 'remediation plan', tr: 'iyileştirme / düzeltme planı', category: 'IT Audit', example: 'The system owner submitted a remediation plan with clear milestones.', exampleTr: 'Sistem sahibi net kilometre taşları içeren bir düzeltme planı sundu.', cloze: 'The system owner submitted a ____ with clear milestones.' },
  { id: 'c-sla', chunk: 'within the agreed SLA', tr: 'üzerinde anlaşılan SLA süresi içinde', category: 'İş İngilizcesi', example: 'Critical incidents must be acknowledged within the agreed SLA.', exampleTr: 'Kritik olaylar üzerinde anlaşılan SLA süresi içinde üstlenilmelidir.', cloze: 'Critical incidents must be acknowledged ____.' },
  { id: 'c-escalate', chunk: 'escalate the issue', tr: 'konuyu üst kademeye aktarmak', category: 'İş İngilizcesi', example: 'If the vendor does not reply in 15 minutes, escalate the issue to management.', exampleTr: 'Tedarikçi 15 dakika içinde yanıt vermezse konuyu yönetime aktarın.', cloze: 'If the vendor does not reply in 15 minutes, ____ to management.' },
  { id: 'c-least-priv', chunk: 'principle of least privilege', tr: 'en az yetki ilkesi', category: 'Siber Güvenlik', example: 'Access permissions should follow the principle of least privilege.', exampleTr: 'Erişim izinleri en az yetki ilkesini izlemelidir.', cloze: 'Access permissions should follow the ____.' },
  { id: 'c-post-use', chunk: 'post-use review', tr: 'kullanım sonrası inceleme', category: 'Siber Güvenlik', example: 'Every emergency login requires an independent post-use review.', exampleTr: 'Her acil durum oturumu bağımsız bir kullanım sonrası inceleme gerektirir.', cloze: 'Every emergency login requires an independent ____.' },
  { id: 'c-pwd-rot', chunk: 'password rotation', tr: 'parola yenileme / rotasyonu', category: 'Siber Güvenlik', example: 'Scheduled password rotation was verified for service accounts.', exampleTr: 'Hizmet hesapları için planlı parola rotasyonu doğrulandı.', cloze: 'Scheduled ____ was verified for service accounts.' },
  { id: 'c-data-exp', chunk: 'potential data exposure', tr: 'olası veri ifşası', category: 'Siber Güvenlik', example: 'The misconfigured bucket created a potential data exposure.', exampleTr: 'Hatalı yapılandırılan depolama alanı olası bir veri ifşası oluşturdu.', cloze: 'The misconfigured bucket created a ____.' },
  { id: 'c-spof', chunk: 'single point of failure', tr: 'tek arıza noktası', category: 'Network', example: 'Deploying the database in one zone leaves a single point of failure.', exampleTr: 'Veritabanını tek bölgede konumlandırmak tek arıza noktası bırakır.', cloze: 'Deploying the database in one zone leaves a ____.' },
  { id: 'c-cutoff', chunk: 'time-zone cutoff', tr: 'saat dilimi kesim noktası', category: 'Bankacılık', example: 'Midnight differences occurred due to an inconsistent time-zone cutoff.', exampleTr: 'Gece yarısı farkları tutarsız saat dilimi kesim noktasından kaynaklandı.', cloze: 'Midnight differences occurred due to an inconsistent ____.' },
  { id: 'c-four-eyes', chunk: 'four-eyes approval', tr: 'dört göz onayı (çift onay)', category: 'Bankacılık', example: 'High-value transfers require four-eyes approval before release.', exampleTr: 'Yüksek tutarlı transferler çıkış öncesi dört göz onayı gerektirir.', cloze: 'High-value transfers require ____ before release.' },
  { id: 'c-scope', chunk: 'align on the scope', tr: 'kapsam üzerinde mutabık kalmak', category: 'İş İngilizcesi', example: 'Let us meet tomorrow to align on the scope of the Q3 review.', exampleTr: '3. çeyrek incelemesinin kapsamında mutabık kalmak için yarın görüşelim.', cloze: 'Let us meet tomorrow to ____ of the Q3 review.' },
  { id: 'c-receipt', chunk: 'confirm receipt', tr: 'teslim aldığını teyit etmek', category: 'İş İngilizcesi', example: 'Please confirm receipt of the draft audit report.', exampleTr: 'Lütfen taslak denetim raporunu teslim aldığınızı teyit edin.', cloze: 'Please ____ of the draft audit report.' },
  { id: 'c-sample', chunk: 'independently selected sample', tr: 'bağımsız seçilmiş örneklem', category: 'IT Audit', example: 'Auditors test an independently selected sample of change tickets.', exampleTr: 'Denetçiler değişiklik kayıtlarından bağımsız seçilmiş bir örneklemi test eder.', cloze: 'Auditors test an ____ of change tickets.' },
  { id: 'c-operating-eff', chunk: 'operating effectiveness', tr: 'işleyiş etkinliği', category: 'IT Audit', example: 'Testing confirmed the operating effectiveness of quarterly access reviews.', exampleTr: 'Testler çeyreklik erişim gözden geçirmelerinin işleyiş etkinliğini doğruladı.', cloze: 'Testing confirmed the ____ of quarterly access reviews.' },
  { id: 'c-rto', chunk: 'recovery time objective', tr: 'kurtarma süresi hedefi (RTO)', category: 'Risk', example: 'The disaster drill exceeded the two-hour recovery time objective.', exampleTr: 'Felaket tatbikatı iki saatlik kurtarma süresi hedefini aştı.', cloze: 'The disaster drill exceeded the two-hour ____.' },
  { id: 'c-residual', chunk: 'residual risk', tr: 'artık risk (kontroller sonrası risk)', category: 'Risk', example: 'After deploying MFA, residual risk dropped from high to low.', exampleTr: 'MFA devreye alındıktan sonra artık risk yüksekten düşüğe indi.', cloze: 'After deploying MFA, ____ dropped from high to low.' },
  { id: 'c-maint-win', chunk: 'maintenance window', tr: 'bakım penceresi', category: 'Bilgisayar Bilimleri', example: 'Schema changes must run inside an approved maintenance window.', exampleTr: 'Şema değişiklikleri onaylı bir bakım penceresi içinde çalıştırılmalıdır.', cloze: 'Schema changes must run inside an approved ____.' },
  { id: 'c-regression', chunk: 'regression testing', tr: 'regresyon testi', category: 'Bilgisayar Bilimleri', example: 'Automated regression testing caught the rounding discrepancy early.', exampleTr: 'Otomatik regresyon testi yuvarlama farkını erken yakaladı.', cloze: 'Automated ____ caught the rounding discrepancy early.' },
  { id: 'c-net-seg', chunk: 'network segmentation', tr: 'ağ segmentasyonu / bölümlendirme', category: 'Network', example: 'Strict network segmentation isolates guest devices from core servers.', exampleTr: 'Sıkı ağ segmentasyonu misafir cihazları çekirdek sunuculardan yalıtır.', cloze: 'Strict ____ isolates guest devices from core servers.' },
  { id: 'c-material', chunk: 'material impact', tr: 'önemli / maddi etki', category: 'Bankacılık', example: 'The timing difference had no material impact on customer balances.', exampleTr: 'Zamanlama farkının müşteri bakiyeleri üzerinde önemli bir etkisi olmadı.', cloze: 'The timing difference had no ____ on customer balances.' },
]
