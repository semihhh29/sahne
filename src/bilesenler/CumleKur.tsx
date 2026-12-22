// "Cümleyi kur": anlam öğrencinin dilinde, Türkçesi parçalardan. Bir kez yeniden deneme; sonra asıl replik çalar.
import { useState } from 'react';
import { AccessibilityInfo, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Altyazi from '@/bilesenler/Altyazi';
import { birlestir, karisik, kurKontrol } from '@/cumle-kur';
import { sagdanSola, siklar, yardim } from '@/diller';
import { karakter, karakterAdi, type Kart } from '@/sahneler';
import { BOSLUK, Dugme, KOSE, Simge, titret, useRenk, Yazi } from '@/tasarim';
import { useYerel } from '@/yerel';

/** dogru: ilk denemede kurdu mu (null = "Emin değilim"); ilk: ilk kurduğu cümle; deneme: 0-2 */
export type KurSonucu = { dogru: boolean | null; ilk: string; deneme: number };

/** Sayfanın durumu oturumda tutulur: ekran dönünce liste yeniden kurulur, yarım cümle ve deneme sayısı kaybolmamalı */
export type KurDurumu = {
  /** Seçilen parçaların yerleri (metin değil sıra) */
  secili: number[];
  ilk: string | null;
  kilitli: number;
  son: 'ayni' | 'baska' | 'cevap' | null;
};
const BOS: KurDurumu = { secili: [], ilk: null, kilitli: 0, son: null };

export default function CumleKur({ kart, ust, durum = BOS, onDurum, onSonuc, onIleri, onBildir }: {
  kart: Kart; ust: string; durum?: KurDurumu; onDurum: (d: KurDurumu) => void;
  onSonuc: (s: KurSonucu) => void; onIleri: () => void; onBildir: () => void;
}) {
  const r = useRenk();
  const { a, g, y, tr, ar, dil, rtl } = useYerel();
  const kur = kart.kur!;
  const [parcalar] = useState(() => karisik(kart.id, kur));
  const { secili, ilk, kilitli, son } = durum;
  const setSecili = (yeni: number[]) => onDurum({ ...durum, secili: yeni });
  const anlam = siklar(kart, dil);
  const anlamRtl = sagdanSola(anlam.dil);
  const yardimi = yardim(kart, dil);
  const yardimRtl = sagdanSola(yardimi.dil);

  const bitir = (sonuc: 'ayni' | 'baska' | 'cevap', s: KurSonucu) => {
    onDurum({ ...durum, son: sonuc });
    if (sonuc === 'cevap') titret.uyari();
    else titret.basari();
    AccessibilityInfo.announceForAccessibility(y(sonuc === 'ayni' ? 'kurDogru' : sonuc === 'baska' ? 'kurBaskaDogru' : 'kurCevap'));
    onSonuc(s);
  };

  const kontrolEt = () => {
    const metinler = secili.map((i) => parcalar[i]);
    const k = kurKontrol(kur, metinler);
    const kurulan = birlestir(metinler);
    const ilkDeneme = ilk === null;
    if (k.dogru || !ilkDeneme) {
      bitir(k.ayni ? 'ayni' : k.dogru ? 'baska' : 'cevap', { dogru: ilkDeneme && k.dogru, ilk: ilk ?? kurulan, deneme: ilkDeneme ? 1 : 2 });
      return;
    }
    onDurum({ secili: secili.slice(0, k.dogruBas), ilk: kurulan, kilitli: k.dogruBas, son: null });
    titret.uyari();
    AccessibilityInfo.announceForAccessibility(y(k.dogruBas ? 'kurTekrar' : 'kurTekrarBos'));
  };

  const sol = rtl ? { textAlign: 'left' as const } : undefined;
  const sonucAnahtari = son === 'ayni' ? 'kurDogru' : son === 'baska' ? 'kurBaskaDogru' : 'kurCevap';
  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={s.soru} nestedScrollEnabled>
      <View style={s.ust}>
        <Yazi tur="etiket" renk={r.ikincil} style={{ flex: 1 }}>{ust}</Yazi>
        <Pressable onPress={onBildir} accessibilityRole="button" hitSlop={10} style={s.bildir}>
          <Simge ad="bayrak" renk={r.ikincil} boyut={14} />
          <Yazi tur="kucuk" renk={r.ikincil}>{a('hataBildir')}</Yazi>
        </Pressable>
      </View>
      {!kart.dogrulandi && <Yazi tur="kucuk" renk={r.ikincil} rtl={ar}>{a('taslak')}</Yazi>}
      <Yazi tur="baslik" tr style={{ fontSize: 24, lineHeight: 28 }}>{tr('kurBaslik')}</Yazi>
      <Yazi tur="kucuk" renk={r.ikincil} rtl={rtl} style={sol}>{y('kurBaslik')} {y('kurAlt')}</Yazi>

      <View style={[s.anlam, { borderColor: r.sari }]}>
        <Yazi tur="etiket" renk={r.ikincil} rtl={rtl} style={sol}>{karakterAdi(karakter(kart.konusan), dil)}</Yazi>
        <Yazi tur="altBaslik" rtl={anlamRtl} style={anlamRtl ? { textAlign: 'left' } : undefined}>{anlam.metinler[0]}</Yazi>
      </View>

      <View style={[s.satir, s.cumle, { backgroundColor: r.gece }]}>
        {son ? (
          <Altyazi kart={kart} vurgula renk={r.geceMetin} vurguRenk={r.sari} onKelime={() => undefined} />
        ) : secili.length === 0 ? (
          <Yazi tur="kucuk" renk={r.geceIkincil} rtl={ar}>{a('kurBos')}</Yazi>
        ) : secili.map((i, sira) => (
          <Pressable
            key={i}
            disabled={sira < kilitli}
            onPress={() => { titret.secim(); setSecili(secili.filter((x) => x !== i)); }}
            accessibilityRole="button"
            accessibilityLanguage="tr-TR"
            accessibilityLabel={parcalar[i]}
            accessibilityHint={sira < kilitli ? undefined : y('kurCikar')}
            style={[s.parca, { borderColor: sira < kilitli ? r.sari : r.geceIkincil }]}
          >
            <Yazi tur="govde" tr renk={sira < kilitli ? r.sari : r.geceMetin} style={{ fontWeight: '600' }}>{parcalar[i]}</Yazi>
          </Pressable>
        ))}
      </View>

      {!son ? (
        <>
          {ilk !== null && (
            <View style={{ marginTop: BOSLUK.s }}>
              <Yazi tur="etiket" rtl={ar}>{a(kilitli ? 'kurTekrar' : 'kurTekrarBos')}</Yazi>
              {g('kurTekrar') ? <Yazi tur="kucuk" renk={r.ikincil} rtl={rtl} style={sol}>{g(kilitli ? 'kurTekrar' : 'kurTekrarBos')}</Yazi> : null}
            </View>
          )}
          <View style={[s.satir, { marginTop: BOSLUK.m }]}>
            {parcalar.map((p, i) => {
              // Kullanılan parça listeden kalkar: küçük ekranda "Kontrol et" görünür kalsın
              if (secili.includes(i)) return null;
              return (
                <Pressable
                  key={i}
                  onPress={() => { titret.secim(); setSecili([...secili, i]); }}
                  accessibilityRole="button"
                  accessibilityLanguage="tr-TR"
                  accessibilityLabel={p}
                  style={[s.parca, { backgroundColor: r.yuzey, borderColor: r.cizgi }]}
                >
                  <Yazi tur="govde" tr style={{ fontWeight: '600' }}>{p}</Yazi>
                </Pressable>
              );
            })}
          </View>
          <Dugme tur="visne" etiket={a('kurKontrol')} alt={g('kurKontrol')} rtl={rtl} devreDisi={secili.length <= kilitli} onPress={kontrolEt} style={{ marginTop: BOSLUK.l }} />
          <Pressable onPress={() => bitir('cevap', { dogru: ilk === null ? null : false, ilk: ilk ?? '', deneme: ilk === null ? 0 : 1 })} style={s.emin} accessibilityRole="button" hitSlop={8}>
            <Yazi tur="etiket" renk={r.ikincil}>{tr('eminDegilim')}{y('eminDegilim') !== tr('eminDegilim') ? ` · ${y('eminDegilim')}` : ''}</Yazi>
          </Pressable>
        </>
      ) : (
        <View style={{ gap: BOSLUK.s, marginTop: BOSLUK.m }}>
          <Yazi tur="etiket" renk={son === 'cevap' ? r.ikincil : r.dogru}>{tr(sonucAnahtari)}</Yazi>
          <Yazi tur="kucuk" renk={r.ikincil} rtl={rtl} style={sol}>{y(sonucAnahtari)}</Yazi>
          {kart.ek ? (
            <View style={[s.anlam, { borderColor: r.sari }]}>
              <Yazi tur="etiket">{kart.ek.ad}</Yazi>
              <Yazi tur="kucuk" renk={r.ikincil} rtl={yardimRtl} style={yardimRtl ? { textAlign: 'left' } : undefined}>{yardimi.aciklama}</Yazi>
            </View>
          ) : null}
          <Dugme tur="visne" etiket={a('sonraki')} alt={g('sonraki')} rtl={rtl} onPress={onIleri} style={{ marginTop: BOSLUK.s }} />
        </View>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  soru: { padding: BOSLUK.l, paddingBottom: BOSLUK.xxl, gap: 2 },
  ust: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: BOSLUK.s, marginBottom: BOSLUK.s },
  bildir: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 32 },
  anlam: { borderLeftWidth: 3, paddingLeft: BOSLUK.m, paddingVertical: 2, gap: 2, marginTop: BOSLUK.m },
  // Türkçe cümle her dilde soldan sağa dizilir
  satir: { ...(Platform.OS === 'web' ? null : { direction: 'ltr' as const }), flexDirection: 'row', flexWrap: 'wrap', gap: BOSLUK.s, alignItems: 'center' },
  cumle: { borderRadius: KOSE.orta, padding: BOSLUK.m, marginTop: BOSLUK.m, minHeight: 68 },
  parca: { minHeight: 44, justifyContent: 'center', borderWidth: 1.5, borderRadius: KOSE.kucuk, paddingHorizontal: BOSLUK.m, paddingVertical: BOSLUK.s },
  emin: { alignSelf: 'center', padding: BOSLUK.m, marginTop: BOSLUK.s },
});
