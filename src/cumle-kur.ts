// "Cümleyi kur" (saf: node testinde çalışır): öğrenci anlamı kendi dilinde görür, Türkçesini parçalardan kurar.
// Konsey kararı (2026-12-22): ilk üretim görevi. FSRS'e, Elo'ya ve "anlaşılan cümle"ye girmez; olay kaydında ayrı durur.
import type { Kart, Kur } from './sahneler';

/** Parçaları yazıya döker: sonu ya da başı "-" olan parça komşusuna bitişir ("anla-" + "-malı-" + "-ydım" → "anlamalıydım") */
export const birlestir = (parcalar: string[]) => parcalar.join(' ').replace(/- -|- | -/g, '').replace(/^-|-$/g, '');

/** Karşılaştırma biçimi: noktalama ve büyük harf sayılmaz */
export const sadeCumle = (m: string) => m.toLocaleLowerCase('tr').replace(/[^\p{L}\s]/gu, '').replace(/\s+/g, ' ').trim();

/** Kabul edilen sıralar: önce dizideki, sonra öğretmenin de doğru saydığı sıralar */
export const kabulEdilen = (kur: Kur): string[][] => [kur.parcalar, ...(kur.kabul ?? [])];

/** ayni: dizideki sıra; dogru: kabul edilen herhangi bir sıra; dogruBas: baştan kaç parça doğru */
export function kurKontrol(kur: Kur, secilen: string[]): { dogru: boolean; ayni: boolean; dogruBas: number } {
  let dogruBas = 0, dogru = false;
  for (const sira of kabulEdilen(kur)) {
    let n = 0;
    while (n < secilen.length && n < sira.length && secilen[n] === sira[n]) n++;
    dogruBas = Math.max(dogruBas, n);
    if (n === sira.length && n === secilen.length) dogru = true;
  }
  return { dogru, ayni: dogru && secilen.every((p, i) => p === kur.parcalar[i]), dogruBas };
}

/** Ekrandaki parça sırası: karta göre sabit, karışık; cevabın sırasıyla başlamaz */
export function karisik(id: string, kur: Kur): string[] {
  const d = [...kur.parcalar, kur.celdirici];
  let h = [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 17);
  for (let i = d.length - 1; i > 0; i--) {
    h = (Math.imul(h, 1103515245) + 12345) >>> 0;
    const j = (h >>> 16) % (i + 1);
    [d[i], d[j]] = [d[j], d[i]];
  }
  return kabulEdilen(kur).some((k) => k[0] === d[0]) ? [...d.slice(1), d[0]] : d;
}

/** Sahnede sorulacak "Cümleyi kur" kartı: en çok bir tane. Verilen kartlar sorulabilir olanlardır (şüpheli kart gelmez). */
export const kurKarti = <K extends Pick<Kart, 'kur'>>(kartlar: K[]): K | undefined => kartlar.find((k) => k.kur);
