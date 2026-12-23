// Sahneler ve cümle kartları.
// Zamanlar YouTube'un otomatik Türkçe altyazısından ölçüldü (2026-12-21); ±0,5 sn kayabilir.
// Metinler otomatik altyazıdan düzeltildi; "?" işaretli olanları bir insan dinleyip kontrol etmeli.

import { denetimiUygula, kartOzeti, type Denetim, type Durum } from './denetim';
import DENETIMLER from './denetimler.json';
import ONAYLAR from './onaylar.json';

export type Ek = {
  /** Cümlede vurgulanacak kelimeler */
  parcalar: string[];
  ad: string;
  aciklama: string;
};

export type Karakter = {
  id: string;
  /** Soruda görünen ad: "{ad} ne dedi?" */
  ad: string;
  /** Konuşanın cinsiyeti: ar/ary/ru soru metni ve şıklarda fiil uyumu için */
  cinsiyet: 'e' | 'k';
  /** Adın öğrencinin dilindeki biçimi (ör. en "Kemal's father"); yoksa Türkçe ad */
  adlar?: Partial<Record<'en' | 'ar' | 'ary' | 'fa' | 'ru', string>>;
  dizi: string;
  aciklama: string;
};

export type Kart = {
  id: string;
  /** Sahnenin başına (kaynak.bas) göre milisaniye: kaynak değişirse kartlar aynı kalır */
  basMs: number;
  sonMs: number;
  /** Cümleyi söyleyen karakter (KARAKTERLER içindeki id) */
  konusan: string;
  /** Bir insan dinleyip metni, zamanı ve konuşanı kontrol ettiyse true. Yayında yalnızca bunlar sorulur. */
  dogrulandi: boolean;
  /** Replik denetçisinin kararı (src/denetim.ts); 'supheli' kart insan onayı olmadan sorulmaz */
  denetim?: Durum;
  /** Gölgelemede fark etme ipucu: dinlerken neye dikkat edilecek (Türkçe, kısa; taslak) */
  golgeIpucu?: string;
  /** Kartı onaylayan öğretmen (ad ya da kurum kısaltması); onaydan sonra doldurulur */
  onaylayan?: string;
  /** Onay tarihi, YYYY-AA-GG */
  onayTarihi?: string;
  /** Kartın hedeflediği CEFR tanımlayıcısı (ör. "B1 dinleme: günlük konuşmada ana fikri anlar") */
  cefr?: string;
  metin: string;
  /** İngilizce kaynak şıklar: ilk şık doğru. Diğer diller ceviriler.json içinde. */
  secenekler: [string, string, string];
  ek?: Ek;
  kelimeler?: Record<string, string>;
  /** 'ek': şıklar yalnızca ekin anlamında ayrışır (minimal çift), ek becerisine kanıt sayılır. Yoksa anlam kartı. */
  kanit?: 'anlam' | 'ek';
  /** "Ek dinle" kartı: cümlede bu kelime boş bırakılır, öğrenci duyduğu biçimi seçer (ilk şık doğru) */
  ekDinle?: {
    kelime: string;
    secenekler: [string, string, string];
    /** Ekranda gösterilecek boşluklu cümle (_____ = hedef). Yoksa metindeki kelime boşaltılır. */
    goster?: string;
  };
  /** "Cümleyi kur": anlamdan Türkçeye (src/cumle-kur.ts). Sahnede en çok bir kartta */
  kur?: Kur;
  /** Replikte iki kişi konuşuyor: soru "Ne konuşuldu?" olur */
  ikiKonusan?: boolean;
};

export type Kur = {
  /** Dizideki sırayla parçalar; kelime içi bölünme "-" ile yazılır (anla- · -malı- · -ydım) */
  parcalar: string[];
  /** Fazladan, yanlış anlam ya da biçim veren tek parça */
  celdirici: string;
  /** Doğru sayılan başka sıralar (Türkçede söz dizimi esnek) */
  kabul?: string[][];
};

/** İçerik sürümü: kartlar ya da şıklar değişince artırılır (olay kaydına yazılır) */
export const ICERIK_SURUMU = '2026-12-22f';

export type Sahne = {
  id: string;
  dizi: string;
  bolum: string;
  /** Sahne bitince açılan "yapabilirim" maddesi */
  yapabilirim: string;
  /** Bu sahneye merak uyandıran tek cümle (önceki sahnenin sonunda gösterilir) */
  merak: string;
  baslik: string;
  seviye: 'A2' | 'B1';
  hedef: string;
  baglam: string;
  /** Videonun nereden geldiği ve sahnenin videodaki aralığı (saniye) */
  kaynak: Kaynak;
  kartlar: Kart[];
  /** B1: sınav biçiminde (TÖMER/TYS dinleme) soru: soru ve 4 şık Türkçe, doğru şık ilk sırada saklanır */
  tys?: TysSoru[];
};

export type TysSoru = {
  id: string;
  soru: string;
  secenekler: [string, string, string, string];
  /** Doğru cevabın gerekçesi (Türkçe, sade) */
  aciklama: string;
  dogrulandi: boolean;
};

/** Şimdilik resmi YouTube kanalı; lisans gelince kendi dosyamız (oynatıcısı henüz yok). */
export type Kaynak =
  | { tur: 'youtube'; videoId: string; bas: number; son: number }
  | { tur: 'dosya'; uri: string; bas: number; son: number };

