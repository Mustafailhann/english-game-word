export const bankingExpansion = [
`
checking account=vadesiz işlem hesabı|savings account=tasarruf hesabı|account number=hesap numarası|available balance=kullanılabilir bakiye|ledger balance=muhasebe bakiyesi|pending transaction=bekleyen işlem|posted transaction=hesaba işlenmiş işlem|monthly statement=aylık hesap özeti|account holder=hesap sahibi|joint account=ortak banka hesabı
The account holder checks the account number and monthly statement for a checking account, savings account or joint account. A pending transaction can change the available balance before it becomes a posted transaction in the ledger balance.
Hesap sahibi vadesiz işlem hesabı, tasarruf hesabı veya ortak hesap için numarayı ve aylık özeti kontrol ediyor. Bekleyen işlem, muhasebe bakiyesine işlenmeden önce kullanılabilir bakiyeyi etkileyebilir.
`,`
debit card=banka kartı|cardholder=kart sahibi|card issuer=kartı çıkaran kuruluş|merchant=üye iş yeri|point of sale=satış noktası|transaction authorization=işlem yetkilendirmesi|authorization hold=provizyon blokesi|card limit=kart limiti|contactless payment=temassız ödeme|purchase confirmation=satın alma teyidi
The cardholder uses a debit card for contactless payment at the point of sale. The merchant sends a transaction authorization request to the card issuer. A card limit may apply, an authorization hold may appear, and the terminal shows a purchase confirmation.
Kart sahibi satış noktasında banka kartıyla temassız ödeme yapıyor. İş yeri kartı çıkaran kuruluşa işlem yetkilendirme isteği gönderiyor. Kart limiti uygulanabilir, provizyon blokesi görünebilir ve terminal satın alma teyidi gösteriyor.
`,`
bank transfer=banka havalesi|beneficiary=lehtar|beneficiary bank=alıcı banka|originating bank=gönderici banka|payment reference=ödeme referansı|routing number=ABD banka yönlendirme numarası|IBAN=uluslararası banka hesap numarası|transfer limit=transfer sınırı|transfer status=transfer durumu|payment instruction=ödeme talimatı
For a bank transfer, the originating bank validates the payment instruction and transfer limit. The customer adds a beneficiary, beneficiary bank and payment reference. Depending on the payment system, they use an IBAN or routing number and check transfer status.
Banka transferinde gönderici banka talimatı ve transfer sınırını doğruluyor. Müşteri lehtarı, alıcı bankayı ve ödeme referansını ekliyor. Sisteme bağlı olarak IBAN veya banka yönlendirme numarası kullanıp transfer durumunu kontrol ediyor.
`,`
clearing=takas|settlement=mutabakat (ödeme yükümlülüğünün nihai aktarımı)|settlement date=nihai aktarım tarihi|settlement file=nihai aktarım dosyası|payment rail=ödeme altyapısı|net settlement=netleştirilmiş nihai aktarım|cutoff time=işleme kabulün son saati|value date=valör tarihi|payment batch=ödeme grubu|settlement account=nihai aktarım hesabı
A payment batch must reach the payment rail by the cutoff time. Clearing calculates obligations, while settlement completes the transfer. The settlement file can show a value date, settlement date, settlement account and the amount for net settlement.
Ödeme grubunun son saate kadar altyapıya ulaşması gerekiyor. Takas yükümlülükleri hesaplıyor, nihai aktarım transferi tamamlıyor. Dosya valör, aktarım tarihi, aktarım hesabı ve netleştirilmiş tutarı gösterebiliyor.
`,`
reconciliation=mutabakat (kayıt karşılaştırma)|ledger=defter (muhasebe)|general ledger=büyük defter|subledger=yardımcı defter|journal entry=yevmiye kaydı|debit=borç kaydı|credit=alacak kaydı|posting date=hesaba işlenme tarihi|unmatched item=eşleşmeyen kalem|reconciling item=mutabakat farkı kalemi
During reconciliation we compare the subledger with the general ledger. One journal entry has a debit and a credit and its posting date is in the ledger. We review each unmatched item and explain any reconciling item.
Mutabakatta yardımcı defterle büyük defteri karşılaştırıyoruz. Bir yevmiye kaydında borç ve alacak kalemi var, kayıt tarihi ise defterde. Eşleşmeyen her kalemi inceleyip mutabakat farkını açıklıyoruz.
`,`
principal=ana para|installment=taksit|loan term=kredi vadesi|fixed interest=sabit faiz|variable interest=değişken faiz|repayment schedule=geri ödeme planı|outstanding balance=kalan borç|past-due payment=gecikmiş ödeme|collateral=teminat|loan application=kredi başvurusu
A loan application identifies the principal, loan term and collateral. The repayment schedule shows each installment and outstanding balance. With fixed interest the rate stays fixed for the agreed period, while variable interest can change. A past-due payment needs follow-up.
Kredi başvurusunda ana para, vade ve teminat belirleniyor. Geri ödeme planı taksitleri ve kalan borcu gösteriyor. Sabit faiz belirlenen dönem için sabit kalırken değişken faiz değişebiliyor. Gecikmiş ödeme takip gerektiriyor.
`,`
cash deposit=nakit yatırma|cash withdrawal=nakit çekme|bank teller=gişe görevlisi|cash drawer=nakit çekmecesi|cash count=nakit sayımı|daily closing=gün sonu kapanışı|cash shortage=nakit noksanı|cash overage=nakit fazlası|cash receipt=nakit işlem fişi|ATM replenishment=ATM'ye para ikmali
A bank teller records a cash deposit and a cash withdrawal, then prints a cash receipt. At daily closing we do a cash count for the cash drawer and review a cash shortage or cash overage. ATM replenishment has a separate record.
Gişe görevlisi yatırma ve çekme işlemlerini kaydedip nakit fişi basıyor. Kapanışta çekmeceyi sayıp noksan veya fazlayı inceliyoruz. ATM para ikmalinin ayrı kaydı var.
`,`
chargeback=ters ibraz|transaction dispute=işlem itirazı|disputed amount=itiraz edilen tutar|provisional credit=geçici alacak|claim form=itiraz formu|card statement=kart ekstresi|merchant response=iş yeri yanıtı|proof of delivery=teslimat belgesi|case reference=dosya referansı|resolution notice=sonuç bildirimi
A customer files a transaction dispute with a claim form and shows the disputed amount on the card statement. A case reference tracks the chargeback, any provisional credit and merchant response. We review proof of delivery before sending a resolution notice.
Müşteri form ile işlem itirazı yapıp tutarı ekstrede gösteriyor. Dosya referansı ters ibrazı, varsa geçici alacağı ve iş yeri yanıtını izliyor. Sonucu bildirmeden teslimat belgesine bakıyoruz.
`,`
customer due diligence=müşterinin ayrıntılı incelenmesi|identity document=kimlik belgesi|beneficial owner=gerçek faydalanıcı|customer profile=müşteri profili|transaction monitoring=işlem izleme|unusual activity=olağandışı faaliyet|case analyst=vaka analisti|escalation review=üst inceleme|compliance team=uyum ekibi|source of funds=fonların kaynağı
In customer due diligence the compliance team checks an identity document, beneficial owner and source of funds as appropriate. Transaction monitoring compares unusual activity with the customer profile. A case analyst records the reason for an escalation review.
Müşteri incelemesinde uyum ekibi uygun olduğu ölçüde kimlik belgesini, gerçek faydalanıcıyı ve fon kaynağını kontrol ediyor. İşlem izleme olağandışı faaliyeti müşteri profiliyle karşılaştırıyor. Vaka analisti üst incelemenin gerekçesini kayda alıyor.
`,`
foreign currency=yabancı para|local currency=yerel para|currency conversion=para birimi dönüştürme|buying rate=alış kuru|selling rate=satış kuru|conversion fee=dönüştürme ücreti|cash exchange=nakit döviz işlemi|quoted rate=bildirilen kur|converted amount=dönüştürülen tutar|exchange confirmation=döviz işlemi teyidi
For a cash exchange I change local currency into foreign currency. I check the buying rate or selling rate as applicable, compare the quoted rate with the exchange confirmation and read the conversion fee and converted amount after currency conversion.
Nakit döviz işleminde yerel parayı yabancı paraya çeviriyorum. İlgili alış veya satış kurunu kontrol edip bildirilen kuru işlem teyidiyle karşılaştırıyor, dönüştürme ücretini ve yeni tutarı okuyorum.
`,
]
