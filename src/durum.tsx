// Uygulamanın ortak durumu: profil, ilerleme, olay kaydı ve bunları değiştiren işlemler.
// Her şey cihazda (AsyncStorage) tutulur; sunucuya hiçbir şey gitmez.
import { createContext, ReactNode, useContext, useEffect, useRef, useState } from 'react';
import { Bolum, bolumSahneleri, DIZILER, sahneninBolumu, TUM_BOLUMLER, type Tur } from './icerik';
import { diziSirasi, siradakiler, yaridaBirakildi, type Oneri } from './oneri';
import {
  bosIlerleme, hepsiniSil, Ilerleme, ilerlemeKaydet, KendiKelime, Olay, olayEkle, OlayTipi, Profil,
  profilKaydet, rastgeleId, simdi, surumKaydet, yazmaHatasiDinle, yukle, type Seviye,
} from './kayit';
import { eloGuncelle } from './ogrenme/elo';
import { ALGO_SURUMU, hatirlama, tekrarla, yeniHafiza } from './ogrenme/fsrs';
import { karistir } from './ogrenme/karistir';
import { notVer } from './ogrenme/not';
import { ICERIK_SURUMU, Kart, Sahne, SAHNELER, TysSoru } from './sahneler';
import { bicim, tr as trMetin, yerel } from './arayuz';
import { bildirimleriSil, izinIste, tekrarHatirlat } from './bildirim';
import { vaktiGelenler } from './tekrar';

/** Cevapla birlikte gelen davranış sinyalleri (zamanlama notu ve kayıt için) */
export type CevapSinyali = {
  sureMs: number; altyazi: boolean; yavas: number; tekrar: number; secilen?: number;
  /** Aynı replik bu oturumda az önce "Ek dinle" olarak soruldu (açıklama gösterildi): ek kanıtı sayılmaz */
  ekSonrasi?: boolean;
  /** "Ek dinle"den önce aynı cümlenin yazısı görüldü: cevap FSRS'e girer, Elo'ya girmez */
  metinGoruldu?: boolean;
};

export type Oge = { sahne: Sahne; kart: Kart };

/** Yayında yalnızca bir insanın kontrol ettiği kartlar sorulur; geliştirmede taslaklar da görünür. */
/**
 * Pilot sürümünde öğretmen onayı bekleyen taslak kartlar da sorulur (kartta "taslak" etiketi görünür).
 * Yayından önce false yapılmalı; o zaman yalnızca dogrulandi: true kartlar sorulur.
 */
export const PILOT_TASLAK = true;
/** Denetçinin şüpheli bulduğu kart pilotta da sorulmaz; insan onayı denetçiden üstündür */
export const sorulabilir = (k: { dogrulandi: boolean; denetim?: string }) => k.dogrulandi || (k.denetim !== 'supheli' && (PILOT_TASLAK || __DEV__));

/** Yalnızca sorulabilir kartı bulur: tekrar, favori ve tekil oturum aynı kapıdan geçer */
export function kartBul(id: string): Oge | undefined {
  for (const sahne of SAHNELER) {
    const kart = sahne.kartlar.find((k) => k.id === id && sorulabilir(k));
    if (kart) return { sahne, kart };
  }
}

type Durum = {
  yuklendi: boolean;
  /** Son kayıt yazması başarısız oldu (ör. cihazda yer yok) */
  kayitHatasi: boolean;
  profil: Profil | null;
  ilerleme: Ilerleme;
  olaylar: Olay[];
  profilAyarla: (p: Profil) => void;
  olay: (tip: OlayTipi, alan?: Partial<Olay>) => void;
  cevapKaydet: (o: Oge, dogru: boolean | null, sinyal: CevapSinyali) => void;
  /** "Ek dinle" kartının cevabı: ayrı zamanlama anahtarı ("ek:{kartId}"), ek becerisine kanıt */
  ekCevapKaydet: (o: Oge, dogru: boolean | null, sinyal: CevapSinyali) => void;
  tysCevapKaydet: (s: Sahne, q: TysSoru, dogru: boolean | null, sinyal: { sureMs: number; secilen?: number; altyazi: boolean }) => void;
  /** dogru: ilk denemede kurdu mu; ilk: ilk kurduğu cümle; deneme: 0 (bakmadan geçti), 1 ya da 2 */
  kurCevapKaydet: (o: Oge, s: { dogru: boolean | null; ilk: string; deneme: number }, sureMs: number) => void;
  sahneBitti: (s: Sahne) => void;
  bolumIzlendi: (b: Bolum) => void;
  takipDegistir: (diziId: string) => void;
  favoriDegistir: (kartId: string) => void;
  kelimeEkle: (tr: string, anlam: string, bolumId?: string) => void;
  kelimeCevapla: (k: KendiKelime, biliyor: boolean) => void;
  diziIste: (ad: string) => void;
  hedefAyarla: (n: number) => void;
  /** Öğrencinin seçtiği hatırlatma saati; null = istemiyor. Saat seçilince bildirim izni sorulur. */
  hatirlatmaAyarla: (h: { saat: number; dakika: number } | null) => void;
  /** Seviye değişikliği (Ben sekmesi ya da öneri kabulü); kaynak olaya yazılır */
  seviyeDegistir: (s: Seviye, kaynak: 'ben' | 'oneri') => void;
  /** Önerilen seviyeyi "Şimdilik kalsın" ile geçti: bir süre tekrar sorulmaz */
  seviyeOneriReddet: () => void;
  /** Dizi ve tür seçimleri (Ben sekmesi) */
  secimleriAyarla: (s: { izledigiDiziler: string[]; sevdigiTurler: Tur[]; hicIzlemedim: boolean }) => void;
  hepsiniSifirla: () => Promise<void>;
};

