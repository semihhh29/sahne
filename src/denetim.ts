// Replik denetçisi (saf): otomatik altyazının yanlış duyduğu cümle karta dönüşmeden yakalanır.
// Üç kanıt toplanır: özel ad kuralı, metin denetimi (dil modeli), sesten bağımsız ikinci döküm.
// Biri itiraz ederse kart şüpheli olur ve sorulmaz. Tahminle düzeltme yapılmaz. Bkz. belgeler/denetci.md
import type { Kart, Karakter, Sahne } from './sahneler';

export type MetinSuphesi = { guven: number; soz: string; oneri: string };
export type Denetim = {
  /** Denetlenen içeriğin özeti: metin, konuşan ya da zaman değişince denetim geçersizleşir */
  ozet: string;
  tarih: string;
  /** Dil modelinin itirazı; null = baktı, itiraz etmedi; yok = bakmadı */
  metin?: MetinSuphesi | null;
  /** Model başına, sesten bağımsız dökümle farklar ("kart→duyulan"). Dökümün kendisi saklanmaz. */
  ses?: Record<string, string[]>;
  /** Bir insanın cümleyi dinleyip doğruladığı tarih. Çeviri ve şık onayı değildir (o, onaylar.json) */
  kulak?: string;
};
export type Durum = 'gecti' | 'supheli' | 'eksik';

/** Bu güvenin altındaki metin itirazı kartı durdurmaz */
export const GUVEN_ESIGI = 60;
/** Kararı verecek oy: en az iki farklı model aynı şeyi söylemeli (tek dinleme sahneden sahneye değişebiliyor) */
export const SES_OYU = 2;
/** Yayında olmayan ama dizide adı geçen kişiler (diziye göre) */
export const GECEN_ADLAR: Record<string, string[]> = { 'Kara Sevda': ['Zeynep', 'Tarık'] };

const BIR = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'];
const ON = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
const sayiOku = (n: number) => (n > 0 && n < 100 ? `${ON[Math.floor(n / 10)]} ${BIR[n % 10]}` : String(n));

const DOLGU = new Set(['ya', 'e', 'ee', 'eee', 'ı', 'ıı', 'hı', 'hıı', 'ha', 'ah', 'oh']);

