export const securityExpansion = [
`
identity management=kimlik yönetimi|identity provider=kimlik sağlayıcı|single sign-on=tek oturum açma|user provisioning=kullanıcı hesabı hazırlama|deprovisioning=hesap erişimlerini kaldırma|service account=hizmet hesabı|machine identity=makine kimliği|privileged account=ayrıcalıklı hesap|role-based access=rol tabanlı erişim|credential review=kimlik bilgisi incelemesi
Identity management uses an identity provider for single sign-on. We check user provisioning and deprovisioning, apply role-based access, and review each service account, machine identity and privileged account at credential review time.
Kimlik yönetimi tek oturum açma için kimlik sağlayıcı kullanıyor. Hesap oluşturma ve erişim kaldırmayı kontrol ediyor, rol tabanlı erişim uyguluyor, kimlik bilgisi incelemesinde hizmet, makine ve ayrıcalıklı hesapları gözden geçiriyoruz.
`,`
account lifecycle=hesap yaşam döngüsü|access request=erişim talebi|access approval=erişim onayı|temporary access=geçici erişim|elevated access=yükseltilmiş erişim|emergency account=acil durum hesabı|password manager=parola yöneticisi|access expiry=erişim bitişi|account owner=hesap sorumlusu|access recertification=erişim yetkilerini yeniden onaylama
The account owner submits an access request. In the account lifecycle, access approval must precede temporary access. We record access expiry for elevated access, keep the emergency account credentials in an approved password manager and perform access recertification.
Hesap sorumlusu erişim talebi açıyor. Hesap yaşam döngüsünde geçici erişimden önce onay gerekiyor. Yükseltilmiş erişimin bitişini kaydediyor, acil durum hesabını onaylı parola yöneticisinde saklıyor ve yetkileri düzenli olarak yeniden onaylıyoruz.
`,`
data classification=veri sınıflandırma|public data=herkese açık veri|internal data=kurum içi veri|restricted data=kısıtlı veri|data owner=veri sahibi|data steward=veri sorumlusu|data inventory=veri envanteri|retention policy=saklama politikası|secure disposal=güvenli imha|data minimization=veri minimizasyonu
A data owner and data steward keep a data inventory. Data classification separates public data, internal data and restricted data. We follow a retention policy and secure disposal, and use data minimization for new forms.
Veri sahibi ve veri sorumlusu envanter tutuyor. Sınıflandırma herkese açık, kurum içi ve kısıtlı veriyi ayırıyor. Saklama politikası ve güvenli imhayı uyguluyor, yeni formlarda veri minimizasyonunu gözetiyoruz.
`,`
data at rest=saklanan veri|data in transit=iletim hâlindeki veri|key management=anahtar yönetimi|key rotation=anahtar yenileme|certificate=sertifika|certificate renewal=sertifika yenileme|trusted certificate authority=güvenilen sertifika otoritesi|transport security=iletim güvenliği|secret store=gizli bilgi kasası|access key=erişim anahtarı
We protect data at rest and data in transit. Key management includes key rotation and storing each access key in a secret store. For transport security we track certificate renewal and use a certificate from a trusted certificate authority.
Saklanan ve iletilen veriyi koruyoruz. Anahtar yönetimi anahtar yenilemeyi ve erişim anahtarlarını gizli bilgi kasasında saklamayı içeriyor. İletim güvenliği için sertifika yenilemeyi izliyor ve güvenilen otoriteden sertifika kullanıyoruz.
`,`
endpoint detection=uç nokta tespiti|device compliance=cihaz uyumu|managed device=yönetilen cihaz|secure configuration=güvenli yapılandırma|baseline configuration=temel yapılandırma|software inventory=yazılım envanteri|patch cycle=yama döngüsü|patch status=yama durumu|approved software=onaylı yazılım|minimal installation=asgari kurulum
For each managed device we check device compliance, endpoint detection and secure configuration. The baseline configuration calls for minimal installation and approved software. We check software inventory and patch status during the patch cycle.
Her yönetilen cihaz için cihaz uyumunu, uç nokta tespitini ve güvenli yapılandırmayı kontrol ediyoruz. Temel yapılandırma asgari kurulum ve onaylı yazılım gerektiriyor. Yama döngüsünde yazılım envanterini ve yama durumunu inceliyoruz.
`,`
security alert=güvenlik uyarısı|event triage=olay önceliklendirme|false positive=yanlış pozitif|true positive=doğru pozitif|alert threshold=uyarı eşiği|correlation rule=korelasyon kuralı|log source=günlük kaynağı|log retention=günlük saklama|central logging=merkezi günlük kaydı|detection coverage=tespit kapsamı
Central logging collects each log source and applies log retention. A correlation rule and alert threshold generate a security alert. During event triage we distinguish a false positive from a true positive and check detection coverage.
Merkezi günlükleme tüm günlük kaynaklarını topluyor ve saklama süresini uyguluyor. Korelasyon kuralı ile uyarı eşiği güvenlik uyarısı üretiyor. Önceliklendirmede yanlış ve doğru pozitifleri ayırıp tespit kapsamını kontrol ediyoruz.
`,`
incident commander=olay yöneticisi|incident severity=olay ciddiyeti|incident report=olay raporu|containment=sınırlama (olay)|eradication=etkeni ortadan kaldırma|recovery phase=toparlanma aşaması|evidence preservation=kanıt koruma|notification deadline=bildirim için son tarih|lessons learned=çıkarılan dersler|response playbook=müdahale kılavuzu
The incident commander confirms incident severity and uses the response playbook. The incident report records containment, eradication and the recovery phase. We track evidence preservation and the notification deadline, then discuss lessons learned.
Olay yöneticisi ciddiyeti teyit edip müdahale kılavuzunu kullanıyor. Raporda sınırlama, etkeni ortadan kaldırma ve toparlanma aşamaları kaydediliyor. Kanıt koruma ve bildirim süresini izleyip çıkarılan dersleri görüşüyoruz.
`,`
social engineering=sosyal mühendislik|impersonation=başkası gibi görünme|suspicious link=şüpheli bağlantı|unexpected request=beklenmedik talep|reporting channel=bildirim kanalı|trusted contact=güvenilir kişi|verification step=doğrulama adımı|email security=e-posta güvenliği|security training=güvenlik eğitimi|phishing report=oltalama bildirimi
In security training we discuss social engineering and impersonation. An unexpected request or suspicious link can lead to a phishing report. Use the reporting channel and a trusted contact for the verification step. This is part of email security.
Güvenlik eğitiminde sosyal mühendisliği ve başkası gibi davranmayı konuşuyoruz. Beklenmedik talep veya şüpheli bağlantı oltalama bildirimine yol açabilir. Bildirim kanalını ve doğrulama için güvenilir kişiyi kullan. Bu, e-posta güvenliğinin parçası.
`,`
vulnerability management=zafiyet yönetimi|vulnerability assessment=zafiyet değerlendirmesi|asset criticality=varlığın kritiklik düzeyi|remediation deadline=giderme için son tarih|compensating control=telafi edici kontrol|security advisory=güvenlik duyurusu|vendor patch=üretici yaması|exposure window=etkiye açık kalma süresi|risk exception=risk istisnası|patch verification=yama doğrulaması
In vulnerability management, a vulnerability assessment considers asset criticality. A security advisory may identify a vendor patch. We set a remediation deadline, track the exposure window and perform patch verification. A risk exception may require a compensating control.
Zafiyet yönetiminde değerlendirme varlığın kritikliğini dikkate alıyor. Güvenlik duyurusu üretici yamasını gösterebilir. Giderme için son tarih belirliyor, maruziyet süresini izliyor ve yamayı doğruluyoruz. Risk istisnası telafi edici kontrol gerektirebilir.
`,`
backup isolation=yedeği yalıtma|immutable backup=değiştirilemez yedek|backup repository=yedek deposu|restore test=geri yükleme testi|restore point=geri yükleme noktası|recovery objective=kurtarma hedefi|business impact=iş etkisi|offline copy=çevrimdışı kopya|continuity exercise=süreklilik tatbikatı|restore integrity=geri yükleme bütünlüğü
Backup isolation keeps an offline copy away from the main environment. An immutable backup is kept in a backup repository. At a continuity exercise we use a restore point for a restore test and check restore integrity, the recovery objective and business impact.
Yedeği yalıtma çevrimdışı kopyayı ana ortamdan ayrı tutuyor. Değiştirilemez yedek yedek deposunda. Süreklilik tatbikatında geri yükleme noktasından test yapıp bütünlüğü, kurtarma hedefini ve iş etkisini kontrol ediyoruz.
`,
]
