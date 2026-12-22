// Diziler ve bölümler: "izlediğin diziye eşlik" modeli.
// Öğrenci bölümü kendi izler; uygulama bölümden önce kelime ve bağlam, sonra sahne kartları verir.
// Bağlam notları kısa ve bizim sözlerimizle yazıldı; diziden uzun alıntı yok (telif).
// Yargı için bölüm numarasını doğrulamadık; bu yüzden "Seçme sahne" deniyor.
import { SAHNELER } from './sahneler';
import type { Sahne } from './sahneler';

export type Kelime = { tr: string; en: string };

export type Bolum = {
  id: string;
  diziId: string;
  /** Bölüm numarası; bilinmiyorsa null ("Seçme sahne") */
  no: number | null;
  ad: string;
  /** Bölümden önce okunacak kısa, basit Türkçe bağlam */
  baglam: string;
  kelimeler: Kelime[];
  sahneIdleri: string[];
};

/** Dizi türleri. İçeriği olmayan türler kurulumda "Yakında" diye gösterilir (talep verisi). */
export const TURLER = ['ask', 'aile', 'polis_hukuk', 'gerilim', 'komedi', 'tarih'] as const;
export type Tur = (typeof TURLER)[number];

export type Dizi = {
  id: string;
  ad: string;
  /** Elle etiketlenmiş türler (dış API yok) */
  turler: Tur[];
  /** Kısa tanıtım (bizim sözlerimizle) */
  tanitim: string;
  yil: string;
  bolumler: Bolum[];
};

export const DIZILER: Dizi[] = [
  {
    id: 'kara-sevda',
    ad: 'Kara Sevda',
    turler: ['ask', 'aile'],
    tanitim: 'İstanbul. Yeni mezun bir mühendis ve zengin bir ailenin kızı. Bir aşk, iki dünya.',
    yil: '2015',
    bolumler: [
      {
        id: 'ks-1',
        diziId: 'kara-sevda',
        no: 1,
        ad: 'Mühendis oğul',
        baglam:
          'Kemal yeni mezun bir mühendis. Babası onunla çok gurur duyuyor. Kemal metrobüste Nihan ile tanışıyor. Akşam ailesiyle sofrada iş ve para konuşuyorlar. Bu bölümde "-mış" ve gelecek zamanı çok duyacaksın.',
        kelimeler: [
          { tr: 'sınav', en: 'exam' },
          { tr: 'puan', en: 'score, points' },
          { tr: 'mühendis', en: 'engineer' },
          { tr: 'akbil', en: 'İstanbul transit card' },
          { tr: 'fazla', en: 'extra, spare' },
          { tr: 'sonuçta', en: 'after all' },
          { tr: 'sergi', en: 'exhibition' },
          { tr: 'maden', en: 'mine (coal mine)' },
          { tr: 'kira', en: 'rent' },
          { tr: 'harçlık', en: 'pocket money' },
        ],
        sahneIdleri: ['ks-mis', 'ks-akbil', 'ks-nihan', 'ks-sofra'],
      },
    ],
  },
  {
    id: 'yargi',
    ad: 'Yargı',
    turler: ['polis_hukuk', 'gerilim', 'aile'],
    tanitim: 'Bir savcı ve bir avukat. Aynı davada, karşı taraflarda.',
    yil: '2021',
    bolumler: [
      {
        id: 'yargi-secme-1',
        diziId: 'yargi',
        no: null,
        ad: 'Tek ihtiyacım olan sensin',
        baglam:
          'Ilgaz savcı, Ceylin avukat. Ceylin, Ilgaz’dan gizli bir iş yaptı. Ilgaz kızmalı ama kızamıyor. Bu sahnede "-meli" (gereklilik) ve "-ken" eklerini duyacaksın.',
        kelimeler: [
          { tr: 'savcı', en: 'prosecutor' },
          { tr: 'gerçek', en: 'truth' },
          { tr: 'peşine düşmek', en: 'to chase after' },
          { tr: 'gizlice', en: 'secretly' },
          { tr: 'kızmak', en: 'to get angry' },
          { tr: 'gurur', en: 'pride' },
          { tr: 'aksine', en: 'on the contrary' },
          { tr: 'kaybetmek', en: 'to lose' },
          { tr: 'anlamak', en: 'to understand' },
          { tr: 'mutlu', en: 'happy' },
        ],
        sahneIdleri: ['yargi-sensin'],
      },
    ],
  },
  {
    id: 'tasacak-bu-deniz',
    ad: 'Taşacak Bu Deniz',
    turler: ['aile', 'ask'],
    tanitim: 'Karadeniz. Yıllardır birbirine düşman iki aile.',
    yil: '2025',
    bolumler: [
      {
        id: 'tbd-b1',
        diziId: 'tasacak-bu-deniz',
        no: 1,
        ad: 'İnsanı iki şey iyileştirir',
        baglam:
          'Ormanda yaralı bir adam var. Genç bir kadın ona yardım ediyor ve babasının kemençesini çalmak istiyor. Bu sahnede "-ardı" ve "-armış" (geçmişteki alışkanlık) duyacaksın.',
        kelimeler: [
          { tr: 'baba', en: 'father' },
          { tr: 'kemençe', en: 'kemençe (Black Sea fiddle)' },
          { tr: 'çalmak', en: 'to play (music)' },
          { tr: 'iyileştirmek', en: 'to heal' },
          { tr: 'insan', en: 'person' },
          { tr: 'dua', en: 'prayer' },
          { tr: 'müzik', en: 'music' },
          { tr: 'küçükken', en: 'when I was little' },
          { tr: 'ağlamak', en: 'to cry' },
          { tr: 'kesmek', en: 'to stop; to cut' },
        ],
        sahneIdleri: ['tbd-iyilestirir'],
      },
    ],
  },
];

/** Bu türde en az bir dizi var mı */
export const turIcerikVar = (t: Tur) => DIZILER.some((d) => d.turler.includes(t));

/** Afiş: dizinin ilk sahnesinin YouTube küçük resmi (anahtarsız, herkese açık adres) */
export function diziAfisi(d: Dizi): string | null {
  const s = d.bolumler.flatMap((b) => bolumSahneleri(b))[0];
  return s && s.kaynak.tur === 'youtube' ? `https://i.ytimg.com/vi/${s.kaynak.videoId}/hqdefault.jpg` : null;
}

export const TUM_BOLUMLER: Bolum[] = DIZILER.flatMap((d) => d.bolumler);

export const dizi = (id: string) => DIZILER.find((d) => d.id === id);
export const bolum = (id: string) => TUM_BOLUMLER.find((b) => b.id === id);

export const bolumSahneleri = (b: Bolum): Sahne[] =>
  b.sahneIdleri.map((id) => SAHNELER.find((s) => s.id === id)).filter((s): s is Sahne => !!s);

export const bolumAdi = (b: Bolum) => (b.no === null ? 'Seçme sahne' : `${b.no}. Bölüm`);

export const sahneninBolumu = (sahneId: string) => TUM_BOLUMLER.find((b) => b.sahneIdleri.includes(sahneId));

export const youtubeBaglantisi = (s: Sahne, bastan = false) =>
  s.kaynak.tur === 'youtube' ? `https://www.youtube.com/watch?v=${s.kaynak.videoId}&t=${bastan ? 0 : Math.floor(s.kaynak.bas)}s` : null;
