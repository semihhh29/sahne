// Dizilerim: takip ettiğin diziler ve bölümleri, katalog (seçimlerine göre sıralı), içeriği olmayan sevilen türler ("Yakında"), "Dizi iste".
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import EkranBasligi from '@/bilesenler/EkranBasligi';
import { bolumBitti, useDurum } from '@/durum';
import type { MetinAnahtari } from '@/arayuz';
import { Bolum, bolumSahneleri, Dizi, turIcerikVar } from '@/icerik';
import { diziSirasi } from '@/oneri';
import { simdi } from '@/kayit';
import { Bolumcuk, BOSLUK, Dugme, Kart, KOSE, Simge, titret, useRenk, Yazi } from '@/tasarim';
import { bolumEtiketi, useYerel } from '@/yerel';

export default function Diziler() {
  const r = useRenk();
  const router = useRouter();
  const { ilerleme, profil, diziIste } = useDurum();
  const { a, g, ar, rtl } = useYerel();
  const [istek, setIstek] = useState('');
  const [gonderildi, setGonderildi] = useState<string | null>(null);
  // Seçimlerine göre sıralı (izlediğin dizi, sevdiğin tür, seviye uyumu)
  const sirali = diziSirasi(profil ?? { seviye: 'A2', izledigiDiziler: [], sevdigiTurler: [] }, ilerleme, simdi());
  const takipte = sirali.filter((d) => ilerleme.takip.includes(d.id));
  const digerleri = sirali.filter((d) => !ilerleme.takip.includes(d.id));
  const yakinda = (profil?.sevdigiTurler ?? []).filter((t) => !turIcerikVar(t));
  const sol = rtl ? { textAlign: 'left' as const } : undefined;

  return (
    <ScrollView style={{ backgroundColor: r.zemin }} contentInsetAdjustmentBehavior="automatic" contentContainerStyle={s.icerik} keyboardShouldPersistTaps="handled">
      <EkranBasligi baslik={a('dizilerim')} yerel={g('dizilerim')} rtl={rtl} ar={ar} />
      <Yazi tur="kucuk" renk={r.ikincil} rtl={ar}>{a('dizilerAciklama')}</Yazi>

      {takipte.map((d) => <DiziBlogu key={d.id} dizi={d} />)}

      {digerleri.length > 0 && (
        <>
          <Bolumcuk baslik={a('katalog')} alt={a('katalogAlt')} rtl={ar} />
          {digerleri.map((d) => <DiziBlogu key={d.id} dizi={d} />)}
        </>
      )}

      {yakinda.length > 0 && (
        <View style={s.yakinda}>
          {yakinda.map((t) => (
            <View key={t} style={[s.yakindaKutu, { borderColor: r.cizgi, backgroundColor: r.yuzey }]} accessibilityLabel={`${a(`tur_${t}` as MetinAnahtari)}, ${a('yakinda')}`}>
              <Yazi tur="etiket" renk={r.ikincil}>{a(`tur_${t}` as MetinAnahtari)}</Yazi>
              <Yazi tur="kucuk" renk={r.ikincil}>{a('yakinda')}</Yazi>
            </View>
          ))}
        </View>
      )}

      {/* Kapalı deneme: yayın sürümünde görünmez */}
      {__DEV__ && <Dugme tur="cizgi" simge="youtube" etiket={'Kendi dizini ekle (deneme)'} style={{ marginTop: BOSLUK.l }} onPress={() => router.push('/kendi-dizi')} />}

      <Bolumcuk baslik={a('diziIste')} alt={g('diziIste')} rtl={ar} />
      <Kart style={{ gap: BOSLUK.m }}>
        <Yazi tur="kucuk" renk={r.ikincil} rtl={ar}>{a('diziIsteAciklama')}</Yazi>
        {g('diziIsteAciklama') ? <Yazi tur="kucuk" renk={r.ikincil} rtl={rtl} style={sol}>{g('diziIsteAciklama')}</Yazi> : null}
        <TextInput
          value={istek}
          onChangeText={setIstek}
          placeholder={a('ornekDizi')}
          placeholderTextColor={r.ikincil}
          style={[s.girdi, { color: r.metin, borderColor: r.cizgi, backgroundColor: r.zemin }]}
          returnKeyType="send"
          onSubmitEditing={() => {
            if (!istek.trim()) return;
            diziIste(istek);
            setGonderildi(istek.trim());
            setIstek('');
          }}
          accessibilityLabel={a('diziAdi')}
        />
        <Dugme
          tur="cizgi"
          simge="arti"
          etiket={a('istegimiKaydet')}
          alt={g('istegimiKaydet')}
          rtl={rtl}
          devreDisi={!istek.trim()}
          onPress={() => {
            diziIste(istek);
            titret.basari();
            setGonderildi(istek.trim());
            setIstek('');
          }}
        />
        {gonderildi ? (
          <Yazi tur="kucuk" renk={r.dogru} rtl={ar}>{a('istekKaydedildi', { ad: gonderildi })}</Yazi>
        ) : null}
        {ilerleme.istekler.length > 0 && !gonderildi ? (
          <Yazi tur="kucuk" renk={r.ikincil} rtl={ar}>{a('isteklerin', { liste: ilerleme.istekler.map((i) => i.ad).join(', ') })}</Yazi>
        ) : null}
      </Kart>
    </ScrollView>
  );
}

