// Cihazda tutulan profil, ilerleme ve yalnızca eklenen olay kaydı.
// Sunucuya hiçbir şey gönderilmez (etik kurul onayına kadar).
import AsyncStorage from '@react-native-async-storage/async-storage';
import { anlasilanKartlar } from './olcum';
import type { Dil } from './diller';
import type { Tur } from './icerik';
import type { Kutu } from './tekrar';
import { bosElo, type EloDurum } from './ogrenme/elo';
import { asama, leitnerdenGoc, type Hafiza } from './ogrenme/fsrs';

export type Profil = {
  ogrenciId: string;
  dil: Dil;
  seviye: Seviye;
  /** Eski sürüm: "{yer} bir sahne izleyeceğim." (artık yazılmaz, yalnızca eski kayıtlarda) */
  planYeri?: string;
  /** Kurulumda "izlediğim diziler" (dizi id) */
  izledigiDiziler?: string[];
  /** "Hiç Türk dizisi izlemedim" */
  hicIzlemedim?: boolean;
  /** Sevdiği türler (içeriği olmayanlar da: talep verisi) */
  sevdigiTurler?: Tur[];
  /** Öğrencinin kendi seçtiği hatırlatma saati; null = hatırlatma istemiyor; undefined = henüz sorulmadı */
  hatirlatma?: { saat: number; dakika: number } | null;
  /** Kurulumdaki dinleme denemesinin önerdiği seviye (rapor için) */
  onerilenSeviye?: Seviye;
  yas18: true;
  kvkkOnayi: true;
  arastirmaOnayi: boolean;
  kayitZamani: number;
  /** Arayüz metinleri: öğrencinin dili (varsayılan) ya da Türkçe */
  arayuzDili?: 'yerel' | 'turkce';
  /** Öğretmenin verdiği sınıf kodu (isteğe bağlı; yalnızca öğretmen raporunda) */
  sinifKodu?: string;
};

export type Seviye = 'A1' | 'A2' | 'B1' | 'B2';

export type Ilerleme = {
  /** Biten sahne id'leri */
  biten: string[];
  /** Eski Leitner kutuları: v4'ten sonra güncellenmez, geri dönüş için bir sürüm boyunca saklanır */
  kutular: Record<string, Kutu>;
  /** Tekrar zamanlaması (FSRS). Anahtar: kart id, "ek:{kartId}" ya da "kelime:{id}" */
  hafiza: Record<string, Hafiza>;
  /** Ek başına Elo (yalnızca içeride; ekranda gösterilmez) */
  elo: EloDurum;
  /** Açılan karakter id → doğru anlaşılan replik id'leri */
  karakterler: Record<string, string[]>;
  haftalikHedef: number;
  /** Takip edilen dizi id'leri */
  takip: string[];
  /** "Bölümü izledim" denen bölüm id'leri */
  izlenen: string[];
  /** Favori kart id'leri (yalnızca cihazda) */
  favoriler: string[];
  /** Öğrencinin kendi eklediği kelimeler; tekrar anahtarı "kelime:{id}" */
  kendiKelimeleri: KendiKelime[];
  /** Sınav tipi soruların son cevabı (doğru mu); FSRS'ye girmez */
  tysCevaplari?: Record<string, boolean>;
  /** "Dizi iste" kutusuna yazılanlar (şimdilik yalnızca cihazda) */
  istekler: { ad: string; zaman: number }[];
  /** Tür → örtük ağırlık düzeltmesi (yarıda bırakılan sahneler düşürür) */
  turDuzeltme?: Record<string, number>;
  /** Seviye önerisi reddedildiyse ne zaman (tekrar sormadan önce bekler) */
  seviyeOneriReddi?: number;
};

export type KendiKelime = { id: string; tr: string; anlam: string; bolumId?: string; zaman: number };

export type OlayTipi =
  | 'kayit' | 'sahne_ac' | 'sahne_izle' | 'sahne_izle_bitti' | 'sahne_bitti'
  | 'bolum_izlendi' | 'favori' | 'dizi_iste' | 'kelime_ekle' | 'takip' | 'kelime_tekrar'
  | 'tekrar' | 'yavas' | 'altyazi' | 'cevap' | 'emin_degilim' | 'kelime' | 'turkce_goster' | 'hata_bildir'
  | 'ek_cevap' | 'erken_cikis' | 'oturum_birakti' | 'anket'
  | 'oturum_arkada' | 'oturum_dondu' | 'oturum_bitti'
  | 'bildirim_izin'
  | 'kelime_ekle'
  | 'golgeleme'
  | 'tys_cevap'
  | 'kur_cevap'
  | 'ogretmen_rapor'
  | 'profil_degisti'
  | 'seviye_oneri'
  | 'hatirlatma';

