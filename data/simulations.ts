export type SimScore = { technical: number; clarity: number; tone: number }

export type SimChoice = {
  id: string
  text: string
  scores: SimScore
  note: string
  next: string
}

export type SimNode = {
  id: string
  speaker: string
  role: string
  message: string
  choices?: SimChoice[]
  outcome?: {
    title: string
    summary: string
  }
}

export type AuditSimulation = {
  id: string
  title: string
  level: string
  channel: 'Toplantı' | 'E-posta Zinciri'
  brief: string
  start: string
  nodes: Record<string, SimNode>
}

export const auditSimulations: AuditSimulation[] = [
  {
    id: 'leaver-pushback',
    title: 'Eski Yönetici Hesabına İtiraz',
    level: 'B1–B2',
    channel: 'Toplantı',
    brief: 'BT Operasyon Lideri, işten ayrılan bir yüklenicinin hâlâ açık olan hesabını “VPN kapalı, risk yok” diyerek bulgu dışı bırakmak istiyor.',
    start: 's1',
    nodes: {
      s1: {
        id: 's1',
        speaker: 'David Park',
        role: 'IT Operations Lead',
        message: 'Yes, that contractor’s account is still active on the reporting server, but their VPN access was revoked last month. So there is zero real risk—can we drop this observation?',
        choices: [
          {
            id: 'c1a',
            text: 'I appreciate the VPN context. Even without VPN, an active privileged account remains a policy exception and could still be accessed laterally. Could we review login logs and confirm its disablement today?',
            scores: { technical: 2, clarity: 2, tone: 2 },
            note: 'Karşı tarafı dinledi, yanal erişim riskini net açıkladı ve yapıcı adım önerdi.',
            next: 's2-coop',
          },
          {
            id: 'c1b',
            text: 'No, that is completely wrong. You violated policy and I am writing a high-risk finding right now.',
            scores: { technical: 1, clarity: 1, tone: 0 },
            note: 'Teknik olarak haklı olsa da sert ton sistem sahibini savunmaya iter.',
            next: 's2-defensive',
          },
          {
            id: 'c1c',
            text: 'Oh, if VPN is blocked then it is probably fine. Let us just skip it this quarter.',
            scores: { technical: 0, clarity: 1, tone: 1 },
            note: 'Bağımsız kanıt olmadan bulguyu kapatmak denetim standardına aykırıdır.',
            next: 's2-weak',
          },
        ],
      },
      's2-coop': {
        id: 's2-coop',
        speaker: 'David Park',
        role: 'IT Operations Lead',
        message: 'Fair point about lateral access inside the network. I can disable the account this afternoon, but pulling full 60-day logs takes time. What exact evidence do you need to close the review?',
        choices: [
          {
            id: 'c2a',
            text: 'Please share the disablement ticket with timestamp plus a filtered login extract from the contractor’s exit date to today. Would tomorrow at noon work for your team?',
            scores: { technical: 2, clarity: 2, tone: 2 },
            note: 'Tarihli kanıt kapsamını daraltıp makul teslim süresiyle işbirliği kurdu.',
            next: 's3-align',
          },
          {
            id: 'c2b',
            text: 'Just send me every server log from the past year by 5 PM.',
            scores: { technical: 1, clarity: 1, tone: 0 },
            note: 'Gereksiz geniş veri talebi işbirliğini zorlaştırır.',
            next: 's3-tense',
          },
        ],
      },
      's2-defensive': {
        id: 's2-defensive',
        speaker: 'David Park',
        role: 'IT Operations Lead',
        message: 'Wait—we work hard to keep systems running and nobody logged into that account! If you escalate without checking our side, I will have to raise this with the audit director.',
        choices: [
          {
            id: 'c2d1',
            text: 'Let us step back. My goal is to verify facts objectively, not assign blame. If you can share a dated disablement ticket and login activity since the exit date, we can document the full context accurately.',
            scores: { technical: 2, clarity: 2, tone: 2 },
            note: 'Gerilimi profesyonelce düşürdü ve nesnel kanıt zeminine döndü.',
            next: 's3-align',
          },
          {
            id: 'c2d2',
            text: 'Feel free to call the director; the policy is black and white.',
            scores: { technical: 1, clarity: 1, tone: 0 },
            note: 'Çatışmayı tırmandırmak veri toplamayı ve düzeltmeyi geciktirir.',
            next: 's3-tense',
          },
        ],
      },
      's2-weak': {
        id: 's2-weak',
        speaker: 'Senior Audit Manager',
        role: 'Internal QA Reviewer',
        message: 'I reviewed your workpapers—why was an active former-contractor admin account dropped without checking internal login logs or disabling it?',
        choices: [
          {
            id: 'c2w1',
            text: 'You are right; I relied on a verbal VPN claim. I will reopen the item, request a dated disablement ticket, and verify post-exit login logs today.',
            scores: { technical: 2, clarity: 2, tone: 2 },
            note: 'Hatayı sahiplenip doğru denetim prosedürüne döndü.',
            next: 's3-align',
          },
          {
            id: 'c2w2',
            text: 'David told me it was fine, so I trusted him.',
            scores: { technical: 0, clarity: 1, tone: 1 },
            note: 'Sözlü beyan denetim kanıtı yerine geçmez.',
            next: 's3-tense',
          },
        ],
      },
      's3-align': {
        id: 's3-align',
        speaker: 'David Park',
        role: 'IT Operations Lead',
        message: 'Tomorrow at noon works. I will attach the disablement ticket and the filtered post-exit login log. Should we also agree on a root-cause action for our offboarding checklist?',
        choices: [
          {
            id: 'c3a',
            text: 'Yes—linking HR exit alerts directly to privileged account reviews will prevent recurrence. Let us note that as our agreed remediation action with an owner and target date.',
            scores: { technical: 2, clarity: 2, tone: 2 },
            note: 'Kök neden düzeltmesi, sorumlu ve hedef tarih ile mükemmel kapanış.',
            next: 'end-strong',
          },
          {
            id: 'c3b',
            text: 'No need, closing this single account is enough.',
            scores: { technical: 1, clarity: 1, tone: 1 },
            note: 'Tekil düzeltme yapılır ama süreçteki kök neden açık kalır.',
            next: 'end-partial',
          },
        ],
      },
      's3-tense': {
        id: 's3-tense',
        speaker: 'David Park',
        role: 'IT Operations Lead',
        message: 'Fine. I will send whatever we can export next week, though I still disagree with the tone of this review.',
        choices: [
          {
            id: 'c3t1',
            text: 'Thank you for sharing the evidence. To make this smooth, let us narrow it to post-exit logs and confirm a realistic remediation date together.',
            scores: { technical: 2, clarity: 2, tone: 2 },
            note: 'Son adımda ilişkiyi onarıp kapsamı netleştirdi.',
            next: 'end-partial',
          },
          {
            id: 'c3t2',
            text: 'Noted. I will log the finding as uncooperative.',
            scores: { technical: 0, clarity: 1, tone: 0 },
            note: 'İletişim koptu; yönetim desteği ve çözüm hızı zarar gördü.',
            next: 'end-rough',
          },
        ],
      },
      'end-strong': {
        id: 'end-strong',
        speaker: 'Simülasyon Özeti',
        role: 'Başarılı Denetim Kapanışı',
        message: 'Sistem sahibiyle hem tarihli kanıt hem de kök neden aksiyonu üzerinde uzlaştın.',
        outcome: {
          title: 'Yüksek Etkili Denetim İletişimi',
          summary: 'Kanıt standardından ödün vermeden diplomatik tonla işbirliği sağladın ve süreçteki kök nedeni kapattın.',
        },
      },
      'end-partial': {
        id: 'end-partial',
        speaker: 'Simülasyon Özeti',
        role: 'Kısmi Uzlaşı',
        message: 'Kanıt akışı sağlandı ancak süreçteki sürtüşme veya kök neden adımı daha güçlü yönetilebilirdi.',
        outcome: {
          title: 'Kısmi Başarı',
          summary: 'Temel kontrol noktası yakalandı; bir sonraki denemede ilk turdan itibaren nesnel ve işbirlikçi ton kur.',
        },
      },
      'end-rough': {
        id: 'end-rough',
        speaker: 'Simülasyon Özeti',
        role: 'Gelişim Alanı',
        message: 'İletişim savunmaya kilitlendi veya kanıt standardı zayıf kaldı.',
        outcome: {
          title: 'Tekrar Denenmeli',
          summary: 'Denetimde hem teknik kanıtı korumak hem de yapıcı, suçlayıcı olmayan dil kullanmak gerekir.',
        },
      },
    },
  },
  {
    id: 'patch-freeze',
    title: 'Kritik Yama ve Değişiklik Dondurma',
    level: 'B2',
    channel: 'E-posta Zinciri',
    brief: 'Ödeme platformu yöneticisi, kampanya dönemi olduğu için dışa açık iki sunucudaki kritik yamayı 3 hafta ertelemek istiyor.',
    start: 'p1',
    nodes: {
      p1: {
        id: 'p1',
        speaker: 'Elena Vance',
        role: 'Payment Platform Manager',
        message: 'We are in a commercial change freeze until month-end. Applying the OS patch now could disrupt card traffic. We plan to patch in three weeks.',
        choices: [
          {
            id: 'p1a',
            text: 'I understand the peak-traffic concern. Since these servers are internet-facing and exceed the 7-day critical patch SLA, what interim WAF or network controls reduce exposure until the maintenance window?',
            scores: { technical: 2, clarity: 2, tone: 2 },
            note: 'İş önceliğini anladı, SLA farkını vurguladı ve telafi edici kontrol sordu.',
            next: 'p2-good',
          },
          {
            id: 'p1b',
            text: 'Change freezes do not matter. Patch both servers tonight or shut them down.',
            scores: { technical: 1, clarity: 1, tone: 0 },
            note: 'İş sürekliliği riskini yok sayan üslup yönetim desteğini kaybettirir.',
            next: 'p2-clash',
          },
        ],
      },
      'p2-good': {
        id: 'p2-good',
        speaker: 'Elena Vance',
        role: 'Payment Platform Manager',
        message: 'Security enabled a virtual WAF rule blocking that exploit signature yesterday, and we can patch one node in Sunday’s 03:00 maintenance window.',
        choices: [
          {
            id: 'p2ga',
            text: 'That is helpful. Could you share evidence of the active WAF rule and request formal risk-acceptance sign-off for the brief SLA exception until Sunday’s patch completes?',
            scores: { technical: 2, clarity: 2, tone: 2 },
            note: 'Telafi edici kontrol kanıtı + resmi istisna onayı = ders kitabı niteliğinde çözüm.',
            next: 'p-end-strong',
          },
          {
            id: 'p2gb',
            text: 'Great, no paperwork needed if the WAF rule is on.',
            scores: { technical: 0, clarity: 1, tone: 1 },
            note: 'WAF kuralının kanıtı ve istisna onayı belgelenmeden dosya kapanamaz.',
            next: 'p-end-partial',
          },
        ],
      },
      'p2-clash': {
        id: 'p2-clash',
        speaker: 'Elena Vance',
        role: 'Payment Platform Manager',
        message: 'Shutting down card payments is out of the question. Let us involve Risk Management to agree on a balanced path.',
        choices: [
          {
            id: 'p2ca',
            text: 'Agreed—let us confirm interim WAF mitigations with Security, document formal risk acceptance for the short window, and schedule the patch for Sunday’s maintenance window.',
            scores: { technical: 2, clarity: 2, tone: 2 },
            note: 'Risk yönetimi ve bakım penceresi dengesine başarıyla döndü.',
            next: 'p-end-partial',
          },
          {
            id: 'p2cb',
            text: 'I will not attend; just read the policy again.',
            scores: { technical: 0, clarity: 0, tone: 0 },
            note: 'Paydaşla işbirliğini kesmek denetim etkisini sıfırlar.',
            next: 'p-end-rough',
          },
        ],
      },
      'p-end-strong': {
        id: 'p-end-strong',
        speaker: 'Simülasyon Özeti',
        role: 'Dengeli Risk Yönetimi',
        message: 'WAF kanıtı, resmi istisna onayı ve Pazar bakım penceresi planıyla risk kontrol altına alındı.',
        outcome: {
          title: 'Kıdemli Denetçi Seviyesi',
          summary: 'İş sürekliliği ile güvenlik riski arasında kanıta dayalı ve diplomatik denge kurdun.',
        },
      },
      'p-end-partial': {
        id: 'p-end-partial',
        speaker: 'Simülasyon Özeti',
        role: 'Kısmi Çözüm',
        message: 'Teknik çözüm bulundu ancak ilk iletişim veya belgeleme adımı güçlendirilebilir.',
        outcome: {
          title: 'İyi Yolda',
          summary: 'Geçici önlemler her zaman kanıt ve resmi istisna onayı ile desteklenmelidir.',
        },
      },
      'p-end-rough': {
        id: 'p-end-rough',
        speaker: 'Simülasyon Özeti',
        role: 'Tıkanan Süreç',
        message: 'Ödeme kesintisi riskini dikkate almayan yaklaşım işbirliğini durdurdu.',
        outcome: {
          title: 'Tekrar Denenmeli',
          summary: 'Kritik bulgularda bile uygulanabilir bakım penceresi ve telafi edici kontrol öner.',
        },
      },
    },
  },
  {
    id: 'break-glass-review',
    title: 'Acil Durum Admin Kullanımı Takibi',
    level: 'B2',
    channel: 'E-posta Zinciri',
    brief: 'Nöbetçi DBA gece 02:14’te break-glass hesabını kullandı; aradan 12 gün geçti ama ne kullanım sonrası inceleme ne parola rotasyonu var.',
    start: 'b1',
    nodes: {
      b1: {
        id: 'b1',
        speaker: 'Marco Silva',
        role: 'Database Team Lead',
        message: 'We had a P1 deadlock at 02:14, so our on-call DBA used the break-glass account to restore payments quickly. Incident 88 is documented—is that enough?',
        choices: [
          {
            id: 'b1a',
            text: 'Thank you for linking incident 88. Using break-glass during a P1 is appropriate; however, policy also requires an independent post-use log review and credential rotation. Could you confirm their status?',
            scores: { technical: 2, clarity: 2, tone: 2 },
            note: 'Acil erişimin meşru olduğunu onaylayıp eksik iki kontrolü net sordu.',
            next: 'b2-ok',
          },
          {
            id: 'b1b',
            text: 'No, nobody should ever use emergency admin accounts at night.',
            scores: { technical: 0, clarity: 1, tone: 0 },
            note: 'Break-glass hesapları zaten acil durumlar içindir; sorun kullanım sonrası kontrol eksikliğidir.',
            next: 'b2-miss',
          },
        ],
      },
      'b2-ok': {
        id: 'b2-ok',
        speaker: 'Marco Silva',
        role: 'Database Team Lead',
        message: 'Good catch—we forgot the password rotation and manager sign-off after the night shift. We can rotate the vault credential today and review the session transcript.',
        choices: [
          {
            id: 'b2a',
            text: 'Great. Please attach the vault rotation log and signed session review to ticket 88, and let us add an automated alert so future break-glass logins trigger a 24-hour review task.',
            scores: { technical: 2, clarity: 2, tone: 2 },
            note: 'Hem anlık kanıtı aldı hem kalıcı otomasyon önerisi getirdi.',
            next: 'b-end-strong',
          },
          {
            id: 'b2b',
            text: 'Okay, just tell me by chat once you change it.',
            scores: { technical: 0, clarity: 1, tone: 1 },
            note: 'Sohbet mesajı tek başına denetim izi oluşturmaz.',
            next: 'b-end-partial',
          },
        ],
      },
      'b2-miss': {
        id: 'b2-miss',
        speaker: 'Marco Silva',
        role: 'Database Team Lead',
        message: 'If we had not used the break-glass account, ATM and card payments would have stayed down until morning!',
        choices: [
          {
            id: 'b2m1',
            text: 'You are right—emergency use during a P1 is valid. The specific gap we need to close is the post-use session review and vault password rotation.',
            scores: { technical: 2, clarity: 2, tone: 2 },
            note: 'Yanlış varsayımı düzeltip asıl kontrol açığına odaklandı.',
            next: 'b-end-partial',
          },
          {
            id: 'b2m2',
            text: 'Still, I am logging emergency use itself as a critical violation.',
            scores: { technical: 0, clarity: 1, tone: 0 },
            note: 'Hatalı bulgu denetim güvenilirliğini zedeler.',
            next: 'b-end-rough',
          },
        ],
      },
      'b-end-strong': {
        id: 'b-end-strong',
        speaker: 'Simülasyon Özeti',
        role: 'Kusursuz Kontrol Takibi',
        message: 'Kasa parola rotasyonu, imzalı oturum incelemesi ve otomatik 24 saatlik takip uyarısı karara bağlandı.',
        outcome: {
          title: 'Mükemmel Denetim Yaklaşımı',
          summary: 'Acil erişim amacını doğru ayırt edip hem kanıtı hem kalıcı iyileştirmeyi netleştirdin.',
        },
      },
      'b-end-partial': {
        id: 'b-end-partial',
        speaker: 'Simülasyon Özeti',
        role: 'Kısmi Tamamlama',
        message: 'Doğru yöne dönüldü ancak belgeleme veya ilk değerlendirme daha keskin olabilirdi.',
        outcome: {
          title: 'Gelişime Açık',
          summary: 'Break-glass kontrollerinde her zaman: yetkili bilet + oturum incelemesi + parola rotasyonu kanıtı iste.',
        },
      },
      'b-end-rough': {
        id: 'b-end-rough',
        speaker: 'Simülasyon Özeti',
        role: 'Yanlış Bulgu Odağı',
        message: 'Acil erişimin kendisini yasaklamak yerine kullanım sonrası kontrolleri denetlemek gerekir.',
        outcome: {
          title: 'Tekrar Denenmeli',
          summary: 'Kontrolün iş amacını anlamak doğru BT denetiminin temelidir.',
        },
      },
    },
  },
  {
    id: 'midnight-cutoff',
    title: 'Gece Yarısı Mutabakat Farkı Toplantısı',
    level: 'B1–B2',
    channel: 'Toplantı',
    brief: 'Kart takas dosyası ile yeni rapor arasında gece 23:55–00:05 arası üç işlemde fark çıkıyor; ekipler birbirini suçluyor.',
    start: 'm1',
    nodes: {
      m1: {
        id: 'm1',
        speaker: 'Priya Nair',
        role: 'Operations Lead',
        message: 'The new core banking report dropped three payments from yesterday’s total. We think the database job failed again.',
        choices: [
          {
            id: 'm1a',
            text: 'Before treating them as lost transactions, let us check the timestamps and verify whether both reports use the same UTC settlement cutoff rather than local authorization time.',
            scores: { technical: 2, clarity: 2, tone: 2 },
            note: 'Suçlama yerine kesim saati (cutoff) ve olay türü hipotezini test etti.',
            next: 'm2-verify',
          },
          {
            id: 'm1b',
            text: 'This looks like payment fraud or a severe database crash. Let us alert the regulator immediately.',
            scores: { technical: 0, clarity: 1, tone: 0 },
            note: 'Doğrulanmamış zamanlama farkını panikle suistimal ilan etmek hatalıdır.',
            next: 'm2-panic',
          },
        ],
      },
      'm2-verify': {
        id: 'm2-verify',
        speaker: 'Priya Nair',
        role: 'Operations Lead',
        message: 'You are right! All three payments were authorized at 23:58 local time and settled in the 00:05 UTC batch. They are not missing at all.',
        choices: [
          {
            id: 'm2va',
            text: 'Great—let us document this timing difference in the reconciliation log and align both reports on UTC settlement date so midnight exceptions do not recur.',
            scores: { technical: 2, clarity: 2, tone: 2 },
            note: 'İstisnayı belgeledi ve raporları ortak UTC kesim kuralında hizaladı.',
            next: 'm-end-strong',
          },
          {
            id: 'm2vb',
            text: 'Nice, then we do not need to write anything down.',
            scores: { technical: 0, clarity: 1, tone: 1 },
            note: 'Zamanlama farkları bile mutabakat izi için mutlaka belgelenmelidir.',
            next: 'm-end-partial',
          },
        ],
      },
      'm2-panic': {
        id: 'm2-panic',
        speaker: 'Core Banking Architect',
        role: 'Engineering',
        message: 'Hold on—there was no crash. Those three items settled seven minutes later in the next UTC file. Please verify cutoff rules before escalating.',
        choices: [
          {
            id: 'm2pa',
            text: 'Thank you for clarifying. Let us document the timing difference and align both reports on a single UTC cutoff rule.',
            scores: { technical: 2, clarity: 2, tone: 2 },
            note: 'Sakinleşip doğru kalıcı çözüme yöneldi.',
            next: 'm-end-partial',
          },
          {
            id: 'm2pb',
            text: 'Even so, the report is broken and needs a full rewrite.',
            scores: { technical: 0, clarity: 1, tone: 0 },
            note: 'Sorunun kaynağını (kesim saati kuralı) görmeden aşırı tepki verdi.',
            next: 'm-end-rough',
          },
        ],
      },
      'm-end-strong': {
        id: 'm-end-strong',
        speaker: 'Simülasyon Özeti',
        role: 'Net Mutabakat Çözümü',
        message: 'Zamanlama farkı doğrulandı, mutabakat kaydına işlendi ve raporlar ortak UTC kesim kuralına çekildi.',
        outcome: {
          title: 'Keskin Analitik İletişim',
          summary: 'Kanıta dayalı sakin doğrulama ile hem panik önledin hem kalıcı çözüm getirdin.',
        },
      },
      'm-end-partial': {
        id: 'm-end-partial',
        speaker: 'Simülasyon Özeti',
        role: 'Kısmi Çözüm',
        message: 'Gerçek neden ortaya çıktı ancak belgeleme veya ilk tepki daha kontrollü olabilirdi.',
        outcome: {
          title: 'İyi Deneyim',
          summary: 'Mutabakatta önce kesim kuralını kontrol et ve her istisnayı mutlaka belgele.',
        },
      },
      'm-end-rough': {
        id: 'm-end-rough',
        speaker: 'Simülasyon Özeti',
        role: 'Gelişim Alanı',
        message: 'Doğrulama yapmadan yapılan yönlendirme ekip güvenini sarstı.',
        outcome: {
          title: 'Tekrar Denenmeli',
          summary: 'Önce olay zamanı ve saat dilimi kuralını doğrula, sonra bulgu veya aksiyon öner.',
        },
      },
    },
  },
]
