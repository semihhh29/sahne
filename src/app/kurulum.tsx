// İlk açılış: tanıtım ve kurulum tek akışta.
// Karşılama → dil → 3 yöntem ekranı → canlı "Kim ne dedi?" kartı → izlediğin diziler → sevdiğin türler → seviye → onaylar.
// Her cevap deneyimi değiştirir (sıralama, destek); çalışma saati kurulumda sorulmaz, ilk sahneden sonra öğrenci kendi seçer.
// Tanıtım ekranlarında "Geç" var; sistemde "Hareketi azalt" açıksa animasyonlar kendiliğinden kapanır (Reanimated ReduceMotion.System).
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeInUp, FadeOut, useReducedMotion, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MetinAnahtari } from '@/arayuz';
import { Dil, DILLER, siklar } from '@/diller';
import { sorulabilir, useDurum } from '@/durum';
import { Profil, rastgeleId, simdi } from '@/kayit';
import { karakter, SAHNELER } from '@/sahneler';
import { aynala, BOSLUK, Dugme, KOSE, ParcaliCubuk, satirYonu, Simge, SimgeAdi, titret, useRenk, Yazi } from '@/tasarim';
import { diziAfisi, DIZILER, TURLER, turIcerikVar, type Tur } from '@/icerik';
import { seviyeAyari, yerlestirmeOnerisi } from '@/seviye';
import { useYerel } from '@/yerel';

const SEVIYELER: { kod: Profil['seviye']; anahtar: MetinAnahtari }[] = [
  { kod: 'A1', anahtar: 'seviyeA1' },
  { kod: 'A2', anahtar: 'seviyeA2' },
  { kod: 'B1', anahtar: 'seviyeB1' },
  { kod: 'B2', anahtar: 'seviyeB2' },
];

/** Karşılamada sırayla dönen slogan: Türkçe ve öğrencilerin 5 dili */
const SLOGANLAR: { metin: string; rtl?: boolean }[] = [
  { metin: 'Türk dizileriyle Türkçe.' },
  { metin: 'Learn Turkish with Turkish series.' },
  { metin: 'تعلّم التركية بالمسلسلات التركية.', rtl: true },
  { metin: 'ترکی را با سریال‌های ترکی یاد بگیر.', rtl: true },
  { metin: 'Турецкий по турецким сериалам.' },
];

const YONTEM: { simge: SimgeAdi; baslik: MetinAnahtari; metin: MetinAnahtari }[] = [
  { simge: 'diziler', baslik: 'tanitim1Baslik', metin: 'tanitim1' },
  { simge: 'mesaj', baslik: 'tanitim2Baslik', metin: 'tanitim2' },
  { simge: 'tekrar', baslik: 'tanitim3Baslik', metin: 'tanitim3' },
];

// Adımlar
const DIL = 1;
const YONTEM_ILK = 2;
const DENEME = 5;
const IZLEDIGI = 6;
const TURLER_ADIM = 7;
const SEVIYE = 8;
const ONAY = 9;
const TOPLAM = 9;

