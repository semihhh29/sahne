// Tekrar: bugün tazelenecek cümleler (oturum olarak), kendi kelimelerin (kartla) ve favori sahnelerin.
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import EkranBasligi from '@/bilesenler/EkranBasligi';
import { kartBul, Oge, tazelenecekKartlar, tazelenecekKelimeler, useDurum } from '@/durum';
import { KendiKelime, simdi } from '@/kayit';
import { karakter } from '@/sahneler';
import { kalanSure, siradakiTekrar } from '@/tekrar';
import { Bolumcuk, BOSLUK, BosDurum, Dugme, Kart, KOSE, Simge, titret, useRenk, Yazi } from '@/tasarim';
import { useYerel } from '@/yerel';

export default function Tekrar() {
  const r = useRenk();
  const router = useRouter();
  const { ilerleme } = useDurum();
  const { a, g, ar, rtl } = useYerel();
  const kartlar = tazelenecekKartlar(ilerleme);
  const kelimeler = tazelenecekKelimeler(ilerleme);
  const favoriler = ilerleme.favoriler.map(kartBul).filter((o): o is Oge => !!o);
  const sol = rtl ? { textAlign: 'left' as const } : undefined;
  // Boş ekranda genel söz yerine bir sonraki tekrarın gerçek zamanı (konsey: UX)
  const sonraki = siradakiTekrar(ilerleme.hafiza);
  const kalan = sonraki === null ? null : kalanSure(sonraki - simdi());
  const bosAlt = kalan ? a('sonrakiTekrar', { zaman: a(kalan.anahtar, { n: kalan.n }) }) : a('tekrarBosAlt');

  return (
    <ScrollView style={{ backgroundColor: r.zemin }} contentInsetAdjustmentBehavior="automatic" contentContainerStyle={s.icerik}>
      <EkranBasligi baslik={a('tekrar')} yerel={g('tekrar')} rtl={rtl} ar={ar} />

      {kartlar.length === 0 && kelimeler.length === 0 ? (
        <Kart>
          <BosDurum
            simge="tamamDaire"
            metin={a('tekrarBosKisa')}
            alt={bosAlt}
            eylem={<Dugme tur="cizgi" etiket={a('dizilerimeGit')} alt={g('dizilerimeGit')} rtl={rtl} onPress={() => router.navigate('/diziler')} style={{ alignSelf: 'stretch' }} />}
          />
        </Kart>
      ) : null}

      {kartlar.length > 0 && (
        <Kart koyu style={{ gap: BOSLUK.s, padding: BOSLUK.xl }}>
          <Yazi tur="dev" renk={r.geceMetin}>{kartlar.length}</Yazi>
          <Yazi tur="altBaslik" renk={r.geceMetin} rtl={ar}>{a('tazelenecek')}</Yazi>
          {g('tazelenecek') ? <Yazi tur="kucuk" renk={r.geceIkincil} rtl={rtl} style={sol}>{g('tazelenecek')}</Yazi> : null}
          <Yazi tur="kucuk" renk={r.geceIkincil} rtl={ar}>{a('tekrarSure', { n: Math.max(1, Math.round(Math.min(kartlar.length, 8) * 0.5)) })}</Yazi>
          <Dugme
            tur="sari"
            simge="oynat"
            etiket={a('tekraraBasla')}
            alt={g('tekraraBasla')}
            rtl={rtl}
            style={{ marginTop: BOSLUK.m }}
            onPress={() => router.push({ pathname: '/oturum', params: { tur: 'tekrar' } })}
          />
        </Kart>
      )}

      {kelimeler.length > 0 && (
        <>
          <Bolumcuk baslik={a('kendiKelimelerin')} alt={a('kelimeBugun', { n: kelimeler.length })} rtl={ar} />
          <KelimeKarti kelime={kelimeler[0]} kalan={kelimeler.length} />
        </>
      )}

      {favoriler.length > 0 && (
        <>
          <Bolumcuk baslik={a('favoriCumleler')} alt={a('yalnizcaCihazda')} rtl={ar} />
          <Kart style={{ paddingVertical: 0 }}>
            {favoriler.map((o, i) => (
              <Pressable
                key={o.kart.id}
                onPress={() => router.push({ pathname: '/oturum', params: { tur: 'tekrar', id: o.kart.id } })}
                accessibilityRole="button"
                style={({ pressed }) => [s.fav, i > 0 && { borderTopWidth: 1, borderColor: r.cizgi }, pressed && { opacity: 0.6 }]}
              >
                <Simge ad="kalpDolu" renk={r.visne} boyut={18} />
                <View style={{ flex: 1 }}>
                  <Yazi tur="govde" style={{ fontWeight: '600' }} satir={2}>{o.kart.metin}</Yazi>
                  <Yazi tur="kucuk" renk={r.ikincil}>{karakter(o.kart.konusan)?.ad} · {o.sahne.dizi}</Yazi>
                </View>
                <Simge ad="oynat" renk={r.ikincil} boyut={16} />
              </Pressable>
            ))}
          </Kart>
        </>
      )}
    </ScrollView>
  );
}

function KelimeKarti({ kelime, kalan }: { kelime: KendiKelime; kalan: number }) {
  const r = useRenk();
  const { kelimeCevapla } = useDurum();
  const { a, g, ar, rtl } = useYerel();
  const [acik, setAcik] = useState(false);
  return (
    <Kart style={{ gap: BOSLUK.m }}>
      <Pressable onPress={() => { titret.secim(); setAcik(true); }} style={[s.kelime, { backgroundColor: r.zemin }]} accessibilityRole="button" accessibilityLabel={kelime.tr}>
        <Yazi tur="baslik">{kelime.tr}</Yazi>
        {acik ? (
          <Yazi tur="govde" renk={r.ikincil} rtl={rtl}>{kelime.anlam || a('anlamYok')}</Yazi>
        ) : (
          <Yazi tur="kucuk" renk={r.ikincil} rtl={ar}>{a('anlaminiHatirla')}</Yazi>
        )}
      </Pressable>
      {acik && (
        <View style={{ flexDirection: 'row', gap: BOSLUK.s }}>
          <Dugme tur="cizgi" etiket={a('tekrarGoster')} alt={g('tekrarGoster')} rtl={rtl} style={{ flex: 1 }} onPress={() => { kelimeCevapla(kelime, false); setAcik(false); }} />
          <Dugme tur="visne" etiket={a('biliyorum')} alt={g('biliyorum')} rtl={rtl} style={{ flex: 1 }} onPress={() => { titret.basari(); kelimeCevapla(kelime, true); setAcik(false); }} />
        </View>
      )}
      <Yazi tur="kucuk" renk={r.ikincil} style={{ textAlign: 'center' }}>{a('kelimeKaldi', { n: kalan })}</Yazi>
    </Kart>
  );
}

const s = StyleSheet.create({
  icerik: { padding: BOSLUK.l, paddingTop: BOSLUK.xl, gap: BOSLUK.m, paddingBottom: 120, maxWidth: 720, width: '100%', alignSelf: 'center' },
  fav: { flexDirection: 'row', alignItems: 'center', gap: BOSLUK.m, paddingVertical: BOSLUK.m },
  kelime: { borderRadius: KOSE.orta, padding: BOSLUK.xl, alignItems: 'center', gap: BOSLUK.s, minHeight: 130, justifyContent: 'center' },
});
