export const computingExpansion = [
`
laptop=dizüstü bilgisayar|desktop computer=masaüstü bilgisayar|monitor stand=monitör standı|touchpad=dokunmatik yüzey|webcam=internet kamerası|USB cable=USB kablosu|charger=şarj cihazı|power outlet=elektrik prizi|dock=bağlantı istasyonu|peripheral=çevre birimi
The laptop is connected to a dock by a USB cable. A desktop computer sits under a monitor stand. I plug the charger into the power outlet, check the webcam and use the built-in touchpad when I have no other peripheral.
Dizüstü bilgisayar USB kablosuyla bağlantı istasyonuna bağlı. Standın altında masaüstü bilgisayar var. Şarj cihazını prize takıp kamerayı kontrol ediyor ve başka çevre birimi olmadığında dokunmatik yüzeyi kullanıyorum.
`,`
motherboard=anakart|CPU=merkezî işlem birimi|graphics card=ekran kartı|RAM=ana bellek|solid-state drive=katı hâl sürücüsü|power supply=güç kaynağı|cooling fan=soğutma fanı|heat sink=ısı emici|case enclosure=bilgisayar kasası|boot up=açılış yapmak
Inside the case enclosure, the power supply powers the motherboard, CPU, graphics card and solid-state drive. The RAM is installed and the cooling fan moves air past the heat sink as the machine starts to boot up.
Kasanın içinde güç kaynağı anakarta, CPU'ya, ekran kartına ve katı hâl sürücüsüne güç veriyor. RAM takılı. Bilgisayar açılırken soğutma fanı, ısı emicinin üzerinden hava geçiriyor.
`,`
desktop environment=masaüstü ortamı|taskbar=görev çubuğu|shortcut=kısayol|dialog box=iletişim kutusu|checkbox=onay kutusu|dropdown menu=açılır menü|scroll bar=kaydırma çubuğu|cursor=imleç|right-click=sağ tıklamak|context menu=bağlam menüsü
In the desktop environment I move the cursor to a shortcut and right-click to open its context menu. A dialog box has a checkbox and dropdown menu. The taskbar remains visible as I drag the scroll bar.
Masaüstü ortamında imleci kısayola götürüp bağlam menüsünü açmak için sağ tıklıyorum. İletişim kutusunda onay kutusu ve açılır menü var. Kaydırma çubuğunu sürüklerken görev çubuğu görünür kalıyor.
`,`
filesystem=dosya sistemi|directory=dizin|file path=dosya yolu|extension=dosya uzantısı|filename=dosya adı|rename=yeniden adlandırmak|move a file=dosya taşımak|symbolic link=sembolik bağlantı|hidden file=gizli dosya|archive file=arşiv dosyası
In the filesystem I rename a hidden file and check its filename and extension. I move a file to another directory, update the symbolic link with the new file path and create an archive file.
Dosya sisteminde gizli bir dosyayı yeniden adlandırıyor, dosya adını ve uzantıyı kontrol ediyorum. Dosyayı başka dizine taşıyıp sembolik bağlantıyı yeni yol ile güncelliyor ve arşiv dosyası oluşturuyorum.
`,`
process ID=süreç kimliği|process table=süreç tablosu|thread=iş parçacığı|scheduler=zamanlayıcı|kernel=çekirdek|user space=kullanıcı alanı|system call=sistem çağrısı|context switch=bağlam değişimi|CPU time=işlemci süresi|parent process=üst süreç
A thread in user space makes a system call to the kernel. The scheduler assigns CPU time and may make a context switch. I check the process table for the process ID and parent process.
Kullanıcı alanındaki iş parçacığı çekirdeğe sistem çağrısı yapıyor. Zamanlayıcı işlemci süresi ayırıyor ve bağlam değiştirebiliyor. Süreç kimliği ile üst süreci süreç tablosunda kontrol ediyorum.
`,`
virtual memory=sanal bellek|address space=adres alanı|memory page=bellek sayfası|page fault=sayfa hatası|swap space=takas alanı|heap=dinamik bellek alanı|stack frame=yığın çerçevesi|allocation=bellek tahsisi|garbage collector=çöp toplayıcı|memory leak=bellek sızıntısı
In virtual memory each process has an address space. A page fault can occur when a memory page must be loaded. Our tool inspects swap space, each stack frame and allocation on the heap to find a memory leak that the garbage collector cannot reclaim.
Sanal bellekte her sürecin bir adres alanı var. Bir bellek sayfası yüklenmesi gerektiğinde sayfa hatası oluşabilir. Aracımız, çöp toplayıcının temizleyemediği bellek sızıntısını bulmak için takas alanını, yığın çerçevelerini ve dinamik bellek tahsislerini inceliyor.
`,`
command line=komut satırı|shell=kabuğa ait komut yorumlayıcı|terminal emulator=uçbirim öykünücüsü|prompt=komut istemi|working directory=çalışma dizini|argument=komut argümanı|option flag=seçenek bayrağı|standard output=standart çıktı|exit code=çıkış kodu|environment variable=ortam değişkeni
I open a terminal emulator and use the shell prompt. At the command line I check the working directory and set an environment variable. I pass an argument and an option flag, then read standard output and the exit code.
Uçbirim öykünücüsünü açıp kabuk istemini kullanıyorum. Komut satırında çalışma dizinini kontrol ediyor, ortam değişkeni ayarlıyorum. Bir argüman ve seçenek bayrağı verip standart çıktıyı ve çıkış kodunu okuyorum.
`,`
source code=kaynak kod|compiler=derleyici|interpreter=yorumlayıcı|runtime=çalışma zamanı ortamı|syntax=sözdizimi|expression=ifade|assignment=değişkene değer atama|loop=döngü|conditional=koşullu yapı|comment=kod açıklaması
The source code has a loop, a conditional assignment and a comment. I simplify an expression, check the syntax and use a compiler or an interpreter, depending on the language and runtime.
Kaynak kodda döngü, koşullu değer atama ve açıklama var. Bir ifadeyi basitleştirip sözdizimini kontrol ediyor, dile ve çalışma zamanı ortamına göre derleyici ya da yorumlayıcı kullanıyorum.
`,`
parameter=parametre|return value=dönen değer|boolean=mantıksal değer|integer=tam sayı|floating point=kayan nokta|array=dizi|object field=nesne alanı|null value=boş değer|index position=dizi konumu|type check=tür denetimi
A function accepts a parameter and its return value can be an integer, boolean or null value. A type check helps catch errors when reading an object field or using an index position in an array of floating point numbers.
Bir fonksiyon parametre alır ve dönüş değeri tam sayı, mantıksal değer veya boş değer olabilir. Tür denetimi, nesne alanı okunurken veya kayan nokta dizisinde konum kullanılırken hataları yakalamaya yardım eder.
`,`
exception handler=istisna yakalayıcı|stack trace=çağrı yığını izi|breakpoint=kesme noktası|debugger=hata ayıklayıcı|log level=günlük seviyesi|reproduce an issue=sorunu tekrar gözlemek|minimal example=en küçük örnek|expected behavior=beklenen davranış|actual behavior=gerçekleşen davranış|bug report=hata raporu
To reproduce an issue I build a minimal example and compare expected behavior with actual behavior. I set a breakpoint in the debugger, check the exception handler and log level, then attach the stack trace to a bug report.
Bir sorunu tekrar gözlemek için en küçük örneği oluşturup beklenen davranışla gerçekleşeni karşılaştırıyorum. Hata ayıklayıcıya kesme noktası koyup istisna yakalayıcıyı ve günlük seviyesini kontrol ediyor, çağrı yığını izini hata raporuna ekliyorum.
`,`
repository=kod deposu|commit=değişiklik kaydı|feature branch=özellik dalı|merge=birleştirmek|pull request=birleştirme isteği|code review=kod incelemesi|merge conflict=birleştirme çakışması|working tree=çalışma ağacı|remote repository=uzak kod deposu|revision history=sürüm geçmişi
I create a feature branch in the repository, make a commit and push it to the remote repository. A pull request starts a code review. I fix a merge conflict in the working tree and check revision history before I merge.
Kod deposunda bir özellik dalı açıyor, değişikliği kaydediyor ve uzak depoya gönderiyorum. Birleştirme isteği kod incelemesini başlatıyor. Çalışma ağacındaki çakışmayı giderip birleştirmeden önce sürüm geçmişini kontrol ediyorum.
`,`
package manager=paket yöneticisi|dependency graph=bağımlılık grafiği|lockfile=kilit dosyası|semantic versioning=anlamsal sürümleme|major version=ana sürüm|minor version=alt sürüm|patch version=yama sürümü|build tool=derleme aracı|artifact=derleme çıktısı|build reproducibility=derlemenin yeniden üretilebilirliği
With semantic versioning we distinguish major version, minor version and patch version. The package manager records a dependency graph in the lockfile. The build tool uses it to produce an artifact and support build reproducibility.
Anlamsal sürümlemeyle ana, alt ve yama sürümlerini ayırıyoruz. Paket yöneticisi bağımlılık grafiğini kilit dosyasına kaydediyor. Derleme aracı bunu çıktı oluşturmak ve derlemeyi yeniden üretilebilir kılmak için kullanıyor.
`,`
unit test=birim testi|integration test=entegrasyon testi|end-to-end test=uçtan uca test|test case=test vakası|test runner=test çalıştırıcısı|assertion=test doğrulaması|test fixture=test verisi|mock object=taklit nesne|test coverage=test kapsamı|regression test=gerileme testi
The test runner launches a unit test with a mock object and an integration test with a test fixture. Each test case has an assertion. We add an end-to-end test and a regression test to improve test coverage.
Test çalıştırıcısı taklit nesneyle birim testi ve test verisiyle entegrasyon testi başlatıyor. Her test vakasında bir doğrulama var. Test kapsamını artırmak için uçtan uca test ve gerileme testi ekliyoruz.
`,`
continuous integration=sürekli entegrasyon|continuous delivery=sürekli teslimat|build pipeline=derleme işlem hattı|deployment=ortama alma|staging environment=ön üretim ortamı|production environment=canlı ortam|release candidate=sürüm adayı|rollback=sürümü geri almak|feature flag=özellik bayrağı|health check=sağlık kontrolü
Our build pipeline uses continuous integration and continuous delivery. A release candidate goes to the staging environment. After a health check, deployment to the production environment starts with a feature flag and a rollback plan.
Derleme hattımız sürekli entegrasyon ve sürekli teslimat kullanıyor. Sürüm adayı ön üretim ortamına gidiyor. Sağlık kontrolünden sonra canlıya alma işlemi özellik bayrağı ve geri alma planıyla başlıyor.
`,`
primary key=birincil anahtar|foreign key=yabancı anahtar|schema=şema|constraint=kısıt|join condition=birleştirme koşulu|unique index=benzersiz dizin|table scan=tablo taraması|query plan=sorgu planı|database migration=veritabanı geçişi|referential integrity=başvuru bütünlüğü
The schema defines a primary key and a foreign key constraint for referential integrity. During a database migration we add a unique index. The query plan shows a table scan because of the join condition.
Şema, başvuru bütünlüğü için birincil anahtar ve yabancı anahtar kısıtı tanımlıyor. Veritabanı geçişinde benzersiz dizin ekliyoruz. Sorgu planı birleştirme koşulu nedeniyle tablo taraması gösteriyor.
`,`
database transaction=veritabanı işlemi|atomicity=atomiklik|isolation=yalıtım|durability=kalıcılık|consistency=tutarlılık|read replica=okuma replikası|replication lag=replikasyon gecikmesi|deadlock=karşılıklı kilitlenme|savepoint=kayıt noktası (veritabanı)|connection pool=bağlantı havuzu
A database transaction relies on atomicity, consistency, isolation and durability. We use a connection pool, set a savepoint and handle a deadlock when concurrent updates conflict. A read replica may show replication lag.
Bir veritabanı işlemi atomiklik, tutarlılık, yalıtım ve kalıcılığa dayanıyor. Bağlantı havuzu kullanıyor, bir kayıt noktası belirliyor ve eşzamanlı güncellemeler çakışırsa karşılıklı kilitlenmeyi ele alıyoruz. Okuma replikasında replikasyon gecikmesi görülebilir.
`,`
HTTP request=HTTP isteği|HTTP response=HTTP yanıtı|status code=durum kodu|request header=istek başlığı|response body=yanıt gövdesi|JSON payload=JSON veri yükü|query parameter=sorgu parametresi|endpoint URL=uç nokta adresi|request timeout=istek zaman aşımı|retry policy=yeniden deneme politikası
An HTTP request sends a JSON payload and request header to an endpoint URL with a query parameter. The HTTP response contains a status code and response body. Our retry policy handles a request timeout.
HTTP isteği, sorgu parametresi içeren uç nokta adresine JSON veri yükü ve istek başlığı gönderiyor. HTTP yanıtında durum kodu ve yanıt gövdesi var. Yeniden deneme politikamız istek zaman aşımını ele alıyor.
`,`
markup=işaretleme|stylesheet=stil sayfası|responsive layout=duyarlı düzen|viewport=görüntü alanı|style rule=stil kuralı|flexbox=esnek kutu düzeni|grid layout=ızgara düzeni|media query=medya sorgusu|semantic HTML=anlamsal HTML|accessible name=erişilebilir ad
I structure markup with semantic HTML and give real buttons an accessible name. In the stylesheet I use a style rule with flexbox, and a media query switches the responsive layout to a grid layout on a wide viewport.
İşaretlemeyi anlamsal HTML ile düzenliyor ve düğmelere erişilebilir ad veriyorum. Stil sayfasında esnek kutu düzeniyle bir kural kullanıyorum. Geniş görüntü alanında medya sorgusu düzeni ızgaraya geçiriyor.
`,`
virtual machine=sanal makine|hypervisor=sanallaştırma yöneticisi|container=kapsayıcı|container image=kapsayıcı kalıbı|container registry=kapsayıcı kayıt deposu|orchestration=orkestrasyon|resource limit=kaynak sınırı|snapshot=anlık görüntü|persistent volume=kalıcı birim|service discovery=hizmet keşfi
A hypervisor runs a virtual machine. We deploy a container from a container image in the container registry. Orchestration provides service discovery and a resource limit. App data stays on a persistent volume that can have a snapshot.
Sanallaştırma yöneticisi bir sanal makine çalıştırıyor. Kayıt deposundaki kalıptan kapsayıcı dağıtıyoruz. Orkestrasyon hizmet keşfi ve kaynak sınırı sağlıyor. Veri, anlık görüntüsü alınabilen kalıcı birimde duruyor.
`,`
cache hit=önbellek isabeti|cache miss=önbellek ıskası|time to live=yaşam süresi|cache invalidation=önbelleği geçersiz kılma|local storage=yerel depolama|service worker=servis çalışanı|offline mode=çevrimdışı mod|background job=arka plan işi|job queue=iş kuyruğu|synchronization=eşitleme
A service worker serves a cache hit in offline mode. On a cache miss the app uses local storage. We manage time to live and cache invalidation, then enqueue a background job for synchronization in the job queue.
Servis çalışanı çevrimdışı modda önbellekteki içeriği sunuyor. İçerik bulunmazsa uygulama yerel depolamayı kullanıyor. Yaşam süresini ve önbellek geçersiz kılmayı yönetip eşitleme için iş kuyruğuna arka plan işi ekliyoruz.
`,
]