export default function Kurulum() {
  const r = useRenk();
  const ic = useSafeAreaInsets();
  const router = useRouter();
  const { profilAyarla } = useDurum();
  const [adim, setAdim] = useState(0);
  const [dil, setDil] = useState<Dil | null>(null);
  const [seviye, setSeviye] = useState<Profil['seviye'] | null>(null);
  const [izledigi, setIzledigi] = useState<string[]>([]);
  const [hic, setHic] = useState(false);
  const [turler, setTurler] = useState<Tur[]>([]);
  const [yas18, setYas18] = useState(false);
  const [kvkk, setKvkk] = useState(false);
  const [arastirma, setArastirma] = useState(false);
  const [denemeCevap, setDenemeCevap] = useState<number | null>(null);
  const { a, y, tr, rtl } = useYerel(dil ?? 'en');
  const yon = rtl ? { textAlign: 'right' as const, writingDirection: 'rtl' as const } : undefined;

  // Deneme kartının cevabı seviye ekranında önerilen seçeneği önceden işaretler (öğrenci değiştirebilir)
  const onerilen = yerlestirmeOnerisi(denemeCevap === null ? null : denemeCevap === 0, null);
  const seciliSeviye = seviye ?? onerilen;

  const bitir = () => {
    if (!dil || !seciliSeviye || !yas18 || !kvkk) return;
    titret.basari();
    profilAyarla({
      ogrenciId: rastgeleId(), dil, seviye: seciliSeviye, yas18: true, kvkkOnayi: true,
      arastirmaOnayi: arastirma, kayitZamani: simdi(), arayuzDili: 'yerel',
      izledigiDiziler: izledigi, hicIzlemedim: hic, sevdigiTurler: turler,
      onerilenSeviye: onerilen ?? undefined,
    });
  };

  const gecebilir = adim === DIL ? !!dil : adim === SEVIYE ? !!seciliSeviye : adim === IZLEDIGI ? hic || izledigi.length > 0 : adim === ONAY ? yas18 && kvkk : true;
  const seviyeNotu = seciliSeviye ? seviyeAyari(seciliSeviye).icerikNotu : null;
  const tanitimda = adim >= YONTEM_ILK && adim <= DENEME;

  if (adim === 0) return <Karsilama onBasla={() => setAdim(DIL)} />;

  return (
    <View style={{ flex: 1, backgroundColor: r.zemin }}>
      <View style={[s.ust, satirYonu(rtl), { paddingTop: ic.top + BOSLUK.s }]}>
        <Pressable onPress={() => setAdim(adim - 1)} hitSlop={12} accessibilityRole="button" accessibilityLabel={y('geri')} style={[s.geri, aynala(rtl)]}>
          <Simge ad="geri" renk={r.metin} boyut={20} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <ParcaliCubuk toplam={TOPLAM} gecen={adim} renk={r.visne} zemin={r.cizgi} rtl={rtl} />
        </View>
        {tanitimda ? (
          <Pressable onPress={() => setAdim(IZLEDIGI)} hitSlop={12} accessibilityRole="button" style={s.gec}>
            <Yazi tur="etiket" renk={r.ikincil}>{a('gec')}</Yazi>
          </Pressable>
        ) : null}
      </View>

      <ScrollView contentContainerStyle={s.icerik}>
        {adim === DIL && (
          <>
            <Yazi tur="baslik">{a('dilSec')}</Yazi>
            <Yazi tur="kucuk" renk={r.ikincil}>{dil ? a('dilSecAlt') : 'Ana dilin hangisi? · Which language do you speak best?'}</Yazi>
            <View style={s.secenekler}>
              {DILLER.map((d) => (
                <Secenek key={d.kod} metin={d.ad} secili={dil === d.kod} rtl={d.sagdanSola} onPress={() => setDil(d.kod)} />
              ))}
            </View>
          </>
        )}

        {adim >= YONTEM_ILK && adim < DENEME && (
          <YontemEkrani key={adim} sira={adim - YONTEM_ILK} dil={dil ?? 'en'} />
        )}

        {adim === DENEME && <Deneme dil={dil ?? 'en'} cevap={denemeCevap} setCevap={setDenemeCevap} />}

        {adim === IZLEDIGI && (
          <>
            <Yazi tur="baslik" style={yon}>{a('izlediginBaslik')}</Yazi>
            <Yazi tur="kucuk" renk={r.ikincil} style={yon}>{a('izlediginAlt')}</Yazi>
            <View style={[s.afisler, satirYonu(rtl)]}>
              {DIZILER.map((d) => {
                const secili = izledigi.includes(d.id);
                const afis = diziAfisi(d);
                return (
                  <Pressable
                    key={d.id}
                    onPress={() => { titret.secim(); setHic(false); setIzledigi(secili ? izledigi.filter((x) => x !== d.id) : [...izledigi, d.id]); }}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: secili }}
                    accessibilityLabel={d.ad}
                    style={[s.afis, { borderColor: secili ? r.visne : r.cizgi, backgroundColor: r.yuzey }]}
                  >
                    {afis ? <Image source={{ uri: afis }} style={s.afisResim} accessibilityIgnoresInvertColors /> : <View style={[s.afisResim, { backgroundColor: r.gece }]} />}
                    <View style={[s.afisAlt, satirYonu(rtl)]}>
                      <Yazi tur="etiket" style={{ flex: 1 }}>{d.ad}</Yazi>
                      {secili ? <Simge ad="tamamDaire" renk={r.visne} boyut={20} /> : null}
                    </View>
                  </Pressable>
                );
              })}
            </View>
            <Onay secili={hic} onPress={() => { setHic(!hic); if (!hic) setIzledigi([]); }} metin={a('hicIzlemedim')} alt={dil !== 'en' ? tr('hicIzlemedim') : undefined} rtl={rtl} />
          </>
        )}

        {adim === TURLER_ADIM && (
          <>
            <Yazi tur="baslik" style={yon}>{a('turBaslik')}</Yazi>
            <Yazi tur="kucuk" renk={r.ikincil} style={yon}>{a('turAlt')}</Yazi>
            <View style={[s.cipler, satirYonu(rtl)]}>
              {TURLER.map((t) => {
                const secili = turler.includes(t);
                const var_ = turIcerikVar(t);
                return (
                  <Pressable
                    key={t}
                    onPress={() => { titret.secim(); setTurler(secili ? turler.filter((x) => x !== t) : [...turler, t]); }}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: secili }}
                    style={[s.tur, { backgroundColor: secili ? r.gece : r.yuzey, borderColor: secili ? r.gece : r.cizgi }]}
                  >
                    <Yazi tur="govde" renk={secili ? r.geceMetin : r.metin} style={{ fontWeight: '600' }}>{a(`tur_${t}` as MetinAnahtari)}</Yazi>
                    {!var_ ? <Yazi tur="kucuk" renk={secili ? r.geceIkincil : r.ikincil}>{a('yakinda')}</Yazi> : null}
                  </Pressable>
                );
              })}
            </View>
          </>
        )}

        {adim === SEVIYE && (
          <>
            <Yazi tur="baslik" style={yon}>{a('seviyeBaslik')}</Yazi>
            <View style={s.secenekler}>
              {SEVIYELER.map((sv) => (
                <Secenek
                  key={sv.kod}
                  metin={`${a(sv.anahtar)} · ${sv.kod}`}
                  alt={onerilen === sv.kod ? a('seviyeOnerilen') : undefined}
                  rtl={rtl}
                  secili={seciliSeviye === sv.kod}
                  onPress={() => setSeviye(sv.kod)}
                />
              ))}
            </View>
            <Yazi tur="kucuk" renk={seviyeNotu ? r.metin : r.ikincil} style={yon}>
              {a(seviyeNotu === 'zorlayici' ? 'seviyeNotZorlayici' : seviyeNotu === 'meydanOkuma' ? 'seviyeNotMeydan' : 'seviyeEtki')}
            </Yazi>
          </>
        )}

        {adim === ONAY && (
          <>
            <Yazi tur="baslik" style={yon}>{a('onaylar')}</Yazi>
            <View style={[s.bilgi, { backgroundColor: r.yuzey, borderColor: r.cizgi }]}>
              <Simge ad="kilit" renk={r.dogru} boyut={22} />
              <Yazi tur="kucuk" style={[{ flex: 1 }, yon]}>{a('veriCihazda')}</Yazi>
            </View>
            <Onay secili={yas18} onPress={() => setYas18(!yas18)} metin={a('yas18')} alt={tr('yas18')} rtl={rtl} />
            <Onay secili={kvkk} onPress={() => setKvkk(!kvkk)} metin={a('kvkk')} alt={tr('kvkk')} rtl={rtl} />
            <Pressable onPress={() => router.push({ pathname: '/aydinlatma', params: { dil: dil ?? 'en' } })} accessibilityRole="link" style={{ paddingVertical: BOSLUK.s }}>
              <Yazi tur="etiket" renk={r.visne} style={yon}>{a('metniOku')}</Yazi>
            </Pressable>
            <Onay secili={arastirma} onPress={() => setArastirma(!arastirma)} metin={a('arastirma')} alt={tr('arastirma')} rtl={rtl} />
            <Yazi tur="kucuk" renk={r.ikincil} style={yon}>{a('arastirmaNot')}</Yazi>
          </>
        )}
      </ScrollView>

      <View style={[s.alt, { paddingBottom: ic.bottom + BOSLUK.m, borderColor: r.cizgi, backgroundColor: r.zemin }]}>
        <Dugme
          tur="visne"
          etiket={adim === ONAY ? a('ilkBolumeGec') : a('devam')}
          alt={adim === ONAY ? tr('ilkBolumeGec') : dil && dil !== 'en' ? tr('devam') : undefined}
          devreDisi={!gecebilir}
          onPress={() => (adim === ONAY ? bitir() : setAdim(adim + 1))}
        />
      </View>
    </View>
  );
}

