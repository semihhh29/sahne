// "Kendi dizini ekle" (saf mantık; kapalı deneme, yalnızca geliştirme ortamı). Bkz. belgeler/kendi-dizi.md
// İki model kesiti ayrı ayrı dinler; yalnızca ikisinin de aynı duyduğu cümleden soru çıkar.
import { hizala, kelimeler } from './denetim';

export const EN_KISA_SN = 30;
export const EN_UZUN_SN = 90;
export const SORU_SAYISI = 3;

export type Cumle = { sn: number; metin: string };
/** Şıklar öğrencinin dilinde; ilk şık doğru */
export type KendiSoru = { bas: number; son: number; metin: string; secenekler: [string, string, string] };
export type KendiSahne = { videoId: string; bas: number; son: number; baslik: string; kanal: string; sorular: KendiSoru[] };

/** Hazırlayıcının (scripts/kendi-dizi.mjs) hata kodları; ekran bunları cümleye çevirir */
export type HataKodu = 'baglanti' | 'aralik' | 'gomme' | 'video' | 'kota' | 'yogun' | 'uyusmadi' | 'soru' | 'anahtar' | 'mesgul' | 'servis';

/** "1:14", "1:02:03" ya da "74" → saniye */
export function zamanCoz(yazi: string): number | null {
  const y = yazi.trim();
  if (!/^\d+(:[0-5]?\d){0,2}$/.test(y)) return null;
  return y.split(':').reduce((t, p) => t * 60 + Number(p), 0);
}

/** YouTube bağlantısından video kimliği ve varsa başlangıç anı (t=74, t=1m14s) */
export function baglantiCoz(yazi: string): { videoId: string; sn: number | null } | null {
  let u: URL;
  try { u = new URL(/^https?:\/\//i.test(yazi.trim()) ? yazi.trim() : `https://${yazi.trim()}`); } catch { return null; }
  const ev = u.hostname.toLowerCase().replace(/^(www|m)\./, '');
  const yol = u.pathname.split('/').filter(Boolean);
  const id = ev === 'youtu.be' ? yol[0]
    : ev === 'youtube.com' ? (yol[0] === 'watch' ? u.searchParams.get('v') : ['shorts', 'embed', 'live'].includes(yol[0]) ? yol[1] : null)
      : null;
  if (!id || !/^[\w-]{11}$/.test(id)) return null;
  const t = (u.searchParams.get('t') ?? u.searchParams.get('start') ?? '').match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/);
  const sn = t && t[0] ? Number(t[1] ?? 0) * 3600 + Number(t[2] ?? 0) * 60 + Number(t[3] ?? 0) : null;
  return { videoId: id, sn };
}

export const aralikUygun = (bas: number, son: number) =>
  Number.isFinite(bas) && Number.isFinite(son) && bas >= 0 && son - bas >= EN_KISA_SN && son - bas <= EN_UZUN_SN;

/** Modelin döküm yanıtı; biçimi bozuk ya da kesitin dışına taşan yanıt null döner (sorun yok sayılmaz) */
export function dokumOku(yanit: unknown, bas: number, son: number): Cumle[] | null {
  if (!Array.isArray(yanit) || !yanit.length) return null;
  const c: Cumle[] = [];
  for (const x of yanit) {
    const sn = typeof x?.zaman === 'string' ? zamanCoz(x.zaman) : null;
    if (sn === null || typeof x.metin !== 'string' || sn < bas - 3 || sn > son + 3) return null;
    if (c.length && sn < c[c.length - 1].sn) return null;
    if (x.metin.trim()) c.push({ sn, metin: x.metin.trim() });
  }
  return c.length ? c : null;
}

/** İki dökümde de aynı anda ve aynı sözlerle duyulan, soru çıkaracak kadar uzun cümleler */
export function uzlasanlar(a: Cumle[], b: Cumle[], bas: number, son: number): (Cumle & { son: number })[] {
  return a.flatMap((c, i) => {
    const n = kelimeler(c.metin).length;
    if (n < 3 || n > 16 || /\[\?\]/.test(c.metin) || c.sn < bas) return [];
    const yakin = b.filter((x) => Math.abs(x.sn - c.sn) <= 4).map((x) => x.metin).join(' ');
    if (!yakin || hizala(c.metin, yakin).farklar.length) return [];
    // Damgalar saniyelik: bir saniye pay bırakılır, kart en çok 12 saniye sürer
    const bitis = Math.min((a[i + 1]?.sn ?? son) + 1, c.sn + 12, son);
    return bitis - c.sn >= 1 ? [{ ...c, son: bitis }] : [];
  });
}

/** Soru yazan modelin yanıtı: listede olmayan cümle, eksik ya da tekrar eden şık atılır */
export function sorulariOku(yanit: unknown, cumleler: (Cumle & { son: number })[], bas: number): KendiSoru[] {
  if (!Array.isArray(yanit)) return [];
  const gorulen = new Set<number>();
  return yanit.flatMap((x) => {
    const c = Number.isInteger(x?.no) ? cumleler[x.no - 1] : undefined;
    const sik = [x?.dogru, x?.yanlis1, x?.yanlis2].map((s) => (typeof s === 'string' ? s.trim() : ''));
    if (!c || gorulen.has(x.no) || sik.some((s) => !s) || new Set(sik.map((s) => s.toLowerCase())).size !== 3) return [];
    gorulen.add(x.no);
    return [{ bas: Math.max(bas, c.sn - 0.5), son: c.son, metin: c.metin, secenekler: sik as [string, string, string] }];
  });
}

/** Şıkların ekrandaki sırası; aynı soru hep aynı sırayla gelir. Değerler secenekler dizisinin sıra numarası (0 = doğru) */
export function sikSirasi(metin: string): [number, number, number] {
  const h = [...metin].reduce((t, c) => (t * 31 + c.codePointAt(0)!) >>> 0, 7);
  return ([[0, 1, 2], [0, 2, 1], [1, 0, 2], [2, 0, 1], [1, 2, 0], [2, 1, 0]] as [number, number, number][])[h % 6];
}

/** Doğru şıkkı bilmeyen ikinci modelin seçimi (ekrandaki sıra, 1–3) doğru şıkla aynıysa soru kalır */
export function cozulenler(sorular: KendiSoru[], yanit: unknown): KendiSoru[] {
  if (!Array.isArray(yanit)) return [];
  return sorular.filter((s, i) => {
    const c = yanit.find((x) => x?.no === i + 1)?.secim;
    return Number.isInteger(c) && sikSirasi(s.metin)[c - 1] === 0;
  }).slice(0, SORU_SAYISI);
}
