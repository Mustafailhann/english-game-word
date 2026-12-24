export const networkExpansion = [
`
network interface=ağ arayüzü|network adapter=ağ bağdaştırıcısı|MAC address=MAC adresi|Ethernet frame=Ethernet çerçevesi|link speed=bağlantı hızı|full duplex=tam çift yönlü|half duplex=yarı çift yönlü|auto-negotiation=otomatik anlaşma|physical link=fiziksel bağlantı|link light=bağlantı ışığı
The link light confirms a physical link on the network adapter. We check auto-negotiation and link speed to confirm full duplex. A network interface in half duplex behaves differently. An Ethernet frame carries a source MAC address.
Bağlantı ışığı bağdaştırıcıdaki fiziksel bağlantıyı gösteriyor. Tam çift yönlü çalışmayı doğrulamak için otomatik anlaşmayı ve hızı kontrol ediyoruz. Yarı çift yönlü ağ arayüzü farklı davranıyor. Ethernet çerçevesi kaynak MAC adresi taşıyor.
`,`
layer 2=veri bağlantı katmanı|layer 3=ağ katmanı|broadcast domain=yayın alanı|access port=erişim portu|trunk port=ana hat portu|VLAN tag=VLAN etiketi|native VLAN=etiketsiz trafik için VLAN|port membership=port üyeliği|inter-VLAN routing=VLAN'lar arası yönlendirme|managed switch=yönetilebilir anahtar
On a managed switch, port membership places an access port in one broadcast domain. A trunk port carries traffic with a VLAN tag on layer 2. We check the native VLAN and use layer 3 for inter-VLAN routing.
Yönetilebilir anahtarda port üyeliği, erişim portunu bir yayın alanına yerleştiriyor. Ana hat portu veri bağlantı katmanında VLAN etiketli trafik taşıyor. Etiketsiz trafik için VLAN'ı kontrol edip VLAN'lar arası yönlendirmede ağ katmanını kullanıyoruz.
`,`
switching loop=anahtarlama döngüsü|spanning tree=yayılma ağacı|root bridge=kök köprü|blocked port=engellenmiş port|redundant link=yedek bağlantı|port state=port durumu|topology change=topoloji değişikliği|link aggregation=bağlantı birleştirme|uplink=üst ağ bağlantısı|convergence time=yakınsama süresi
A redundant link can cause a switching loop. We inspect spanning tree, the root bridge and each port state. During a topology change, a blocked port may become active. We check convergence time on the uplink and review link aggregation separately.
Yedek bağlantı anahtarlama döngüsü oluşturabilir. Yayılma ağacını, kök köprüyü ve her portun durumunu inceliyoruz. Topoloji değişiminde engellenmiş port etkinleşebilir. Üst bağlantıda yakınsama süresini kontrol ediyor ve bağlantı birleştirmeyi ayrıca inceliyoruz.
`,`
subnet mask=alt ağ maskesi|network prefix=ağ öneki|CIDR=önek uzunluklu adresleme|host address=cihaz adresi|default gateway=varsayılan ağ geçidi|broadcast address=yayın adresi|address range=adres aralığı|address plan=adres planı|static IP=sabit IP adresi|address conflict=adres çakışması
Our address plan shows each network prefix in CIDR. We compare the subnet mask, host address, broadcast address and default gateway. We keep each static IP outside the dynamic address range to avoid an address conflict.
Adres planımız her ağ önekini CIDR ile gösteriyor. Alt ağ maskesini, cihaz ve yayın adreslerini, varsayılan ağ geçidini karşılaştırıyoruz. Adres çakışmasını önlemek için sabit IP'leri dinamik aralığın dışında tutuyoruz.
`,`
routing table=yönlendirme tablosu|next hop=sonraki durak|default route=varsayılan rota|static route=statik rota|dynamic routing=dinamik yönlendirme|route preference=rota tercihi|route metric=rota ölçütü|connected route=doğrudan bağlı rota|route advertisement=rota duyurusu|longest prefix match=en uzun önek eşleşmesi
The routing table shows a connected route, a static route and a default route. With dynamic routing we receive a route advertisement. The router applies longest prefix match, then uses route preference and route metric as appropriate to select a next hop.
Yönlendirme tablosu doğrudan bağlı, statik ve varsayılan rotaları gösteriyor. Dinamik yönlendirmeyle rota duyurusu alıyoruz. Yönlendirici en uzun önek eşleşmesini uyguluyor, sonra uygun biçimde rota tercihi ve ölçütünü kullanarak sonraki durağı seçiyor.
`,`
OSPF=bağlantı durumu yönlendirme protokolü|routing area=yönlendirme alanı|neighbor adjacency=yönlendirme komşuluğu|link state=bağlantı durumu|cost metric=maliyet ölçütü|routing domain=yönlendirme alanı (kurumsal)|BGP=sınır geçidi protokolü|autonomous system=otonom sistem|routing policy=yönlendirme politikası|prefix list=önek listesi
In an OSPF routing area, a neighbor adjacency allows sharing link state information. The cost metric influences routes within the routing domain. At an autonomous system boundary, BGP can apply a routing policy that includes a prefix list.
OSPF alanında komşuluk bağlantı durumu bilgilerinin paylaşılmasını sağlıyor. Maliyet ölçütü kurumsal yönlendirme alanındaki rotaları etkiliyor. Otonom sistem sınırında BGP, önek listesi içeren yönlendirme politikası uygulayabiliyor.
`,`
DNS resolver=DNS çözümleyicisi|recursive query=özyinelemeli sorgu|authoritative server=yetkili sunucu|DNS zone=DNS bölgesi|address record=adres kaydı|alias record=takma ad kaydı|reverse lookup=ters DNS sorgusu|mail exchanger=posta sunucusu kaydı|name resolution=ad çözümleme|cached answer=önbellekten gelen cevap
For name resolution, a DNS resolver can answer a recursive query with a cached answer. An authoritative server holds a DNS zone with an address record, alias record and mail exchanger entry. A reverse lookup starts with an IP address.
Ad çözümlemede DNS çözümleyici, özyinelemeli sorguya önbellekteki cevapla dönebilir. Yetkili sunucu, adres, takma ad ve posta sunucusu kayıtları bulunan DNS bölgesini tutuyor. Ters sorgu IP adresiyle başlıyor.
`,`
DHCP scope=DHCP kapsamı|address pool=adres havuzu|lease time=kira süresi|DHCP reservation=DHCP rezervasyonu|DHCP relay=DHCP aktarıcısı|IP configuration=IP yapılandırması|manual configuration=elle yapılandırma|dynamic address=dinamik adres|renew a lease=kirayı yenilemek|default lease=varsayılan kira
The DHCP scope defines an address pool and a default lease time. A DHCP reservation supplies a predictable address without manual configuration. A DHCP relay forwards requests between networks. The client can renew a lease to keep its dynamic address and IP configuration.
DHCP kapsamı adres havuzunu ve varsayılan kira süresini tanımlıyor. Rezervasyon elle yapılandırma olmadan öngörülebilir adres veriyor. Aktarıcı ağlar arasında istekleri iletiyor. İstemci dinamik adresini ve IP ayarını korumak için kirayı yenileyebiliyor.
`,`
TCP handshake=TCP el sıkışması|sequence number=sıra numarası|acknowledgment=alındı bildirimi|retransmission=yeniden iletim|flow control=akış denetimi|congestion control=tıkanıklık denetimi|receive window=alma penceresi|reset packet=bağlantı sıfırlama paketi|idle timeout=boşta kalma zaman aşımı|transport layer=taşıma katmanı
At the transport layer the TCP handshake establishes a connection. Each sequence number and acknowledgment helps track delivery and retransmission. Flow control uses the receive window, while congestion control reacts to network conditions. An idle timeout or reset packet may close a session.
Taşıma katmanında TCP el sıkışması bağlantı kuruyor. Sıra numarası ve alındı bildirimi teslimatı ve yeniden iletimi izlemeye yardım ediyor. Akış denetimi alma penceresini kullanıyor, tıkanıklık denetimi ağ koşullarına tepki veriyor. Boşta kalma zaman aşımı ya da sıfırlama paketi oturumu kapatabiliyor.
`,`
wireless channel=kablosuz kanal|frequency band=frekans bandı|SSID=kablosuz ağ adı|signal strength=sinyal gücü|interference=parazit|roaming=erişim noktaları arasında geçiş|channel width=kanal genişliği|site survey=saha ölçümü|guest network=misafir ağı|antenna=anten
During a site survey we check signal strength, interference and each wireless channel. The antenna supports a frequency band and the selected channel width. We use a separate SSID for the guest network and test roaming between access points.
Saha ölçümünde sinyal gücünü, paraziti ve kablosuz kanalları kontrol ediyoruz. Anten bir frekans bandını ve seçili kanal genişliğini destekliyor. Misafir ağına ayrı bir SSID verip erişim noktaları arasında geçişi test ediyoruz.
`,`
fiber cable=fiber kablo|copper cable=bakır kablo|patch panel=bağlantı paneli|patch cord=kısa bağlantı kablosu|transceiver=alıcı verici modül|optical power=optik güç|fiber connector=fiber konnektör|single-mode fiber=tek modlu fiber|multimode fiber=çok modlu fiber|cable tester=kablo test cihazı
At the patch panel we connect a patch cord and test a copper cable with a cable tester. For a fiber cable we check the fiber connector, transceiver and optical power. Single-mode fiber and multimode fiber need compatible parts.
Bağlantı panelinde kısa bağlantı kablosu takıyor ve bakır kabloyu test cihazıyla deniyoruz. Fiber kabloda konnektörü, alıcı vericiyi ve optik gücü kontrol ediyoruz. Tek ve çok modlu fiber uygun parçalar gerektiriyor.
`,`
load balancer=yük dengeleyici|backend pool=arka uç sunucu havuzu|health probe=sağlık yoklaması|virtual IP=sanal IP|reverse proxy=ters vekil sunucu|forward proxy=istemci vekil sunucusu|round robin=sırayla dağıtım|sticky session=yapışkan oturum|connection draining=bağlantıları sonlandırmadan ayırma|failover=arıza sonrası geçiş
A load balancer exposes a virtual IP and uses a health probe for each server in the backend pool. It can apply round robin or a sticky session. Connection draining helps during maintenance, and failover handles failure. A reverse proxy serves front-end requests, while a forward proxy represents clients.
Yük dengeleyici sanal IP sunuyor ve havuzdaki sunuculara sağlık yoklaması yapıyor. Sırayla dağıtım veya yapışkan oturum uygulayabiliyor. Aktif bağlantıları kesmeden ayırmak bakıma yardım ediyor. Arızada geçiş devreye giriyor. Ters vekil ön uç isteklerini karşılıyor, istemci vekili ise istemcileri temsil ediyor.
`,`
quality of service=hizmet kalitesi|traffic class=trafik sınıfı|traffic shaping=trafik biçimlendirme|traffic policing=trafik hız denetimi|packet marking=paket işaretleme|queue depth=kuyruk derinliği|jitter=gecikme değişkenliği|throughput=gerçekleşen veri aktarım hızı|packet drop=paket düşürme|priority queue=öncelikli kuyruk
For quality of service we define a traffic class and use packet marking. Voice gets a priority queue to reduce jitter. We watch throughput, queue depth and packet drop and compare traffic shaping with traffic policing.
Hizmet kalitesi için trafik sınıfı tanımlıyor ve paket işaretliyoruz. Ses trafiği, gecikme değişkenliğini azaltmak için öncelikli kuyruğa giriyor. Aktarım hızını, kuyruk derinliğini ve paket düşürmeleri izleyip trafik biçimlendirmeyle hız denetimini karşılaştırıyoruz.
`,`
round-trip time=gidiş dönüş süresi|reachability=ulaşılabilirlik|hop count=atlama sayısı|network snapshot=ağ durumunun anlık kaydı|interface counter=arayüz sayacı|error rate=hata oranı|packet capture=paket yakalama|traffic sample=trafik örneği|monitoring dashboard=izleme paneli|incident timeline=olay zaman çizelgesi
The monitoring dashboard shows round-trip time and error rate. We check reachability, hop count and each interface counter. An approved packet capture provides a traffic sample. We add the network snapshot to the incident timeline.
İzleme paneli gidiş dönüş süresini ve hata oranını gösteriyor. Ulaşılabilirliği, atlama sayısını ve arayüz sayaçlarını kontrol ediyoruz. Onaylı paket yakalama bir trafik örneği sağlıyor. Anlık ağ kaydını olay zaman çizelgesine ekliyoruz.
`,`
network segmentation=ağ bölümlendirmesi|security zone=güvenlik bölgesi|east-west traffic=aynı ortam içindeki trafik|north-south traffic=ortama giren veya çıkan trafik|network boundary=ağ sınırı|egress=çıkış trafiği|ingress=giriş trafiği|filter rule=filtreleme kuralı|default deny=varsayılan engelleme|approved flow=onaylı trafik akışı
Network segmentation puts each workload in a security zone. We review east-west traffic and north-south traffic. At each network boundary, a filter rule controls ingress and egress. With default deny we document every approved flow.
Ağ bölümlendirmesi her iş yükünü bir güvenlik bölgesine yerleştiriyor. Ortam içi ve ortama giren ya da çıkan trafiği inceliyoruz. Ağ sınırındaki kural giriş ve çıkış trafiğini denetliyor. Varsayılan engellemede onaylanan her akışı belgeliyoruz.
`,
]