/** Karşılama: tek animasyon anı. Ad yukarıdan iner, slogan 5 dilde sırayla değişir. */
function Karsilama({ onBasla }: { onBasla: () => void }) {
  const r = useRenk();
  const ic = useSafeAreaInsets();
  const azalt = useReducedMotion();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (azalt) return;
    const t = setInterval(() => setI((x) => (x + 1) % SLOGANLAR.length), 2200);
    return () => clearInterval(t);
  }, [azalt]);
  const slogan = SLOGANLAR[i];
  return (
    <View style={[s.karsilama, { backgroundColor: r.gece, paddingTop: ic.top + 64, paddingBottom: ic.bottom + BOSLUK.xl }]}>
      <View style={{ gap: BOSLUK.l }}>
        <Animated.View entering={FadeInDown.duration(600).springify()} style={[s.perde, { backgroundColor: r.sari }]} />
        <Animated.View entering={FadeInDown.delay(120).duration(600)}>
          <Yazi tur="dev" renk={r.sari} style={{ fontSize: 72, lineHeight: 74 }} accessibilityRole="header">Sahne</Yazi>
        </Animated.View>
        <View style={{ minHeight: 64 }} accessibilityLiveRegion="none">
          {azalt ? (
            SLOGANLAR.map((sl) => (
              <Yazi key={sl.metin} tur="govde" renk={r.geceMetin} rtl={sl.rtl}>{sl.metin}</Yazi>
            ))
          ) : (
            <Animated.View key={i} entering={FadeInUp.duration(420)} exiting={FadeOut.duration(200)}>
              <Yazi tur="altBaslik" renk={r.geceMetin} rtl={slogan.rtl} style={slogan.rtl ? { textAlign: 'left' } : undefined}>{slogan.metin}</Yazi>
            </Animated.View>
          )}
        </View>
        <Animated.View entering={FadeIn.delay(500).duration(500)} style={s.noktalar}>
          {SLOGANLAR.map((sl, k) => (
            <View key={sl.metin} style={[s.nokta, { backgroundColor: k === i || azalt ? r.sari : 'rgba(255,255,255,0.22)' }]} />
          ))}
        </Animated.View>
      </View>
      <Animated.View entering={FadeInDown.delay(700).duration(500)} style={{ gap: BOSLUK.s }}>
        <Dugme tur="sari" etiket="Başla · Start" onPress={onBasla} />
        <Yazi tur="kucuk" renk={r.geceIkincil} style={{ textAlign: 'center' }}>Hesap yok · No account · لا حساب · بدون حساب · Без аккаунта</Yazi>
      </Animated.View>
    </View>
  );
}