/** Oynatıcıya giden mutlak aralık (saniye): kartın ya da sahnenin tamamının */
export function aralik(sahne: Sahne, kart?: Kart): { bas: number; son: number } {
  const { bas, son } = sahne.kaynak;
  return kart ? { bas: bas + kart.basMs / 1000, son: bas + kart.sonMs / 1000 } : { bas, son };
}

/** YouTube video kimliği (dosya kaynağında yok) */
export const videoKimligi = (s: Sahne) => (s.kaynak.tur === 'youtube' ? s.kaynak.videoId : null);

const MIS: Ek = {
  parcalar: [],
  ad: '-mIş (duyulan bilgi)',
  aciklama: 'The speaker did not see it happen; he heard it from someone. almış = "he got (I hear)", vermiş = "he passed an exam (I hear)".',
};

const ACAK: Ek = {
  parcalar: [],
  ad: '-(y)AcAk (gelecek)',
  aciklama: 'Future: something will happen. kurtaracak = "will save", ödeyecek = "will pay", çalışacağım = "I will work".',
};

const IP: Ek = {
  parcalar: [],
  ad: '-(y)Ip (… ve …)',
  aciklama: 'Joins two actions done one after the other, like "and then". duş alıp uzanacağım = "I\'ll take a shower and (then) lie down".',
};

const HAL: Ek = {
  parcalar: [],
  ad: 'Hâl ekleri (-A, -DA, -DAn)',
  aciklama: 'Case endings show direction and place. oraya = "to there", otobüse = "onto the bus", madende = "in the mine".',
};

function ek(temel: Ek, parcalar: string[]): Ek {
  return { ...temel, parcalar };
}

// Konuşanlar sahne bağlamından çıkarıldı; dogrulandi: false olanları bir insan dinleyip kontrol etmeli.
export const KARAKTERLER: Karakter[] = [
  { id: 'kemal', ad: 'Kemal', cinsiyet: 'e', adlar: { ar: 'كمال', ary: 'كمال', fa: 'کمال', ru: 'Кемаль' }, dizi: 'Kara Sevda', aciklama: 'Yeni mezun bir mühendis.' },
  { id: 'kemal-baba', ad: "Kemal'in babası", cinsiyet: 'e', adlar: { en: "Kemal's father", ar: 'والد كمال', ary: 'باه ديال كمال', fa: 'پدر کمال', ru: 'отец Кемаля' }, dizi: 'Kara Sevda', aciklama: 'Oğluyla gurur duyan bir baba.' },
  { id: 'kemal-anne', ad: "Kemal'in annesi", cinsiyet: 'k', adlar: { en: "Kemal's mother", ar: 'والدة كمال', ary: 'مّو ديال كمال', fa: 'مادر کمال', ru: 'мать Кемаля' }, dizi: 'Kara Sevda', aciklama: 'Ailesini düşünen bir anne.' },
  { id: 'baba-arkadas', ad: 'Babanın arkadaşı', cinsiyet: 'e', adlar: { en: "the father's friend", ar: 'صديق الأب', ary: 'صاحب الباه', fa: 'دوست پدر', ru: 'друг отца' }, dizi: 'Kara Sevda', aciklama: "Kemal'in babasıyla aynı işte çalışıyor." },
  { id: 'nihan', ad: 'Nihan', cinsiyet: 'k', adlar: { ar: 'نيهان', ary: 'نيهان', fa: 'نیهان', ru: 'Нихан' }, dizi: 'Kara Sevda', aciklama: 'Zengin bir ailenin kızı, ressam.' },
  { id: 'nihan-yakin', ad: "Nihan'ın yakını", cinsiyet: 'k', adlar: { en: 'a woman close to Nihan', ar: 'امرأة مقرّبة من نيهان', ary: 'وحدة قريبة لنيهان', fa: 'یکی از نزدیکان نیهان', ru: 'близкая Нихан' }, dizi: 'Kara Sevda', aciklama: "Evde Nihan'ı karşılıyor." },
  { id: 'ilgaz', ad: 'Ilgaz', cinsiyet: 'e', adlar: { ar: 'إلغاز', ary: 'إلغاز', fa: 'ایلگاز', ru: 'Ылгаз' }, dizi: 'Yargı', aciklama: 'Savcı.' },
  { id: 'ceylin', ad: 'Ceylin', cinsiyet: 'k', adlar: { ar: 'جيلين', ary: 'جيلين', fa: 'جیلین', ru: 'Джейлин' }, dizi: 'Yargı', aciklama: 'Avukat.' },
  { id: 'tbd-kadin', ad: 'Genç kadın', cinsiyet: 'k', adlar: { en: 'the young woman', ar: 'الشابة', ary: 'البنت الشابة', fa: 'زن جوان', ru: 'молодая женщина' }, dizi: 'Taşacak Bu Deniz', aciklama: 'Ormanda yaralı bir adama yardım ediyor.' },
];

/**
 * Sahnenin "Ek dinle" kartı: sahnenin hedef ekini ölçen ilk kart (konsey: ilk ekDinle'li kart
 * çoğu sahnede hedef dışı bir eki soruyordu). Hedefle eşleşen yoksa ilk ekDinle'li kart.
 */
