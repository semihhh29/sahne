// Geliştirici aracı: kart zamanlarını dinleyip 100 ms adımlarla düzeltir, kontrol listesini dışa aktarır.
// Yalnızca geliştirme modunda açılır (Ben sekmesinin altındaki bağlantı da yalnızca orada görünür).
import { Redirect } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Share, StyleSheet, useWindowDimensions, View } from 'react-native';
import Oynatici from '@/oynatici/Oynatici';
import { aralik, Kart as KartTipi, karakter, SAHNELER, videoKimligi } from '@/sahneler';
import { BOSLUK, Cip, Dugme, Kart, useRenk, Yazi } from '@/tasarim';

type Ayar = { basMs: number; sonMs: number; dinlendi: boolean; dogru: boolean; sapmaMs?: number };

/** Cümle sonunda bundan fazla geç durmak sonraki cümleyi duyurur */
const SAPMA_SINIRI = 300;
const TUM_KARTLAR = SAHNELER.flatMap((s, si) => s.kartlar.map((_, ki) => [si, ki] as const));

export default function Zamanlama() {
  const r = useRenk();
  const { width } = useWindowDimensions();
  const [sahneNo, setSahneNo] = useState(0);
  const [kartNo, setKartNo] = useState(0);
  const [oynat, setOynat] = useState(0);
  const [ayarlar, setAyarlar] = useState<Record<string, Ayar>>({});
  // Tümünü ölç: her kart çalınır, sapması yazılır, sıradakine geçilir
  const [olcum, setOlcum] = useState(false);

  if (!__DEV__) return <Redirect href="/" />;

  const sahne = SAHNELER[sahneNo];
  const kart = sahne.kartlar[kartNo];
  const ayar: Ayar = ayarlar[kart.id] ?? { basMs: kart.basMs, sonMs: kart.sonMs, dinlendi: false, dogru: kart.dogrulandi };
  const guncelKart: KartTipi = { ...kart, basMs: ayar.basMs, sonMs: ayar.sonMs };
  const { bas, son } = aralik(sahne, guncelKart);
  const videoId = videoKimligi(sahne);

  const degistir = (yeni: Partial<Ayar>, yenidenCal = true) => {
    setAyarlar((a) => ({ ...a, [kart.id]: { ...ayar, ...yeni } }));
    if (yenidenCal) setOynat((n) => n + 1);
  };
  const kaydir = (alan: 'basMs' | 'sonMs', ms: number) => degistir({ [alan]: Math.max(0, ayar[alan] + ms) });

  const disaAktar = () => {
    const satirlar = SAHNELER.flatMap((s) =>
      s.kartlar.map((k) => {
        const a = ayarlar[k.id];
        const degisti = a && (a.basMs !== k.basMs || a.sonMs !== k.sonMs);
        return { id: k.id, basMs: a?.basMs ?? k.basMs, sonMs: a?.sonMs ?? k.sonMs, degisti: !!degisti, dinlendi: !!a?.dinlendi, sapmaMs: a?.sapmaMs ?? null, dogru: a?.dogru ?? k.dogrulandi };
      }),
    );
    const olculen = satirlar.filter((x) => x.sapmaMs !== null).map((x) => x.sapmaMs as number);
    const asan = olculen.filter((x) => x > SAPMA_SINIRI).length;
    const ozet = `${satirlar.filter((x) => x.dinlendi).length}/${satirlar.length} kart dinlendi, ${satirlar.filter((x) => x.degisti).length} zaman değişti, sapma en çok ${olculen.length ? Math.max(...olculen) : '-'} ms, ${asan} kart ${SAPMA_SINIRI} ms sınırını aştı`;
    Share.share({ message: `${ozet}\n${JSON.stringify(satirlar, null, 1)}` });
  };

  return (
    <ScrollView style={{ backgroundColor: r.zemin }} contentContainerStyle={{ paddingBottom: BOSLUK.xl }}>
      {videoId ? (
        <Oynatici
          key={videoId}
          videoId={videoId}
          bas={bas}
          son={son}
          oynatSayaci={oynat}
          hiz={1}
          genislik={width}
          onBitti={(sapmaMs) => {
            setAyarlar((a) => ({ ...a, [kart.id]: { ...ayar, dinlendi: true, sapmaMs } }));
            if (!olcum) return;
            const i = TUM_KARTLAR.findIndex(([si, ki]) => si === sahneNo && ki === kartNo);
            const sonraki = TUM_KARTLAR[i + 1];
            if (!sonraki) { setOlcum(false); return; }
            setTimeout(() => { setSahneNo(sonraki[0]); setKartNo(sonraki[1]); setOynat((n) => n + 1); }, 700);
          }}
          onDokun={() => setOynat((n) => n + 1)}
        />
      ) : (
        <Yazi tur="kucuk" style={{ padding: BOSLUK.m }}>Bu sahnenin YouTube kaynağı yok.</Yazi>
      )}

      <View style={{ padding: BOSLUK.m, gap: BOSLUK.m }}>
        <View style={s.sira}>
          {SAHNELER.map((x, i) => (
            <Cip key={x.id} metin={x.id} secili={i === sahneNo} onPress={() => { setSahneNo(i); setKartNo(0); setOynat((n) => n + 1); }} />
          ))}
        </View>
        <View style={s.sira}>
          {sahne.kartlar.map((k, i) => (
            <Cip key={k.id} metin={`${i + 1}${sapmaIsareti(ayarlar[k.id])}`} secili={i === kartNo} onPress={() => { setKartNo(i); setOynat((n) => n + 1); }} />
          ))}
        </View>

        <Kart>
          <Yazi tur="etiket" renk={r.ikincil}>{kart.id} · {karakter(kart.konusan)?.ad ?? kart.konusan}</Yazi>
          <Yazi tur="altBaslik" style={{ marginTop: 4 }}>{kart.metin}</Yazi>
          <Yazi tur="kucuk" renk={r.ikincil} style={{ marginTop: BOSLUK.s }}>
            Videoda {bas.toFixed(1)}–{son.toFixed(1)} sn · sahne başından {ayar.basMs}–{ayar.sonMs} ms
            {ayar.basMs !== kart.basMs || ayar.sonMs !== kart.sonMs ? ` (önce ${kart.basMs}–${kart.sonMs})` : ''}
          </Yazi>
          {ayar.sapmaMs !== undefined ? (
            <Yazi tur="etiket" renk={ayar.sapmaMs > SAPMA_SINIRI ? r.visne : r.dogru} style={{ marginTop: 4 }}>
              Son ölçüm: hedeften {ayar.sapmaMs} ms sonra durdu{ayar.sapmaMs > SAPMA_SINIRI ? ' (sınır aşıldı)' : ''}
            </Yazi>
          ) : null}
        </Kart>

        {(['basMs', 'sonMs'] as const).map((alan) => (
          <View key={alan} style={s.sira}>
            <Yazi tur="etiket" style={{ width: 48 }}>{alan === 'basMs' ? 'Baş' : 'Son'}</Yazi>
            <Cip metin="−500" onPress={() => kaydir(alan, -500)} />
            <Cip metin="−100" onPress={() => kaydir(alan, -100)} />
            <Cip metin="+100" onPress={() => kaydir(alan, 100)} />
            <Cip metin="+500" onPress={() => kaydir(alan, 500)} />
          </View>
        ))}

        <Dugme etiket="Yeniden çal" tur="cizgi" simge="yinele" onPress={() => setOynat((n) => n + 1)} />
        <Dugme
          etiket={ayar.dogru ? 'Metin, zaman ve konuşan doğru ✓' : 'Metin, zaman ve konuşan doğru'}
          tur={ayar.dogru ? 'sari' : 'cizgi'}
          onPress={() => degistir({ dogru: !ayar.dogru }, false)}
        />
        <Dugme
          etiket={olcum ? 'Ölçümü durdur' : `Tüm kartları sırayla ölç (${TUM_KARTLAR.length})`}
          tur="cizgi"
          onPress={() => {
            if (olcum) return setOlcum(false);
            setOlcum(true); setSahneNo(0); setKartNo(0); setOynat((n) => n + 1);
          }}
        />
        <Dugme etiket="Kontrol listesini dışa aktar" tur="visne" onPress={disaAktar} />
        <Yazi tur="kucuk" renk={r.ikincil}>
          {'Dışa aktarılan JSON’daki basMs/sonMs değerleri src/sahneler.ts içine elle işlenir; “dogru” olanların dogrulandi alanı true yapılır.'}
        </Yazi>
      </View>
    </ScrollView>
  );
}

function sapmaIsareti(a?: Ayar) {
  if (a?.sapmaMs !== undefined) return a.sapmaMs > SAPMA_SINIRI ? ' !' : ' ✓';
  return a?.dinlendi ? ' ✓' : '';
}

const s = StyleSheet.create({
  sira: { flexDirection: 'row', flexWrap: 'wrap', gap: BOSLUK.s, alignItems: 'center' },
});
