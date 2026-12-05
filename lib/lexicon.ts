// Wrapped'26 yorum motorunun sözlükleri. Bütün desenler "katlanmış" metin içindir:
// küçük harf, Türkçe karakterler ASCII karşılığında (ç→c, ğ→g, ı→i, ö→o, ş→s, ü→u).
// Bir desen kelime başından eşleşir, ek alabilir. Kelimenin bitmesi gerekiyorsa sonuna \b konur.

/** [gösterilecek ad, desen] */
export type Term = readonly [show: string | null, pattern: string];

export interface TopicDef {
  key: string;
  label: string;
  /** Konuyu tetikleyen kelimeler. Gösterilecek adı olanlar alt kırılımda kullanılabilir. */
  terms: readonly Term[];
  /** Alt kırılımda öncelikli özel isimler. */
  entities?: readonly Term[];
  /** Alt kırılım üretilmez (gündem gibi hassas konularda). */
  noKeywords?: boolean;
}

// ─── Özel isim listeleri ────────────────────────────────────────────────────

export const SERIES: readonly Term[] = [
  // Türk dizileri (karakter adları da diziye bağlanır)
  ["Aşk-ı Memnu", "ask-?i memnu|bihter|behlul"], ["Muhteşem Yüzyıl", "muhtesem yuzyil|hurrem sultan"], ["Yalı Çapkını", "yali capkini"],
  ["Kızılcık Şerbeti", "kizilcik serbeti"], ["Kuruluş Osman", "kurulus osman"], ["Diriliş Ertuğrul", "dirilis ertugrul"], ["Kara Sevda", "kara sevda"],
  ["Sen Çal Kapımı", "sen cal kapimi"], ["Erkenci Kuş", "erkenci kus"], ["Çukur", "cukur\\b|yamac kocovali"], ["Ezel", "ezel\\b"],
  ["Kurtlar Vadisi", "kurtlar vadisi|polat alemdar"], ["Avrupa Yakası", "avrupa yakasi"], ["Yaprak Dökümü", "yaprak dokumu"], ["Gümüş", "gumus dizi"],
  ["Kardeş Payı", "kardes payi"], ["Kiralık Aşk", "kiralik ask"], ["İçerde", "icerde dizi"], ["Bir Zamanlar Çukurova", "bir zamanlar cukurova"],
  ["Hercai", "hercai dizi"], ["Masumlar Apartmanı", "masumlar apartmani"], ["Kızıl Goncalar", "kizil goncalar"], ["Bir Başkadır", "bir baskadir"],
  ["Kuzey Güney", "kuzey guney"], ["Medcezir", "medcezir"], ["Behzat Ç.", "behzat"], ["Leyla ile Mecnun", "leyla ile mecnun|erdal bakkal"],
  ["Sıfır Bir", "sifir bir\\b"], ["Aşk Mantık İntikam", "ask mantik intikam"], ["Siyah Beyaz Aşk", "siyah beyaz ask"], ["Hekimoğlu", "hekimoglu"],
  ["Doktorlar", "doktorlar dizi"], ["Arka Sokaklar", "arka sokaklar"], ["Sadakatsiz", "sadakatsiz dizi"], ["Hudutsuz Sevda", "hudutsuz sevda"],
  ["Uzak Şehir", "uzak sehir"], ["Kuş Uçuşu", "kus ucusu"], ["Şahsiyet", "sahsiyet dizi"], ["Kübra", "kubra dizi"], ["Fatmagül", "fatmagul"],
  ["Adını Feriha Koydum", "feriha"], ["Ömer", "omer dizi"], ["Yargı", "yargi dizi"], ["Teşkilat", "teskilat dizi"], ["Kirli Sepeti", "kirli sepeti"],
  ["Gülperi", "gulperi"], ["Bahar dizisi", "bahar dizi"], ["Sandık Kokusu", "sandik kokusu"], ["Kızım", "kizim dizi"], ["Galip Derviş", "galip dervis"],
  ["Ramo", "ramo dizi"], ["Kara Para Aşk", "kara para ask"], ["Dudullu Postası", "dudullu postasi"], ["Kuzgun", "kuzgun dizi"], ["Yabani", "yabani dizi"],
  ["Survivor", "survivor"], ["MasterChef", "masterchef|master chef"], ["Kim Milyoner Olmak İster", "kim milyoner"], ["Gelinim Mutfakta", "gelinim mutfakta"],
  // Yabancı diziler
  ["The Walking Dead", "\\btwd\\b|walking dead|rick grimes|daryl dixon"], ["Game of Thrones", "game of thrones|daenerys|jon snow|tywin|lannister|targaryen"],
  ["House of the Dragon", "house of the dragon|hotd\\b"], ["Breaking Bad", "breaking bad|walter white|heisenberg"], ["Better Call Saul", "better call saul"],
  ["Stranger Things", "stranger things"], ["Euphoria", "euphoria"], ["The Office", "the office"], ["Peaky Blinders", "peaky blinders|thomas shelby"],
  ["Squid Game", "squid game"], ["Wednesday", "wednesday"], ["Gossip Girl", "gossip girl"], ["Grey's Anatomy", "grey'?s anatomy"], ["Sherlock", "sherlock"],
  ["The Vampire Diaries", "vampire diaries|\\btvd\\b|damon salvatore"], ["Supernatural", "supernatural"], ["How I Met Your Mother", "how i met your mother|himym|barney stinson"],
  ["Friends", "friends dizi|chandler bing|ross ve rachel"], ["Brooklyn 99", "brooklyn 99|brooklyn nine"], ["The Boys", "the boys\\b|homelander"],
  ["The Last of Us", "last of us|tlou"], ["La Casa de Papel", "la casa de papel|money heist"], ["Elite", "elite dizi"], ["Bridgerton", "bridgerton"],
  ["Emily in Paris", "emily in paris"], ["Normal People", "normal people"], ["Severance", "severance"], ["The White Lotus", "white lotus"],
  ["Succession", "succession"], ["Mr. Robot", "mr\\.? ?robot"], ["Black Mirror", "black mirror"], ["Lucifer", "lucifer"], ["Vikings", "vikings"],
  ["The Crown", "the crown"], ["Sex Education", "sex education"], ["Gilmore Girls", "gilmore girls"], ["Pretty Little Liars", "pretty little liars|\\bpll\\b"],
  ["Dexter", "dexter"], ["Prison Break", "prison break"], ["Lost", "lost dizi"], ["The Bear", "the bear\\b"], ["Shameless", "shameless"],
  ["Modern Family", "modern family"], ["Big Bang Theory", "big bang theory|sheldon cooper"], ["Twin Peaks", "twin peaks"], ["Narcos", "narcos|pablo escobar"],
  ["You", "you dizi|joe goldberg"], ["Dark", "dark dizi"], ["Arcane", "arcane"], ["Bojack Horseman", "bojack"], ["Rick and Morty", "rick and morty"],
  ["The Simpsons", "simpsons|simpsonlar"], ["One Piece", "one piece"], ["Naruto", "naruto"], ["Attack on Titan", "attack on titan|\\baot\\b"],
  ["Death Note", "death note"], ["Jujutsu Kaisen", "jujutsu"], ["Chainsaw Man", "chainsaw man"],
];