/** Yöntem ekranı: büyük simge, başlık ve kısa açıklama sırayla gelir. */
function YontemEkrani({ sira, dil }: { sira: number; dil: Dil }) {
  const r = useRenk();
  const { a, rtl } = useYerel(dil);
  const y = YONTEM[sira];
  const yon = rtl ? { textAlign: 'right' as const, writingDirection: 'rtl' as const } : undefined;
  return (
    <View style={{ gap: BOSLUK.l, paddingTop: BOSLUK.l }}>
      <Animated.View entering={ZoomIn.duration(380)} style={[s.sahnePano, { backgroundColor: r.gece }]}>
        <View style={[s.buyukSimge, { backgroundColor: 'rgba(255,255,255,0.08)' }]}>
          <Simge ad={y.simge} renk={r.sari} boyut={44} />
        </View>
        <Ornek sira={sira} />
      </Animated.View>
      <Animated.View entering={FadeInDown.delay(150).duration(380)}>
        <Yazi tur="baslik" style={yon}>{a(y.baslik)}</Yazi>
      </Animated.View>
      <Animated.View entering={FadeInDown.delay(260).duration(380)}>
        <Yazi tur="govde" renk={r.ikincil} style={yon}>{a(y.metin)}</Yazi>
      </Animated.View>
    </View>
  );
}

