// Oturum: bir bölümün sahneleri hikâye sırasıyla, dikey sayfalar halinde. Sonlu; sonuç sayfasıyla biter.
// Tek oynatıcı üstte sabit durur (yatayda solda); alttaki soru sayfaları kayar.
// Bir sonraki sayfaya geçiş, cevap verildikten (ya da "Emin değilim"den) sonra açılır.
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo, Alert, AppState, FlatList, NativeScrollEvent, NativeSyntheticEvent, Pressable, ScrollView, Share, StyleSheet, useWindowDimensions, View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Altyazi, { sozlukte } from '@/bilesenler/Altyazi';
import { sagdanSola, siklar, turkceSiklar, yardim } from '@/diller';
import { kartBul, siradakiBolum, sorulabilir, tazelenecekKartlar, useDurum } from '@/durum';
import type { Oge } from '@/durum';
import { bolum as bolumBul, bolumSahneleri, youtubeBaglantisi } from '@/icerik';
import { rastgeleId, simdi } from '@/kayit';
import Oynatici from '@/oynatici/Oynatici';
import { aralik, karakter, karakterAdi, Kart, Sahne, SAHNELER, TysSoru, videoKimligi } from '@/sahneler';
import {
  BOSLUK, Cip, Dugme, KOSE, ParcaliCubuk, satirYonu, Simge, titret, useRenk, YuvarlakDugme, Yazi,
} from '@/tasarim';
import CumleKur, { type KurDurumu, type KurSonucu } from '@/bilesenler/CumleKur';
import { kurKarti } from '@/cumle-kur';
import Golgeleme from '@/bilesenler/Golgeleme';
import { sahneKartlari } from '@/oturum-kur';
import SaatSecici from '@/bilesenler/SaatSecici';
import { oturumGecisi, oturumSonucu, type OturumDurumu } from '@/olcum';
import { seviyeAyari } from '@/seviye';
import type { MetinAnahtari } from '@/arayuz';
import { bolumEtiketi, useYerel } from '@/yerel';

type Sayfa =
  | { tur: 'izle'; sahne: Sahne; sahneNo: number; sahneSayisi: number }
  | { tur: 'kart'; sahne: Sahne; oge: Oge; kartNo: number; kartSayisi: number; ekDinle: boolean }
  | { tur: 'tys'; sahne: Sahne; soru: TysSoru; kartNo: number; kartSayisi: number }
  | { tur: 'kur'; sahne: Sahne; oge: Oge; kartNo: number; kartSayisi: number }
  | { tur: 'sonuc' };

type Cevap = { secilen: number | null; dogru: boolean | null };