export const FILMS: readonly Term[] = [
  ["Matrix", "matrix"], ["Harry Potter", "harry potter|hogwarts|hermione|dumbledore"], ["Yüzüklerin Efendisi", "yuzuklerin efendisi|lord of the rings|hobbit"],
  ["Alacakaranlık", "alacakaranlik|twilight|edward cullen"], ["Interstellar", "interstellar|yildizlararasi"], ["Inception", "inception|baslangic filmi"],
  ["Joker", "joker"], ["Barbie", "barbie"], ["Oppenheimer", "oppenheimer"], ["Titanik", "titanic|titanik"], ["Shrek", "shrek"], ["Marvel", "marvel|avengers|yenilmezler|iron ?man|thor\\b|loki\\b"],
  ["Örümcek Adam", "spider-?man|orumcek adam"], ["Batman", "batman"], ["Star Wars", "star wars|yildiz savaslari"], ["Dune", "dune\\b"], ["La La Land", "la la land"],
  ["Dövüş Kulübü", "fight club|dovus kulubu"], ["Pulp Fiction", "pulp fiction"], ["Kill Bill", "kill bill"], ["Açlık Oyunları", "aclik oyunlari|hunger games"],
  ["Esaretin Bedeli", "esaretin bedeli|shawshank"], ["Baba", "godfather|baba filmi"], ["Forrest Gump", "forrest gump"], ["Yeşil Yol", "yesil yol|green mile"],
  ["Ruhların Kaçışı", "ruhlarin kacisi|spirited away|ghibli|miyazaki"], ["Coco", "coco filmi"], ["Toy Story", "toy story|oyuncak hikayesi"], ["Up", "up filmi"],
  ["Karayip Korsanları", "karayip korsanlari|jack sparrow"], ["Kara Şövalye", "kara sovalye|dark knight"], ["Parazit", "parazit filmi|parasite"],
  ["Her", "her filmi"], ["Eternal Sunshine", "eternal sunshine|sil bastan"], ["500 Days of Summer", "500 days|500 gun"], ["Pride and Prejudice", "pride and prejudice|gurur ve onyargi"],
  ["Gone Girl", "gone girl"], ["Se7en", "se7en"], ["Kuzuların Sessizliği", "kuzularin sessizligi"], ["Hababam Sınıfı", "hababam"], ["Recep İvedik", "recep ivedik"],
  ["G.O.R.A.", "g\\.?o\\.?r\\.?a\\b"], ["Arog", "arog"], ["Organize İşler", "organize isler"], ["Babam ve Oğlum", "babam ve oglum"], ["Eyyvah Eyvah", "eyyvah"],
  ["Vizontele", "vizontele"], ["Kış Uykusu", "kis uykusu"], ["Ahlat Ağacı", "ahlat agaci"], ["Bir Zamanlar Anadolu'da", "bir zamanlar anadolu"],
  ["Mucize", "mucize filmi"], ["Ayla", "ayla filmi"], ["Aile Arasında", "aile arasinda"], ["Kurak Günler", "kurak gunler"], ["Kuru Otlar Üstüne", "kuru otlar"],
  ["Saltburn", "saltburn"], ["Poor Things", "poor things"], ["Wicked", "wicked"], ["Inside Out", "ters yuz|inside out"], ["Frozen", "frozen|karlar ulkesi"],
  ["Mamma Mia", "mamma mia"], ["Mean Girls", "mean girls"], ["Notebook", "the notebook|not defteri"], ["After", "after filmi"], ["Fifty Shades", "fifty shades|grinin elli tonu"],
  ["Hızlı ve Öfkeli", "hizli ve ofkeli|fast and furious"], ["John Wick", "john wick"], ["Gladyatör", "gladyator|gladiator"], ["Avatar", "avatar filmi"],
];