/** Her yöntem ekranının küçük canlı örneği */
function Ornek({ sira }: { sira: number }) {
  const r = useRenk();
  if (sira === 0) {
    return (
      <View style={s.ornekSatir}>
        {['çay', 'misafir', 'kapı', 'abla'].map((k, i) => (
          <Animated.View key={k} entering={FadeInUp.delay(300 + i * 120).duration(320)} style={[s.ornekCip, { borderColor: 'rgba(255,255,255,0.25)' }]}>
            <Yazi tur="etiket" renk={r.geceMetin}>{k}</Yazi>
          </Animated.View>
        ))}
      </View>
    );
  }
  if (sira === 1) {
    return (
      <Animated.View entering={FadeInUp.delay(320).duration(360)} style={[s.altyazi, { backgroundColor: 'rgba(0,0,0,0.35)' }]}>
        <Yazi tur="govde" renk={r.geceMetin} style={{ textAlign: 'center' }}>— Kim ne dedi?</Yazi>
      </Animated.View>
    );
  }
  return (
    <View style={s.ornekSatir}>
      {['1', '2', '3', '4'].map((k, i) => (
        <Animated.View key={k} entering={FadeInUp.delay(300 + i * 120).duration(320)} style={[s.kutucuk, { backgroundColor: i === 3 ? r.sari : 'rgba(255,255,255,0.12)', height: 18 + i * 10 }]} />
      ))}
    </View>
  );
}