/** Karşılaştırma biçimi: [?] (duyulamayan yer) söz olarak kalır; küçük harf, noktalama ve kesme işareti yok, şapkalı harfler sade */
export function kelimeler(metin: string): string[] {
  return metin.toLocaleLowerCase('tr').replace(/\[\?\]/g, ' duyulamadı ').replace(/['’‘`]/g, '').replace(/â/g, 'a').replace(/î/g, 'i').replace(/û/g, 'u')
    .replace(/\d+/g, (n) => ` ${sayiOku(Number(n))} `)
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim().split(' ').filter(Boolean);
}

/** Metin, konuşan, zaman ya da kaynak video değişince değişir: eski denetim ve onay geçersizleşir */
export function kartOzeti(s: Pick<Sahne, 'kaynak'>, k: Pick<Kart, 'metin' | 'konusan' | 'basMs' | 'sonMs'>): string {
  let h = 0x811c9dc5;
  const video = s.kaynak.tur === 'youtube' ? s.kaynak.videoId : s.kaynak.uri;
  for (const c of `${video}|${s.kaynak.bas}|${k.metin}|${k.konusan}|${k.basMs}|${k.sonMs}`) h = Math.imul(h ^ c.codePointAt(0)!, 0x01000193) >>> 0;
  return h.toString(16).padStart(8, '0');
}

/** Cümle ortasında büyük harfle başlayan ve dizinin kadrosunda olmayan sözler */
export function tanimsizAdlar(metin: string, kadro: Set<string>): string[] {
  const bulunan: string[] = [];
  for (const cumle of metin.split(/(?<=[.!?…])\s+|—\s*/)) {
    cumle.trim().split(/\s+/).forEach((soz, i) => {
      const kok = soz.replace(/['’].*$/, '').replace(/[^\p{L}]/gu, '');
      if (i > 0 && /^\p{Lu}/u.test(kok) && !kadro.has(kok)) bulunan.push(kok);
    });
  }
  return bulunan;
}

export function kadro(dizi: string, karakterler: Karakter[]): Set<string> {
  return new Set([...karakterler.filter((k) => k.dizi === dizi).map((k) => k.ad.split(/[ '’]/)[0]), ...(GECEN_ADLAR[dizi] ?? [])]);
}

/**
 * Kart cümlesini dökümün en çok benzeyen yerine hizalar (dökümün başı ve sonu serbest).
 * farklar: "kart→duyulan"; eksik taraf ∅. kalan: eşleşen yerden sonraki döküm. Dökümdeki dolgu sözleri (ya, e, ha…) kartta yoksa atılır.
 */
export function hizala(kart: string, dokum: string): { kalan: string; farklar: string[] } {
  const a = kelimeler(kart), b = kelimeler(dokum).filter((s) => !DOLGU.has(s) || a.includes(s));
  const d = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, () => i));
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1), d[i - 1][j] + 1, d[i][j - 1] + 1);
  let j = 0;
  for (let k = 1; k <= b.length; k++) if (d[a.length][k] < d[a.length][j]) j = k;
  // Eşitlikte son söz "yok" değil "farklı duyuldu" sayılır (aldı→almış)
  if (a.length && j < b.length && d[a.length][j + 1] === d[a.length][j]) j++;
  const kalan = b.slice(j).join(' ');
  let i = a.length;
  const farklar: string[] = [];
  while (i > 0) {
    if (j > 0 && d[i][j] === d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) {
      if (a[i - 1] !== b[j - 1]) farklar.unshift(`${a[i - 1]}→${b[j - 1]}`);
      i--; j--;
    } else if (d[i][j] === d[i - 1][j] + 1) { farklar.unshift(`${a[i - 1]}→∅`); i--; }
    else { farklar.unshift(`∅→${b[j - 1]}`); j--; }
  }
  return { kalan, farklar };
}

export type Satir = { sn: number; metin: string };

/** "[01:16] 90 puan almış." biçimindeki dökümü satırlara ayırır; zaman damgasız döküm boş döner */
export function dokumSatirlari(dokum: string): Satir[] {
  const p = dokum.split(/\[(?:(\d+):)?(\d+):(\d+)(?:\.\d+)?\]/);
  const satirlar: Satir[] = [];
  for (let i = 1; i < p.length; i += 4) satirlar.push({ sn: Number(p[i] ?? 0) * 3600 + Number(p[i + 1]) * 60 + Number(p[i + 2]), metin: p[i + 3].trim() });
  return satirlar.filter((x) => x.metin);
}

/**
 * Dökümü sahneye oturtur, güvenilmezse nedenini söyleyerek durur. Kesit, sahneden 1 sn önce başlar.
 * Bazı modeller zamanı videonun değil kesitin başından sayar; hangisi olduğu belli değilse döküm reddedilir.
 */
export function zamanla(satirlar: Satir[], bas: number, son: number): Satir[] {
  if (satirlar.length < 2) throw new Error('döküm boş, tek satır ya da zaman damgasız');
  const kesit = Math.max(0, bas - 1), ilk = Math.min(...satirlar.map((x) => x.sn)), sonuncu = Math.max(...satirlar.map((x) => x.sn));
  const mutlak = ilk >= kesit - 1 && sonuncu <= son + 2;
  const goreli = sonuncu <= son - kesit + 2;
  if (!mutlak && !goreli) throw new Error(`zamanlar sahnenin dışında (${ilk}–${sonuncu} sn)`);
  if (mutlak && goreli && kesit > 2) throw new Error('zamanın videodan mı kesitten mi sayıldığı belli değil');
  return mutlak ? satirlar : satirlar.map((x) => ({ ...x, sn: x.sn + kesit }));
}

/**
 * Kartı, dökümün yalnızca o ana düşen bölümüyle karşılaştırır (damgalar saniyelik olduğu için birkaç saniye pay var).
 * Cümleler sırayla hizalanır, her biri öncekinin bittiği yerden aranır; kart aradaki başka bir repliği bilerek atlamış olabilir.
 */
export function sesFarklari(metin: string, satirlar: Satir[], bas: number, son: number): string[] {
  // Kart uzun bir satırın ortasında başlayabilir: önceki satır da, 10 saniyeden eski değilse, alınır
  const ilk = satirlar.findLastIndex((x) => x.sn <= bas - 3);
  let kalan = satirlar.filter((x, i) => i >= ilk && x.sn >= bas - 10 && x.sn <= son + 1).map((x) => x.metin).join(' ');
  return metin.split(/(?<=[.!?…])\s+|—/).filter((c) => kelimeler(c).length).flatMap((c) => {
    const h = hizala(c, kalan);
    kalan = h.kalan;
    return h.farklar;
  });
}

/** Kartın denetim durumu ve nedenleri. Eski içeriğe ait denetim sayılmaz. */
export function denetimDurumu(sahne: Pick<Sahne, 'dizi' | 'kaynak'>, kart: Kart, karakterler: Karakter[], d?: Denetim): { durum: Durum; nedenler: string[] } {
  const guncel = d && d.ozet === kartOzeti(sahne, kart) ? d : undefined;
  // Makineler anlaşamadığında son söz dinleyen insanındır
  if (guncel?.kulak) return { durum: 'gecti', nedenler: [] };
  const nedenler = tanimsizAdlar(kart.metin, kadro(sahne.dizi, karakterler)).map((ad) => `kadroda olmayan ad: ${ad}`);
  if (guncel?.metin && guncel.metin.guven >= GUVEN_ESIGI) nedenler.push(`metin: ${guncel.metin.soz} → ${guncel.metin.oneri}?`);
  const oylar = Object.entries(guncel?.ses ?? {});
  const itiraz = oylar.filter(([, f]) => f.length);
  if (itiraz.length >= SES_OYU) nedenler.push(...itiraz.map(([m, f]) => `ses (${m}): ${f.join(', ')}`));
  if (nedenler.length) return { durum: 'supheli', nedenler };
  return { durum: guncel?.metin !== undefined && oylar.length - itiraz.length >= SES_OYU ? 'gecti' : 'eksik', nedenler };
}

/** Şüpheli kartları işaretler; insan onayı makinenin itirazından üstündür */
export function denetimiUygula(sahneler: Sahne[], karakterler: Karakter[], denetimler: Record<string, Denetim>): Sahne[] {
  return sahneler.map((s) => ({
    ...s,
    kartlar: s.kartlar.map((k) => ({ ...k, denetim: denetimDurumu(s, k, karakterler, denetimler[k.id]).durum })),
  }));
}
