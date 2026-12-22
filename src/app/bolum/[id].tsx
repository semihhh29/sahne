// Bölüm sayfası: bölümden önce bağlam ve 10 kelime, sonra "Bölümü izledim" ve sahneler.
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDurum } from '@/durum';
import { bolum as bolumBul, bolumSahneleri, dizi, youtubeBaglantisi } from '@/icerik';
import { Bolumcuk, BOSLUK, BosDurum, Cip, Dugme, Kart, KOSE, Simge, titret, useRenk, Yazi } from '@/tasarim';
import { karakter } from '@/sahneler';
import { seviyeAyari } from '@/seviye';
import { bolumEtiketi, kelimeAnlami, useYerel } from '@/yerel';

export default function BolumSayfasi() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const r = useRenk();
  const router = useRouter();
  const ic = useSafeAreaInsets();
  const { ilerleme, profil, bolumIzlendi, kelimeEkle } = useDurum();
  const { a, g, y, ar, dil, rtl } = useYerel();
  const [acik, setAcik] = useState<string | null>(null);
  const [yeniTr, setYeniTr] = useState('');
  const [yeniAnlam, setYeniAnlam] = useState('');
  const b = bolumBul(id);

  if (!b) return <BosDurum simge="uyari" metin={a('bolumBulunamadi')} />;

  const d = dizi(b.diziId);
  const sahneler = bolumSahneleri(b);
  const izlendi = ilerleme.izlenen.includes(b.id);
  const kendi = ilerleme.kendiKelimeleri.filter((k) => k.bolumId === b.id);
  const sol = rtl ? { textAlign: 'left' as const } : undefined;
  // Seviye: önden gösterilen kelime sayısı (A1 hepsi ve anlamı açık, A2 10, B1 5, B2 yok: "önce tahmin et")
  const ayar = seviyeAyari(profil?.seviye);
  const kelimeler = ayar.kelimeSayisi === null ? b.kelimeler : b.kelimeler.slice(0, ayar.kelimeSayisi);
  const anlamAcik = ayar.kelimeSayisi === null;
  // Diziyi izlememiş öğrenciye ilk açılışta karakter tanıtımı
  const yeniDizi = !(profil?.izledigiDiziler ?? []).includes(b.diziId) && !sahneler.some((x) => ilerleme.biten.includes(x.id));
  const kisiler = [...new Set(sahneler.flatMap((x) => x.kartlar.map((k) => k.konusan)))].map((k) => karakter(k)).filter((k) => !!k);

  const oturum = () => {
    if (!izlendi) bolumIzlendi(b);
    titret.basari();
    router.push({ pathname: '/oturum', params: { tur: 'bolum', id: b.id } });
  };

  return (
    <>
      <Stack.Screen options={{ title: b.ad }} />
      <ScrollView style={{ backgroundColor: r.zemin }} contentContainerStyle={[s.icerik, { paddingTop: ic.top + 56 }]} keyboardShouldPersistTaps="handled">
        <Yazi tur="etiket" renk={r.visne}>{d?.ad} · {bolumEtiketi(b, a)}</Yazi>
        <Yazi tur="dev" style={{ marginTop: 4 }} accessibilityRole="header">{b.ad}</Yazi>
        <View style={[s.kunye, { borderColor: r.cizgi }]}>
          <Simge ad="youtube" boyut={16} renk={r.ikincil} />
          <Yazi tur="kucuk" renk={r.ikincil} rtl={ar} style={{ flex: 1 }}>{a('kaynak')}</Yazi>
        </View>

        <Kart style={{ marginTop: BOSLUK.l, gap: BOSLUK.s }}>
          <Yazi tur="etiket" renk={r.ikincil} rtl={ar}>{a('izlemedenOnce')}</Yazi>
          <Yazi tur="govde">{b.baglam}</Yazi>
        </Kart>

        {yeniDizi && kisiler.length > 0 && (
          <Kart style={{ marginTop: BOSLUK.m, gap: BOSLUK.s }}>
            <Yazi tur="etiket" renk={r.ikincil} rtl={ar}>{a('karakterTanitim')}</Yazi>
            {kisiler.map((k) => (
              <Yazi key={k!.id} tur="kucuk"><Yazi tur="etiket">{k!.ad}</Yazi> · {k!.aciklama}</Yazi>
            ))}
          </Kart>
        )}

        {kelimeler.length > 0 && (
          <>
            <Bolumcuk baslik={a('onKelime')} alt={anlamAcik ? undefined : a('dokunAnlam')} rtl={ar} />
            <View style={s.cipler}>
              {kelimeler.map((k) => (
                <Cip
                  key={k.tr}
                  metin={k.tr}
                  alt={anlamAcik || acik === k.tr ? kelimeAnlami(b.id, k, dil) : undefined}
                  secili={acik === k.tr}
                  rtl={rtl}
                  onPress={() => setAcik(acik === k.tr ? null : k.tr)}
                />
              ))}
            </View>
          </>
        )}

        <View style={{ marginTop: BOSLUK.xl, gap: BOSLUK.s }}>
          <Dugme
            tur="visne"
            simge={izlendi ? 'oynat' : 'tamam'}
            etiket={a(izlendi ? 'sahnelereGec' : 'bolumuIzledim')}
            alt={g(izlendi ? 'sahnelereGec' : 'bolumuIzledim')}
            rtl={rtl}
            onPress={oturum}
            devreDisi={sahneler.length === 0}
          />
          {sahneler[0] && (
            <Dugme
              tur="cizgi"
              simge="youtube"
              etiket={a('youtubedaBolum')}
              alt={g('youtubedaBolum')}
              rtl={rtl}
              onPress={() => { const u = youtubeBaglantisi(sahneler[0], true); if (u) Linking.openURL(u); }}
            />
          )}
        </View>

        <Bolumcuk baslik={a('sahnelerBaslik')} alt={a('sahnelerAlt', { n: sahneler.length })} rtl={ar} />
        {sahneler.map((sh, i) => {
          const bitti = ilerleme.biten.includes(sh.id);
          return (
            <Pressable
              key={sh.id}
              accessibilityRole="button"
              accessibilityLabel={`${i + 1}. ${sh.baslik}, ${sh.seviye}`}
              onPress={oturum}
              style={({ pressed }) => [s.sahne, i > 0 && { borderTopWidth: 1, borderColor: r.cizgi }, pressed && { opacity: 0.6 }]}
            >
              <View style={[s.sira, { backgroundColor: bitti ? r.dogruZemin : r.yuzey, borderColor: r.cizgi }]}>
                {bitti ? <Simge ad="tamam" renk={r.dogru} boyut={16} /> : <Yazi tur="etiket">{i + 1}</Yazi>}
              </View>
              <View style={{ flex: 1 }}>
                <Yazi tur="govde" style={{ fontWeight: '600' }}>{sh.baslik}</Yazi>
                <Yazi tur="kucuk" renk={r.ikincil}>{sh.yapabilirim}</Yazi>
              </View>
              <Yazi tur="etiket" renk={r.ikincil}>{sh.seviye}</Yazi>
              <Simge ad="ileri" renk={r.ikincil} boyut={16} />
            </Pressable>
          );
        })}

        <Bolumcuk baslik={a('kendiKelimelerin')} alt={a('kendiKelimeAlt')} rtl={ar} />
        <Kart style={{ gap: BOSLUK.s }}>
          {g('kelimeEkle') ? <Yazi tur="kucuk" renk={r.ikincil} rtl={rtl} style={sol}>{g('kelimeEkle')}</Yazi> : null}
          <TextInput
            value={yeniTr}
            onChangeText={setYeniTr}
            placeholder={a('turkceKelime')}
            placeholderTextColor={r.ikincil}
            autoCapitalize="none"
            style={[s.girdi, { color: r.metin, borderColor: r.cizgi, backgroundColor: r.zemin }]}
            accessibilityLabel={a('turkceKelime')}
          />
          <TextInput
            value={yeniAnlam}
            onChangeText={setYeniAnlam}
            placeholder={y('anlamiIstege')}
            placeholderTextColor={r.ikincil}
            style={[s.girdi, { color: r.metin, borderColor: r.cizgi, backgroundColor: r.zemin }, rtl && { writingDirection: 'rtl', textAlign: 'right' }]}
            accessibilityLabel={y('anlami')}
          />
          <Dugme
            tur="cizgi"
            simge="arti"
            etiket={a('kelimeyiEkle')}
            alt={g('kelimeyiEkle')}
            rtl={rtl}
            devreDisi={!yeniTr.trim()}
            onPress={() => {
              kelimeEkle(yeniTr, yeniAnlam, b.id);
              titret.basari();
              setYeniTr('');
              setYeniAnlam('');
            }}
          />
          {kendi.length > 0 && (
            <View style={[s.cipler, { marginTop: BOSLUK.s }]}>
              {kendi.map((k) => <Cip key={k.id} metin={k.tr} alt={k.anlam || undefined} rtl={rtl} />)}
            </View>
          )}
        </Kart>

        <Pressable onPress={() => router.back()} style={{ alignSelf: 'center', marginTop: BOSLUK.xl, padding: BOSLUK.m }} accessibilityRole="button">
          <Yazi tur="etiket" renk={r.ikincil}>{a('geri')}</Yazi>
        </Pressable>
      </ScrollView>
    </>
  );
}

const s = StyleSheet.create({
  icerik: { padding: BOSLUK.l, paddingBottom: 80, maxWidth: 720, width: '100%', alignSelf: 'center' },
  kunye: { flexDirection: 'row', alignItems: 'center', gap: BOSLUK.s, borderTopWidth: 1, borderBottomWidth: 1, paddingVertical: BOSLUK.s, marginTop: BOSLUK.m },
  cipler: { flexDirection: 'row', flexWrap: 'wrap', gap: BOSLUK.s },
  sahne: { flexDirection: 'row', alignItems: 'center', gap: BOSLUK.m, paddingVertical: BOSLUK.m },
  sira: { width: 32, height: 32, borderRadius: 16, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  girdi: { borderWidth: 1, borderRadius: KOSE.kucuk, paddingHorizontal: BOSLUK.m, paddingVertical: 12, fontSize: 16 },
});
