export type ConnectedSpeechItem = {
  id: string
  spoken: string
  written: string
  tr: string
  movieLine: string
  movieTr: string
  tip: string
  distractors: [string, string, string]
}

export type EverydayPhrase = {
  id: string
  phrase: string
  tr: string
  context: 'Dizi / Film' | 'YouTube / Podcast' | 'Günlük Sohbet'
  example: string
  exampleTr: string
  cloze: string
}

export type SpeakingTopic = {
  id: string
  title: string
  question: string
  hint: string
}

export const connectedSpeech: ConnectedSpeechItem[] = [
  {
    id: 'cs-gonna',
    spoken: 'gonna',
    written: 'going to',
    tr: '-ecek / -acak (yapacak)',
    movieLine: 'I am gonna grab a coffee before the movie starts.',
    movieTr: 'Film başlamadan önce bir kahve alacağım.',
    tip: 'Hızlı konuşmada “going to” neredeyse hiç ayrı söylenmez; “gana” şeklinde tek hece gibi akar.',
    distractors: ['got to', 'gone away', 'good at'],
  },
  {
    id: 'cs-wanna',
    spoken: 'wanna',
    written: 'want to',
    tr: 'istemek (… yapmak istemek)',
    movieLine: 'Do you wanna watch the next episode tonight?',
    movieTr: 'Bu gece sonraki bölümü izlemek ister misin?',
    tip: '“want to” ve “want a” günlük İngilizcede “vana” diye birleşir; sondaki t sesi düşer.',
    distractors: ['went to', 'will not', 'warned to'],
  },
  {
    id: 'cs-gotta',
    spoken: 'gotta',
    written: 'have got to',
    tr: 'zorunda olmak / lazım',
    movieLine: 'Sorry, I gotta run—my train leaves in ten minutes.',
    movieTr: 'Kusura bakma, kaçmam lazım—trenim on dakika içinde kalkıyor.',
    tip: 'Amerikan İngilizcesinde “have got to” çoğunlukla “gata / gada” biçiminde kısaltılır.',
    distractors: ['going to', 'got off', 'gave up'],
  },
  {
    id: 'cs-dunno',
    spoken: 'dunno',
    written: 'do not know',
    tr: 'bilmiyorum',
    movieLine: 'I dunno why the ending felt so rushed.',
    movieTr: 'Sonu neden bu kadar aceleye getirilmiş hissettirdi bilmiyorum.',
    tip: '“I don’t know” hızlı konuşmada “aydano / dano” şeklinde yuvarlanır.',
    distractors: ['do not need', 'did not go', 'done now'],
  },
  {
    id: 'cs-kinda',
    spoken: 'kinda',
    written: 'kind of',
    tr: 'bir nevi / biraz / sanki',
    movieLine: 'That sci-fi series is kinda slow at first, but it gets great.',
    movieTr: 'O bilim kurgu dizisi başta biraz yavaş ama sonra harika oluyor.',
    tip: 'YouTube incelemelerinde ve podcastlerde yumuşatma ifadesi olarak çok sık duyulur (“kaynda”).',
    distractors: ['kind to', 'keep on', 'came down'],
  },
  {
    id: 'cs-sorta',
    spoken: 'sorta',
    written: 'sort of',
    tr: 'bir tür / aşağı yukarı / biraz',
    movieLine: 'I sorta guessed the plot twist halfway through.',
    movieTr: 'Ters köşeyi yarı yolda aşağı yukarı tahmin ettim.',
    tip: '“sort of” ifadesinde “of” sesi “a”ya dönüşür: “sorta / sorda”.',
    distractors: ['sorry to', 'started to', 'short of'],
  },
  {
    id: 'cs-outta',
    spoken: 'outta',
    written: 'out of',
    tr: '-den dışarı / kalmamak',
    movieLine: 'We are outta milk, so let us stop by the store.',
    movieTr: 'Sütümüz kalmadı, o yüzden markete uğrayalım.',
    tip: '“out of” hızlı akışta “auta / auda” gibi söylenir (“get outta here” = hadi oradan / buradan çık).',
    distractors: ['ought to', 'over to', 'outside of'],
  },
  {
    id: 'cs-lemme',
    spoken: 'lemme',
    written: 'let me',
    tr: 'izin ver / bir bakayım',
    movieLine: 'Lemme check the trailer before we pick a movie.',
    movieTr: 'Film seçmeden önce fragmana bir bakayım.',
    tip: '“let me” ifadesindeki t sesi m ile birleşip “lemi” şeklinde okunur.',
    distractors: ['leave me', 'lend me', 'lead me'],
  },
  {
    id: 'cs-gimme',
    spoken: 'gimme',
    written: 'give me',
    tr: 'bana ver',
    movieLine: 'Gimme five minutes and I will be ready to go.',
    movieTr: 'Bana beş dakika ver, çıkmaya hazır olacağım.',
    tip: '“give me” ifadesinde v sesi düşer ve “gimi” diye birleşir.',
    distractors: ['get me', 'guide me', 'greet me'],
  },
  {
    id: 'cs-whatcha',
    spoken: 'whatcha',
    written: 'what are you',
    tr: 'ne yapıyorsun / ne …yorsun',
    movieLine: 'Hey, whatcha watching right now?',
    movieTr: 'Selam, şu an ne izliyorsun?',
    tip: '“what are you” veya “what have you” t+y birleşmesiyle “vaça” sesine dönüşür.',
    distractors: ['where are you', 'watch out', 'why did you'],
  },
  {
    id: 'cs-gotcha',
    spoken: 'gotcha',
    written: 'got you',
    tr: 'anladım / yakaladım seni',
    movieLine: 'Oh, gotcha—so the second season comes out next month.',
    movieTr: 'Ha anladım—demek ikinci sezon gelecek ay çıkıyor.',
    tip: 'Günlük sohbette “Gotcha!” en sık “Anladım, tamam!” anlamında kullanılır.',
    distractors: ['going to', 'good luck', 'get out'],
  },
  {
    id: 'cs-shoulda',
    spoken: 'shoulda',
    written: 'should have',
    tr: 'yapmalıydım / keşke yapsaydım',
    movieLine: 'I shoulda brought an umbrella—it is pouring outside.',
    movieTr: 'Keşke şemsiye alsaydım—dışarıda sağanak yağıyor.',
    tip: '“should have” ifadesinde “have” düşer ve “şuda” şeklinde duyulur.',
    distractors: ['should be', 'showed up', 'shut down'],
  },
  {
    id: 'cs-coulda',
    spoken: 'coulda',
    written: 'could have',
    tr: 'yapabilirdim / olabilirdi',
    movieLine: 'We coulda taken the earlier train if we had left at eight.',
    movieTr: 'Sekizde çıksaydık daha erken trene binebilirdik.',
    tip: '“could have” hızlı konuşmada “kuda” diye okunur; geçmişte kaçırılan fırsatları anlatır.',
    distractors: ['could not', 'called off', 'cut out'],
  },
  {
    id: 'cs-woulda',
    spoken: 'woulda',
    written: 'would have',
    tr: 'yapardım / olurdu',
    movieLine: 'I woulda watched it with you, but I fell asleep early.',
    movieTr: 'Seninle izlerdim ama erkenden uyuyakaldım.',
    tip: '“would have” konuşmada “vuda” olarak kısalır; “if” cümlelerinde çok sık geçer.',
    distractors: ['would like', 'walked out', 'woke up'],
  },
  {
    id: 'cs-didja',
    spoken: 'didja',
    written: 'did you',
    tr: '… yaptın mı?',
    movieLine: 'Didja see the new video he uploaded yesterday?',
    movieTr: 'Dün yüklediği yeni videoyu gördün mü?',
    tip: '“did” sonundaki d ile “you” başındaki y birleşip “dica” sesini oluşturur.',
    distractors: ['do you', 'did not', 'will you'],
  },
  {
    id: 'cs-cause',
    spoken: '’cause',
    written: 'because',
    tr: 'çünkü',
    movieLine: 'I skipped the spoiler review ’cause I have not seen the finale yet.',
    movieTr: 'Spoiler incelemesini atladım çünkü finali henüz izlemedim.',
    tip: '“because” kelimesinin başındaki “be-” düşer ve sadece “kaz / koz” şeklinde duyulur.',
    distractors: ['of course', 'in case', 'even though'],
  },
]