const Baglam = createContext<Durum | null>(null);

export function useDurum(): Durum {
  const d = useContext(Baglam);
  if (!d) throw new Error('useDurum yalnızca DurumSaglayici içinde kullanılabilir');
  return d;
}

export function DurumSaglayici({ children }: { children: ReactNode }) {
  const [yuklendi, setYuklendi] = useState(false);
  const [kayitHatasi, setKayitHatasi] = useState(false);
  useEffect(() => {
    yazmaHatasiDinle((h) => setKayitHatasi(h !== null));
    return () => yazmaHatasiDinle(null);
  }, []);
  const [profil, setProfil] = useState<Profil | null>(null);
  const [ilerleme, setIlerleme] = useState<Ilerleme>(bosIlerleme);
  const [olaylar, setOlaylar] = useState<Olay[]>([]);
  // Art arda gelen güncellemeler birbirini ezmesin diye son değerler burada (yalnızca işleyicilerde yazılır)
  const ilerlemeRef = useRef<Ilerleme>(bosIlerleme());
  const olaylarRef = useRef<Olay[]>([]);
  const profilRef = useRef<Profil | null>(null);

  useEffect(() => {
    yukle().then(({ profil: p, ilerleme: i, olaylar: o }) => {
      profilRef.current = p;
      ilerlemeRef.current = i;
      olaylarRef.current = o;
      setProfil(p);
      setIlerleme(i);
      setOlaylar(o);
      setYuklendi(true);
      surumKaydet();
    }).catch(() => {
      // Kayıt okunamadı: uygulama boş durumla açılır (açılış ekranında kalmaz)
      setYuklendi(true);
    });
  }, []);

  const olay = (tip: OlayTipi, alan: Partial<Olay> = {}, ogrenciId = profilRef.current?.ogrenciId) => {
    if (!ogrenciId) return;
    const yeni: Olay = { ...alan, id: rastgeleId(), ogrenciId, zaman: simdi(), tip };
    const atilan = olayEkle(yeni);
    olaylarRef.current = [...olaylarRef.current.slice(atilan), yeni];
    setOlaylar(olaylarRef.current);
  };

  const oturumNo = () => olaylarRef.current.filter((o) => o.tip === 'sahne_ac').length;

  // Ortak cevap işleyicisi: kayıt (güncellemeden önceki tahminlerle), FSRS ve gerekiyorsa Elo
  const cevapIsle = (o: Oge, dogru: boolean | null, sg: CevapSinyali, kanit: 'anlam' | 'ek' | 'ek_dinle') => {
    const anahtar = kanit === 'ek_dinle' ? `ek:${o.kart.id}` : o.kart.id;
    const zaman = simdi();
    const i0 = ilerlemeRef.current;
    const not = notVer({ dogru, altyazi: sg.altyazi, yavas: sg.yavas > 0, tekrar: sg.tekrar });
    const ekKaniti = kanit !== 'anlam' && !!o.kart.ek && dogru !== null && !sg.metinGoruldu;
    const elo = ekKaniti
      ? eloGuncelle(i0.elo, {
          ek: o.kart.ek!.ad, madde: anahtar, dogru: dogru === true,
          ogrenciSeviye: profilRef.current?.seviye ?? 'A2', maddeSeviye: o.sahne.seviye,
        })
      : undefined;
    olay(kanit === 'ek_dinle' ? 'ek_cevap' : dogru === null ? 'emin_degilim' : 'cevap', {
      sahneId: o.sahne.id, kartId: o.kart.id, dogru: dogru ?? undefined, sureMs: sg.sureMs, altyaziAcikti: sg.altyazi,
      ek: o.kart.ek?.ad, secilen: sg.secilen, kanit, ekSonrasi: sg.ekSonrasi || undefined, metinGoruldu: sg.metinGoruldu || undefined,
      kcIds: [...(o.kart.ek ? [`ek:${o.kart.ek.ad}`] : []), ...Object.keys(o.kart.kelimeler ?? {}).map((k) => `kelime:${k}`)],
      icerikSurumu: ICERIK_SURUMU, algoSurumu: ALGO_SURUMU, oturumNo: oturumNo(),
      tekrarSayisi: sg.tekrar, yavasSayisi: sg.yavas, fsrsTahmin: hatirlama(i0.hafiza[anahtar], zaman),
      eloTahmin: elo?.onceTahmin, not,
    });
    guncelle((i) => {
      const replikler = i.karakterler[o.kart.konusan] ?? [];
      return {
        ...i,
        hafiza: { ...i.hafiza, [anahtar]: tekrarla(i.hafiza[anahtar], not, zaman) },
        elo: elo ? elo.durum : i.elo,
        karakterler: kanit !== 'ek_dinle' && dogru && !replikler.includes(o.kart.id)
          ? { ...i.karakterler, [o.kart.konusan]: [...replikler, o.kart.id] }
          : i.karakterler,
      };
    });
  };

  // Tekrar hatırlatması: hafıza ya da dil değişince sıradaki tekrar zamanına tek bir yerel bildirim kurulur.
  // Vakti gelmiş tekrar varsa ertesi gün (20 saat sonra) hatırlatılır; gece saatleri sabaha kayar.
  const hatirlatmaKur = (p: Profil | null, hafiza: Ilerleme['hafiza']) => {
    if (!p) return;
    // "Hatırlatma istemiyorum": hiçbir bildirim kurulmaz, eskisi silinir
    if (p.hatirlatma === null) { bildirimleriSil(); return; }
    const zaman = simdi();
    const dueler = Object.values(hafiza).map((h) => h.due);
    const en = dueler.length ? Math.min(...dueler) : null;
    const hedef = en === null ? null : en <= zaman ? zaman + 20 * 3600_000 : en;
    const metin = p.arayuzDili === 'turkce' ? bicim(trMetin('bildirimTekrar')) : bicim(yerel('bildirimTekrar', p.dil), undefined, p.dil);
    tekrarHatirlat(hedef, metin, zaman, p.hatirlatma ?? undefined);
  };
  useEffect(() => {
    if (yuklendi) hatirlatmaKur(profil, ilerleme.hafiza);
  }, [yuklendi, profil, ilerleme.hafiza]);

  const guncelle = (f: (i: Ilerleme) => Ilerleme) => {
    const yeni = f(ilerlemeRef.current);
    ilerlemeRef.current = yeni;
    setIlerleme(yeni);
    ilerlemeKaydet(yeni);
  };

  const ac = (liste: string[], id: string) => (liste.includes(id) ? liste : [...liste, id]);
  const degistir = (liste: string[], id: string) => (liste.includes(id) ? liste.filter((x) => x !== id) : [...liste, id]);

  const deger: Durum = {
    yuklendi,
    kayitHatasi,
    profil,
    ilerleme,
    olaylar,
    profilAyarla: (p) => {
      const ilk = !profilRef.current;
      profilRef.current = p;
      setProfil(p);
      profilKaydet(p);
      if (ilk) {
        olay('kayit', {
          deger: `${p.dil}|${p.seviye}|oneri:${p.onerilenSeviye ?? '-'}|izledi:${(p.izledigiDiziler ?? []).join(',') || (p.hicIzlemedim ? 'hic' : '-')}|tur:${(p.sevdigiTurler ?? []).join(',') || '-'}|arastirma:${p.arastirmaOnayi}`,
        }, p.ogrenciId);
        // İzlediği diziler takipte; hiç yoksa seçimlerine en uygun dizi (boş ekran olmasın)
        guncelle((i) => ({
          ...i,
          takip: i.takip.length ? i.takip : p.izledigiDiziler?.length ? [...p.izledigiDiziler] : [diziSirasi(p, i, simdi())[0]?.id ?? DIZILER[0].id],
        }));
      }
    },
    hatirlatmaAyarla: (h) => {
      const p = profilRef.current;
      if (!p) return;
      const yeni = { ...p, hatirlatma: h };
      profilRef.current = yeni;
      setProfil(yeni);
      profilKaydet(yeni);
      olay('hatirlatma', { deger: h ? `${String(h.saat).padStart(2, '0')}:${String(h.dakika).padStart(2, '0')}` : 'yok' });
      if (h) izinIste().then((izin) => {
        olay('bildirim_izin', { deger: izin ? 'evet' : 'hayir' });
        if (izin) hatirlatmaKur(profilRef.current, ilerlemeRef.current.hafiza);
      });
      else bildirimleriSil();
    },
    seviyeDegistir: (sv, kaynak) => {
      const p = profilRef.current;
      if (!p || p.seviye === sv) return;
      const yeni = { ...p, seviye: sv };
      profilRef.current = yeni;
      setProfil(yeni);
      profilKaydet(yeni);
      olay('profil_degisti', { deger: `seviye:${p.seviye}>${sv}|${kaynak}` });
    },
    seviyeOneriReddet: () => {
      olay('seviye_oneri', { deger: 'reddedildi' });
      guncelle((i) => ({ ...i, seviyeOneriReddi: simdi() }));
    },
    secimleriAyarla: (sc) => {
      const p = profilRef.current;
      if (!p) return;
      const yeni = { ...p, ...sc };
      profilRef.current = yeni;
      setProfil(yeni);
      profilKaydet(yeni);
      olay('profil_degisti', { deger: `izledi:${sc.izledigiDiziler.join(',') || (sc.hicIzlemedim ? 'hic' : '-')}|tur:${sc.sevdigiTurler.join(',') || '-'}` });
    },
    olay: (tip, alan) => {
      olay(tip, alan);
      // Örtük geri bildirim: yarıda bırakılan sahnenin dizisinin türleri biraz geri düşer
      if (tip === 'erken_cikis' && alan?.sahneId) {
        const b = sahneninBolumu(alan.sahneId);
        const d = b && DIZILER.find((x) => x.id === b.diziId);
        if (d) guncelle((i) => ({ ...i, turDuzeltme: yaridaBirakildi(i.turDuzeltme, d.turler) }));
      }
    },
    cevapKaydet: (o, dogru, sg) => cevapIsle(o, dogru, sg, o.kart.kanit === 'ek' && !sg.ekSonrasi ? 'ek' : 'anlam'),
    ekCevapKaydet: (o, dogru, sg) => cevapIsle(o, dogru, sg, 'ek_dinle'),
    tysCevapKaydet: (s, q, dogru, sg) => {
      olay('tys_cevap', { sahneId: s.id, kartId: q.id, dogru: dogru ?? undefined, sureMs: sg.sureMs, secilen: sg.secilen, altyaziAcikti: sg.altyazi });
      guncelle((i) => ({ ...i, tysCevaplari: { ...i.tysCevaplari, [q.id]: dogru === true } }));
    },
    // Üretim görevi: yalnızca olay kaydı. FSRS, Elo ve "anlaşılan cümle" değişmez (yeni görevin zorluğu ölçülmedi)
    kurCevapKaydet: (o, s, sureMs) => olay('kur_cevap', {
      sahneId: o.sahne.id, kartId: o.kart.id, dogru: s.dogru ?? undefined, sureMs, deger: `${s.deneme}|${s.ilk}`,
      icerikSurumu: ICERIK_SURUMU, oturumNo: oturumNo(),
    }),
    sahneBitti: (s) => {
      olay('sahne_bitti', { sahneId: s.id });
      // Bildirim izni artık açılışta ya da sahne sonunda kendiliğinden sorulmaz:
      // öğrenci sonuç ekranında saatini seçince (hatirlatmaAyarla) sorulur
      guncelle((i) => {
        const karakterler = { ...i.karakterler };
        for (const k of s.kartlar) karakterler[k.konusan] ??= [];
        return { ...i, biten: ac(i.biten, s.id), karakterler };
      });
    },
    bolumIzlendi: (b) => {
      olay('bolum_izlendi', { deger: b.id });
      guncelle((i) => ({ ...i, izlenen: ac(i.izlenen, b.id), takip: ac(i.takip, b.diziId) }));
    },
    takipDegistir: (diziId) => {
      olay('takip', { deger: diziId });
      guncelle((i) => ({ ...i, takip: degistir(i.takip, diziId) }));
    },
    favoriDegistir: (kartId) => {
      olay('favori', { kartId });
      guncelle((i) => ({ ...i, favoriler: degistir(i.favoriler, kartId) }));
    },
    kelimeEkle: (tr, anlam, bolumId) => {
      const k: KendiKelime = { id: rastgeleId(), tr: tr.trim(), anlam: anlam.trim(), bolumId, zaman: simdi() };
      if (!k.tr) return;
      olay('kelime_ekle', { deger: k.tr });
      guncelle((i) => ({
        ...i,
        kendiKelimeleri: [...i.kendiKelimeleri, k],
        // İlk tekrar hemen bugün
        hafiza: { ...i.hafiza, [`kelime:${k.id}`]: yeniHafiza(k.zaman) },
      }));
    },
    kelimeCevapla: (k, biliyor) => {
      olay('kelime_tekrar', { deger: k.tr, dogru: biliyor });
      // Kendi kelimesi öz değerlendirme: biliyorum → Good, göster → Again
      guncelle((i) => ({ ...i, hafiza: { ...i.hafiza, [`kelime:${k.id}`]: tekrarla(i.hafiza[`kelime:${k.id}`], biliyor ? 'good' : 'again', simdi()) } }));
    },
    diziIste: (ad) => {
      const temiz = ad.trim();
      if (!temiz) return;
      olay('dizi_iste', { deger: temiz });
      guncelle((i) => ({ ...i, istekler: [...i.istekler, { ad: temiz, zaman: simdi() }] }));
    },
    hedefAyarla: (n) => guncelle((i) => ({ ...i, haftalikHedef: n })),
    hepsiniSifirla: async () => {
      await bildirimleriSil();
      await hepsiniSil();
      profilRef.current = null;
      ilerlemeRef.current = bosIlerleme();
      olaylarRef.current = [];
      setProfil(null);
      setIlerleme(ilerlemeRef.current);
      setOlaylar([]);
    },
  };

  return <Baglam.Provider value={deger}>{children}</Baglam.Provider>;
}

