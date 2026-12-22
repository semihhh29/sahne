// Bugün ekranındaki sıradaki bölüm: kapalıyken tek satır ve ana düğme; dokununca yerinde açılır (bağlam, 10 kelime).
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';
import { bolumBitti, useDurum } from '@/durum';
import { Bolum, bolumSahneleri, dizi } from '@/icerik';
import { BOSLUK, Dugme, IlerlemeHalkasi, KOSE, Simge, titret, useRenk, Yazi } from '@/tasarim';
import { bolumEtiketi, kelimeAnlami, useYerel } from '@/yerel';

export default function BolumKarti({ bolum }: { bolum: Bolum }) {
  const r = useRenk();
  const router = useRouter();
  const { ilerleme, bolumIzlendi } = useDurum();
  const { a, g, ar, rtl, dil } = useYerel();
  const [acik, setAcik] = useState(false);
  const sahneler = bolumSahneleri(bolum);
  const biten = sahneler.filter((s) => ilerleme.biten.includes(s.id)).length;
  const izlendi = ilerleme.izlenen.includes(bolum.id);
  const tamam = bolumBitti(ilerleme, bolum);
  const d = dizi(bolum.diziId);
  const kaynak = sahneler[0]?.kaynak;
  const kapak = kaynak?.tur === 'youtube' ? `https://i.ytimg.com/vi/${kaynak.videoId}/mqdefault.jpg` : null;
  const ozet = `${bolumEtiketi(bolum, a)} · ${a('bolumOzet', { bitti: biten, n: sahneler.length })}`;

  const oturumuAc = () => {
    if (!izlendi) bolumIzlendi(bolum);
    router.push({ pathname: '/oturum', params: { tur: 'bolum', id: bolum.id } });
  };
  const anaEtiket = izlendi || biten > 0 ? 'sahnelereDevam' : 'izledimSahnelere';

  return (
    <Animated.View layout={LinearTransition.duration(260)} style={[s.kart, { backgroundColor: r.gece }]}>
      <Pressable
        onPress={() => { titret.secim(); setAcik(!acik); }}
        accessibilityRole="button"
        accessibilityState={{ expanded: acik }}
        accessibilityLabel={`${d?.ad}, ${bolum.ad}, ${ozet}`}
        accessibilityHint={a(acik ? 'gizle' : 'ayrintilar')}
        style={({ pressed }) => [s.satir, pressed && { opacity: 0.85 }]}
      >
        <View style={[s.kapak, { backgroundColor: 'rgba(255,255,255,0.08)' }]}>
          {kapak ? <Image source={{ uri: kapak }} style={StyleSheet.absoluteFill} accessibilityIgnoresInvertColors /> : null}
          <View style={s.kapakOrta}>
            <IlerlemeHalkasi oran={sahneler.length ? biten / sahneler.length : 0} boyut={40} kalinlik={4} renk={r.sari} zemin="rgba(0,0,0,0.45)">
              {tamam ? <Simge ad="tamam" renk={r.sari} boyut={16} /> : <Yazi tur="etiket" renk={r.geceMetin}>{biten}</Yazi>}
            </IlerlemeHalkasi>
          </View>
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Yazi tur="etiket" renk={r.sari}>{d?.ad}</Yazi>
          <Yazi tur="altBaslik" renk={r.geceMetin} satir={2}>{bolum.ad}</Yazi>
          <Yazi tur="kucuk" renk={r.geceIkincil} rtl={ar}>{ozet}</Yazi>
        </View>
        <View style={{ transform: [{ rotate: acik ? '180deg' : '0deg' }] }}>
          <Simge ad="asagi" renk={r.geceIkincil} boyut={18} />
        </View>
      </Pressable>

      {acik && (
        <Animated.View entering={FadeIn.duration(220)} exiting={FadeOut.duration(120)} style={{ gap: BOSLUK.m }}>
          <Yazi tur="govde" renk={r.geceIkincil}>{bolum.baglam}</Yazi>
          <View style={s.kelimeler}>
            {bolum.kelimeler.map((k) => (
              <View key={k.tr} style={[s.kelime, { borderColor: 'rgba(255,255,255,0.18)' }]}>
                <Yazi tur="etiket" renk={r.geceMetin}>{k.tr}</Yazi>
                <Yazi tur="kucuk" renk={r.geceIkincil} rtl={rtl} style={{ fontSize: 12, textAlign: 'left' }}>{kelimeAnlami(bolum.id, k, dil)}</Yazi>
              </View>
            ))}
          </View>
          <Dugme
            tur="geceSade"
            etiket={a('kelimeleriCalis')}
            alt={g('kelimeleriCalis')}
            rtl={rtl}
            style={{ minHeight: 48 }}
            onPress={() => router.push({ pathname: '/bolum/[id]', params: { id: bolum.id } })}
          />
        </Animated.View>
      )}

      {tamam ? (
        <View style={s.tamam}>
          <Simge ad="tamamDaire" renk={r.sari} boyut={20} />
          <Yazi tur="etiket" renk={r.geceMetin} rtl={ar} style={{ flex: 1 }}>{a('bolumTamamUzun')}</Yazi>
        </View>
      ) : (
        <Dugme tur="sari" simge="oynat" etiket={a(anaEtiket)} alt={g(anaEtiket)} rtl={rtl} onPress={oturumuAc} />
      )}
    </Animated.View>
  );
}

const s = StyleSheet.create({
  kart: { borderRadius: KOSE.buyuk + 4, padding: BOSLUK.l, gap: BOSLUK.l, overflow: 'hidden' },
  satir: { flexDirection: 'row', alignItems: 'center', gap: BOSLUK.m, minHeight: 72 },
  kapak: { width: 76, height: 76, borderRadius: KOSE.orta, overflow: 'hidden' },
  kapakOrta: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(10,16,40,0.35)' },
  kelimeler: { flexDirection: 'row', flexWrap: 'wrap', gap: BOSLUK.s },
  kelime: { borderWidth: 1, borderRadius: KOSE.kucuk, paddingHorizontal: BOSLUK.m, paddingVertical: 6 },
  tamam: { flexDirection: 'row', alignItems: 'center', gap: BOSLUK.s },
});