function DiziBlogu({ dizi }: { dizi: Dizi }) {
  const r = useRenk();
  const { ilerleme, takipDegistir } = useDurum();
  const { a } = useYerel();
  const takip = ilerleme.takip.includes(dizi.id);
  return (
    <Kart style={{ marginTop: BOSLUK.m, padding: 0, overflow: 'hidden' }}>
      <View style={[s.diziUst, { backgroundColor: r.gece }]}>
        <View style={{ flex: 1 }}>
          <Yazi tur="baslik" renk={r.geceMetin}>{dizi.ad}</Yazi>
          <Yazi tur="kucuk" renk={r.geceIkincil}>{dizi.yil} · {dizi.tanitim}</Yazi>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: takip }}
          accessibilityLabel={`${dizi.ad}, ${a(takip ? 'takipte' : 'takibeAl')}`}
          onPress={() => {
            titret.secim();
            takipDegistir(dizi.id);
          }}
          style={[s.takip, { backgroundColor: takip ? 'rgba(255,255,255,0.12)' : r.sari }]}
        >
          {takip && <Simge ad="tamam" boyut={14} renk={r.geceMetin} />}
          <Yazi tur="etiket" renk={takip ? r.geceMetin : r.sariUstu}>{a(takip ? 'takipte' : 'takibeAl')}</Yazi>
        </Pressable>
      </View>
      <View style={{ paddingHorizontal: BOSLUK.l }}>
        {dizi.bolumler.map((b, i) => <BolumSatiri key={b.id} bolum={b} son={i === dizi.bolumler.length - 1} />)}
      </View>
    </Kart>
  );
}

function BolumSatiri({ bolum, son }: { bolum: Bolum; son: boolean }) {
  const r = useRenk();
  const router = useRouter();
  const { ilerleme } = useDurum();
  const { a } = useYerel();
  const sahneler = bolumSahneleri(bolum);
  const biten = sahneler.filter((x) => ilerleme.biten.includes(x.id)).length;
  const tamam = bolumBitti(ilerleme, bolum);
  const izlendi = ilerleme.izlenen.includes(bolum.id);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${bolumEtiketi(bolum, a)}, ${bolum.ad}, ${a('bolumOzet', { bitti: biten, n: sahneler.length })}`}
      onPress={() => router.push({ pathname: '/bolum/[id]', params: { id: bolum.id } })}
      style={({ pressed }) => [s.bolum, !son && { borderBottomWidth: 1, borderColor: r.cizgi }, pressed && { opacity: 0.6 }]}
    >
      <View style={[s.no, { backgroundColor: tamam ? r.dogruZemin : r.zemin }]}>
        {tamam ? <Simge ad="tamam" renk={r.dogru} boyut={18} /> : <Yazi tur="altBaslik">{bolum.no ?? '★'}</Yazi>}
      </View>
      <View style={{ flex: 1 }}>
        <Yazi tur="govde" style={{ fontWeight: '600' }}>{bolum.ad}</Yazi>
        <Yazi tur="kucuk" renk={r.ikincil}>
          {bolumEtiketi(bolum, a)} · {a('bolumOzet', { bitti: biten, n: sahneler.length })}{izlendi && !tamam ? ` · ${a('izledin')}` : ''}
        </Yazi>
      </View>
      <Simge ad="ileri" renk={r.ikincil} boyut={16} />
    </Pressable>
  );
}

const s = StyleSheet.create({
  yakinda: { flexDirection: 'row', flexWrap: 'wrap', gap: BOSLUK.s, marginTop: BOSLUK.s },
  yakindaKutu: { borderWidth: 1, borderStyle: 'dashed', borderRadius: KOSE.orta, padding: BOSLUK.m, minWidth: 140, flexGrow: 1, opacity: 0.8 },
  icerik: { padding: BOSLUK.l, paddingTop: BOSLUK.xl, paddingBottom: 120, maxWidth: 720, width: '100%', alignSelf: 'center' },
  diziUst: { padding: BOSLUK.l, flexDirection: 'row', gap: BOSLUK.m, alignItems: 'flex-start' },
  takip: { flexDirection: 'row', alignItems: 'center', gap: 4, borderRadius: KOSE.tam, paddingHorizontal: BOSLUK.m, paddingVertical: 8 },
  bolum: { flexDirection: 'row', alignItems: 'center', gap: BOSLUK.m, paddingVertical: BOSLUK.m, minHeight: 60 },
  no: { width: 40, height: 40, borderRadius: KOSE.kucuk, alignItems: 'center', justifyContent: 'center' },
  girdi: { borderWidth: 1, borderRadius: KOSE.kucuk, paddingHorizontal: BOSLUK.m, paddingVertical: 12, fontSize: 16 },
});