export const ARTISTS: readonly Term[] = [
  // Türk müziği
  ["Tarkan", "tarkan"], ["Sezen Aksu", "sezen aksu|sezen\\b"], ["Ajda Pekkan", "ajda"], ["Sertab Erener", "sertab"], ["Hadise", "hadise"], ["Hande Yener", "hande yener"],
  ["Gülşen", "gulsen\\b"], ["Demet Akalın", "demet akalin"], ["Aleyna Tilki", "aleyna tilki"], ["Simge", "simge sagin"], ["Edis", "edis\\b"], ["Murat Boz", "murat boz"],
  ["Kenan Doğulu", "kenan dogulu"], ["Mabel Matiz", "mabel matiz"], ["Sıla", "sila gencoglu"], ["Yıldız Tilbe", "yildiz tilbe"], ["Müslüm Gürses", "muslum"],
  ["Ferdi Tayfur", "ferdi tayfur"], ["İbrahim Tatlıses", "tatlises"], ["Bergen", "bergen sarki|bergen dinle"], ["Orhan Gencebay", "orhan gencebay"], ["Barış Manço", "baris manco"],
  ["Cem Karaca", "cem karaca"], ["Zeki Müren", "zeki muren"], ["Teoman", "teoman"], ["Duman", "duman grubu|duman konser"], ["Mor ve Ötesi", "mor ve otesi"], ["maNga", "manga grubu"],
  ["Athena", "athena"], ["Pinhani", "pinhani"], ["Adamlar", "adamlar grubu"], ["Dolu Kadehi Ters Tut", "dolu kadehi"], ["Kalben", "kalben"], ["Melike Şahin", "melike sahin"],
  ["Model", "model grubu"], ["Yüzyüzeyken Konuşuruz", "yuzyuzeyken"], ["Gaye Su Akyol", "gaye su"], ["Ezhel", "ezhel"], ["Ceza", "ceza rap|cezanin sarki"], ["Sagopa Kajmer", "sagopa"],
  ["Ben Fero", "ben fero"], ["Uzi", "\\buzi\\b"], ["Lvbel C5", "lvbel"], ["Reckol", "reckol"], ["Semicenk", "semicenk"],
  ["Sefo", "sefo\\b"], ["Blok3", "blok3|blok 3"], ["Ati242", "ati242"], ["Şanışer", "saniser"], ["Mero", "\\bmero\\b"], ["Gazapizm", "gazapizm"], ["Norm Ender", "norm ender"],
  ["Mustafa Sandal", "mustafa sandal"], ["Serdar Ortaç", "serdar ortac"], ["Ebru Gündeş", "ebru gundes"], ["Zerrin Özer", "zerrin ozer"], ["Aynur Aydın", "aynur aydin"],
  ["Candan Erçetin", "candan ercetin"], ["Nilüfer", "nilufer sarki"], ["Bülent Ersoy", "bulent ersoy"], ["Funda Arar", "funda arar"], ["Göksel", "goksel sarki"],
  ["Şebnem Ferah", "sebnem ferah"], ["Gripin", "gripin"], ["Emre Aydın", "emre aydin"], ["Mehmet Erdem", "mehmet erdem"], ["Buray", "buray\\b"], ["Sinan Akçıl", "sinan akcil"],
  ["Yalın", "yalin sarki|yalin konser"], ["Manuş Baba", "manus baba"], ["Cem Adrian", "cem adrian"], ["Haluk Levent", "haluk levent"], ["Zeynep Bastık", "zeynep bastik"],
  ["Ece Seçkin", "ece seckin"], ["İrem Derici", "irem derici"], ["Bengü", "bengu\\b"], ["Ziynet Sali", "ziynet sali"], ["Can Bonomo", "can bonomo"], ["Kolpa", "kolpa"],
  ["Dedublüman", "dedubluman"], ["Emir Can İğrek", "emir can"], ["Ahmet Kaya", "ahmet kaya"], ["Kıraç", "kirac\\b"], ["Neşet Ertaş", "neset ertas"], ["Cem Belevi", "cem belevi"],
  ["Hande Ünsal", "hande unsal"], ["Derya Uluğ", "derya ulug"], ["Tuğçe Kandemir", "tugce kandemir"], ["Lil Zey", "lil zey"], ["Zeynep Bastık", "bastik"],
  // Yabancı müzik
  ["Taylor Swift", "taylor swift|\\btaylor\\b"], ["Lana Del Rey", "lana del rey|\\blana\\b"], ["Billie Eilish", "billie eilish|\\bbillie\\b"], ["The Weeknd", "weeknd"],
  ["Ariana Grande", "ariana"], ["Beyoncé", "beyonce"], ["Rihanna", "rihanna"], ["Dua Lipa", "dua lipa"], ["Harry Styles", "harry styles"], ["One Direction", "one direction"],
  ["Adele", "adele"], ["Ed Sheeran", "ed sheeran"], ["Bruno Mars", "bruno mars"], ["Lady Gaga", "lady gaga|\\bgaga\\b"], ["Sabrina Carpenter", "sabrina carpenter|\\bsabrina\\b"],
  ["Olivia Rodrigo", "olivia rodrigo"], ["Chappell Roan", "chappell"], ["Charli XCX", "charli xcx|\\bbrat\\b"], ["Doja Cat", "doja"], ["SZA", "\\bsza\\b"], ["Drake", "\\bdrake\\b"],
  ["Kanye West", "kanye"], ["Travis Scott", "travis scott"], ["Eminem", "eminem"], ["Kendrick Lamar", "kendrick"], ["Arctic Monkeys", "arctic monkeys"], ["Radiohead", "radiohead"],
  ["Coldplay", "coldplay"], ["The Beatles", "beatles"], ["Nirvana", "nirvana"], ["Metallica", "metallica"], ["Linkin Park", "linkin park"], ["Imagine Dragons", "imagine dragons"],
  ["BTS", "\\bbts\\b"], ["Blackpink", "blackpink"], ["Stray Kids", "stray kids"], ["NewJeans", "newjeans"], ["Shakira", "shakira"], ["Bad Bunny", "bad bunny"], ["Rosalía", "rosalia"],
  ["Meghan Trainor", "meghan trainor"], ["Katy Perry", "katy perry"], ["Justin Bieber", "bieber"], ["Selena Gomez", "selena gomez"], ["Miley Cyrus", "miley"],
  ["Britney Spears", "britney"], ["Madonna", "madonna"], ["Michael Jackson", "michael jackson"], ["Frank Ocean", "frank ocean"], ["Mitski", "mitski"],
  ["Cigarettes After Sex", "cigarettes after sex"], ["Måneskin", "maneskin"], ["Lorde", "lorde"], ["Melanie Martinez", "melanie martinez"], ["Hozier", "hozier"],
  ["Tame Impala", "tame impala"], ["Gracie Abrams", "gracie abrams"], ["Tate McRae", "tate mcrae"], ["Sia", "\\bsia\\b"], ["Marina", "marina and the diamonds"],
  ["Halsey", "halsey"], ["Rammstein", "rammstein"], ["Pink Floyd", "pink floyd"], ["Queen", "freddie mercury"], ["Lewis Capaldi", "capaldi"], ["Sam Smith", "sam smith"],
  ["Post Malone", "post malone"], ["Kali Uchis", "kali uchis"], ["Laufey", "laufey"], ["Clairo", "clairo"], ["Beabadoobee", "beabadoobee"], ["Girl in Red", "girl in red"],
];