export type Olay = {
  id: string;
  ogrenciId: string;
  zaman: number;
  tip: OlayTipi;
  sahneId?: string;
  kartId?: string;
  dogru?: boolean;
  /** Kart açılışından cevaba kadar geçen süre */
  sureMs?: number;
  altyaziAcikti?: boolean;
  ek?: string;
  deger?: string;
  /** Seçilen şıkkın asıl sırası (0 = doğru şık); "Emin değilim"de yok */
  secilen?: number;
  /** Bu cevabın ilgili olduğu bilgi bileşenleri: "ek:{ad}", "kelime:{tr}" */
  kcIds?: string[];
  /** Kartın kanıt türü: anlam kartı, minimal çift ya da "Ek dinle" */
  kanit?: 'anlam' | 'ek' | 'ek_dinle';
  /** Aynı replik az önce "Ek dinle" olarak soruldu: bu anlam cevabı ek kanıtı sayılmadı */
  ekSonrasi?: boolean;
  /** "Ek dinle"den önce cümlenin yazısı görüldü (A2): dinleme kanıtı sayılmadı, Elo'ya girmedi */
  metinGoruldu?: boolean;
  icerikSurumu?: string;
  algoSurumu?: string;
  /** Kaçıncı oturum (sahne_ac sayısı) */
  oturumNo?: number;
  oturumId?: string;
  tekrarSayisi?: number;
  yavasSayisi?: number;
  /** Güncellemeden önceki tahminler: FSRS hatırlama olasılığı ve Elo doğru olasılığı */
  fsrsTahmin?: number;
  eloTahmin?: number;
  /** Zamanlayıcıya giden not */
  not?: 'again' | 'hard' | 'good';
};

const PROFIL = 'sahne-profil-v2';
const ILERLEME = 'sahne-ilerleme-v2';
/** v2: tek dizi (artık yalnızca göç için okunur) */
const OLAYLAR = 'sahne-olaylar-v2';
/** v3: parçalı günlük. Meta {ilk, son}; parça anahtarı OLAY_PARCA + numara */
const OLAY_META = 'sahne-olaylar-v3-meta';
const OLAY_PARCA = 'sahne-olaylar-v3-';
/** Parça başına olay; her yeni olayda yalnızca son parça yazılır */
export const PARCA_BOYUTU = 200;
/** En çok bu kadar parça tutulur (≈ 20.000 olay); aşılırsa en eski parça silinir */
export const EN_COK_PARCA = 100;

/** Kayıt şeması sürümü. Yeni alan eklenince artırılır; eski kayıtlar yukle() içinde göç ettirilir. */
export const SURUM = 4;
const SURUM_ANAHTARI = 'sahne-surum';

export const bosIlerleme = (): Ilerleme => ({
  biten: [], kutular: {}, hafiza: {}, elo: bosElo(), karakterler: {}, haftalikHedef: 3,
  takip: [], izlenen: [], favoriler: [], kendiKelimeleri: [], istekler: [],
});

/** Eski (v2) ilerleme kaydını bugünkü şemaya taşır: eksik alanlar boş başlar, mevcut veri korunur. */
export function ilerlemeGoc(eski: Partial<Ilerleme> | null): Ilerleme {
  const i = { ...bosIlerleme(), ...(eski ?? {}) };
  // v3 → v4: Leitner kutuları FSRS'ye taşınır; tarihler korunur, kutular dokunulmadan saklanır
  if (eski && !eski.hafiza && eski.kutular) {
    i.hafiza = Object.fromEntries(Object.entries(eski.kutular).map(([id, k]) => [id, leitnerdenGoc(k)]));
  }
  return i;
}

/** Eski profil kaydını bugünkü şemaya taşır: yeni alanlar boş başlar, eski plan metni korunur */
export function profilGoc(p: Profil | null): Profil | null {
  if (!p) return null;
  return {
    ...p,
    izledigiDiziler: p.izledigiDiziler ?? [],
    hicIzlemedim: p.hicIzlemedim ?? false,
    sevdigiTurler: p.sevdigiTurler ?? [],
  };
}

/** Olayları sabit boyutlu parçalara böler (son parça eksik olabilir) */
export function parcala<T>(liste: T[], boyut = PARCA_BOYUTU): T[][] {
  const p: T[][] = [];
  for (let i = 0; i < liste.length; i += boyut) p.push(liste.slice(i, i + boyut));
  return p.length ? p : [[]];
}

export const rastgeleId = () =>
  Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);