/** Gerçek bir sahne kartıyla deneme sorusu (video olmadan). */
function Deneme({ dil, cevap, setCevap }: { dil: Dil; cevap: number | null; setCevap: (n: number) => void }) {
  const r = useRenk();
  const { a, rtl } = useYerel(dil);
  // İlk bölümün ilk kartı değil: o kart sonra oturumda "zaten görülmüş" gelirdi (sentetik pilot)
  const adaylar = SAHNELER.flatMap((x) => x.kartlar).filter(sorulabilir);
  const kart = adaylar.find((k) => k.id === 'tbd-3') ?? adaylar[1] ?? SAHNELER[0].kartlar[0];
  const sik = siklar(kart, dil);
  const sira = useMemo(() => [1, 0, 2], []);
  const sikRtl = rtl && sik.dil !== 'en';
  const yon = rtl ? { textAlign: 'right' as const, writingDirection: 'rtl' as const } : undefined;
  return (
    <View style={{ gap: BOSLUK.m }}>
      <Yazi tur="baslik" style={yon}>{a('denemeBaslik')}</Yazi>
      <Yazi tur="kucuk" renk={r.ikincil} style={yon}>{a('denemeAciklama')}</Yazi>
      <Animated.View entering={FadeInDown.duration(360)} style={[s.denemeKart, { backgroundColor: r.salon }]}>
        <Yazi tur="etiket" renk={r.sari}>{karakter(kart.konusan)?.ad}</Yazi>
        <Yazi tur="altBaslik" renk={r.geceMetin}>“{kart.metin}”</Yazi>
      </Animated.View>
      {sira.map((i) => {
        const secildi = cevap === i;
        const dogru = i === 0;
        const goster = cevap !== null;
        const renk = goster && dogru ? r.dogru : secildi ? r.visne : r.cizgi;
        return (
          <Pressable
            key={i}
            disabled={goster}
            onPress={() => { setCevap(i); if (i === 0) titret.basari(); else titret.uyari(); }}
            accessibilityRole="button"
            accessibilityState={{ selected: secildi, disabled: goster }}
            style={[s.secenek, { borderColor: renk, backgroundColor: goster && dogru ? r.dogruZemin : r.yuzey }]}
          >
            <Yazi tur="govde" rtl={sikRtl} style={[{ flex: 1, fontWeight: '600' }, sikRtl ? { textAlign: 'left' } : undefined]}>{sik.metinler[i]}</Yazi>
            {goster && dogru ? <Simge ad="tamamDaire" renk={r.dogru} boyut={20} /> : null}
          </Pressable>
        );
      })}
      {cevap !== null && (
        <Animated.View entering={FadeIn.duration(300)}>
          <Yazi tur="govde" renk={cevap === 0 ? r.dogru : r.ikincil} style={[{ fontWeight: '600' }, yon]}>
            {a(cevap === 0 ? 'denemeDogru' : 'denemeYanlis')}
          </Yazi>
        </Animated.View>
      )}
    </View>
  );
}

function Secenek({ metin, alt, secili, onPress, rtl }: { metin: string; alt?: string; secili: boolean; onPress: () => void; rtl?: boolean }) {
  const r = useRenk();
  return (
    <Pressable
      onPress={() => { titret.secim(); onPress(); }}
      accessibilityRole="radio"
      accessibilityState={{ checked: secili }}
      style={({ pressed }) => [
        s.secenek,
        satirYonu(rtl),
        { backgroundColor: secili ? r.gece : r.yuzey, borderColor: secili ? r.gece : r.cizgi },
        pressed && { opacity: 0.85 },
      ]}
    >
      <View style={{ flex: 1 }}>
        <Yazi tur="govde" renk={secili ? r.geceMetin : r.metin} rtl={rtl} style={[{ fontWeight: '600', fontSize: 17 }, rtl ? { textAlign: 'left' } : undefined]}>{metin}</Yazi>
        {alt ? <Yazi tur="kucuk" renk={secili ? r.geceIkincil : r.ikincil}>{alt}</Yazi> : null}
      </View>
      {secili && <Simge ad="tamamDaire" renk={r.sari} boyut={22} />}
    </Pressable>
  );
}