export const TEAMS: readonly Term[] = [
  ["Beşiktaş", "besiktas|\\bbjk\\b"], ["Galatasaray", "galatasaray|cimbom|\\bgs\\b"], ["Fenerbahçe", "fenerbahce|\\bfb\\b|fener\\b"], ["Trabzonspor", "trabzonspor|\\bts\\b"],
  ["Elazığspor", "elazigspor"], ["Real Madrid", "real madrid"], ["Barcelona", "barcelona|barca\\b"], ["Milli Takım", "milli takim|a milli"], ["Arsenal", "arsenal"],
  ["Manchester City", "manchester city|man city"], ["Liverpool", "liverpool"], ["Bayern", "bayern"], ["PSG", "\\bpsg\\b"],
];

export const TECH: readonly Term[] = [
  ["ChatGPT", "chatgpt|\\bgpt"], ["Claude", "claude"], ["Gemini", "gemini"], ["Codex", "codex"], ["Python", "python"], ["GitHub", "github"], ["Vercel", "vercel"],
  ["Linux", "linux"], ["Kali", "kali linux"], ["Grok", "\\bgrok"], ["Cursor", "cursor\\b"], ["Copilot", "copilot"], ["iPhone", "iphone"], ["Midjourney", "midjourney"],
];

export const SIGNS: readonly Term[] = [
  ["Koç", "koc burc|koclar\\b"], ["Boğa", "boga burc|bogalar\\b"], ["İkizler", "ikizler"], ["Yengeç", "yengec"], ["Aslan", "aslan burc|aslanlar\\b"], ["Başak", "basak burc|basaklar\\b"],
  ["Terazi", "terazi"], ["Akrep", "akrep"], ["Yay", "yay burc|yaylar\\b"], ["Oğlak", "oglak"], ["Kova", "kova\\b|kovalar\\b|kova burc"], ["Balık", "balik burc|baliklar\\b"],
  ["Yükselen", "yukselen"], ["Ay burcu", "ay burc"], ["Merkür retrosu", "merkur|retro\\b"], ["Venüs", "venus"], ["Satürn", "saturn"],
];