export function ekDinleKarti<K extends Kart>(sahne: Pick<Sahne, 'hedef'>, kartlar: K[]): K | undefined {
  const adaylar = kartlar.filter((k) => k.ekDinle && k.ek);
  const hedefler = sahne.hedef.split(',').map((t) => t.trim().toLocaleLowerCase('tr')).filter(Boolean);
  return adaylar.find((k) => hedefler.some((h) => k.ek!.ad.toLocaleLowerCase('tr').startsWith(h))) ?? adaylar[0];
}

export const karakter = (id: string) => KARAKTERLER.find((k) => k.id === id);

/** Soruda (cümle içinde) kullanılacak ad; özel ad değilse küçük harfle yazılır: öğrencinin dilinde varsa o, yoksa Türkçe ad */
export const karakterAdi = (k: Karakter | undefined, dil: string): string =>
  (k?.adlar as Record<string, string> | undefined)?.[dil] ?? k?.ad ?? 'Karakter';

const HAM_SAHNELER: Sahne[] = [
  {
    id: 'ks-mis',
    dizi: 'Kara Sevda',
    bolum: "Bölüm 1",
    yapabilirim: "Başkasından duyduğun bir haberi anlatabilirsin.",
    merak: "Kemal'in babası güzel bir haber aldı. Ne oldu?",
    baslik: 'Baba oğluyla övünüyor',
    seviye: 'A2',
    hedef: '-mIş',
    baglam: 'Kemal\'s father is at work with a friend. He has just heard good news about his son\'s exams.',
    kaynak: { tur: 'youtube', videoId: 'fVNzewv_2oU', bas: 74.5, son: 100.2 },
    kartlar: [
      {
        id: 'ks-mis-1',
        golgeIpucu: '"almış" ve "vermiş": -mış hecesini oyuncu nasıl söylüyor?',
        basMs: 300,
        sonMs: 5900,
        konusan: 'kemal-baba',
        dogrulandi: false,
        metin: 'Aslan oğlum doksan puan almış, bir sınavı daha vermiş.',
        secenekler: ["My brave boy got 90 points; he passed another exam (I heard).", "My brave boy got 90 points; he passed another exam (I saw it myself).", "My brave boy will get 90 points; he will pass another exam."],
        kanit: 'ek',
        ekDinle: { kelime: "almış", secenekler: ["almış", "aldı", "alacak"], goster: 'Aslan oğlum doksan puan _____, bir sınavı daha ver…' },
        ek: ek(MIS, ['almış', 'vermiş']),
        kelimeler: { aslan: 'lion; here: "my brave boy"', oğlum: 'my son', puan: 'point, score', sınav: 'exam', daha: 'one more' },
      },
      {
        id: 'ks-mis-2',
        basMs: 5900,
        sonMs: 8900,
        konusan: 'kemal-baba',
        dogrulandi: false,
        metin: 'Bu gidişle bitirecek okulu.',
        kur: { parcalar: ['Bu gidişle', 'bitirecek', 'okulu'], celdirici: 'bitirdi', kabul: [['Bu gidişle', 'okulu', 'bitirecek'], ['okulu', 'Bu gidişle', 'bitirecek'], ['okulu', 'bitirecek', 'Bu gidişle'], ['bitirecek', 'okulu', 'Bu gidişle']] },
        secenekler: ["At this rate he will finish school.", "At this rate he finished school.", "At this rate he must finish school."],
        kanit: 'ek',
        ekDinle: { kelime: "bitirecek", secenekler: ["bitirecek", "bitirdi", "bitirmiş"] },
        ek: ek(ACAK, ['bitirecek']),
        kelimeler: { gidişle: 'at this rate (lit. with this going)', okulu: 'the school (object)' },
      },
      {
        id: 'ks-mis-3',
        basMs: 12100,
        sonMs: 14000,
        konusan: 'baba-arkadas',
        dogrulandi: false,
        metin: 'Mühendis babası oluyorsun.',
        secenekler: ['You are becoming the father of an engineer.', 'Your father is an engineer.', "You are becoming an engineer like your father."],
        kelimeler: { mühendis: 'engineer', babası: 'father of', oluyorsun: 'you are becoming' },
      },
      {
        id: 'ks-mis-4',
        basMs: 20000,
        sonMs: 24900,
        konusan: 'kemal-baba',
        dogrulandi: false,
        metin: 'Bana bak, annene telefon et, akşama şöyle güzel bir sofra hazırlasın.',
        secenekler: ['Listen, call your mother and have her make a nice dinner tonight.', 'Listen, your mother called; she made a nice dinner last night.', "Listen, call your mother and tell her you won't come to dinner tonight."],
        ekDinle: { kelime: "akşama", secenekler: ["akşama", "akşamda", "akşamdan"] },
        ek: { parcalar: ['akşama', 'annene'], ad: 'Hâl eki -A', aciklama: '-A shows the target: annene = "to your mother", akşama = "for the evening".' },
        kelimeler: { 'bana bak': 'look (lit. look at me)', telefon: 'phone', akşama: 'for this evening', sofra: 'dinner table, a meal', hazırlasın: 'let her prepare' },
      },
    ],
  },
  {
    id: 'ks-akbil',
    dizi: 'Kara Sevda',
    bolum: "Bölüm 1",
    yapabilirim: "Otobüste ya da metrobüste kibarca yardım isteyebilirsin.",
    merak: "Nihan metrobüste akbilsiz kaldı. Kim yardım edecek?",
    baslik: 'Metrobüste akbil',
    seviye: 'A2',
    hedef: 'Hâl ekleri',
    baglam: 'Nihan gets on a crowded İstanbul bus but has no transit card (akbil). A stranger, Kemal, helps her.',
    kaynak: { tur: 'youtube', videoId: 'fVNzewv_2oU', bas: 125.5, son: 186 },
    kartlar: [
      {
        id: 'ks-akbil-1',
        basMs: 0,
        sonMs: 6300,
        konusan: 'nihan',
        dogrulandi: false,
        metin: 'Buyurun, bir tane fazla akbili olan var mı? — Pardon ama, parayla değil mi?',
        ikiKonusan: true,
        secenekler: ['"Excuse me, does anyone have a spare transit card?" — "Sorry, can\'t I pay with cash?"', '"Excuse me, where can I buy a transit card?" — "Sorry, you can only pay by card."', '"Excuse me, does anyone have change for the bus?" — "Sorry, can I pay you later?"'],
        ekDinle: { kelime: "parayla", secenekler: ["parayla", "parada", "paradan"] },
        ek: { ...HAL, parcalar: ['parayla'], ad: '-(y)lA (ile, "with")', aciklama: '-(y)lA means "with / by": parayla = "with money, in cash".' },
        kelimeler: { buyurun: 'excuse me / here you are (polite)', fazla: 'extra, spare', akbil: 'İstanbul transit card', 'var mı': 'is there…?' },
      },
      {
        id: 'ks-akbil-2',
        golgeIpucu: '"ödediniz" kelimesinde vurgu hangi hecede?',
        basMs: 41100,
        sonMs: 45500,
        konusan: 'nihan',
        dogrulandi: false,
        metin: 'Buyurun lütfen. — Yok canım, ama olmaz öyle şey. Sonuçta siz ödediniz, lütfen alın.',
        ikiKonusan: true,
        secenekler: ['"Here, please." — "Oh no, I can\'t. After all, you paid. Please take it."', '"Here, please." — "No, I didn\'t pay, so I can\'t take it."', "\"Here, please.\" — \"Thank you, I'll pay you back tomorrow.\""],
        kelimeler: { 'yok canım': 'oh no (friendly)', 'olmaz öyle şey': 'that\'s not right / I can\'t accept', sonuçta: 'after all', ödediniz: 'you paid (polite)', alın: 'take (polite)' },
      },
      {
        id: 'ks-akbil-3',
        basMs: 56900,
        sonMs: 60400,
        konusan: 'kemal',
        dogrulandi: false,
        metin: 'Şurası boşaldı galiba, isterseniz oraya.',
        kur: { parcalar: ['Şurası', 'boşaldı galiba', 'isterseniz', 'oraya'], celdirici: 'orada', kabul: [['Şurası', 'boşaldı galiba', 'oraya', 'isterseniz']] },
        secenekler: ['I think that seat is free now; you can sit there if you like.', 'I think this seat is mine; please go somewhere else.', "I think the bus is empty now; we can get off here."],
        ekDinle: { kelime: "oraya", secenekler: ["oraya", "orada", "oradan"] },
        ek: ek(HAL, ['oraya']),
        kelimeler: { şurası: 'that place (near)', boşaldı: 'became empty', galiba: 'I think, probably', isterseniz: 'if you like (polite)' },
      },
    ],
  },
  {
    id: 'ks-nihan',
    dizi: 'Kara Sevda',
    bolum: "Bölüm 1",
    yapabilirim: "Bugün ne yaptığını ve sonra ne yapacağını anlatabilirsin.",
    merak: "Zengin Nihan bugün neden otobüse bindi?",
    baslik: 'Nihan otobüsle eve geliyor',
    seviye: 'A2',
    hedef: '-(y)Ip',
    baglam: 'Nihan comes home. Her friend is surprised: rich Nihan took the bus today.',
    kaynak: { tur: 'youtube', videoId: 'fVNzewv_2oU', bas: 407, son: 438.8 },
    kartlar: [
      {
        id: 'ks-nihan-1',
        basMs: 3600,
        sonMs: 5400,
        konusan: 'nihan',
        dogrulandi: false,
        metin: 'Çünkü bugün otobüse bindim.',
        secenekler: ['Because today I took the bus.', 'Because today I missed the bus.', "Because today I walked home."],
        ekDinle: { kelime: "bindim", secenekler: ["bindim", "bindin", "bindi"] },
        ek: { parcalar: ['otobüse', 'bindim.'], ad: 'Kişi eki -(y)Im (ben)', aciklama: 'bindim = "I got on". -DI (past) + -m (I). bindin = "you got on", bindi = "he/she got on". otobüse = "onto the bus" (-A, direction).' },
        kelimeler: { çünkü: 'because', bugün: 'today', otobüs: 'bus', bindim: 'I got on, I took' },
      },
      {
        id: 'ks-nihan-2',
        basMs: 7800,
        sonMs: 14600,
        konusan: 'nihan',
        dogrulandi: false,
        metin: 'Karma sergi için çalıştım, sıkıldım. Hep aynı yüzler… Değişik bir şey olsun dedim. İyiymiş.',
        secenekler: ['I worked for a group exhibition and got bored. Always the same faces… I wanted something different. It turned out nice.', 'I went to a group exhibition with friends and had fun. Always new faces… I wanted to stay longer. It was too tiring.', 'I worked at the exhibition all day and met new people. Always different faces… I wanted to rest. It was boring.'],
        ekDinle: { kelime: "İyiymiş", secenekler: ["İyiymiş", "İyiydi", "İyidir"] },
        ek: { parcalar: ['iyiymiş.'], ad: '-mIş (fark etme)', aciklama: 'Here -mIş is not "I heard". She tried something new and found out: iyiymiş = "it turned out (to be) nice". İyiydi = "it was nice", iyidir = "it is (probably) nice".' },
        kelimeler: { sergi: 'exhibition', çalıştım: 'I worked', sıkıldım: 'I got bored', hep: 'always', aynı: 'same', yüzler: 'faces', değişik: 'different' },
      },
      {
        id: 'ks-nihan-3',
        basMs: 20200,
        sonMs: 22900,
        konusan: 'nihan',
        dogrulandi: false,
        metin: 'Ben bir duş alıp uzanacağım.',
        kur: { parcalar: ['Ben', 'bir duş', 'alıp', 'uzanacağım'], celdirici: 'alırken', kabul: [['bir duş', 'alıp', 'uzanacağım', 'Ben'], ['bir duş', 'alıp', 'Ben', 'uzanacağım']] },
        secenekler: ['I\'ll take a shower and then lie down.', 'I lay down after I took a shower.', "I took a shower and now I'm going out."],
        ekDinle: { kelime: "alıp", secenekler: ["alıp", "alınca", "alırken"] },
        ek: ek(IP, ['alıp', 'uzanacağım']),
        kelimeler: { duş: 'shower', 'duş almak': 'to take a shower (verb)', uzanmak: 'to lie down' },
      },
      {
        id: 'ks-nihan-4',
        golgeIpucu: '"Uyuyup kalma sakın!" cümlesinde ses nerede yükseliyor?',
        basMs: 27400,
        sonMs: 31800,
        konusan: 'nihan-yakin',
        dogrulandi: false,
        metin: 'Uyuyup kalma sakın! Akşama yemek var.',
        secenekler: ['Don\'t you fall asleep! There\'s a dinner tonight.', 'Go to sleep early! There\'s no dinner tonight.', "Wake up! Dinner is ready now."],
        ek: { parcalar: ['uyuyup', 'kalma'], ad: 'uyuyup kalmak (kalıp)', aciklama: 'uyuyup kalmak is a fixed pair: "to fall asleep (and not wake up in time)". -(y)Ip joins uyu- (sleep) and kal- (stay). kalma = "don\'t".' },
        kelimeler: { 'uyuyup kalmak': 'to fall asleep (and stay asleep)', sakın: 'don\'t you dare', yemek: 'meal, dinner', var: 'there is' },
      },
    ],
  },
  {
    id: 'ks-sofra',
    dizi: 'Kara Sevda',
    bolum: "Bölüm 1",
    yapabilirim: "Gelecek planlarını anlatabilirsin.",
    merak: "Kemal mühendis oldu ama iş yok. Madende mi çalışacak?",
    baslik: 'Kemal ailesiyle sofrada',
    seviye: 'A2',
    hedef: '-(y)AcAk',
    baglam: 'Kemal has just graduated as an engineer but has no job. At dinner, he says he will work in the mine to support the family.',
    kaynak: { tur: 'youtube', videoId: 'fVNzewv_2oU', bas: 696, son: 762 },
    kartlar: [
      {
        id: 'ks-sofra-1',
        basMs: 9000,
        sonMs: 12600,
        konusan: 'kemal-anne',
        dogrulandi: false,
        metin: 'Sen tutturdun, gidip madende çalışacağım diye.',
        secenekler: ["You keep insisting, \"I'll go and work in the mine.\"", "You keep insisting, \"I went and worked in the mine.\"", "You keep insisting, \"I must go and work in the mine.\""],
        kanit: 'ek',
        ekDinle: { kelime: "çalışacağım", secenekler: ["çalışacağım", "çalıştım", "çalışmışım"] },
        ek: ek(ACAK, ['çalışacağım']),
        kelimeler: { tutturmak: 'to keep insisting', gidip: 'go and', maden: 'mine', madende: 'in the mine' },
      },
      {
        id: 'ks-sofra-2',
        golgeIpucu: '"çalışmam lazım": "-mam" hecesini kaçırma.',
        basMs: 16000,
        sonMs: 17700,
        konusan: 'kemal',
        dogrulandi: false,
        metin: 'Benim çalışmam lazım.',
        kur: { parcalar: ['Benim', 'çalışmam', 'lazım'], celdirici: 'çalışmak', kabul: [['çalışmam', 'lazım', 'Benim']] },
        secenekler: ["I need to work.", "I am working.", "I worked."],
        kanit: 'ek',
        ek: { parcalar: ['çalışmam', 'lazım.'], ad: '-mAsI lazım (gereklilik)', aciklama: 'çalışma = "working", + -m = "my working": çalışmam lazım = "my working is necessary" = "I need to work". (Alone, çalışmam can also mean "I don\'t work"; lazım shows the meaning here.)' },
        kelimeler: { lazım: 'necessary, needed' },
      },
      {
        id: 'ks-sofra-3',
        basMs: 25200,
        sonMs: 30700,
        konusan: 'kemal',
        dogrulandi: false,
        metin: 'O eller bizi kurtaracak. Kirayı, faturayı o eller ödeyecek. Zeynep\'in harçlığını o eller verecek.',
        secenekler: ["These hands will save us. These hands will pay the rent and the bills, and give Zeynep her pocket money.", "These hands saved us. These hands paid the rent and the bills, and gave Zeynep her pocket money.", "These hands save us. These hands pay the rent and the bills, and give Zeynep her pocket money."],
        kanit: 'ek',
        ekDinle: { kelime: "kurtaracak", secenekler: ["kurtaracak", "kurtardı", "kurtarır"] },
        ek: ek(ACAK, ['kurtaracak.', 'ödeyecek.', 'verecek.']),
        kelimeler: { eller: 'hands', kurtarmak: 'to save', kira: 'rent', fatura: 'bill', harçlık: 'pocket money (?)' },
      },
      {
        id: 'ks-sofra-4',
        basMs: 48400,
        sonMs: 51700,
        konusan: 'kemal-anne',
        dogrulandi: false,
        metin: 'İnşallah sen de öyle bir işe girersin.',
        secenekler: ['Hopefully you will get a job like that too.', 'Hopefully you will leave that job.', "Hopefully you will find a job abroad."],
        ekDinle: { kelime: "işe", secenekler: ["işe", "işte", "işten"] },
        ek: ek(HAL, ['işe']),
        kelimeler: { inşallah: 'hopefully, God willing', 'işe girmek': 'to get a job', öyle: 'like that' },
      },
      {
        id: 'ks-sofra-5',
        basMs: 64000,
        sonMs: 65800,
        konusan: 'kemal-anne',
        dogrulandi: false,
        metin: 'Tarık abin sana tatil yaptıracak.',
        secenekler: ["Your brother Tarık will take you on holiday.", "Your brother Tarık took you on holiday.", "Your brother Tarık used to take you on holiday."],
        kanit: 'ek',
        ekDinle: { kelime: "yaptıracak", secenekler: ["yaptıracak", "yaptırdı", "yaptırmış"] },
        ek: ek(ACAK, ['yaptıracak.']),
        kelimeler: { abi: 'big brother', tatil: 'holiday, vacation' },
      },
    ],
  },
  {
    id: 'yargi-sensin',
    dizi: 'Yargı',
    bolum: "Bölüm 1",
    yapabilirim: "Yapman gereken ama yapmadığın bir şeyi söyleyebilirsin.",
    merak: "Ceylin, Ilgaz'dan gizli bir iş yaptı. Ilgaz kızacak mı?",
    baslik: 'Tek İhtiyacım Olan Sensin',
    seviye: 'B1',
    hedef: '-(y)ken, -mAlI',
    baglam: 'Ilgaz (a prosecutor) talks to Ceylin (a lawyer). She secretly worked on a case behind his back. He should be angry, but he is proud of her.',
    kaynak: { tur: 'youtube', videoId: 'lphZqpfjrhw', bas: 3, son: 46 },
    tys: [
      {
        id: 'yargi-sensin-tys-1',
        soru: "Konuşmaya göre Ilgaz, Ceylin'in yaptığı iş hakkında ne düşünüyor?",
        secenekler: [
          'Kızması gerekiyor ama onunla gurur duyuyor.',
          'Ona çok kızgın ve bir daha konuşmak istemiyor.',
          'Ceylin ona işi önceden anlatmıştı, şaşırmadı.',
          'Ceylin yüzünden yemeğini bitiremediği için üzgün.',
        ],
        aciklama: '"Kızmam gerekiyor ama kızamıyorum… Hatta aksine gururlanıyorum." diyor.',
        dogrulandi: false,
      },
    ],
    kartlar: [
      {
        id: 'yargi-1',
        basMs: 3200,
        sonMs: 7400,
        konusan: 'ceylin',
        dogrulandi: false,
        metin: 'Ortalığı karıştırdığın için şu an bir müvekkilimi kaybettim.',
        secenekler: ["Because you stirred things up, I have now lost a client.", "If you stir things up, I will lose a client.", "Although you stirred things up, I haven't lost a client."],
        kanit: 'ek',
        ekDinle: { kelime: "karıştırdığın", secenekler: ["karıştırdığın", "karıştıracağın", "karıştırmadığın"] },
        ek: { parcalar: ['karıştırdığın'], ad: '-DIğI için (sebep)', aciklama: '-DIğI için = "because (someone) did…". karıştırdığın için = "because you stirred things up".' },
        kelimeler: { ortalık: 'everything around', karıştırmak: 'to mix, to stir up', müvekkil: "a lawyer's client", kaybettim: 'I lost' },
      },
      {
        id: 'yargi-2',
        basMs: 9600,
        sonMs: 13000,
        konusan: 'ceylin',
        dogrulandi: false,
        metin: 'Hâlâ bir savcı gibi gerçeğin peşine düşüyorsun.',
        secenekler: ['You still chase the truth like a prosecutor.', 'You are no longer a prosecutor looking for the truth.', "You chased the truth when you were a prosecutor."],
        kelimeler: { hâlâ: 'still', savcı: 'prosecutor', gerçek: 'truth', 'peşine düşmek': 'to chase, to go after' },
      },
      {
        id: 'yargi-3',
        basMs: 13000,
        sonMs: 19200,
        konusan: 'ilgaz',
        dogrulandi: false,
        metin: 'Ayrıca ben burada yemek yerken sen gizlice arkamdan iş çeviriyormuşsun.',
        secenekler: ["Also, while I was eating here, you were secretly scheming behind my back (I found out).", "Also, after I ate here, you were secretly scheming behind my back (I found out).", "Also, while I was eating here, you were secretly scheming behind my back, and I watched you do it."],
        kanit: 'ek',
        ekDinle: { kelime: "yerken", secenekler: ["yerken", "yiyince", "yemeden"] },
        ek: { parcalar: ['yerken', 'çeviriyormuşsun.'], ad: '-(y)ken (… iken, "while")', aciklama: 'yerken = "while (I was) eating". The second verb ends in -mIş: he just found out about it.' },
        kelimeler: { ayrıca: 'also', gizlice: 'secretly', arkamdan: 'behind my back', 'iş çevirmek': 'to scheme, to plot' },
      },
      {
        id: 'yargi-4',
        basMs: 25200,
        sonMs: 28400,
        konusan: 'ilgaz',
        dogrulandi: false,
        metin: 'Gerçi ben anlamalıydım.',
        kur: { parcalar: ['Gerçi', 'ben', 'anla-', '-malı-', '-ydım'], celdirici: '-dım', kabul: [['ben', 'Gerçi', 'anla-', '-malı-', '-ydım'], ['Gerçi', 'anla-', '-malı-', '-ydım', 'ben']] },
        secenekler: ["Then again, I should have understood.", "Then again, I understood.", "Then again, I will understand."],
        kanit: 'ek',
        ekDinle: { kelime: "anlamalıydım", secenekler: ["anlamalıydım", "anladım", "anlayacaktım"] },
        ek: { parcalar: ['anlamalıydım.'], ad: '-mAlI (gereklilik)', aciklama: '-mAlI = "must / should". With -(y)DI it becomes "should have": anlamalıydım = "I should have understood".' },
        kelimeler: { gerçi: 'then again, actually', anlamak: 'to understand' },
      },
      {
        id: 'yargi-5',
        golgeIpucu: '"kızmam" ile "kızamıyorum" arasındaki farkı dinle.',
        basMs: 31100,
        sonMs: 35900,
        konusan: 'ilgaz',
        dogrulandi: false,
        metin: 'Şu anda sana köpürmem, kızmam gerekiyor ama kızamıyorum.',
        secenekler: ["Right now I should be furious with you, but I can't be angry.", "Right now I should be furious with you, and I am angry.", "Right now I am furious with you, but I shouldn't be angry."],
        kanit: 'ek',
        ekDinle: { kelime: "kızamıyorum", secenekler: ["kızamıyorum", "kızıyorum", "kızmıyorum"] },
        ek: { parcalar: ['gerekiyor', 'kızamıyorum.'], ad: '-mAm gerekiyor / -(y)AmA-', aciklama: 'kızmam gerekiyor = "I need to be angry". kızamıyorum = "I can\'t be angry" (-(y)AmA = cannot).' },
        kelimeler: { 'şu anda': 'right now', köpürmek: 'to fume with anger (lit. to foam)', kızmak: 'to get angry' },
      },
      {
        id: 'yargi-6',
        basMs: 36100,
        sonMs: 42900,
        konusan: 'ilgaz',
        dogrulandi: false,
        metin: 'Hatta aksine gururlanıyorum. Niye bundan mutlu oluyorum, anlamıyorum.',
        secenekler: ['In fact, the opposite: I feel proud. I don\'t understand why this makes me happy.', 'In fact, I feel ashamed. I understand why this makes me sad.', "In fact, I am angry. I don't understand why you are happy."],
        kelimeler: { hatta: 'in fact, even', aksine: 'on the contrary', gururlanmak: 'to feel proud', niye: 'why', mutlu: 'happy' },
      },
    ],
  },
  {
    id: 'tbd-iyilestirir',
    dizi: 'Taşacak Bu Deniz',
    bolum: "Bölüm 1",
    yapabilirim: "Küçükken olan alışkanlıkları anlatabilirsin.",
    merak: "Ormanda yaralı bir adam var. Genç kadın ona nasıl yardım edecek?",
    baslik: 'İnsanı iki şey iyileştirir',
    seviye: 'B1',
    hedef: '-(A)rDI, -(A)rmIş',
    baglam: 'In a forest, a young woman takes care of a wounded man. She offers to play her father\'s harmonica for him.',
    tys: [
      {
        id: 'tbd-iyilestirir-tys-1',
        soru: 'Genç kadına göre küçükken babası ona şarkı çalınca ne olurmuş?',
        secenekler: [
          'Ağlıyorsa ağlamayı kesermiş.',
          'Babasıyla birlikte şarkı söylermiş.',
          'Mızıka çalmayı öğrenirmiş.',
          'Hemen uykuya dalarmış.',
        ],
        aciklama: '"Ağlıyorsam ağlamayı kesermişim" diyor: -(A)rmIş, ona anlatılmış bir alışkanlık.',
        dogrulandi: false,
      },
    ],
    // Metin ses denetimine göre düzeltildi (belgeler/denetci.md); "dua" mı "doğa" mı, modeller anlaşamıyor.
    kaynak: { tur: 'youtube', videoId: 'Z58UtFK6evo', bas: 19.5, son: 49.5 },
    kartlar: [
      {
        id: 'tbd-1',
        basMs: 500,
        sonMs: 5700,
        konusan: 'tbd-kadin',
        dogrulandi: false,
        metin: 'Sana babamın mızıkasıyla bir şey çalayım mı?',
        secenekler: ["Shall I play you something on my father's harmonica?", "I played you something on my father's harmonica.", "I will play you something on my father's harmonica."],
        kanit: 'ek',
        ekDinle: { kelime: "çalayım mı", secenekler: ["çalayım mı", "çaldım mı", "çalacak mıyım"] },
        ek: { parcalar: ['çalayım'], ad: '-(y)AyIm mI? (öneri)', aciklama: '-(y)AyIm mI? offers to do something: çalayım mı? = "shall I play?".' },
        kelimeler: { mızıka: 'harmonica', çalmak: 'to play (music)', 'bir şey': 'something' },
      },
      {
        id: 'tbd-2',
        basMs: 5800,
        sonMs: 9900,
        konusan: 'tbd-kadin',
        dogrulandi: false,
        metin: 'Babam derdi ki insanı iki şey iyileştirir.',
        kur: { parcalar: ['Babam', 'der-', '-di', 'ki', 'insanı', 'iki şey', 'iyileştirir'], celdirici: 'de-', kabul: [['Babam', 'der-', '-di', 'ki', 'iki şey', 'insanı', 'iyileştirir']] },
        secenekler: ["My father used to say that two things heal a person.", "My father says that two things heal a person.", "My father will say that two things heal a person."],
        kanit: 'ek',
        ekDinle: { kelime: "derdi", secenekler: ["derdi", "dedi", "der"] },
        ek: { parcalar: ['derdi'], ad: '-(A)rDI (geçmişte alışkanlık)', aciklama: 'derdi = "used to say". -(A)r + -DI tells a habit in the past.' },
        kelimeler: { 'derdi ki': 'used to say that', insan: 'person', iyileştirmek: 'to heal' },
      },
      {
        id: 'tbd-3',
        basMs: 9900,
        sonMs: 15100,
        konusan: 'tbd-kadin',
        dogrulandi: false,
        metin: 'Bir dua, iki müzik.',
        secenekler: ['First, prayer; second, music.', 'First, prayer; second, medicine.', 'First, a doctor; second, music.'],
        kelimeler: { bir: 'one; here: "first"', dua: 'prayer', iki: 'two; here: "second"', müzik: 'music' },
      },
      {
        id: 'tbd-4',
        golgeIpucu: '"çalarmış" ve "kesermişim": -mış eki ne kadar kısa söyleniyor?',
        basMs: 21500,
        sonMs: 29000,
        konusan: 'tbd-kadin',
        dogrulandi: false,
        metin: 'Ben küçükken babam bu şarkıyı çalarmış bana. Ağlıyorsam ağlamayı kesermişim, biliyor musun?',
        secenekler: ["When I was little, my father used to play this song for me (they tell me). If I was crying, I would stop, you know?", "When I was little, my father played this song for me just once (I remember it). I was crying, and I stopped, you know?", "When I am older, my father will play this song for me (he promised). If I cry, I will stop then, you know?"],
        kanit: 'ek',
        ekDinle: { kelime: "çalarmış", secenekler: ["çalarmış", "çalmış", "çalardı"] },
        ek: { parcalar: ['çalarmış', 'kesermişim,'], ad: '-(A)rmIş (anlatılan alışkanlık)', aciklama: '-(A)r + -mIş = a past habit she was told about; she was too small to remember. çalarmış = "he used to play music (they say)", kesermişim = "I would stop (they say)".' },
        kelimeler: { küçükken: 'when I was little', ağlamak: 'to cry', şarkı: 'song', kesmek: 'to stop; to cut', 'biliyor musun': 'you know?' },
      },
    ],
  },
];