// Parçalı günlüğün bellekteki durumu (yalnızca bu modül yazar)
let meta = { ilk: 0, son: 0 };
let sonParca: Olay[] = [];

/** Bozuk bir kayıt uygulamayı açılmaz yapmasın: okunamayan değer yok sayılır */
function guvenliParse<T>(deger: string | null | undefined, yedek: T): T {
  if (!deger) return yedek;
  try {
    return JSON.parse(deger) as T;
  } catch {
    return yedek;
  }
}

async function olaylariYukle(): Promise<Olay[]> {
  const m = await AsyncStorage.getItem(OLAY_META);
  if (!m) {
    // v2 → v3: tek dizi parçalara bölünür, eski anahtar silinir
    const eski = await AsyncStorage.getItem(OLAYLAR);
    const olaylar: Olay[] = guvenliParse<Olay[]>(eski, []);
    const parcalar = parcala(olaylar);
    meta = { ilk: 0, son: parcalar.length - 1 };
    sonParca = parcalar[parcalar.length - 1];
    await AsyncStorage.multiSet([
      ...parcalar.map((p, n): [string, string] => [OLAY_PARCA + n, JSON.stringify(p)]),
      [OLAY_META, JSON.stringify(meta)],
    ]);
    if (eski) await AsyncStorage.removeItem(OLAYLAR);
    return olaylar;
  }
  meta = guvenliParse(m, { ilk: 0, son: 0 });
  const anahtarlar = Array.from({ length: meta.son - meta.ilk + 1 }, (_, i) => OLAY_PARCA + (meta.ilk + i));
  const parcalar = (await AsyncStorage.multiGet(anahtarlar)).map(([, v]) => {
    const p = guvenliParse<Olay[]>(v, []);
    return Array.isArray(p) ? p : [];
  });
  sonParca = parcalar[parcalar.length - 1] ?? [];
  return parcalar.flat();
}

export async function yukle(): Promise<{ profil: Profil | null; ilerleme: Ilerleme; olaylar: Olay[] }> {
  const [p, i] = await Promise.all([AsyncStorage.getItem(PROFIL), AsyncStorage.getItem(ILERLEME)]);
  return {
    profil: profilGoc(guvenliParse<Profil | null>(p, null)),
    ilerleme: ilerlemeGoc(guvenliParse(i, null)),
    olaylar: await olaylariYukle(),
  };
}

// Bütün yazmalar sırayla tek zincirden geçer: silme, kuyruktaki eski bir yazmanın veriyi geri getirmesine izin vermez
let zincir: Promise<unknown> = Promise.resolve();
// Yazma hatası yutulmaz: son hata tutulur ve dinleyiciye bildirilir (ör. cihazda yer kalmadı)
let yazmaHatasiDinleyici: ((hata: string | null) => void) | null = null;
export const yazmaHatasiDinle = (f: ((hata: string | null) => void) | null) => {
  yazmaHatasiDinleyici = f;
};
const sirala = (is: () => Promise<unknown>) => {
  zincir = zincir.then(async () => {
    try {
      await is();
      yazmaHatasiDinleyici?.(null);
    } catch (e) {
      yazmaHatasiDinleyici?.(String(e));
    }
  });
  return zincir;
};

/** Bu cihazdaki tüm Sahne kayıtlarını siler (geri alınamaz). Bekleyen yazmalar bittikten sonra çalışır. */
export async function hepsiniSil() {
  meta = { ilk: 0, son: 0 };
  sonParca = [];
  await sirala(async () => {
    const hepsi = await AsyncStorage.getAllKeys();
    await AsyncStorage.multiRemove([PROFIL, ILERLEME, OLAYLAR, OLAY_META, SURUM_ANAHTARI, 'sahne.hatalar', ...hepsi.filter((k) => k.startsWith(OLAY_PARCA))]);
  });
}

export const surumKaydet = () => sirala(() => AsyncStorage.setItem(SURUM_ANAHTARI, String(SURUM)));

export const profilKaydet = (p: Profil) => sirala(() => AsyncStorage.setItem(PROFIL, JSON.stringify(p)));
export const ilerlemeKaydet = (i: Ilerleme) => sirala(() => AsyncStorage.setItem(ILERLEME, JSON.stringify(i)));
/**
 * Yeni olayı günlüğe ekler: yalnızca son parça (≤ PARCA_BOYUTU olay) ve meta yazılır.
 * Sınır aşılırsa en eski parça silinir; dönen sayı bellekten de atılması gereken olay sayısıdır.
 */