// Karta göre sabit ama karışık şık sırası (doğru şık her zaman ilk sırada saklanır)
function sira(id: string): number[] {
  const h = [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  return [[0, 1, 2], [1, 0, 2], [1, 2, 0], [2, 0, 1], [0, 2, 1], [2, 1, 0]][h % 6];
}

// 4 şık için karta göre sabit sıra (doğru şık her zaman 0 olarak saklanır)
function sira4(id: string): number[] {
  const h = [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 11);
  const d = [0, 1, 2, 3];
  for (let i = 3; i > 0; i--) {
    const j = (h >>> (i * 3)) % (i + 1);
    [d[i], d[j]] = [d[j], d[i]];
  }
  return d;
}

function sayfalariKur(tur: string, id: string | undefined, ilerleme: ReturnType<typeof useDurum>['ilerleme'], profil: ReturnType<typeof useDurum>['profil']): Sayfa[] {
  const ayar = seviyeAyari(profil?.seviye);
  const sayfalar: Sayfa[] = [];
  if (tur === 'tekrar') {
    const tek = id ? kartBul(id) : undefined;
    const ogeler = (id ? (tek ? [{ ...tek, ekDinle: false }] : []) : tazelenecekKartlar(ilerleme)).slice(0, 8);
    ogeler.forEach((oge, i) => sayfalar.push({ tur: 'kart', sahne: oge.sahne, oge, kartNo: i + 1, kartSayisi: ogeler.length, ekDinle: oge.ekDinle }));
  } else {
    const b = (id && bolumBul(id)) || siradakiBolum(ilerleme, profil);
    const hepsi = bolumSahneleri(b);
    // Kaldığı yerden: bitmiş sahneler atlanır; hepsi bittiyse baştan
    const kalan = hepsi.filter((s) => !ilerleme.biten.includes(s.id));
    const liste = kalan.length ? kalan : hepsi;
    liste.forEach((sahne) => {
      const tumKartlar = sahne.kartlar.filter(sorulabilir);
      // Önce biçim, sonra anlam: "Ek dinle" (en fazla bir tane) izlemeden hemen sonra, öğrenci altyazıyı görmeden sorulur
      // (sentetik pilot: sonda sorulunca cevap az önce altyazıda görülmüş oluyordu). Sıra olay kaydında icerikSurumu ile ayrılır.
      // Yarıda kalan sahnede cevaplanmış kartlar yeniden sorulmaz (çift kayıt FSRS/Elo'yu kirletiyordu); tekrar onları zamanında getirir
      // Bölüm baştan izleniyorsa (hepsi bitmiş) bütün kartlar yeniden sorulur
      const kurulan = sahneKartlari(sahne, tumKartlar, ilerleme.hafiza, kalan.length > 0);
      // Seviye: A1'de "Ek dinle" yok ve en çok 3 anlam kartı; A2'de "Ek dinle" anlam kartlarından sonra; B1/B2'de önce
      const kartlar = ayar.enCokKart === null ? kurulan.kartlar : kurulan.kartlar.slice(0, ayar.enCokKart);
      const ekKart = ayar.ekDinle === 'yok' ? undefined : kurulan.ekKart;
      const ekSonra = ayar.ekDinle === 'sonra';
      // B1 sınav tipi soru(lar) sahnenin sonunda; yarım bölümde daha önce cevaplananlar atlanır
      const tysler = (ayar.enCokKart !== null ? [] : sahne.tys ?? []).filter((q) => sorulabilir(q) && !(kalan.length > 0 && ilerleme.tysCevaplari?.[q.id]));
      // Cümleyi kur: sahnenin kartları bitince, sınav sorusundan önce. A1'de yok (cümle kurmak için erken)
      const kurK = ayar.enCokKart === null ? kurKarti(tumKartlar) : undefined;
      const n = kartlar.length + (ekKart ? 1 : 0) + (kurK ? 1 : 0) + tysler.length;
      const kay = ekKart ? 1 : 0;
      sayfalar.push({ tur: 'izle', sahne, sahneNo: hepsi.indexOf(sahne) + 1, sahneSayisi: hepsi.length });
      if (ekKart && !ekSonra) sayfalar.push({ tur: 'kart', sahne, oge: { sahne, kart: ekKart }, kartNo: 1, kartSayisi: n, ekDinle: true });
      kartlar.forEach((kart, i) => sayfalar.push({ tur: 'kart', sahne, oge: { sahne, kart }, kartNo: i + 1 + (ekSonra ? 0 : kay), kartSayisi: n, ekDinle: false }));
      if (ekKart && ekSonra) sayfalar.push({ tur: 'kart', sahne, oge: { sahne, kart: ekKart }, kartNo: kartlar.length + 1, kartSayisi: n, ekDinle: true });
      if (kurK) sayfalar.push({ tur: 'kur', sahne, oge: { sahne, kart: kurK }, kartNo: kartlar.length + kay + 1, kartSayisi: n });
      tysler.forEach((soru, i) => sayfalar.push({ tur: 'tys', sahne, soru, kartNo: kartlar.length + kay + (kurK ? 1 : 0) + i + 1, kartSayisi: n }));
    });
  }
  sayfalar.push({ tur: 'sonuc' });
  return sayfalar;
}

export default function Oturum() {
  const { tur = 'bolum', id } = useLocalSearchParams<{ tur?: string; id?: string }>();
  const r = useRenk();
  const router = useRouter();
  const ic = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const yatay = width > height;
  const d = useDurum();
  const { a, g, y, tr, ar, dil, rtl } = useYerel();

  // Oturumun sayfaları açılışta bir kez kurulur; cevaplar ilerlemeyi değiştirse de liste sabit kalır
  const [sayfalar] = useState(() => sayfalariKur(tur, id, d.ilerleme, d.profil));
  // Seviye ön ayarı: hız, altyazı ve soru dili açılışta buna göre başlar (öğrenci oturumda değiştirebilir)
  const [ayar] = useState(() => seviyeAyari(d.profil?.seviye));
  const [bolumId] = useState(() => (tur === 'bolum' ? ((id && bolumBul(id)) || siradakiBolum(d.ilerleme, d.profil)).id : undefined));
  const [yeniKarakterler] = useState(() =>
    [...new Set(sayfalar.flatMap((p) => (p.tur === 'kart' ? [p.oge.kart.konusan] : [])))].filter((k) => !d.ilerleme.karakterler[k]),
  );
  const [no, setNo] = useState(0);
  const [cevaplar, setCevaplar] = useState<Record<number, Cevap>>({});
  const [kurlar, setKurlar] = useState<Record<number, KurDurumu>>({});
  const [izlenen, setIzlenen] = useState<Record<number, boolean>>({});
  const [oynat, setOynat] = useState(1);
  // Kart repliği her bitişte artar (gölgelemede otomatik karşılaştırma için)
  const [replikBitti, setReplikBitti] = useState(0);
  const [kurulum, setKurulum] = useState(0);
  const [hiz, setHiz] = useState<number>(ayar.hiz);
  const [altyazi, setAltyazi] = useState(ayar.altyazi === 'acik');
  const [altyaziAcildi, setAltyaziAcildi] = useState(false);
  const [turkce, setTurkce] = useState(ayar.turkceSoru);
  const [kelime, setKelime] = useState<string | null>(null);
  const [eklenen, setEklenen] = useState<string | null>(null);
  const [hata, setHata] = useState<number | null>(null);
  // Sayfa başına davranış sinyalleri (zamanlama notu için)
  const [yavasSayisi, setYavasSayisi] = useState(0);
  const [tekrarSayisi, setTekrarSayisi] = useState(0);
  // İlk izleyişte altyazı kapalı: sahne bir kez sonuna kadar izlenince (ya da daha önce bitirilmişse) açılır
  const [izlenmisSahneler, setIzlenmisSahneler] = useState(() => new Set(d.ilerleme.biten));
  const [panelH, setPanelH] = useState(0);
  const liste = useRef<FlatList<Sayfa>>(null);
  const acilis = useRef(0);
  const bitenSahneler = useRef(new Set<string>());
  const [oturumId] = useState(rastgeleId);
  const [secim, setSecim] = useState<string | null>(null);
  const anketGonderildi = useRef(false);
  const anketSec = (deger: string) => {
    if (anketGonderildi.current) return;
    anketGonderildi.current = true;
    setSecim(deger);
    d.olay('anket', { oturumId, sahneId: bolumId, deger });
  };

  const durum = useRef<OturumDurumu>('acik');
  const konum = useRef({ no, olay: d.olay });
  useEffect(() => {
    konum.current = { no, olay: d.olay };
  });
  const gec = (hedef: OturumDurumu) => {
    const yeni = oturumGecisi(durum.current, hedef);
    if (!yeni) return;
    durum.current = yeni;
    const { no: n, olay } = konum.current;
    const p = sayfalar[n];
    if (yeni === 'bitti') return olay('oturum_bitti', { oturumId });
    if (yeni === 'acik') return olay('oturum_dondu', { oturumId });
    if (p.tur === 'sonuc') return;
    if (yeni === 'erken' && p.tur === 'izle') {
      return olay('erken_cikis', { oturumId, sahneId: p.sahne.id, deger: `${p.sahneNo}/${p.sahneSayisi}` });
    }
    olay(yeni === 'arkada' ? 'oturum_arkada' : 'oturum_birakti', {
      oturumId, sahneId: p.sahne.id,
      kartId: p.tur === 'kart' || p.tur === 'kur' ? p.oge.kart.id : p.tur === 'tys' ? p.soru.id : undefined,
      deger: `${p.tur}:${n + 1}/${sayfalar.length}`,
    });
  };

  const kurulumNo = useRef(0);
  useEffect(() => {
    const sira = ++kurulumNo.current;
    if (sira === 1) {
      acilis.current = simdi();
      d.olay('sahne_ac', { oturumId, deger: `${tur}:${id ?? ''}` });
      if (sayfalar[0].tur === 'sonuc') gec('bitti');
    }
    const abonelik = AppState.addEventListener('change', (hal) => {
      if (hal === 'background') gec('arkada');
      if (hal === 'active') gec('acik');
    });
    // Strict Mode aynı efekti hemen yeniden kurarsa çıkış sayma.
    const kapanisiDogrula = () => {
      if (kurulumNo.current === sira) gec('birakti');
    };
    return () => {
      abonelik.remove();
      queueMicrotask(kapanisiDogrula);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const sayfa = sayfalar[no];
  const sonSahne = useMemo(() => {
    for (let i = no; i >= 0; i--) {
      const p = sayfalar[i];
      if (p.tur !== 'sonuc') return p.sahne;
    }
    return undefined;
  }, [no, sayfalar]);
  const parca = sonSahne ? aralik(sonSahne, sayfa.tur === 'kart' || sayfa.tur === 'kur' ? sayfa.oge.kart : undefined) : undefined;
  const videoId = sonSahne ? videoKimligi(sonSahne) : null;
  const acik = (i: number) => {
    const p = sayfalar[i];
    if (!p || p.tur === 'sonuc') return false;
    // İzleme sayfası her zaman geçilebilir (öğrenci sahneyi atlayabilir); kart sayfası cevaptan sonra
    return p.tur === 'izle' ? true : !!cevaplar[i];
  };
  const ileriAcik = acik(no);
  // Cümleyi kur: cevaptan önce ses cevabı verir; oynatıcı durur, oynatma düğmeleri görünmez (yerleri durur: panel yüksekliği değişirse liste yeniden kurulur)
  const kurBekliyor = sayfa.tur === 'kur' && !cevaplar[no];

  const sahneyiBitir = (s: Sahne) => {
    if (tur !== 'bolum' || bitenSahneler.current.has(s.id)) return;
    bitenSahneler.current.add(s.id);
    d.sahneBitti(s);
  };

  const sayfayaGel = (yeni: number) => {
    if (yeni === no || yeni < 0 || yeni >= sayfalar.length) return;
    // İleri giderken geride kalan sahne bittiyse işaretle
    if (yeni > no) {
      for (let i = no; i < yeni; i++) {
        const p = sayfalar[i];
        const sonraki = sayfalar[i + 1];
        const soru = sonraki.tur === 'kart' || sonraki.tur === 'kur' || sonraki.tur === 'tys';
        if ((p.tur === 'kart' || p.tur === 'kur' || p.tur === 'tys') && (!soru || sonraki.sahne.id !== p.sahne.id)) sahneyiBitir(p.sahne);
        if (p.tur === 'izle' && !soru) sahneyiBitir(p.sahne);
      }
    }
    konum.current.no = yeni;
    if (sayfalar[yeni].tur === 'sonuc') gec('bitti');
    setNo(yeni);
    // Her sayfa seviye ön ayarıyla başlar (A1 altyazı açık; B1/B2 Türkçe soru)
    setAltyazi(ayar.altyazi === 'acik');
    setAltyaziAcildi(false);
    setTurkce(ayar.turkceSoru);
    setKelime(null);
    setEklenen(null);
    setHata(null);
    setYavasSayisi(0);
    setTekrarSayisi(0);
    acilis.current = simdi();
    if (sayfalar[yeni].tur !== 'sonuc') setOynat((n) => n + 1);
    else titret.basari();
    if (sayfalar[yeni].tur === 'izle') d.olay('sahne_izle', { sahneId: (sayfalar[yeni] as { sahne: Sahne }).sahne.id });
  };

  const ileri = () => {
    const yeni = no + 1;
    if (yeni >= sayfalar.length) return;
    liste.current?.scrollToIndex({ index: yeni, animated: true });
    sayfayaGel(yeni);
  };

  const tysSec = (secilen: number | null, i: number) => {
    if (i !== no || sayfa.tur !== 'tys' || cevaplar[no]) return;
    const dogru = secilen === null ? null : secilen === 0;
    setCevaplar((c) => ({ ...c, [no]: { secilen, dogru } }));
    if (dogru) titret.basari();
    else titret.uyari();
    AccessibilityInfo.announceForAccessibility(y(dogru ? 'cevapDogru' : secilen === null ? 'cevapBos' : 'cevapYanlis'));
    d.tysCevapKaydet(sayfa.sahne, sayfa.soru, dogru, { sureMs: simdi() - acilis.current, secilen: secilen ?? undefined, altyazi: altyaziAcildi });
  };

  // i: cevabın verildiği sayfa. Ekran dışındaki komşu sayfadan gelen seçim (ör. ekran okuyucuyla) yok sayılır
  // Kelime defteri: altyazıda uzun basılan kelime, sözlük anlamıyla (yoksa cümlenin çevirisiyle) eklenir
  const deftereEkle = (kart: Kart, w: string, cumleAnlami: string): string => {
    const tr = w.replace(/[.,!?…;:"“”'()—–-]+$/u, '').replace(/^[.,!?…;:"“”'()—–-]+/u, '');
    if (d.ilerleme.kendiKelimeleri.some((k) => k.tr.toLocaleLowerCase('tr') === tr.toLocaleLowerCase('tr'))) return a('kelimeZatenVar', { k: tr });
    d.kelimeEkle(tr, sozlukte(kart, w, yardim(kart, dil).kelimeler) ?? cumleAnlami);
    d.olay('kelime_ekle', { kartId: kart.id, deger: tr });
    return a('kelimeEklendi', { k: tr });
  };

  // Cümleyi kur: sonuç gelince asıl replik çalar (oynatıcı 0'dan sayaca döner)
  const kurSonucu = (s: KurSonucu, i: number) => {
    if (i !== no || sayfa.tur !== 'kur' || cevaplar[no]) return;
    setCevaplar((c) => ({ ...c, [no]: { secilen: null, dogru: s.dogru } }));
    d.kurCevapKaydet(sayfa.oge, s, simdi() - acilis.current);
  };

  const sec = (secilen: number | null, i: number = no) => {
    if (i !== no || sayfa.tur !== 'kart' || cevaplar[no]) return;
    const dogru = secilen === null ? null : secilen === 0;
    setCevaplar((c) => ({ ...c, [no]: { secilen, dogru } }));
    if (dogru) titret.basari();
    else titret.uyari();
    AccessibilityInfo.announceForAccessibility(y(dogru ? 'cevapDogru' : secilen === null ? 'cevapBos' : 'cevapYanlis'));
    const kartId = sayfa.oge.kart.id;
    const ekSonrasi = !sayfa.ekDinle && sayfalar.some((p, j) => j < no && p.tur === 'kart' && p.ekDinle && p.oge.kart.id === kartId);
    const metinGoruldu = sayfa.ekDinle && sayfalar.some((p, j) => j < no && p.tur === 'kart' && !p.ekDinle && p.oge.kart.id === kartId);
    const sinyal = { sureMs: simdi() - acilis.current, altyazi: altyaziAcildi, yavas: yavasSayisi + (hiz < 1 ? 1 : 0), tekrar: tekrarSayisi, secilen: secilen ?? undefined, ekSonrasi, metinGoruldu };
    if (sayfa.ekDinle) d.ekCevapKaydet(sayfa.oge, dogru, sinyal);
    else d.cevapKaydet(sayfa.oge, dogru, sinyal);
  };

  // İçerik hatası bildirimi: cihazda olay olarak kalır, Ben > "Verimi dışa aktar" ile paylaşılır
  const hataBildir = (kartId: string) => {
    const kaydet = (deger: string) => {
      d.olay('hata_bildir', { kartId, deger });
      titret.basari();
      Alert.alert(a('hataBildir'), a('hataTesekkur'));
    };
    Alert.alert(a('hataBildirBaslik'), undefined, [
      { text: a('hataMetin'), onPress: () => kaydet('metin') },
      { text: a('hataKonusan'), onPress: () => kaydet('konusan') },
      { text: a('hataZaman'), onPress: () => kaydet('zaman') },
      { text: a('hataCeviri'), onPress: () => kaydet('ceviri') },
      { text: a('iptal'), style: 'cancel' },
    ]);
  };

  const kaydirmaBitti = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (!panelH) return;
    sayfayaGel(Math.round(e.nativeEvent.contentOffset.y / panelH));
  };

  // --- Ölçüler ---
  const videoGenislik = yatay ? Math.min(width * 0.56, (height - ic.top - ic.bottom - 96) * (16 / 9)) : width;
  // Ölçüm tanımı src/olcum.ts: sonuç ekranı ile Ben sekmesi aynı "anlaşılan cümle"yi sayar
  const sonuc = oturumSonucu(sayfalar, cevaplar);
  // Bölümde her sahne bir parça, tekrarda her kart bir parça; parça içi ilerleme kısmi dolar
  const parcalar = useMemo(() => {
    const anahtar = (p: Sayfa) => (p.tur === 'sonuc' ? '' : tur === 'tekrar' && p.tur === 'kart' ? p.oge.kart.id : p.sahne.id);
    return [...new Set(sayfalar.filter((p) => p.tur !== 'sonuc').map(anahtar))].map((k) => sayfalar.map((p, i) => (anahtar(p) === k ? i : -1)).filter((i) => i >= 0));
  }, [sayfalar, tur]);
  const parcaSayisi = parcalar.length;
  const gecenParca = sayfa.tur === 'sonuc'
    ? parcaSayisi
    : parcalar.reduce((t, idx) => t + idx.filter((i) => i < no || (i === no && ileriAcik && sayfalar[i].tur !== 'izle')).length / idx.length, 0);
  const favori = sayfa.tur === 'kart' && d.ilerleme.favoriler.includes(sayfa.oge.kart.id);
  // Seviye: A1 hep açık; A2 sahne izlenince; B1/B2 yalnızca cevaptan sonra
  const altyaziAcilabilir = tur === 'tekrar' || ayar.altyazi === 'acik'
    || (sayfa.tur === 'kart' && (ayar.altyazi === 'izleyince' ? izlenmisSahneler.has(sayfa.sahne.id) : !!cevaplar[no]));
  // B2: cevaptan sonra altyazı kendiliğinden açılmaz (öğrenci isterse açar)
  const cevaptaAltyazi = ayar.altyazi !== 'kapali';

  const ustCubuk = (
    <View style={[s.ust, { paddingTop: yatay ? BOSLUK.s : BOSLUK.xs }]}>
      <Pressable onPress={() => router.back()} hitSlop={12} accessibilityRole="button" accessibilityLabel={a('kapat')} style={[s.kapat, { backgroundColor: r.salonYuzey }]}>
        <Simge ad="kapat" boyut={16} renk={r.salonMetin} />
      </Pressable>
      <ParcaliCubuk toplam={parcaSayisi} gecen={gecenParca} renk={r.sari} zemin={r.salonYuzey} rtl={rtl} />
      <Yazi tur="etiket" renk={r.salonIkincil} style={{ minWidth: 44, textAlign: 'right' }}>
        {tur === 'tekrar' ? a('tekrar') : sonSahne ? `${sonSahne.dizi}` : ''}
      </Yazi>
    </View>
  );

  const oynatici = parca && videoId ? (
    <View>
      <Oynatici
        key={`${videoId}-${kurulum}`}
        videoId={videoId}
        bas={parca.bas}
        son={parca.son}
        oynatSayaci={sayfa.tur === 'sonuc' || kurBekliyor ? 0 : oynat}
        hiz={hiz}
        genislik={videoGenislik}
        onBitti={() => {
          if (sayfa.tur === 'kart') setReplikBitti((n) => n + 1);
          if (sayfa.tur === 'izle') {
            setIzlenen((z) => ({ ...z, [no]: true }));
            setIzlenmisSahneler((z) => new Set(z).add(sayfa.sahne.id));
            d.olay('sahne_izle_bitti', { sahneId: sayfa.sahne.id });
          }
        }}
        onHata={(k) => setHata(k)}
      />
      {hata !== null && (
        <View style={[s.hata, { backgroundColor: r.salonYuzey }]}>
          <Simge ad="uyari" renk={r.sari} boyut={18} />
          <View style={{ flex: 1 }}>
            <Yazi tur="etiket" renk={r.salonMetin} rtl={ar}>{a('hataKodu', { k: hata })}</Yazi>
            {g('videoAcilmadi') ? <Yazi tur="kucuk" renk={r.salonIkincil} rtl={rtl}>{g('videoAcilmadi')}</Yazi> : null}
          </View>
          <Pressable onPress={() => { setHata(null); setKurulum((k) => k + 1); setOynat((n) => n + 1); }} accessibilityRole="button" hitSlop={8}>
            <Yazi tur="etiket" renk={r.sari}>{a('yenidenDene')}</Yazi>
          </Pressable>
        </View>
      )}
    </View>
  ) : null;

  const kontroller = sayfa.tur !== 'sonuc' && (
    <View style={[s.kontroller, kurBekliyor && { opacity: 0, pointerEvents: 'none' }]} accessibilityElementsHidden={kurBekliyor} importantForAccessibility={kurBekliyor ? 'no-hide-descendants' : 'auto'}>
      <YuvarlakDugme simge="yinele" etiket={a('tekrarOynat')} onPress={() => { setOynat((n) => n + 1); setTekrarSayisi((n) => n + 1); d.olay('tekrar', { kartId: sayfa.tur === 'kart' ? sayfa.oge.kart.id : undefined, sahneId: sonSahne?.id }); }} />
      <YuvarlakDugme metin="0.75" etiket={a('yavas')} secili={hiz < 1} onPress={() => { if (hiz >= 1) setYavasSayisi((n) => n + 1); setHiz(hiz < 1 ? 1 : 0.75); d.olay('yavas', { deger: hiz < 1 ? '1' : '0.75' }); }} />
      {sayfa.tur === 'kart' && (
        <YuvarlakDugme metin="Aa" etiket={a('altyazi')} secili={altyazi || (cevaptaAltyazi && !!cevaplar[no])} soluk={!altyaziAcilabilir} onPress={() => {
          if (!altyaziAcilabilir) { Alert.alert(a('altyazi'), a('altyaziKilitli')); return; }
          setAltyazi(!altyazi);
          if (!altyazi) { setAltyaziAcildi(true); d.olay('altyazi', { kartId: sayfa.oge.kart.id }); }
        }} />
      )}
      {sayfa.tur === 'kart' && (
        <YuvarlakDugme simge={favori ? 'kalpDolu' : 'kalp'} etiket={a('favori')} secili={favori} onPress={() => d.favoriDegistir(sayfa.oge.kart.id)} />
      )}
      {sonSahne && (
        <YuvarlakDugme simge="paylas" etiket={a('paylas')} onPress={() => Share.share({ message: [`${sonSahne.dizi}: ${sonSahne.baslik}`, youtubeBaglantisi(sonSahne)].filter(Boolean).join('\n') })} />
      )}
    </View>
  );

  const sayfaCiz = (p: Sayfa, i: number) => {
    if (p.tur === 'izle') {
      // "Bugünlük bu kadar": ikinci sahneden itibaren; bitmiş sahneler kayıtlı, sonraki açılışta kalan sahneden devam
      const birak = tur === 'bolum' && p.sahneNo > 1 && i === no
        ? () => { gec('erken'); router.back(); }
        : undefined;
      return <IzleSayfasi ipucu={ayar.altyazi === 'acik' ? 'izleIpucuAcik' : ayar.altyazi === 'izleyince' ? 'onceAltyazisiz' : 'izleIpucuKapali'} sayfa={p} onGec={() => (i === no ? ileri() : undefined)} onBirak={birak} />;
    }
    if (p.tur === 'tys') {
      return <TysSayfasi sayfa={p} cevap={cevaplar[i]} onSec={(k) => tysSec(k, i)} onBildir={() => hataBildir(p.soru.id)} />;
    }
    if (p.tur === 'kur') {
      return <CumleKur kart={p.oge.kart} ust={`${p.kartNo}/${p.kartSayisi} · ${p.sahne.baslik}`} durum={kurlar[i]} onDurum={(k) => { if (i === no) setKurlar((x) => ({ ...x, [i]: k })); }} onSonuc={(s) => kurSonucu(s, i)} onIleri={ileri} onBildir={() => hataBildir(p.oge.kart.id)} />;
    }
    if (p.tur === 'sonuc') {
      return (
        <SonucSayfasi
          dogru={sonuc.dogru}
          toplam={sonuc.toplam}
          tekrar={tur === 'tekrar'}
          planlanan={sonuc.planlanan}
          anket={<MiniAnket secim={secim} onSec={anketSec} />}
          yeniKarakterler={yeniKarakterler}
          bolumId={bolumId}
          onKapat={() => router.back()}
        />
      );
    }
    if (p.ekDinle) return <EkDinleSayfasi sayfa={p} cevap={cevaplar[i]} gosterAltyazi={i === no && (altyazi || (cevaptaAltyazi && !!cevaplar[i]))} onSec={(k) => sec(k, i)} onIleri={ileri} onBildir={() => hataBildir(p.oge.kart.id)} />;
    const cevap = cevaplar[i];
    const kart = p.oge.kart;
    const sik = siklar(kart, dil);
    const trSik = turkceSiklar(kart);
    const sikRtl = sagdanSola(sik.dil);
    const kisi = karakter(kart.konusan);
    const konusan = kisi?.ad ?? 'Karakter';
    const soruAnahtari = kart.ikiKonusan ? 'neKonusuldu' : kisi?.cinsiyet === 'k' ? 'neDediSoruKadin' : 'neDediSoru';
    const gosterAltyazi = i === no && (altyazi || (cevaptaAltyazi && !!cevap));
    return (
      <ScrollView style={{ flex: 1 }} contentContainerStyle={s.soru} nestedScrollEnabled>
        <View style={s.soruUst}>
          <Yazi tur="etiket" renk={r.ikincil} style={{ flex: 1 }}>{p.kartNo}/{p.kartSayisi} · {p.sahne.baslik}</Yazi>
          <Pressable onPress={() => hataBildir(kart.id)} accessibilityRole="button" hitSlop={10} style={s.bildir}>
            <Simge ad="bayrak" renk={r.ikincil} boyut={14} />
            <Yazi tur="kucuk" renk={r.ikincil}>{a('hataBildir')}</Yazi>
          </Pressable>
        </View>
        {!kart.dogrulandi && <Yazi tur="kucuk" renk={r.ikincil} rtl={ar}>{a('taslak')}</Yazi>}
        {/* Soru öğrenme içeriğidir: Türkçe, altında öğrencinin dilinde */}
        <Yazi tur="baslik" tr style={{ fontSize: 24, lineHeight: 28 }}>{tr(soruAnahtari).replace('{ad}', konusan)}</Yazi>
        <Yazi tur="kucuk" renk={r.ikincil} rtl={rtl} style={rtl ? { textAlign: 'left' } : undefined}>{y(soruAnahtari, { ad: karakterAdi(kisi, dil) })}</Yazi>
        {tur !== 'tekrar' && ayar.altyazi === 'izleyince' && !izlenmisSahneler.has(p.sahne.id) && !cevap && (
          <Yazi tur="kucuk" renk={r.ikincil} rtl={ar} style={{ marginTop: 4 }}>{a('altyaziKilitliSatir')}</Yazi>
        )}

        {gosterAltyazi && (
          <View style={[s.replik, { backgroundColor: r.gece }]}>
            <Altyazi
              kart={kart} vurgula={!!cevap} renk={r.geceMetin} vurguRenk={r.sari}
              onKelime={(w) => { setKelime(w); setEklenen(null); d.olay('kelime', { kartId: kart.id, deger: w }); }}
              onKelimeUzun={(w) => setEklenen(deftereEkle(kart, w, sik.metinler[0]))}
            />
            {eklenen && i === no ? (
              <Yazi tur="kucuk" renk={r.sari} rtl={ar} style={{ marginTop: 6 }}>{eklenen}</Yazi>
            ) : kelime && i === no ? (
              <Yazi tur="kucuk" renk={r.sari} style={{ marginTop: 6 }}>{sozlukte(kart, kelime, yardim(kart, dil).kelimeler) ?? a('sozluktYok', { k: kelime })}</Yazi>
            ) : (
              <Yazi tur="kucuk" renk={r.geceMetin} rtl={ar} style={{ marginTop: 6, opacity: 0.7 }}>{a('uzunBasEkle')}</Yazi>
            )}
          </View>
        )}

        <View style={{ gap: BOSLUK.s, marginTop: BOSLUK.m }}>
          {sira(kart.id).map((k) => {
            const secili = cevap?.secilen === k;
            const dogruSik = !!cevap && k === 0;
            const soluk = !!cevap && !dogruSik;
            const metin = turkce && trSik && i === no ? trSik[k] : sik.metinler[k];
            return (
              <Pressable
                key={k}
                disabled={!!cevap}
                onPress={() => sec(k, i)}
                accessibilityRole="button"
                accessibilityState={{ selected: secili, disabled: !!cevap }}
                accessibilityLabel={dogruSik ? `${metin}. ${y('dogruCevap')}` : metin}
                style={({ pressed }) => [
                  s.sik,
                  { backgroundColor: dogruSik ? r.dogruZemin : r.yuzey, borderColor: dogruSik ? r.dogru : secili ? r.metin : r.cizgi },
                  soluk && { opacity: secili ? 0.75 : 0.45 },
                  pressed && { transform: [{ scale: 0.985 }] },
                ]}
              >
                <Yazi tur="govde" tr={!!(turkce && trSik)} rtl={sikRtl && !(turkce && trSik)} style={{ flex: 1, fontWeight: '500' }}>{metin}</Yazi>
                {dogruSik && <Simge ad="tamamDaire" renk={r.dogru} boyut={22} />}
              </Pressable>
            );
          })}
        </View>

        {!cevap ? (
          <Pressable onPress={() => sec(null, i)} style={s.emin} accessibilityRole="button" hitSlop={8}>
            <Yazi tur="etiket" renk={r.ikincil}>{tr('eminDegilim')}{y('eminDegilim') !== tr('eminDegilim') ? ` · ${y('eminDegilim')}` : ''}</Yazi>
          </Pressable>
        ) : (
          <View style={{ gap: BOSLUK.s, marginTop: BOSLUK.m }}>
            {/* Geri bildirim öğrenme içeriğidir: Türkçe, altında öğrencinin dilinde */}
            <Yazi tur="etiket" renk={cevap.dogru ? r.dogru : r.ikincil}>
              {tr(cevap.dogru ? 'cevapDogru' : cevap.secilen === null ? 'cevapBos' : 'cevapYanlis')}
            </Yazi>
            <Yazi tur="kucuk" renk={r.ikincil} rtl={rtl} style={rtl ? { textAlign: 'left' } : undefined}>
              {y(cevap.dogru ? 'cevapDogru' : cevap.secilen === null ? 'cevapBos' : 'cevapYanlis')}
            </Yazi>
            {kart.ek ? (
              <View style={[s.ek, { borderColor: r.sari }]}>
                <Yazi tur="etiket">{kart.ek.ad}</Yazi>
                <YardimMetni kart={kart} />
              </View>
            ) : null}
            {i === no ? (
              <Golgeleme
                hedef={kart.metin}
                ipucu={kart.golgeIpucu}
                oyuncuBitti={replikBitti}
                onOyuncu={() => { setOynat((n) => n + 1); setAltyazi(true); }}
                onOlay={(deger) => d.olay('golgeleme', { kartId: kart.id, deger })}
              />
            ) : null}
            {trSik ? (
              <Pressable onPress={() => { setTurkce(!turkce); if (!turkce) d.olay('turkce_goster', { kartId: kart.id }); }} accessibilityRole="button" hitSlop={8}>
                <Yazi tur="etiket" renk={r.visne} rtl={ar}>{a(turkce ? 'siklariKendi' : 'siklariTurkce')}</Yazi>
              </Pressable>
            ) : null}
            <Dugme tur="visne" etiket={a('sonraki')} alt={g('sonraki')} rtl={rtl} onPress={ileri} style={{ marginTop: BOSLUK.s }} />
          </View>
        )}
      </ScrollView>
    );
  };

  const panel = (
    <View style={[s.panel, { backgroundColor: r.zemin }]} onLayout={(e) => setPanelH(e.nativeEvent.layout.height)}>
      {panelH > 0 && (
        <FlatList
          // Ekran dönünce yükseklik değişir; liste o anki sayfadan yeniden kurulur
          key={panelH}
          initialScrollIndex={no}
          ref={liste}
          data={sayfalar}
          keyExtractor={(_, i) => String(i)}
          renderItem={({ item, index }) => (
            <View style={{ height: panelH }} accessibilityElementsHidden={index !== no} importantForAccessibility={index === no ? 'auto' : 'no-hide-descendants'}>
              {sayfaCiz(item, index)}
            </View>
          )}
          extraData={[no, cevaplar, kurlar, izlenen, altyazi, turkce, kelime, dil, favori]}
          getItemLayout={(_, index) => ({ length: panelH, offset: panelH * index, index })}
          pagingEnabled
          scrollEnabled={ileriAcik || no > 0}
          showsVerticalScrollIndicator={false}
          onMomentumScrollEnd={(e) => {
            const hedef = Math.round(e.nativeEvent.contentOffset.y / panelH);
            // Cevaplanmamış sayfanın ötesine kaydırılamaz
            if (hedef > no && !ileriAcik) {
              liste.current?.scrollToIndex({ index: no, animated: true });
              return;
            }
            kaydirmaBitti(e);
          }}
          initialNumToRender={2}
          windowSize={3}
        />
      )}
    </View>
  );

  // Dikeyde ve yatayda aynı ağaç: döndürünce oynatıcı yeniden kurulmaz, video kaldığı yerden sürer.
  return (
    // Güvenli alanı yerel görünüm ölçer: modal içinde döndürünce kancanın değerleri bayat kalabiliyor.
    <SafeAreaView edges={yatay ? ['left', 'right', 'bottom'] : ['top']} style={[s.kok, { flexDirection: yatay ? 'row' : 'column', backgroundColor: r.salon }]}>
      <View style={yatay ? { width: videoGenislik } : undefined}>
        {ustCubuk}
        {oynatici}
        {kontroller}
      </View>
      <View style={{ flex: 1, paddingTop: yatay ? BOSLUK.s : 0 }}>{panel}</View>
    </SafeAreaView>
  );
}

function IzleSayfasi({ sayfa, onGec, onBirak, ipucu }: { sayfa: Extract<Sayfa, { tur: 'izle' }>; onGec: () => void; onBirak?: () => void; ipucu: MetinAnahtari }) {
  const r = useRenk();
  const { a, g, ar, rtl } = useYerel();
  const { sahne } = sayfa;
  return (
    <ScrollView contentContainerStyle={s.soru} nestedScrollEnabled>
      <Yazi tur="etiket" renk={r.visne}>{a('sahneNo', { no: sayfa.sahneNo, n: sayfa.sahneSayisi })} · {sahne.seviye} · {sahne.hedef}</Yazi>
      <Yazi tur="baslik" style={{ marginTop: 4 }}>{sahne.baslik}</Yazi>
      <Yazi tur="govde" style={{ marginTop: BOSLUK.s }}>{sahne.merak}</Yazi>
      <View style={[s.ek, { borderColor: r.visne, marginTop: BOSLUK.m }]}>
        <Yazi tur="etiket" rtl={ar}>{a('buSahnedenSonra')}</Yazi>
        <Yazi tur="kucuk" renk={r.ikincil}>{sahne.yapabilirim}</Yazi>
      </View>
      <Yazi tur="kucuk" renk={r.ikincil} rtl={ar} style={{ marginTop: BOSLUK.m }}>{a(ipucu)}</Yazi>
      <Dugme tur="visne" etiket={a('sorularaGec')} alt={g('sorularaGec')} rtl={rtl} onPress={onGec} style={{ marginTop: BOSLUK.l }} />
      {onBirak ? (
        <Pressable onPress={onBirak} accessibilityRole="button" hitSlop={8} style={[s.emin, { marginTop: BOSLUK.m }]}>
          <Yazi tur="etiket" renk={r.ikincil} rtl={ar}>{a('bugunlukYeter')}</Yazi>
        </Pressable>
      ) : null}
    </ScrollView>
  );
}

// "Ek dinle": cümle, hedef kelime boş bırakılarak gösterilir; öğrenci duyduğu biçimi seçer.
// Cevaptan sonra ekin adı ve açıklaması her durumda gösterilir (açık, üstdilsel geri bildirim).
// Sınav biçiminde soru: soru ve 4 şık Türkçe; öğrencinin dili yalnızca geri bildirimde
function TysSayfasi({ sayfa, cevap, onSec, onBildir }: {
  sayfa: Extract<Sayfa, { tur: 'tys' }>; cevap?: Cevap; onSec: (k: number | null) => void; onBildir: () => void;
}) {
  const r = useRenk();
  const { a, y, tr, ar, rtl } = useYerel();
  const q = sayfa.soru;
  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={s.soru} nestedScrollEnabled>
      <View style={s.soruUst}>
        <Yazi tur="etiket" renk={r.ikincil} style={{ flex: 1 }}>{sayfa.kartNo}/{sayfa.kartSayisi} · {a('tysEtiket')}</Yazi>
        <Pressable onPress={onBildir} accessibilityRole="button" hitSlop={10} style={s.bildir}>
          <Simge ad="bayrak" renk={r.ikincil} boyut={14} />
          <Yazi tur="kucuk" renk={r.ikincil}>{a('hataBildir')}</Yazi>
        </Pressable>
      </View>
      {!q.dogrulandi && <Yazi tur="kucuk" renk={r.ikincil} rtl={ar}>{a('taslak')}</Yazi>}
      <Yazi tur="baslik" tr style={{ fontSize: 22, lineHeight: 28 }}>{q.soru}</Yazi>
      <Yazi tur="kucuk" renk={r.ikincil} rtl={ar}>{a('tysAlt')}</Yazi>
      <View style={{ gap: BOSLUK.s, marginTop: BOSLUK.m }}>
        {sira4(q.id).map((k, n) => {
          const secili = cevap?.secilen === k;
          const dogruSik = !!cevap && k === 0;
          const metin = `${'ABCD'[n]}) ${q.secenekler[k]}`;
          return (
            <Pressable
              key={k}
              disabled={!!cevap}
              onPress={() => onSec(k)}
              accessibilityRole="button"
              accessibilityState={{ selected: secili, disabled: !!cevap }}
              accessibilityLanguage="tr-TR"
              accessibilityLabel={dogruSik ? `${metin}. ${y('dogruCevap')}` : metin}
              style={({ pressed }) => [
                s.sik,
                { backgroundColor: dogruSik ? r.dogruZemin : r.yuzey, borderColor: dogruSik ? r.dogru : secili ? r.metin : r.cizgi },
                !!cevap && !dogruSik && { opacity: secili ? 0.75 : 0.45 },
                pressed && { transform: [{ scale: 0.985 }] },
              ]}
            >
              <Yazi tur="govde" tr style={{ flex: 1, fontWeight: '500' }}>{metin}</Yazi>
              {dogruSik && <Simge ad="tamamDaire" renk={r.dogru} boyut={22} />}
            </Pressable>
          );
        })}
      </View>
      {!cevap ? (
        <Pressable onPress={() => onSec(null)} style={s.emin} accessibilityRole="button" hitSlop={8}>
          <Yazi tur="etiket" renk={r.ikincil}>{tr('eminDegilim')}{y('eminDegilim') !== tr('eminDegilim') ? ` · ${y('eminDegilim')}` : ''}</Yazi>
        </Pressable>
      ) : (
        <View style={{ gap: BOSLUK.s, marginTop: BOSLUK.m }}>
          <Yazi tur="etiket" renk={cevap.dogru ? r.dogru : r.ikincil}>{tr(cevap.dogru ? 'cevapDogru' : cevap.secilen === null ? 'cevapBos' : 'cevapYanlis')}</Yazi>
          <Yazi tur="kucuk" renk={r.ikincil} rtl={rtl} style={rtl ? { textAlign: 'left' } : undefined}>
            {y(cevap.dogru ? 'cevapDogru' : cevap.secilen === null ? 'cevapBos' : 'cevapYanlis')}
          </Yazi>
          <View style={[s.ek, { borderColor: r.sari }]}>
            <Yazi tur="kucuk" tr>{q.aciklama}</Yazi>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

function EkDinleSayfasi({ sayfa, cevap, gosterAltyazi, onSec, onIleri, onBildir }: {
  sayfa: Extract<Sayfa, { tur: 'kart' }>; cevap?: Cevap; gosterAltyazi: boolean;
  onSec: (k: number | null) => void; onIleri: () => void; onBildir: () => void;
}) {
  const r = useRenk();
  const { a, g, y, tr, ar, rtl } = useYerel();
  const kart = sayfa.oge.kart;
  const ed = kart.ekDinle!;
  const bos = ed.goster ?? kart.metin.replace(ed.kelime, '_____');
  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={s.soru} nestedScrollEnabled>
      <View style={s.soruUst}>
        <Yazi tur="etiket" renk={r.ikincil} style={{ flex: 1 }}>{sayfa.kartNo}/{sayfa.kartSayisi} · {cevap && kart.ek ? kart.ek.ad : sayfa.sahne.baslik}</Yazi>
        <Pressable onPress={onBildir} accessibilityRole="button" hitSlop={10} style={s.bildir}>
          <Simge ad="bayrak" renk={r.ikincil} boyut={14} />
          <Yazi tur="kucuk" renk={r.ikincil}>{a('hataBildir')}</Yazi>
        </Pressable>
      </View>
      {!kart.dogrulandi && <Yazi tur="kucuk" renk={r.ikincil} rtl={ar}>{a('taslak')}</Yazi>}
      <Yazi tur="baslik" tr style={{ fontSize: 24, lineHeight: 28 }}>{tr('ekDinleSoru')}</Yazi>
      <Yazi tur="kucuk" renk={r.ikincil} rtl={rtl} style={rtl ? { textAlign: 'left' } : undefined}>{y('ekDinleSoru')} · {y('ekDinleAlt')}</Yazi>
      <View style={[s.replik, { backgroundColor: r.gece }]}>
        {gosterAltyazi && cevap ? (
          <Altyazi kart={kart} vurgula renk={r.geceMetin} vurguRenk={r.sari} onKelime={() => undefined} />
        ) : (
          <Yazi tur="govde" tr renk={r.geceMetin}>{bos}</Yazi>
        )}
      </View>
      <View style={{ gap: BOSLUK.s, marginTop: BOSLUK.m }}>
        {sira(`${kart.id}:ek`).map((k) => {
          const secili = cevap?.secilen === k;
          const dogruSik = !!cevap && k === 0;
          const metin = ed.secenekler[k];
          return (
            <Pressable
              key={k}
              disabled={!!cevap}
              onPress={() => onSec(k)}
              accessibilityRole="button"
              accessibilityState={{ selected: secili, disabled: !!cevap }}
              accessibilityLabel={dogruSik ? `${metin}. ${y('dogruCevap')}` : metin}
              style={({ pressed }) => [
                s.sik,
                { backgroundColor: dogruSik ? r.dogruZemin : r.yuzey, borderColor: dogruSik ? r.dogru : secili ? r.metin : r.cizgi },
                !!cevap && !dogruSik && { opacity: secili ? 0.75 : 0.45 },
                pressed && { transform: [{ scale: 0.985 }] },
              ]}
            >
              <Yazi tur="govde" tr style={{ flex: 1, fontWeight: '600' }}>{metin}</Yazi>
              {dogruSik && <Simge ad="tamamDaire" renk={r.dogru} boyut={22} />}
            </Pressable>
          );
        })}
      </View>
      {!cevap ? (
        <Pressable onPress={() => onSec(null)} style={s.emin} accessibilityRole="button" hitSlop={8}>
          <Yazi tur="etiket" renk={r.ikincil}>{tr('eminDegilim')}{y('eminDegilim') !== tr('eminDegilim') ? ` · ${y('eminDegilim')}` : ''}</Yazi>
        </Pressable>
      ) : (
        <View style={{ gap: BOSLUK.s, marginTop: BOSLUK.m }}>
          <Yazi tur="etiket" renk={cevap.dogru ? r.dogru : r.ikincil}>{tr(cevap.dogru ? 'ekDogru' : cevap.secilen === null ? 'cevapBos' : 'cevapYanlis')}</Yazi>
          <Yazi tur="kucuk" renk={r.ikincil} rtl={rtl} style={rtl ? { textAlign: 'left' } : undefined}>
            {y(cevap.dogru ? 'ekDogru' : cevap.secilen === null ? 'cevapBos' : 'cevapYanlis')}
          </Yazi>
          {kart.ek ? (
            <View style={[s.ek, { borderColor: r.sari }]}>
              <Yazi tur="etiket">{ed.secenekler[0]} · {kart.ek.ad}</Yazi>
              <YardimMetni kart={kart} />
            </View>
          ) : null}
          <Dugme tur="visne" etiket={a('sonraki')} alt={g('sonraki')} rtl={rtl} onPress={onIleri} style={{ marginTop: BOSLUK.s }} />
        </View>
      )}
    </ScrollView>
  );
}

/** Ek açıklaması öğrencinin dilinde (RTL dillerde sağdan sola) */
function YardimMetni({ kart }: { kart: Kart }) {
  const r = useRenk();
  const { dil } = useYerel();
  const y = yardim(kart, dil);
  const sag = sagdanSola(y.dil);
  return <Yazi tur="kucuk" renk={r.ikincil} rtl={sag} style={sag ? { textAlign: 'left' } : undefined}>{y.aciklama}</Yazi>;
}

/** Pilot ölçümü: sahne sonunda tek soru ("kolay / tam bana göre / zor"). Olay olarak kaydedilir, dışa aktarımda yer alır. */
function MiniAnket({ secim, onSec }: { secim: string | null; onSec: (deger: string) => void }) {
  const r = useRenk();
  const { a, ar, rtl } = useYerel();
  const secenekler = [['kolay', 'anketKolay'], ['uygun', 'anketUygun'], ['zor', 'anketZor']] as const;
  return (
    <View style={[s.ek, { borderColor: r.cizgi, marginTop: BOSLUK.l, gap: BOSLUK.s }]}>
      <Yazi tur="etiket" rtl={ar}>{a('anketSoru')}</Yazi>
      {secim ? (
        <Yazi tur="kucuk" renk={r.ikincil} rtl={ar}>{a('anketTesekkur')}</Yazi>
      ) : (
        <View style={[{ flexDirection: 'row', flexWrap: 'wrap', gap: BOSLUK.s }, satirYonu(rtl)]}>
          {secenekler.map(([deger, anahtar]) => (
            <Cip key={deger} metin={a(anahtar)} secili={false} rtl={ar} onPress={() => onSec(deger)} />
          ))}
        </View>
      )}
    </View>
  );
}

function SonucSayfasi({ anket, dogru, toplam, planlanan, tekrar, yeniKarakterler, bolumId, onKapat }: {
  anket: React.ReactNode;
  dogru: number; toplam: number; planlanan: number; tekrar: boolean; yeniKarakterler: string[]; bolumId?: string; onKapat: () => void;
}) {
  const r = useRenk();
  const { ilerleme, profil, hatirlatmaAyarla } = useDurum();
  const { a, g, y, tr, ar, rtl } = useYerel();
  const sol = rtl ? { textAlign: 'left' as const } : undefined;
  const b = bolumId ? bolumBul(bolumId) : undefined;
  // Sırada: bu bölüm bittiyse sıradaki bölüm ve ilk sahnesinin merak cümlesi
  const sonraki = !tekrar ? siradakiBolum(ilerleme, profil) : undefined;
  const sonrakiSahne = sonraki && sonraki.id !== bolumId ? SAHNELER.find((x) => x.id === sonraki.sahneIdleri[0]) : undefined;
  return (
    <ScrollView contentContainerStyle={[s.soru, { alignItems: 'stretch' }]} nestedScrollEnabled>
      <View style={[s.sonucKart, { backgroundColor: r.gece }]}>
        <Yazi tur="etiket" renk={r.sari} rtl={ar}>{tekrar ? a('tekrar') : b ? bolumEtiketi(b, a) : ''}</Yazi>
        <Yazi tur="dev" renk={r.geceMetin} style={{ marginTop: BOSLUK.s }}>{tr(tekrar ? 'tazelendi' : 'bolumTamam')}</Yazi>
        <Yazi tur="kucuk" renk={r.geceIkincil} rtl={rtl} style={sol}>{y(tekrar ? 'tazelendi' : 'bolumTamam')}</Yazi>
        {toplam > 0 && (<>
          <Yazi tur="altBaslik" renk={r.geceMetin} style={{ marginTop: BOSLUK.l }}>
            {tr('anladinSayi').replace('{toplam}', String(toplam)).replace('{dogru}', String(dogru))}
          </Yazi>
          <Yazi tur="kucuk" renk={r.geceIkincil} rtl={rtl} style={sol}>{y('anladinSayi', { toplam, dogru })}</Yazi>
        </>)}
      </View>
      {!tekrar && anket}
      {planlanan > 0 && (
        <View style={[s.ek, { borderColor: r.sari, marginTop: BOSLUK.l }]}>
          <Yazi tur="etiket" rtl={ar}>{a('tekrarGelecek')} · {planlanan}</Yazi>
          <Yazi tur="kucuk" renk={r.ikincil} rtl={ar}>{a('tekrarGelecekAlt')}</Yazi>
        </View>
      )}
      {yeniKarakterler.length > 0 && (
        <View style={{ marginTop: BOSLUK.l, gap: BOSLUK.s }}>
          <Yazi tur="etiket" renk={r.ikincil} rtl={ar}>{a('yeniKarakterler')}</Yazi>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: BOSLUK.s }}>
            {yeniKarakterler.map((k) => (
              <View key={k} style={[s.karakter, { backgroundColor: r.yuzey, borderColor: r.cizgi }]}>
                <Yazi tur="etiket">{karakter(k)?.ad ?? k}</Yazi>
                <Yazi tur="kucuk" renk={r.ikincil}>{karakter(k)?.aciklama}</Yazi>
              </View>
            ))}
          </View>
        </View>
      )}
      {sonraki && sonrakiSahne && (
        <View style={[s.ek, { borderColor: r.visne, marginTop: BOSLUK.l }]}>
          <Yazi tur="etiket" rtl={ar}>{a('siradaki')} · {bolumEtiketi(sonraki, a)} · {sonraki.ad}</Yazi>
          <Yazi tur="govde">{sonrakiSahne.merak}</Yazi>
          <Yazi tur="kucuk" renk={r.ikincil} rtl={ar}>{a('siradakiBolumHazir', { bolum: bolumEtiketi(sonraki, a) })}</Yazi>
        </View>
      )}
      {/* İlk bölüm sonunda: hatırlatma saatini öğrenci kendisi seçer (kurulumda hazır seçenek sorulmaz) */}
      {!tekrar && profil && profil.hatirlatma === undefined && (
        <View style={[s.ek, { borderColor: r.sari, marginTop: BOSLUK.l, paddingVertical: BOSLUK.s }]}>
          <SaatSecici onKaydet={(h) => hatirlatmaAyarla(h)} onIstemiyorum={() => hatirlatmaAyarla(null)} />
        </View>
      )}
      <Yazi tur="kucuk" renk={r.ikincil} rtl={ar} style={{ marginTop: BOSLUK.l }}>{a('bugunlukBitti')}</Yazi>
      <Dugme tur="sari" etiket={a('kapat')} alt={g('kapat')} rtl={rtl} onPress={onKapat} style={{ marginTop: BOSLUK.l }} />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  kok: { flex: 1, flexDirection: 'row' },
  ust: { flexDirection: 'row', alignItems: 'center', gap: BOSLUK.m, paddingHorizontal: BOSLUK.l, paddingBottom: BOSLUK.s },
  kapat: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  kontroller: { flexDirection: 'row', justifyContent: 'center', gap: BOSLUK.m, paddingVertical: BOSLUK.m },
  hata: { flexDirection: 'row', alignItems: 'center', gap: BOSLUK.s, padding: BOSLUK.m },
  panel: { flex: 1, borderTopLeftRadius: KOSE.buyuk, borderTopRightRadius: KOSE.buyuk, overflow: 'hidden' },
  soru: { padding: BOSLUK.l, paddingBottom: BOSLUK.xxl, gap: 2 },
  soruUst: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: BOSLUK.s, marginBottom: BOSLUK.s },
  bildir: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 32 },
  replik: { borderRadius: KOSE.orta, padding: BOSLUK.m, marginTop: BOSLUK.m },
  sik: { flexDirection: 'row', alignItems: 'center', gap: BOSLUK.s, minHeight: 56, borderRadius: KOSE.orta, borderWidth: 1.5, paddingHorizontal: BOSLUK.l, paddingVertical: BOSLUK.m },
  emin: { alignSelf: 'center', padding: BOSLUK.m, marginTop: BOSLUK.s },
  ek: { borderLeftWidth: 3, paddingLeft: BOSLUK.m, paddingVertical: 2, gap: 2 },
  sonucKart: { borderRadius: KOSE.buyuk, padding: BOSLUK.xl },
  karakter: { borderRadius: KOSE.orta, borderWidth: 1, padding: BOSLUK.m, minWidth: 140, flexGrow: 1 },
});