// ─── Konular ────────────────────────────────────────────────────────────────

export const TOPIC_DEFS: readonly TopicDef[] = [
  { key: "love", label: "Aşk ve flört", terms: [
    ["aşk", "ask\\b|aski\\b|aska\\b|askin\\b|asktan|asksiz|asksal|askimiz"], ["sevgili", "sevgili"], ["flört", "flort"], ["crush", "crush"], ["ilişki", "iliski"],
    ["evlilik", "evlen|evlilik"], ["kıskançlık", "kiskan"], ["red flag", "red ?flag|green ?flag"], ["ghost", "ghost"], ["eski sevgili", "eski sevgili|\\bex(?:im|in|ini|imi|ler)?\\b"],
    [null, "hoslan|yakisikli|tipim\\b|tipine|tipimde"], ["koca", "kocam\\b|kocan\\b|kocasi\\b|kocami"], ["nişan", "nisanl"], [null, "mesajlas"],
    [null, "konustugum (?:cocuk|adam|kisi)|sevdigim (?:adam|kisi|cocuk)"], ["kalp kırıklığı", "kalbimi kir|kalp kir|kalbim kir"], ["lovebomb", "lovebomb"],
    ["situationship", "situationship"], ["date", "\\bdate\\b|randevu"], [null, "asik ol|asigim|asikim"], [null, "bekar|bekarlik|yalniz kalmak"],
  ] },
  { key: "gender", label: "Kızlar ve erkekler", noKeywords: true, terms: [
    ["erkekler", "erkek(?:ler|lerin|lere|leri|lerden)?\\b|erkek dedigin"], ["kızlar", "kizlar(?:a|in|i|dan)?\\b|kiz dedigin"], ["kadınlar", "kadinlar"],
  ] },
  { key: "school", label: "Ders ve okul", terms: [
    ["ders", "ders(?!t)"], ["sınav", "sinav"], ["vize", "vize"], ["final", "final(?:ler|e|de|i)?\\b"], ["büt", "but(?:e|te|ten|ler|unleme)?\\b"], ["hoca", "hoca"],
    ["okul", "okul"], ["ödev", "odev"], ["üniversite", "universite|\\buni\\b|uniye|unide"], [null, "kampus"], ["YKS", "\\byks"], ["KPSS", "kpss"], [null, "not(?:um|lar|lari|larim|larimi)\\b"],
    [null, "[0-9]\\. sinif|sinifta|sinifin"], ["dönem", "donem\\b|donemi"], ["devamsızlık", "devamsiz"], ["proje", "proje"], ["akademik", "akademik|akademisyen"],
  ] },
  { key: "career", label: "Kariyer ve staj", terms: [
    ["staj", "staj"], ["kariyer", "kariyer"], ["CV", "\\bcv\\b|ozgecmis"], ["LinkedIn", "linkedin"], ["mülakat", "mulakat|is gorusme"], ["maaş", "maas"],
    ["başvuru", "basvur"], ["İŞKUR", "iskur"], ["mezuniyet", "mezun"], ["iş", "is ariyorum|is buldum|isten|ise baslad"],
  ] },
  { key: "beauty", label: "Makyaj ve bakım", terms: [
    ["makyaj", "makyaj"], ["ruj", "ruj\\b|rujum|rujlar"], ["gloss", "gloss"], [null, "dudak"], ["kaş", "kas(?:im|ini|lar|larim)\\b"], ["cilt bakımı", "cilt"], [null, "nemlendir"],
    [null, "pudra|fondoten|kapatici|allik|rimel|kirpik"], ["saç", "sac(?:im|imi|lar|larim|larimi)\\b|sac boya"], ["kombin", "kombin"], ["parfüm", "parfum"], ["oje", "oje"],
  ] },
  { key: "football", label: "Futbol", entities: TEAMS, terms: [
    ["maç", "mac(?:in|i|ta|tan|a)?\\b"], ["gol", "\\bgol"], ["futbol", "futbol"], ["hakem", "hakem"], ["transfer", "transfer"], ["derbi", "derbi"], ["şampiyonluk", "sampiyon"],
    ["Sergen Yalçın", "sergen"], ["Mourinho", "mourinho"], ["Osimhen", "osimhen"], ["Icardi", "icardi"], ["Arda Güler", "arda guler"], ["Kenan Yıldız", "kenan yildiz"],
  ] },
  { key: "politics", label: "Gündem", noKeywords: true, terms: [
    [null, "ulke(?:de|nin|mizde|yi|m)?\\b|secim|aday\\b|siyas|parti\\b|teror|baskan|\\bcb\\b|muhalefet|iktidar|meclis|\\bchp\\b|\\bakp\\b|\\bmhp\\b|enflasyon|asgari|savas\\b|savaslar|ekonomi|zam\\b|zamlar|vergi|polis|protesto|haber"],
    [null, "israil|iran\\b|filistin|gazze|amerika|trump|putin|rusya|ukrayna"],
  ] },
  { key: "tech", label: "Yapay zekâ ve teknoloji", entities: TECH, terms: [
    ["yapay zekâ", "yapay zeka|\\bai\\b"], ["siber güvenlik", "siber"], ["adli bilişim", "adli bilisim"], ["bilgisayar", "bilgisayar|laptop"], ["kod", "\\bkod(?:u|lar|lama|luyorum)?\\b"],
    ["yazılım", "yazilim"], ["site", "site(?:m|yi|ler|mi|ye|nin|sini)?\\b|web ?site"], ["uygulama", "uygulama"], ["hack", "hack"], ["veri", "veri\\b|veriler|veri kurtar"],
    ["prompt", "prompt"], [null, "teknoloji"],
  ] },
  { key: "screen", label: "Dizi, film ve müzik", entities: [...SERIES, ...FILMS, ...ARTISTS], terms: [
    ["dizi", "dizi(?:ler|yi|nin|de|si|sini|lerde)?\\b"], ["film", "film"], [null, "bolum(?:u|unu|de|ler)?\\b"], [null, "izle(?:dim|diniz|yin|yen|yecek|mek)|izli(?:yorum|yom|yorsun)"],
    [null, "sezon"], ["Netflix", "netflix"], ["Spotify", "spotify"], ["şarkı", "sarki"], ["albüm", "album"], ["konser", "konser"], ["edit", "edit(?:ler|i)?\\b"],
    ["yayın", "yayin(?:i|da|lari)?\\b|yayinci|\\btv\\b"], [null, "dinle(?:dim|yin|yorum|mek)|dinli(?:yorum|yom)"], ["playlist", "playlist|calma listesi"], ["spoiler", "spoiler"],
    ["anime", "anime"], ["sinema", "sinema"], ["şarkıcı", "sarkici"],
  ] },
  { key: "social", label: "Twitter hayatı", terms: [
    ["tweet", "twit|tweet"], ["ment", "ment(?:e|i|ler|lere|leri|ime|imi|ine)?\\b"], ["takipçi", "takipci"], ["takip", "takip"], ["pp", "\\bpp\\b"], ["DM", "\\bdm\\b|dmden|dmye"],
    ["beğeni", "begeni|begendi|begenme"], ["engel", "engelle"], ["TikTok", "tiktok"], ["Instagram", "insta"], ["hesap", "hesab|hesap\\b"], ["unfollow", "unfollow|takipten"],
    ["anon", "\\banon"], ["etkileşim", "etkilesim"], ["fake", "\\bfake\\b|fake hesap"], ["X", "twitter|\\bx'?te\\b"],
  ] },
  { key: "food", label: "Yemek", terms: [
    ["yemek", "yemek|yemeg"], [null, "acik(?:tim|iyorum|tir)|acliktan"], [null, "atistir"], ["tavuk", "tavuk"], ["kahve", "kahve(?!rengi)"], ["çay", "\\bcay(?:i|imi|lar)?\\b"],
    ["tatlıcı", "tatlici|tatli ye|tatli yap"], ["pizza", "pizza"], ["döner", "doner\\b|donerci"], ["kahvaltı", "kahvalti"], ["lahmacun", "lahmacun"], ["sushi", "sushi"],
    ["çikolata", "cikolata"], ["tost", "tost"], ["makarna", "makarna"], ["hamburger", "burger"], ["dondurma", "dondurma"], ["iftar", "iftar"], [null, "mutfak|tarif"],
  ] },
  { key: "sleep", label: "Uyku ve gece", terms: [
    ["uyku", "uyku|uykum"], [null, "uyuya|uyudu|uyumus|uyuyam|uyumak|uyumam|uyuyorum"], [null, "uyan"], ["rüya", "ruya"], [null, "gece gece|sabaha kadar|sabahla"],
    ["insomnia", "insomnia"], ["yorgunluk", "yorgun|yoruldum"],
  ] },
  { key: "astro", label: "Burçlar ve astroloji", entities: SIGNS, terms: [
    ["burç", "burc"], ["astroloji", "astrolo"], ["doğum haritası", "dogum haritas|harita(?:m|mi|niz)\\b"], ["yükselen", "yukselen"], ["retro", "retro\\b"], ["transit", "transit"],
  ] },
];