export function olayEkle(yeni: Olay): number {
  let atilan = 0;
  const yazilacak: [string, string][] = [];
  const silinecek: string[] = [];
  if (sonParca.length >= PARCA_BOYUTU) {
    meta = { ...meta, son: meta.son + 1 };
    sonParca = [];
  }
  sonParca = [...sonParca, yeni];
  if (meta.son - meta.ilk + 1 > EN_COK_PARCA) {
    silinecek.push(OLAY_PARCA + meta.ilk);
    meta = { ...meta, ilk: meta.ilk + 1 };
    atilan = PARCA_BOYUTU;
  }
  yazilacak.push([OLAY_PARCA + meta.son, JSON.stringify(sonParca)], [OLAY_META, JSON.stringify(meta)]);
  sirala(async () => {
    await AsyncStorage.multiSet(yazilacak);
    if (silinecek.length) await AsyncStorage.multiRemove(silinecek);
  });
  return atilan;
}

/** Pazartesi 00:00'dan bu yana */
export function haftaBasi(simdi = new Date()): number {
  const d = new Date(simdi);
  d.setHours(0, 0, 0, 0);
  const gun = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - gun);
  return d.getTime();
}

export type HaftaOzeti = { sahne: number; anlasilan: number; cevap: number; ekler: Record<string, number> };

export function haftaOzeti(olaylar: Olay[]): HaftaOzeti {
  const bas = haftaBasi();
  const oz: HaftaOzeti = { sahne: 0, anlasilan: 0, cevap: 0, ekler: {} };
  for (const o of olaylar) {
    if (o.zaman < bas) continue;
    if (o.tip === 'sahne_bitti') oz.sahne++;
    if (o.tip === 'cevap' || o.tip === 'emin_degilim') oz.cevap++;
    if (o.tip === 'cevap' && o.dogru && o.ek) oz.ekler[o.ek] = (oz.ekler[o.ek] ?? 0) + 1;
  }
  // "Anlaşılan cümle" tanımı tek yerde (src/olcum.ts): bu hafta doğru anlaşılan farklı cümle
  oz.anlasilan = anlasilanKartlar(olaylar.filter((o) => o.zaman >= bas)).size;
  return oz;
}

/** Şu anki zaman (ms). Yalnızca olay işleyicilerinde ve efektlerde kullan. */
export const simdi = () => Date.now();

export type Yetkinlik = {
  /** Altyazı hiç açılmadan doğru anlaşılan farklı cümle sayısı */
  altyazisiz: number;
  /** Leitner kutularının dağılımı: 1 = yeni/yanlış, 2–3 = öğreniliyor, 4 = oturdu */
  yeni: number;
  ogreniliyor: number;
  oturdu: number;
};

export function yetkinlik(olaylar: Olay[], hafiza: Ilerleme['hafiza']): Yetkinlik {
  const altyazisiz = new Set<string>();
  for (const o of olaylar) if (o.tip === 'cevap' && o.dogru && !o.altyaziAcikti && o.kartId) altyazisiz.add(o.kartId);
  const oz: Yetkinlik = { altyazisiz: altyazisiz.size, yeni: 0, ogreniliyor: 0, oturdu: 0 };
  // Kendi kelimeleri ayrı izde (kelimeSayilari); burada yalnızca sahne kartları
  for (const [id, h] of Object.entries(hafiza)) if (!id.startsWith('kelime:')) oz[asama(h)]++;
  return oz;
}

export type EkSayisi = { ek: string; deneme: number; dogru: number };

/** Ek başına ham sayılar; yalnızca geçerli kanıttan ("Ek dinle" ve minimal çift kartları). Yüzde gösterilmez. */
export function ekSayilari(olaylar: Olay[]): EkSayisi[] {
  const m = new Map<string, EkSayisi>();
  for (const o of olaylar) {
    if (!o.ek || (o.tip !== 'cevap' && o.tip !== 'ek_cevap') || (o.kanit !== 'ek' && o.kanit !== 'ek_dinle') || o.metinGoruldu) continue;
    const s = m.get(o.ek) ?? { ek: o.ek, deneme: 0, dogru: 0 };
    s.deneme++;
    if (o.dogru) s.dogru++;
    m.set(o.ek, s);
  }
  return [...m.values()].sort((a, b) => b.deneme - a.deneme);
}

/** Kendi kelimelerinin ayrı izi */
export function kelimeSayilari(hafiza: Ilerleme['hafiza']): Record<'yeni' | 'ogreniliyor' | 'oturdu', number> {
  const oz = { yeni: 0, ogreniliyor: 0, oturdu: 0 };
  for (const [id, h] of Object.entries(hafiza)) if (id.startsWith('kelime:')) oz[asama(h)]++;
  return oz;
}
