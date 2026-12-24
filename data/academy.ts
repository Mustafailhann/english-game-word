export type Lesson = {
  id: string
  title: string
  explanation: string
  example: string
  vocabulary: string[]
  question: string
  answer: string
  distractors: string[]
  feedback: string
}

type Academy = {
  id: string
  category: string
  title: string
  lessons: Lesson[]
}

export const academies: Academy[] = [
  {
    id: 'network',
    category: 'Network',
    title: 'Ağ Akademisi',
    lessons: [
      {
        id: 'name-and-address',
        title: 'Adlar ve adresler',
        explanation: 'Bir IP adresi cihazı ağ üzerinde tanımlar. DNS adları adreslere çözümler. DHCP cihazlara IP adresi ve ağ ayarları atayabilir.',
        example: 'The laptop got an IP address from DHCP. DNS resolved the name of the payroll server.',
        vocabulary: ['IP address', 'DHCP', 'DNS'],
        question: 'The laptop can reach the payroll server by IP address. It cannot find the server by name. Which service should you check first?',
        answer: 'DNS',
        distractors: ['DHCP', 'Yedekleme', 'Yazdırma'],
        feedback: 'IP adresiyle bağlantı kurulabiliyor. İlk kontrol ad çözümlemesi olmalı.',
      },
      {
        id: 'network-boundaries',
        title: 'Ağ sınırları',
        explanation: 'Switch aynı yerel ağdaki cihazları bağlar. Router ayrı ağlar arasında paket iletir. Güvenlik duvarı ağ trafiğini kurallara göre denetler.',
        example: 'The firewall permits the branch network to reach the payment service only on the approved port.',
        vocabulary: ['switch', 'router', 'firewall', 'port'],
        question: 'Which device enforces a policy about which traffic can pass between two networks?',
        answer: 'Firewall',
        distractors: ['Yalnızca yerel switch', 'Kablosuz adaptör', 'Ethernet kablosu'],
        feedback: 'Buradaki görev, trafik geçişini bir politikaya göre kontrol etmek.',
      },
      {
        id: 'connection-quality',
        title: 'Bağlantı kalitesi',
        explanation: 'Latency iletimdeki gecikmeyi, packet loss kaybolan paketleri, bandwidth ise bağlantının taşıyabildiği veri miktarını ifade eder.',
        example: 'The link has enough bandwidth, but high latency makes the call feel slow.',
        vocabulary: ['latency', 'packet loss', 'bandwidth'],
        question: 'The team gets each reply, but it arrives much later than expected. Which metric describes this delay?',
        answer: 'Latency',
        distractors: ['Packet loss', 'Bandwidth', 'Lease time'],
        feedback: 'Her yanıt ulaşıyor. Ölçülen sorun, yanıtın ulaşma süresi.',
      },
    ],
  },
  {
    id: 'security',
    category: 'Siber Güvenlik',
    title: 'Siber Güvenlik Akademisi',
    lessons: [
      {
        id: 'cia',
        title: 'Gizlilik, bütünlük ve erişilebilirlik',
        explanation: 'Gizlilik verinin yetkisiz kişilere açılmasını önler. Bütünlük doğruluk ve değişiklik kontrolüyle ilgilidir. Erişilebilirlik veriye ve hizmete ihtiyaç duyulduğunda ulaşabilmeyi ifade eder.',
        example: 'The team restored the service and verified the integrity of the payment records.',
        vocabulary: ['confidentiality', 'integrity', 'availability'],
        question: 'A report is accessible, but a payment amount was changed by mistake. Which property was affected?',
        answer: 'Integrity',
        distractors: ['Confidentiality', 'Availability', 'Bandwidth'],
        feedback: 'Hizmete ulaşılıyor. Sorun, ödeme tutarının doğruluğu.',
      },
      {
        id: 'identity',
        title: 'Kimlik doğrulama ve yetki',
        explanation: 'Authentication kişinin kimliğini doğrular. Authorization doğrulanmış kişinin ne yapabileceğini belirler. En az ayrıcalık ilkesi yalnızca iş için gereken yetkilerin verilmesini ister.',
        example: 'MFA confirms her identity. Read-only access is enough for her work.',
        vocabulary: ['authentication', 'authorization', 'MFA', 'least privilege'],
        question: 'Deniz signs in successfully but cannot approve payments. What explains the restriction?',
        answer: 'Authorization',
        distractors: ['Authentication', 'Encryption', 'Data retention'],
        feedback: 'Oturum açılmış. Sınır, hesap için tanımlanan işlem yetkisiyle ilgili.',
      },
      {
        id: 'response',
        title: 'Şüpheli e-postayı bildirme',
        explanation: 'Beklenmedik bir istek gelirse eki açmadan kurumun onaylı kanalı üzerinden bildirim yap. Bir göndericiyi doğrulamak için elindeki güvenilir iletişim bilgisini kullan.',
        example: 'Report the suspicious message through the approved channel. Keep the original email for the incident team.',
        vocabulary: ['phishing', 'suspicious', 'attachment', 'incident response'],
        question: 'A message asks you to send your password immediately. What should you do?',
        answer: 'Report the message through the approved channel.',
        distractors: ['Reply to ask who sent it.', 'Forward the attachment to everyone.', 'Use the number in the message.'],
        feedback: 'Olay ekibi, onaylı bildirim kanalı üzerinden mesajı güvenli şekilde değerlendirebilir.',
      },
    ],
  },
  {
    id: 'audit',
    category: 'IT Audit',
    title: 'BT Denetimi Akademisi',
    lessons: [
      {
        id: 'evidence',
        title: 'Kanıttan bulguya',
        explanation: 'Önce kurala ve gözleme bak. Kanıtın hangi iddiayı desteklediğini kontrol et. Bir denetim bulgusu doğrulanmış koşulu, ilgili kuralı ve riski birbirinden ayırır.',
        example: 'The access list shows an active account for a former employee. The list does not show whether the account was used.',
        vocabulary: ['evidence', 'finding', 'risk', 'former employee'],
        question: 'The access list shows an active account belonging to a former employee. What can you state as a finding?',
        answer: 'The account was still active when the list was reviewed.',
        distractors: ['The account was used to read bank files.', 'The bank lost money.', 'Every former employee has access.'],
        feedback: 'Liste, inceleme anındaki hesap durumunu destekliyor. Kullanımı değerlendirmek için başka kanıt gerekir.',
      },
      {
        id: 'payments',
        title: 'Görevler ayrılığı',
        explanation: 'Kritik işlemlerde hazırlama ve onay adımlarını ayırmak bağımsız bir kontrol sağlar. Rol listesi tasarımı gösterir. İşlem günlükleri kontrolün gerçekte nasıl çalıştığını gösterir.',
        example: 'A clerk creates a payment, and another person approves it before release.',
        vocabulary: ['segregation of duties', 'control', 'payment', 'approval'],
        question: 'Which record best shows that separate people approved and created a specific payment?',
        answer: 'The payment history with the creator and approver IDs',
        distractors: ['A chart of department names', 'A general job description', 'A blank approval form'],
        feedback: 'İşlem geçmişi, ilgili ödeme için görevleri kimin üstlendiğini gösterir.',
      },
      {
        id: 'recovery',
        title: 'Yedekleme ve kurtarma',
        explanation: 'Yedekleme dosyaları saklar. Kurtarma denemesi, o dosyalardan hizmetin ve verinin geri alınabildiğini gösterir. Test hedef süreyi ve veri kontrolünü içerebilir.',
        example: 'The backup completed last night. A recovery exercise will show whether the files can be restored.',
        vocabulary: ['backup', 'recovery', 'exercise', 'objective'],
        question: 'All backup jobs completed. What evidence best demonstrates that a service can return within its approved time?',
        answer: 'A timed restoration test with validation results',
        distractors: ['A list of backup filenames', 'A new storage invoice', 'An unsigned recovery checklist'],
        feedback: 'Süre tutulan ve sonuçları doğrulanan test, hizmetin nasıl ve ne kadar sürede geri geldiğini gösterir.',
      },
    ],
  },
]
