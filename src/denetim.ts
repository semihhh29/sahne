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
  /** Sesten ikinci döküm; duyulan = kartla hizalanan bölüm. Yoksa ses denetimi yapılmadı */
  ses?: { model: string; duyulan: string; farklar: string[] };
};
export type Durum = 'gecti' | 'supheli' | 'eksik';

/** Bu güvenin altındaki metin itirazı kartı durdurmaz */
export const GUVEN_ESIGI = 60;
/** Yayında olmayan ama dizide adı geçen kişiler (diziye göre) */
export const GECEN_ADLAR: Record<string, string[]> = { 'Kara Sevda': ['Zeynep', 'Tarık'] };

const DOLGU = new Set(['ya', 'e', 'ee', 'eee', 'ı', 'ıı', 'hı', 'hıı', 'ha', 'ah', 'oh']);

/** Karşılaştırma biçimi: [?] (duyulamayan yer) söz olarak kalır; küçük harf, noktalama ve kesme işareti yok, şapkalı harfler sade */
export function kelimeler(metin: string): string[] {
  return metin.toLocaleLowerCase('tr').replace(/\[\?\]/g, ' duyulamadı ').replace(/['’‘`]/g, '').replace(/â/g, 'a').replace(/î/g, 'i').replace(/û/g, 'u')
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim().split(' ').filter(Boolean);
}

export function kartOzeti(k: Pick<Kart, 'metin' | 'konusan' | 'basMs' | 'sonMs'>): string {
  let h = 0x811c9dc5;
  for (const c of `${k.metin}|${k.konusan}|${k.basMs}|${k.sonMs}`) h = Math.imul(h ^ c.codePointAt(0)!, 0x01000193) >>> 0;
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
 * farklar: "kart→duyulan"; eksik taraf ∅. Dökümdeki dolgu sözleri (ya, e, ha…) kartta yoksa atılır.
 */
export function hizala(kart: string, dokum: string): { duyulan: string; farklar: string[] } {
  const a = kelimeler(kart), b = kelimeler(dokum).filter((s) => !DOLGU.has(s) || a.includes(s));
  const d = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, () => i));
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1), d[i - 1][j] + 1, d[i][j - 1] + 1);
  let j = 0;
  for (let k = 1; k <= b.length; k++) if (d[a.length][k] < d[a.length][j]) j = k;
  let i = a.length;
  const farklar: string[] = [], duyulan: string[] = [];
  while (i > 0) {
    if (j > 0 && d[i][j] === d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) {
      if (a[i - 1] !== b[j - 1]) farklar.unshift(`${a[i - 1]}→${b[j - 1]}`);
      duyulan.unshift(b[j - 1]); i--; j--;
    } else if (d[i][j] === d[i - 1][j] + 1) { farklar.unshift(`${a[i - 1]}→∅`); i--; }
    else { farklar.unshift(`∅→${b[j - 1]}`); duyulan.unshift(b[j - 1]); j--; }
  }
  return { duyulan: duyulan.join(' '), farklar };
}

/** Kartın denetim durumu ve nedenleri. Eski içeriğe ait denetim sayılmaz. */
export function denetimDurumu(kart: Kart, dizi: string, karakterler: Karakter[], d?: Denetim): { durum: Durum; nedenler: string[] } {
  const nedenler = tanimsizAdlar(kart.metin, kadro(dizi, karakterler)).map((ad) => `kadroda olmayan ad: ${ad}`);
  const guncel = d && d.ozet === kartOzeti(kart) ? d : undefined;
  if (guncel?.metin && guncel.metin.guven >= GUVEN_ESIGI) nedenler.push(`metin: ${guncel.metin.soz} → ${guncel.metin.oneri}?`);
  if (guncel?.ses?.farklar.length) nedenler.push(`ses: ${guncel.ses.farklar.join(', ')}`);
  if (nedenler.length) return { durum: 'supheli', nedenler };
  return { durum: guncel && guncel.metin !== undefined && guncel.ses ? 'gecti' : 'eksik', nedenler };
}

/** Şüpheli kartları işaretler; insan onayı makinenin itirazından üstündür */
export function denetimiUygula(sahneler: Sahne[], karakterler: Karakter[], denetimler: Record<string, Denetim>): Sahne[] {
  return sahneler.map((s) => ({
    ...s,
    kartlar: s.kartlar.map((k) => ({ ...k, denetim: denetimDurumu(k, s.dizi, karakterler, denetimler[k.id]).durum })),
  }));
}