/** Tekrar öğesi: anlam kartı ya da aynı kartın "Ek dinle" biçimi */
export type TekrarOgesi = Oge & { ekDinle: boolean };

/** Bugün tazelenecek kartlar (kelimeler hariç), ekler art arda gelmeyecek biçimde karıştırılmış */
export function tazelenecekKartlar(i: Ilerleme, simdiMs = simdi()): TekrarOgesi[] {
  const ogeler = vaktiGelenler(i.hafiza, simdiMs)
    .filter((id) => !id.startsWith('kelime:'))
    .map((id): TekrarOgesi | undefined => {
      const ek = id.startsWith('ek:');
      const o = kartBul(ek ? id.slice(3) : id);
      return o && (!ek || o.kart.ekDinle) ? { ...o, ekDinle: ek } : undefined;
    })
    .filter((o): o is TekrarOgesi => !!o && sorulabilir(o.kart));
  return karistir(ogeler, (o) => o.kart.ek?.ad);
}

/** Bugün tekrar edilecek kendi kelimeleri */
export function tazelenecekKelimeler(i: Ilerleme, simdiMs = simdi()): KendiKelime[] {
  const idler = new Set(vaktiGelenler(i.hafiza, simdiMs).filter((id) => id.startsWith('kelime:')).map((id) => id.slice(7)));
  return i.kendiKelimeleri.filter((k) => idler.has(k.id));
}