/**
 * Öğretmen onayları içerikten ayrı tutulur (src/onaylar.json): gönüllü öğretmen inceleme CSV'sini doldurur,
 * `npm run inceleme:ice` onayları bu dosyaya yazar. Onaylı kart ve soruda dogrulandi true olur ("taslak" etiketi kalkar).
 */
export type Onay = { onaylayan: string; tarih: string; not?: string; /** Kart onayında zorunlu içerik özeti: özet yoksa ya da metin değiştiyse onay sayılmaz */ ozet?: string };
export function onaylariUygula(sahneler: Sahne[], onaylar: Record<string, Onay>): Sahne[] {
  return sahneler.map((s) => ({
    ...s,
    kartlar: s.kartlar.map((k) => {
      const o = onaylar[k.id];
      return o && o.ozet === kartOzeti(s, k) ? { ...k, dogrulandi: true, onaylayan: o.onaylayan, onayTarihi: o.tarih } : k;
    }),
    tys: s.tys?.map((q) => (onaylar[q.id] ? { ...q, dogrulandi: true } : q)),
  }));
}

export const SAHNELER: Sahne[] = denetimiUygula(onaylariUygula(HAM_SAHNELER, ONAYLAR as Record<string, Onay>), KARAKTERLER, DENETIMLER as Record<string, Denetim>);