// ─── Sevdiklerin (C4) ───────────────────────────────────────────────────────

export interface LoveCategory { key: string; label: string; items: readonly Term[] }

export const LOVE_CATEGORIES: readonly LoveCategory[] = [
  { key: "animal", label: "Hayvan", items: [
    ["kedi", "kedi|kedo|pisi|kediler"], ["köpek", "kopek|kopis|kucu kucu"], ["kuş", "kus(?:lar|u|um|cuk|cugum)?\\b"], ["tavşan", "tavsan"], ["yunus", "yunus(?:lar)?\\b"],
    ["panda", "panda"], ["penguen", "penguen"], ["tilki", "tilki"], ["kaplumbağa", "kaplumba"], ["papağan", "papagan"], ["hamster", "hamster"], ["inek", "inek(?:ler)?\\b"],
    ["keçi", "keci(?:ler)?\\b"], ["ördek", "ordek"], ["kelebek", "kelebek"], ["sincap", "sincap"], ["koala", "koala"], ["kirpi", "kirpi\\b|kirpiler"], ["fil", "fil(?:ler)?\\b"],
    ["timsah", "timsah"], ["zürafa", "zurafa"], ["kapibara", "kapibara|capybara"], ["at", "atlar\\b|atim\\b"], ["balina", "balina"], ["ahtapot", "ahtapot"],
  ] },
  { key: "food", label: "Yemek ve içecek", items: [
    ["kahve", "kahve(?!rengi)"], ["çay", "\\bcay(?:i|imi|lar)?\\b"], ["pizza", "pizza"], ["tost", "tost"], ["makarna", "makarna"], ["lahmacun", "lahmacun"], ["çikolata", "cikolata"],
    ["döner", "doner\\b"], ["sushi", "sushi"], ["hamburger", "burger"], ["kahvaltı", "kahvalti"], ["dondurma", "dondurma"], ["mantı", "manti\\b"], ["köfte", "kofte"],
    ["kebap", "kebap|kebab"], ["pide", "pide"], ["simit", "simit"], ["börek", "borek"], ["baklava", "baklava"], ["künefe", "kunefe"], ["sütlaç", "sutlac"], ["waffle", "waffle"],
    ["cheesecake", "cheesecake"], ["tiramisu", "tiramisu"], ["cips", "cips"], ["kola", "kola\\b"], ["ayran", "ayran"], ["limonata", "limonata"], ["nar", "\\bnar(?:i|lar)?\\b"],
    ["çilek", "cilek"], ["karpuz", "karpuz"], ["kiraz", "kiraz"], ["muz", "\\bmuz(?:lu|u)?\\b"], ["mango", "mango"], ["avokado", "avokado"], ["patates", "patates"],
    ["ramen", "ramen"], ["iskender", "iskender"], ["kumpir", "kumpir"], ["midye", "midye"], ["çiğ köfte", "cig ?kofte"], ["mercimek çorbası", "mercimek"], ["sucuk", "sucuk"],
    ["menemen", "menemen"], ["kruvasan", "kruvasan|croissant"], ["latte", "latte"], ["matcha", "matcha"], ["türk kahvesi", "turk kahve"], ["kurabiye", "kurabiye"],
    ["brownie", "brownie"], ["salep", "salep|sahlep"], ["boza", "boza\\b"], ["pasta", "\\bpasta(?:yi|lar)?\\b"], ["mısır", "misir patla|patlamis misir"],
  ] },
  { key: "series", label: "Dizi ve film", items: [...SERIES, ...FILMS] },
  { key: "music", label: "Müzik", items: ARTISTS },
  { key: "team", label: "Takım", items: TEAMS },
  { key: "place", label: "Şehir ve mekân", items: [
    ["İstanbul", "istanbul"], ["Ankara", "ankara"], ["İzmir", "izmir"], ["Elazığ", "elazig"], ["Antalya", "antalya"], ["Erzincan", "erzincan"], ["deniz", "deniz(?:e|i|de)?\\b"],
    ["Paris", "paris"], ["Londra", "londra"], ["Roma", "roma\\b"], ["İspanya", "ispanya"], ["Kapadokya", "kapadokya"], ["Bodrum", "bodrum"], ["Fethiye", "fethiye"],
    ["Karadeniz", "karadeniz"], ["Amsterdam", "amsterdam"], ["Berlin", "berlin"], ["Tokyo", "tokyo"], ["Kore", "\\bkore"], ["New York", "new york"], ["Barselona", "barselona"],
    ["Prag", "\\bprag"], ["Viyana", "viyana"], ["Venedik", "venedik"], ["Napoli", "napoli"], ["Datça", "datca"], ["Çeşme", "cesme"], ["Alaçatı", "alacati"], ["Kadıköy", "kadikoy"],
    ["Moda", "moda sahil"], ["Van", "\\bvan(?:da|a)?\\b"], ["Mardin", "mardin"], ["Eskişehir", "eskisehir"], ["Bursa", "bursa"], ["Malatya", "malatya"], ["Harput", "harput"],
  ] },
  { key: "hobby", label: "Uğraş", items: [
    ["makyaj", "makyaj"], ["kitap", "kitap|kitab"], ["oyun oynamak", "oyun oyna|\\bgame\\b|lol\\b|valorant|minecraft|the sims|\\bsims\\b"], ["yürüyüş", "yuruyus"],
    ["spor", "\\bspor(?:a|u|dan)?\\b|\\bgym\\b|fitness"], ["pilates", "pilates"], ["yoga", "yoga"], ["dans", "\\bdans"], ["resim", "resim\\b|resim yap|cizim"],
    ["fotoğraf", "fotograf cek|foto cek"], ["örgü", "orgu|orgu orm"], ["alışveriş", "alisveris"], ["yemek yapmak", "yemek yap|yemek pisir"], ["gezmek", "gezmek|gezme|gezi\\b"],
    ["seyahat", "seyahat|tatil"], ["dil öğrenmek", "ispanyolca|ingilizce|almanca|korece|japonca"], ["kodlama", "kod yaz|kodlama|site yap"], ["astroloji", "astrolo|burc"],
    ["şarkı söylemek", "sarki soyle"], ["uyumak", "uyumak|uyumayi"], ["yazmak", "yazi yaz|siir yaz|gunluk tut"], ["bulmaca", "bulmaca|sudoku|wordle"],
  ] },
];

