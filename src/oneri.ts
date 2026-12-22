// Sıradaki bölüm önerisi (saf: node testinde çalışır). Kurala dayalı ve şeffaf: her önerinin gerekçesi öğrenciye gösterilir.
// Konsey kararı: dış API, gömme ya da işbirlikçi filtreleme yok; 6 sahneyle bunlar sıralamaya bir şey katmaz.
// 0.5 (konsey): önce seviye, sonra tür. Sıra katmanlıdır:
//   yarım bölüm (8) > seviyesine en uygun katman (6) > vade, seviye uyumu, tür, izledi, takip; biten bölüm en sona (−20).
// Böylece A1/A2 öğrencisine, sevdiği tür B1 olsa bile önce A2 sahnesi gelir (i+1).
import { bolumSahneleri, DIZILER, TUM_BOLUMLER, type Bolum, type Dizi, type Tur } from './icerik';
import type { Ilerleme, Profil } from './kayit';
import { baslangicTeta, baslangicZorluk } from './ogrenme/elo';

export type Gerekce = 'devam' | 'tekrarVakti' | 'izledigin' | 'sevdiginTur' | 'seviyene' | 'takip';

export type Oneri = { bolum: Bolum; puan: number; gerekce: Gerekce[]; seviyeUyumu: number; bitti: boolean };

type ProfilParca = Pick<Profil, 'seviye' | 'izledigiDiziler' | 'sevdigiTurler'>;
type IlerlemeParca = Pick<Ilerleme, 'biten' | 'hafiza' | 'elo' | 'takip' | 'turDuzeltme'>;

/** Seviyenin sahne-zorluğu ölçeğindeki karşılığı (baslangicZorluk ile aynı ölçek; B2 bir basamak üstü) */
const SEVIYE_OLCEGI: Record<string, number> = { A1: -1, A2: 0, B1: 1, B2: 2 };
/** Hedef: sahne öğrencinin biraz altında/üstünde değil, tam seviyesinde ya da bir tık kolay (i+1 dinlemede desteklenir) */
const HEDEF_FARK = 0.2;

/**
 * Öğrencinin yeteneği, sahne zorluğu ölçeğinde: seçtiği seviye + Elo'nun öğrendiği sapma.
 * Sapma = ek Elo'larının başlangıçtan uzaklaşmasının deneme sayısıyla ağırlıklı ortalaması; az veride seçilen seviye ağır basar.
 */
export function yetenek(p: Pick<Profil, 'seviye'>, i: Pick<Ilerleme, 'elo'>): number {
  const ekler = Object.values(i.elo.ogrenci);
  const n = ekler.reduce((t, e) => t + e.n, 0);
  const sapma = ekler.reduce((t, e) => t + (e.teta - baslangicTeta(p.seviye)) * e.n, 0) / (5 + n);
  return (SEVIYE_OLCEGI[p.seviye] ?? 0) + sapma;
}

/** 1: tam uygun; 0: çok kolay ya da çok zor */
export const seviyeUyumuHesapla = (yet: number, zorluk: number) => Math.max(0, 1 - Math.abs(yet - zorluk - HEDEF_FARK) / 2.5);

/** Sahne zorluğu: kartlarının öğrenilmiş zorluk ortalaması; veri yoksa sahne etiketi */
export function sahneZorlugu(s: { seviye: string; kartlar: { id: string }[] }, i: Pick<Ilerleme, 'elo'>): number {
  const d = s.kartlar.map((k) => i.elo.madde[k.id] ?? i.elo.madde[`ek:${k.id}`]).filter((m) => !!m);
  return d.length ? d.reduce((t, m) => t + m.d, 0) / d.length : baslangicZorluk(s.seviye);
}

/** Örtüşme katsayısı: çok türlü bir dizi, sevilen tek türü taşıyorsa tam uyum sayılır (Jaccard bunu sulandırıyordu) */
const ortusme = (a: Tur[], b: Tur[]) => {
  if (!a.length || !b.length) return 0;
  return a.filter((x) => b.includes(x)).length / Math.min(a.length, b.length);
};

/** Örtük geri bildirimle düzeltilmiş tür uyumu */
function turUyumu(d: Dizi, p: ProfilParca, i: IlerlemeParca): number {
  const temel = ortusme(d.turler, p.sevdigiTurler ?? []);
  const duzeltme = d.turler.reduce((t, x) => t + (i.turDuzeltme?.[x] ?? 0), 0);
  return Math.max(0, temel + duzeltme);
}