export const everydayPhrases: EverydayPhrase[] = [
  { id: 'ep-figure-out', phrase: 'figure out', tr: 'çözmek, anlamak', context: 'YouTube / Podcast', example: 'It took me ten minutes to figure out how the new camera menu works.', exampleTr: 'Yeni kamera menüsünün nasıl çalıştığını çözmem on dakikamı aldı.', cloze: 'It took me ten minutes to ____ how the new camera menu works.' },
  { id: 'ep-end-up', phrase: 'end up', tr: 'sonunda kendini … bulmak / sonuçlanmak', context: 'Dizi / Film', example: 'We planned to watch one episode and ended up finishing half the season.', exampleTr: 'Bir bölüm izlemeyi planladık, sonunda sezonun yarısını bitirdik.', cloze: 'We planned to watch one episode and ____ finishing half the season.' },
  { id: 'ep-turn-out', phrase: 'turn out', tr: 'ortaya çıkmak, … çıkması', context: 'Dizi / Film', example: 'The quiet neighbor turned out to be the undercover detective.', exampleTr: 'Sessiz komşu gizli dedektif çıktı.', cloze: 'The quiet neighbor ____ to be the undercover detective.' },
  { id: 'ep-hang-out', phrase: 'hang out', tr: 'takılmak, birlikte vakit geçirmek', context: 'Günlük Sohbet', example: 'Do you want to hang out at the coffee shop after work?', exampleTr: 'İşten sonra kafede biraz takılmak ister misin?', cloze: 'Do you want to ____ at the coffee shop after work?' },
  { id: 'ep-catch-up', phrase: 'catch up', tr: 'hasret gidermek / arayı kapatmak', context: 'Günlük Sohbet', example: 'Let us grab lunch this weekend and catch up on everything.', exampleTr: 'Bu hafta sonu öğle yemeği yiyip her şeyden konuşarak arayı kapatalım.', cloze: 'Let us grab lunch this weekend and ____ on everything.' },
  { id: 'ep-run-into', phrase: 'run into', tr: 'tesadüfen karşılaşmak', context: 'Günlük Sohbet', example: 'I ran into my college roommate at the train station yesterday.', exampleTr: 'Dün tren istasyonunda üniversiteden oda arkadaşımla tesadüfen karşılaştım.', cloze: 'I ____ my college roommate at the train station yesterday.' },
  { id: 'ep-freak-out', phrase: 'freak out', tr: 'paniklemek, çıldırmak', context: 'Dizi / Film', example: 'Do not freak out—I already backed up all your travel photos.', exampleTr: 'Panikleme—tüm seyahat fotoğraflarını zaten yedekledim.', cloze: 'Do not ____—I already backed up all your travel photos.' },
  { id: 'ep-pull-off', phrase: 'pull off', tr: 'zor bir şeyi başarmak', context: 'Dizi / Film', example: 'I cannot believe they actually pulled off that surprise party.', exampleTr: 'O sürpriz partiyi gerçekten başardıklarına inanamıyorum.', cloze: 'I cannot believe they actually ____ that surprise party.' },
  { id: 'ep-hang-of', phrase: 'get the hang of', tr: 'elini alıştırmak, mantığını kapmak', context: 'YouTube / Podcast', example: 'Video editing feels tricky at first, but you quickly get the hang of it.', exampleTr: 'Video kurgulama başta zor geliyor ama çabucak mantığını kapıyorsun.', cloze: 'Video editing feels tricky at first, but you quickly ____ it.' },
  { id: 'ep-make-sense', phrase: 'make sense', tr: 'mantıklı gelmek, anlamlı olmak', context: 'YouTube / Podcast', example: 'Once you see the flashback scene, the whole story starts to make sense.', exampleTr: 'Geriye dönüş sahnesini görünce tüm hikâye mantıklı gelmeye başlıyor.', cloze: 'Once you see the flashback scene, the whole story starts to ____.' },
  { id: 'ep-no-big-deal', phrase: 'no big deal', tr: 'önemli değil, dert etme', context: 'Günlük Sohbet', example: 'You forgot your charger? No big deal, you can borrow mine.', exampleTr: 'Şarjını mı unuttun? Önemli değil, benimkini ödünç alabilirsin.', cloze: 'You forgot your charger? ____, you can borrow mine.' },
  { id: 'ep-long-story', phrase: 'long story short', tr: 'uzun lafın kısası', context: 'YouTube / Podcast', example: 'Long story short, we missed the bus and walked home in the rain.', exampleTr: 'Uzun lafın kısası, otobüsü kaçırdık ve yağmurda eve yürüdük.', cloze: '____, we missed the bus and walked home in the rain.' },
  { id: 'ep-call-day', phrase: 'call it a day', tr: 'bugünlük paydos etmek / bitirmek', context: 'Günlük Sohbet', example: 'We have been studying for two hours—let us call it a day.', exampleTr: 'İki saattir çalışıyoruz—hadi bugünlük bitirelim.', cloze: 'We have been studying for two hours—let us ____.' },
  { id: 'ep-give-shot', phrase: 'give it a shot', tr: 'bir şans vermek, denemek', context: 'YouTube / Podcast', example: 'I usually do not watch documentaries, but I will give it a shot.', exampleTr: 'Normalde belgesel izlemem ama buna bir şans vereceğim.', cloze: 'I usually do not watch documentaries, but I will ____.' },
  { id: 'ep-zone-out', phrase: 'zone out', tr: 'dalıp gitmek, dikkati dağılmak', context: 'Günlük Sohbet', example: 'Sorry, I zoned out for a second—what did you just say?', exampleTr: 'Kusura bakma, bir saniye dalıp gittim—az önce ne demiştin?', cloze: 'Sorry, I ____ for a second—what did you just say?' },
  { id: 'ep-mess-up', phrase: 'mess up', tr: 'batırmak, hata yapmak', context: 'Dizi / Film', example: 'Even if you mess up a few words while speaking, keep going.', exampleTr: 'Konuşurken birkaç kelimeyi karıştırsan bile devam et.', cloze: 'Even if you ____ a few words while speaking, keep going.' },
  { id: 'ep-come-up', phrase: 'come up with', tr: 'bir fikir/çözüm bulmak, üretmek', context: 'YouTube / Podcast', example: 'How does this creator come up with a fresh video idea every week?', exampleTr: 'Bu içerik üreticisi her hafta nasıl yeni bir video fikri buluyor?', cloze: 'How does this creator ____ a fresh video idea every week?' },
  { id: 'ep-look-forward', phrase: 'look forward to', tr: 'dört gözle beklemek', context: 'Günlük Sohbet', example: 'I am really looking forward to the long weekend.', exampleTr: 'Uzun hafta sonunu gerçekten dört gözle bekliyorum.', cloze: 'I am really ____ the long weekend.' },
  { id: 'ep-run-out', phrase: 'run out of', tr: 'tükenmek, bitmek', context: 'Günlük Sohbet', example: 'My phone ran out of battery right before the concert started.', exampleTr: 'Konser başlamadan hemen önce telefonumun şarjı bitti.', cloze: 'My phone ____ battery right before the concert started.' },
  { id: 'ep-show-up', phrase: 'show up', tr: 'çıkagelmek, görünmek', context: 'Dizi / Film', example: 'He finally showed up twenty minutes after the movie started.', exampleTr: 'Film başladıktan yirmi dakika sonra nihayet çıkageldi.', cloze: 'He finally ____ twenty minutes after the movie started.' },
  { id: 'ep-work-out', phrase: 'work out', tr: 'yoluna girmek / spor yapmak', context: 'Günlük Sohbet', example: 'Do not worry about the flight delay—everything will work out fine.', exampleTr: 'Uçuş gecikmesini dert etme—her şey yoluna girecek.', cloze: 'Do not worry about the flight delay—everything will ____ fine.' },
  { id: 'ep-get-over', phrase: 'get over', tr: 'atlatmak, üstesinden gelmek', context: 'Dizi / Film', example: 'I still cannot get over how good that soundtrack was.', exampleTr: 'O film müziklerinin ne kadar iyi olduğunu hâlâ atlatamadım.', cloze: 'I still cannot ____ how good that soundtrack was.' },
  { id: 'ep-granted', phrase: 'take for granted', tr: 'kıymetini bilmemek, çantada keklik görmek', context: 'YouTube / Podcast', example: 'We often take fast internet and quiet mornings for granted.', exampleTr: 'Hızlı interneti ve sakin sabahları çoğu zaman olağan sayıp kıymetini bilmiyoruz.', cloze: 'We often ____ fast internet and quiet mornings.' },
  { id: 'ep-top-head', phrase: 'off the top of my head', tr: 'ilk aklıma gelen / ezberden', context: 'YouTube / Podcast', example: 'Off the top of my head, I can name at least three great podcasts.', exampleTr: 'İlk aklıma gelen, en az üç harika podcast sayabilirim.', cloze: '____, I can name at least three great podcasts.' },
]