// ─── Duygu ve bağlam ────────────────────────────────────────────────────────

/** Bir şeyi sevgiyle anma (tek kelime kökleri, katlanmış). */
export const POSITIVE_CONTEXT = /^(?:sev(?:iyor|dim|erim|iyom|dik|digim|digimiz|ilir|esim|gim)|bayil|asik|asigim|favori|harika|mukemmel|guzel|tatli|ozle(?:dim|dik|mis|yorum|di)|isti(?:yor|yom)|efsane|enfes|nefis|sahane|muhtesem|bitiyor|eriyor|tapiyor|delir|seviyor)/;
/** Çok kelimeli olumlu bağlamlar. */
export const POSITIVE_PHRASES = [/\biyi ki\b/, /\bcanim cek/, /\bcok iyi\b/, /\ben sevdigim\b/, /\bcok guzel\b/, /\bi love\b/, /\blove\b/];
/** Bir şeyi olumsuz anma. */
export const NEGATIVE_CONTEXT = /^(?:sevmi(?:yor|yom|yorum)|sevmem|sevmez|nefret|igrenc|cirkin|berbat|rezalet|tiksin|bayag|kotu|bikt|katlanam|dayanam|sinir)/;

/** Genel ton için olumlu kelimeler. */
export const TONE_POSITIVE = /^(?:guzel|tatli|harika|mukemmel|sev(?:iyor|dim|erim|iyom)|mutlu|sahane|efsane|tesekkur|komik|bayil|muhtesem|super|iyi(?:yim|ki)?$|enfes|nefis|huzur|keyif|gurur|heyecan|ozledim|sevdigim|yasasin|bravo|helal)/;
/** Genel ton için olumsuz kelimeler. */
export const TONE_NEGATIVE = /^(?:kotu|berbat|igrenc|nefret|sinir|uzgun|uzul|agla|agliyor|aglayaca|aglica|yorul|yorgun|bikt|sikil|mutsuz|stres|korkunc|rezalet|kahrol|yazik|bunal|sinirlen|dertli|aci\b|acidi|sikinti|bitkin|offf?$|sevmem|sevmez|sevmiyor|depresif|depresyon|kizgin|kizdim|yalnizim)/;
/** Olumsuz görünse de yanında bunlardan biri varsa olumlu anlam taşır ("ağlıcam çok tatlı"). */
export const POSITIVE_REDEEMERS = /\b(?:tatli|komik|guzel|seviyorum|cok iyi|bayil|mukemmel|harika|efsane)/;
/** Olumlu kelimeyi tersine çeviren yakın olumsuzluk. */
export const NEGATORS = /^(?:degil|degilim|degildi|hic)$/;

/** Arkadaşlar arası hitaplar; aşk sayılmaz. Bilgi için tutulur. */
export const ADDRESS_TERMS = /\b(?:askim|canim|bebis|bebisim|kizim|bitanem|cicim|tatlim|kuzum|hayatim)\b/;