export function bolumPuani(b: Bolum, p: ProfilParca, i: IlerlemeParca, simdi: number): Oneri {
  const sahneler = bolumSahneleri(b);
  const d = DIZILER.find((x) => x.id === b.diziId)!;
  const bitenSayi = sahneler.filter((s) => i.biten.includes(s.id)).length;
  const bitti = sahneler.length > 0 && bitenSayi === sahneler.length;
  const devam = bitenSayi > 0 && !bitti ? 1 : 0;

  const kartlar = sahneler.flatMap((s) => s.kartlar);
  const vadeli = kartlar.filter((k) => {
    const h = i.hafiza[k.id];
    return h && h.due <= simdi;
  }).length;
  const vade = kartlar.length ? vadeli / kartlar.length : 0;

  const yet = yetenek(p, i);
  const kalan = sahneler.filter((s) => !i.biten.includes(s.id));
  const uyumlar = (kalan.length ? kalan : sahneler).map((s) => seviyeUyumuHesapla(yet, sahneZorlugu(s, i)));
  const seviyeUyumu = uyumlar.length ? uyumlar.reduce((t, x) => t + x, 0) / uyumlar.length : 0;

  const tur = turUyumu(d, p, i);
  const izledi = (p.izledigiDiziler ?? []).includes(d.id) ? 1 : 0;
  const takip = i.takip.includes(d.id) ? 1 : 0;

  // Seviye katmanı (+6) siradakiler içinde, bütün bölümlere göre eklenir
  const puan = 8 * devam + 2 * vade + 1 * seviyeUyumu + tur + 0.5 * izledi + 0.5 * takip - 20 * (bitti ? 1 : 0);

  const gerekce: Gerekce[] = [];
  if (devam) gerekce.push('devam');
  if (vadeli > 0) gerekce.push('tekrarVakti');
  if (izledi) gerekce.push('izledigin');
  else if (takip) gerekce.push('takip');
  if (tur > 0) gerekce.push('sevdiginTur');
  if (seviyeUyumu >= 0.8) gerekce.push('seviyene');
  return { bolum: b, puan, gerekce, seviyeUyumu, bitti };
}

/** Bütün bölümler, puana göre sıralı (eşitlikte içerikteki sıra korunur) */
export const SEVIYE_KATMANI = 6;
const KATMAN_PAYI = 0.1;

export function siradakiler(p: ProfilParca, i: IlerlemeParca, simdi: number): Oneri[] {
  const ham = TUM_BOLUMLER.map((b, n) => ({ o: bolumPuani(b, p, i, simdi), n }));
  // Bitmemiş bölümler içinde seviyeye en uygun olanlar (en iyi uyumdan en çok 0,1 aşağıda) üst katmana çıkar
  const acik = ham.filter((x) => !x.o.bitti);
  const enIyi = Math.max(0, ...acik.map((x) => x.o.seviyeUyumu));
  for (const x of acik) if (x.o.seviyeUyumu >= enIyi - KATMAN_PAYI) x.o = { ...x.o, puan: x.o.puan + SEVIYE_KATMANI };
  return ham
    .sort((a, b) => b.o.puan - a.o.puan || a.n - b.n)
    .map((x) => x.o);
}

/** Diziler, en yüksek bölüm puanına göre sıralı */
export function diziSirasi(p: ProfilParca, i: IlerlemeParca, simdi: number): Dizi[] {
  const s = siradakiler(p, i, simdi);
  const enIyi = (d: Dizi) => Math.max(...s.filter((o) => o.bolum.diziId === d.id).map((o) => o.puan));
  return [...DIZILER].sort((a, b) => enIyi(b) - enIyi(a));
}

/** Yarıda bırakılan sahne: o dizinin türlerinin ağırlığı 0,05 düşer: iki kez bırakılınca 0,1 (en çok −0,5) */
export function yaridaBirakildi(turDuzeltme: Record<string, number> | undefined, turler: Tur[]): Record<string, number> {
  const yeni = { ...(turDuzeltme ?? {}) };
  for (const t of turler) yeni[t] = Math.max(-0.5, (yeni[t] ?? 0) - 0.05);
  return yeni;
}