export const everydaySpeakingTopics: SpeakingTopic[] = [
  {
    id: 'ev-movie',
    title: 'Son izlediğin dizi veya film',
    question: 'Tell a friend about a movie or series you watched recently. What was it about, and would you recommend it?',
    hint: 'Konusunu 1–2 cümlede özetle, en sevdiğin sahneyi veya neden önerdiğini günlük bir dille anlat.',
  },
  {
    id: 'ev-youtube',
    title: 'Sevdiğin bir YouTube videosu',
    question: 'Describe an interesting YouTube video or podcast you watched lately. What did you learn from it?',
    hint: 'Videonun neyle ilgili olduğunu, ilgini çeken detayı ve neden izlediğini doğal ifadelerle anlat.',
  },
  {
    id: 'ev-weekend',
    title: 'İdeal hafta sonu planın',
    question: 'What does a great weekend look like for you? Who do you spend time with and what do you do?',
    hint: 'Sabah rutininden akşam planına kadar gerçek bir arkadaşına anlatır gibi konuş.',
  },
  {
    id: 'ev-travel',
    title: 'Unutamadığın bir yer veya gezi',
    question: 'Talk about a city or place you visited (or want to visit). What makes it memorable?',
    hint: 'Ortamı, yemekleri, atmosferi ve orada yaşadığın küçük bir anıyı paylaş.',
  },
  {
    id: 'ev-hobby',
    title: 'Boş zaman alışkanlığın',
    question: 'What hobby or activity helps you relax after a busy day? How did you get into it?',
    hint: 'Nasıl başladığını, neden rahatlattığını ve haftada ne kadar zaman ayırdığını anlat.',
  },
  {
    id: 'ev-cafe',
    title: 'Sevdiğin kafe veya yemek',
    question: 'Describe your favorite coffee shop, restaurant, or comfort food. Why do you like it so much?',
    hint: 'Mekânın havasını, ne sipariş ettiğini ve kimi götüreceğini günlük İngilizceyle tarif et.',
  },
]