/** Onay kutusu: ana metin öğrencinin dilinde, altında hukuken geçerli Türkçe metin. */
function Onay({ secili, onPress, metin, alt, rtl }: { secili: boolean; onPress: () => void; metin: string; alt?: string; rtl?: boolean }) {
  const r = useRenk();
  return (
    <Pressable
      onPress={() => { titret.secim(); onPress(); }}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: secili }}
      style={[s.onay, satirYonu(rtl)]}
    >
      <View style={[s.kutu, { borderColor: secili ? r.visne : r.cizgi, backgroundColor: secili ? r.visne : r.yuzey }]}>
        {secili && <Simge ad="tamam" renk={r.visneUstu} boyut={16} />}
      </View>
      <View style={{ flex: 1 }}>
        <Yazi tur="govde" rtl={rtl} style={rtl ? { textAlign: 'left' } : undefined}>{metin}</Yazi>
        {alt && alt !== metin ? <Yazi tur="kucuk" renk={r.ikincil}>{alt}</Yazi> : null}
      </View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  karsilama: { flex: 1, paddingHorizontal: BOSLUK.xl, justifyContent: 'space-between' },
  perde: { width: 56, height: 6, borderRadius: 3 },
  noktalar: { flexDirection: 'row', gap: 6 },
  nokta: { width: 6, height: 6, borderRadius: 3 },
  ust: { flexDirection: 'row', alignItems: 'center', gap: BOSLUK.m, paddingHorizontal: BOSLUK.l, paddingBottom: BOSLUK.s },
  geri: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  gec: { minHeight: 36, minWidth: 44, alignItems: 'center', justifyContent: 'center' },
  icerik: { padding: BOSLUK.l, paddingTop: BOSLUK.xl, gap: BOSLUK.m, maxWidth: 640, width: '100%', alignSelf: 'center' },
  secenekler: { gap: BOSLUK.s, marginTop: BOSLUK.s },
  secenek: { flexDirection: 'row', alignItems: 'center', gap: BOSLUK.m, minHeight: 58, borderRadius: KOSE.orta, borderWidth: 1.5, paddingHorizontal: BOSLUK.l, paddingVertical: BOSLUK.m },
  afisler: { flexDirection: 'row', flexWrap: 'wrap', gap: BOSLUK.m, marginTop: BOSLUK.s },
  afis: { width: '47%', borderRadius: KOSE.orta, borderWidth: 2, overflow: 'hidden' },
  afisResim: { width: '100%', aspectRatio: 16 / 9 },
  afisAlt: { flexDirection: 'row', alignItems: 'center', gap: BOSLUK.s, padding: BOSLUK.s, minHeight: 44 },
  cipler: { flexDirection: 'row', flexWrap: 'wrap', gap: BOSLUK.s, marginTop: BOSLUK.s },
  tur: { borderRadius: KOSE.orta, borderWidth: 1.5, paddingHorizontal: BOSLUK.l, paddingVertical: BOSLUK.s, minHeight: 48, justifyContent: 'center' },
  bilgi: { flexDirection: 'row', gap: BOSLUK.m, alignItems: 'center', borderRadius: KOSE.orta, borderWidth: 1, padding: BOSLUK.m },
  onay: { flexDirection: 'row', gap: BOSLUK.m, alignItems: 'flex-start', paddingVertical: BOSLUK.s },
  kutu: { width: 26, height: 26, borderRadius: 7, borderWidth: 2, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  alt: { paddingHorizontal: BOSLUK.l, paddingTop: BOSLUK.m, borderTopWidth: 1 },
  sahnePano: { borderRadius: KOSE.buyuk, padding: BOSLUK.xl, minHeight: 220, alignItems: 'center', justifyContent: 'center', gap: BOSLUK.l },
  buyukSimge: { width: 88, height: 88, borderRadius: 44, alignItems: 'center', justifyContent: 'center' },
  ornekSatir: { flexDirection: 'row', gap: BOSLUK.s, alignItems: 'flex-end', flexWrap: 'wrap', justifyContent: 'center' },
  ornekCip: { borderWidth: 1, borderRadius: KOSE.kucuk, paddingHorizontal: BOSLUK.m, paddingVertical: 6 },
  altyazi: { borderRadius: KOSE.kucuk, paddingHorizontal: BOSLUK.l, paddingVertical: BOSLUK.s },
  kutucuk: { width: 28, borderRadius: 6 },
  denemeKart: { borderRadius: KOSE.orta, padding: BOSLUK.l, gap: BOSLUK.s },
});
