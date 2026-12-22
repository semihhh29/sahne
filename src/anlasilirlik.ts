// "Telefon ne anladı?": hedef replik ile cihazdaki konuşma tanımanın duyduğu metni kelime kelime hizalar.
// Puan, yüzde, doğru/yanlış üretmez (konsey kararı): yalnızca anlaşılan / yakalanmayan.
// Saf modül: node testinde çalışır.

export type KelimeDurumu = 'anlasildi' | 'yakin' | 'yakalanmadi';
export type HizaliKelime = { kelime: string; durum: KelimeDurumu };

/** Türkçe küçük harf (İ→i, I→ı), şapka kaldırılır, noktalama silinir */
export function normalize(metin: string): string {
  return metin
    .toLocaleLowerCase('tr-TR')
    .replace(/â/g, 'a').replace(/î/g, 'i').replace(/û/g, 'u')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const kelimeler = (m: string) => (normalize(m) ? normalize(m).split(' ') : []);

/** Ortak önek; Türkçe eklemeli: kök tutuyorsa kelime "yakın" sayılır (ek farkı yanlış sayılmaz) */
function ortakOnek(a: string, b: string): number {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return i;
}

function benzerlik(h: string, d: string): KelimeDurumu | null {
  if (h === d) return 'anlasildi';
  const kok = ortakOnek(h, d);
  if (kok >= 3 && kok >= Math.min(h.length, d.length) * 0.6) return 'yakin';
  return null;
}

/**
 * Hedefin her kelimesi için durum. Ekleme/silme/eşleşme hizalaması (Levenshtein benzeri, kelime düzeyi):
 * duyulan fazla kelimeler yok sayılır, hedefte olup duyulmayanlar "yakalanmadi".
 */
export function kelimeHizala(hedef: string, duyulan: string): HizaliKelime[] {
  const orijinal = hedef.split(/\s+/).filter((k) => normalize(k));
  const h = orijinal.map(normalize);
  const d = kelimeler(duyulan);
  const n = h.length;
  const m = d.length;
  // maliyet tablosu: eşleşme 0, yakın 0.5, atlama 1
  const t: number[][] = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const b = benzerlik(h[i - 1], d[j - 1]);
      const es = b === 'anlasildi' ? 0 : b === 'yakin' ? 0.5 : 1.5;
      t[i][j] = Math.min(t[i - 1][j - 1] + es, t[i - 1][j] + 1, t[i][j - 1] + 1);
    }
  }
  const sonuc: KelimeDurumu[] = new Array(n).fill('yakalanmadi');
  let i = n;
  let j = m;
  while (i > 0 && j > 0) {
    const b = benzerlik(h[i - 1], d[j - 1]);
    const es = b === 'anlasildi' ? 0 : b === 'yakin' ? 0.5 : 1.5;
    if (t[i][j] === t[i - 1][j - 1] + es) {
      sonuc[i - 1] = b ?? 'yakalanmadi';
      i--; j--;
    } else if (t[i][j] === t[i - 1][j] + 1) {
      i--;
    } else {
      j--;
    }
  }
  return orijinal.map((kelime, k) => ({ kelime, durum: sonuc[k] }));
}