const BOS_PROFIL = { seviye: 'A2' as const, izledigiDiziler: [], sevdigiTurler: [] };

/** Sırada ne var: kurala dayalı öneri (devam, tekrar vakti, seviye uyumu, tür, izlenen dizi); gerekçesiyle */
export function siradakiOneri(i: Ilerleme, p?: Profil | null, simdiMs = simdi()): Oneri {
  return siradakiler(p ?? BOS_PROFIL, i, simdiMs)[0] ?? { bolum: TUM_BOLUMLER[0], puan: 0, gerekce: [] };
}

export const siradakiBolum = (i: Ilerleme, p?: Profil | null): Bolum => siradakiOneri(i, p).bolum;

export const bolumBitti = (i: Ilerleme, b: Bolum) => bolumSahneleri(b).every((s) => i.biten.includes(s.id));

/** Bütün içerik bitti mi (öğrenciye dürüstçe söylenir; uyarısız baştan açılmaz) */
export const hepsiBitti = (i: Ilerleme) => TUM_BOLUMLER.every((b) => bolumBitti(i, b));

/** Bölümün kartlarından kaçı en az bir kez doğru anlaşıldı (ham sayı, yüzde değil) */
export function bolumAnlasilan(i: Ilerleme, b: Bolum): { n: number; toplam: number } {
  const anlasilan = new Set(Object.values(i.karakterler).flat());
  const kartlar = bolumSahneleri(b).flatMap((s) => s.kartlar.filter(sorulabilir));
  return { n: kartlar.filter((k) => anlasilan.has(k.id)).length, toplam: kartlar.length };
}
