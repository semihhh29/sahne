// Bugün: en fazla 3 şey. Sıradaki bölüm (sade, açılır), (varsa) tazelenecek cümleler, haftalık hedef.
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import BolumKarti from '@/bilesenler/BolumKarti';
import EkranBasligi from '@/bilesenler/EkranBasligi';
import { saatMetni } from '@/bilesenler/SaatSecici';
import { DILLER } from '@/diller';
import { bolumAnlasilan, hepsiBitti, siradakiOneri, tazelenecekKartlar, tazelenecekKelimeler, useDurum } from '@/durum';
import { dizi } from '@/icerik';
import type { Gerekce } from '@/oneri';
import { seviyeOnerisi } from '@/seviye';
import type { MetinAnahtari } from '@/arayuz';
import { haftaOzeti } from '@/kayit';
import { BOSLUK, Dugme, IlerlemeHalkasi, Kart, KOSE, Simge, useRenk, Yazi } from '@/tasarim';
import { planAnahtari, tarihMetni, useYerel } from '@/yerel';

export default function Bugun() {
  const r = useRenk();
  const router = useRouter();
  const { ilerleme, olaylar, profil, seviyeDegistir, seviyeOneriReddet } = useDurum();
  const { a, g, ar, rtl, dil, turkce } = useYerel();
  // Sıradaki bölüm: kurala dayalı öneri; gerekçesi öğrenciye gösterilir ("X dediğin için Y")
  const oneri = siradakiOneri(ilerleme, profil);
  const bolum = oneri.bolum;
  const anlasilan = bolumAnlasilan(ilerleme, bolum);
  const bitti = hepsiBitti(ilerleme);
  const bekleyen = tazelenecekKartlar(ilerleme).length + tazelenecekKelimeler(ilerleme).length;
  const hafta = haftaOzeti(olaylar);
  const hedef = ilerleme.haftalikHedef;
  const [bugun] = useState(() => new Date());
  const tarih = tarihMetni(bugun, dil, turkce);
  const plan = planAnahtari(profil?.planYeri);
  const yer = plan ? a(plan) : profil?.planYeri ?? '';
  const haftaAlt = profil?.hatirlatma
    ? a('haftaHedefSaat', { saat: saatMetni(profil.hatirlatma) })
    : profil?.hatirlatma === undefined && yer ? a('haftaHedefAlt', { yer }) : a('haftaHedefSerbest');

  // "Senin için" özeti: seviye, sevilen türler, açıklama dili. Dokununca Ben sekmesindeki seçimler açılır.
  const turAdlari = (profil?.sevdigiTurler ?? []).slice(0, 2).map((t) => a(`tur_${t}` as MetinAnahtari));
  const ozet = [profil?.seviye, ...turAdlari, DILLER.find((x) => x.kod === profil?.dil)?.ad].filter(Boolean).join(' · ');

  // Seviye önerisi: son cevaplar çok iyi ya da zorsa sorulur; seviye sessizce değişmez. Reddedilirse 3 gün sorulmaz.
  const sonDegisim = Math.max(profil?.kayitZamani ?? 0, ...olaylar.filter((o) => o.tip === 'profil_degisti' && o.deger?.startsWith('seviye:')).map((o) => o.zaman));
  const cevaplar = olaylar
    .filter((o) => (o.tip === 'cevap' || o.tip === 'emin_degilim') && o.zaman > sonDegisim && o.sahneId)
    .map((o) => ({ sahneId: o.sahneId!, dogru: o.dogru === true }));
  const reddedildi = ilerleme.seviyeOneriReddi && bugun.getTime() - ilerleme.seviyeOneriReddi < 3 * 86_400_000;
  const onerilenSeviye = profil && !reddedildi ? seviyeOnerisi(profil.seviye, cevaplar) : null;
  const yukari = onerilenSeviye && profil ? ['A1', 'A2', 'B1', 'B2'].indexOf(onerilenSeviye) > ['A1', 'A2', 'B1', 'B2'].indexOf(profil.seviye) : false;

  return (
    <ScrollView
      style={{ backgroundColor: r.zemin }}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={s.icerik}
    >
      <EkranBasligi ust={tarih} baslik={a('bugun')} yerel={g('bugun')} rtl={rtl} ar={ar} />

      {bitti && (
        <Kart style={{ gap: BOSLUK.xs }}>
          <Yazi tur="altBaslik" rtl={ar}>{a('hepsiBitti')}</Yazi>
          <Yazi tur="kucuk" renk={r.ikincil} rtl={ar}>{a('hepsiBittiAlt')}</Yazi>
        </Kart>
      )}

      {ozet ? (
        <Kart style={s.satir} erisim={a('seninIcin', { ozet })} onPress={() => router.push('/ben')}>
          <View style={{ flex: 1, gap: 2 }}>
            <Yazi tur="etiket" rtl={ar}>{a('seninIcin', { ozet })}</Yazi>
            <Yazi tur="kucuk" renk={r.ikincil} rtl={ar}>{a('azSahneNot')}</Yazi>
          </View>
          <Simge ad="ileri" renk={r.ikincil} boyut={16} />
        </Kart>
      ) : null}

      {onerilenSeviye && profil && (
        <Kart style={{ gap: BOSLUK.s }}>
          <Yazi tur="altBaslik" rtl={ar}>{a(yukari ? 'seviyeOneriYukari' : 'seviyeOneriAsagi', { seviye: onerilenSeviye })}</Yazi>
          <View style={{ flexDirection: 'row', gap: BOSLUK.s, flexWrap: 'wrap' }}>
            <Dugme tur="visne" etiket={a('evetDegistir')} onPress={() => seviyeDegistir(onerilenSeviye, 'oneri')} style={{ flexGrow: 1 }} />
            <Dugme tur="cizgi" etiket={a('simdilikKalsin')} onPress={seviyeOneriReddet} style={{ flexGrow: 1 }} />
          </View>
        </Kart>
      )}

      <BolumKarti bolum={bolum} />
      {oneri.gerekce.length > 0 && (
        <View style={[s.gerekceler, { marginTop: -BOSLUK.s }]}>
          {oneri.gerekce.map((gr: Gerekce) => (
            <View key={gr} style={[s.gerekce, { backgroundColor: r.yuzey, borderColor: r.cizgi }]}>
              <Yazi tur="kucuk" renk={r.ikincil}>
                {a(GEREKCE_ANAHTAR[gr])}{gr === 'izledigin' || gr === 'takip' ? ` · ${dizi(bolum.diziId)?.ad ?? ''}` : ''}{gr === 'sevdiginTur' ? ` · ${(dizi(bolum.diziId)?.turler ?? []).filter((t) => profil?.sevdigiTurler?.includes(t)).map((t) => a(`tur_${t}` as MetinAnahtari)).join(', ')}` : ''}
              </Yazi>
            </View>
          ))}
        </View>
      )}
      {anlasilan.n > 0 && (
        <Yazi tur="kucuk" renk={r.ikincil} rtl={ar} style={{ marginTop: -BOSLUK.s, paddingHorizontal: BOSLUK.s }}>
          {a('bolumAnladin', { n: anlasilan.n, toplam: anlasilan.toplam })}
        </Yazi>
      )}

      {bekleyen > 0 && (
        <Kart
          style={s.satir}
          erisim={a('tazelenecekSayi', { n: bekleyen })}
          onPress={() => router.push('/tekrar')}
        >
          <View style={[s.daire, { backgroundColor: r.zemin }]}>
            <Simge ad="tekrar" renk={r.visne} />
          </View>
          <View style={{ flex: 1 }}>
            <Yazi tur="altBaslik" rtl={ar}>{a('tazelenecekSayi', { n: bekleyen })}</Yazi>
            {g('tazelenecekSayi', { n: bekleyen }) ? (
              <Yazi tur="kucuk" renk={r.ikincil} rtl={rtl} style={rtl ? { textAlign: 'left' } : undefined}>{g('tazelenecekSayi', { n: bekleyen })}</Yazi>
            ) : null}
          </View>
          <Simge ad="ileri" renk={r.ikincil} boyut={16} />
        </Kart>
      )}

      <Kart style={s.satir}>
        <IlerlemeHalkasi oran={hafta.sahne / hedef} boyut={58}>
          <Yazi tur="etiket">{Math.min(hafta.sahne, 99)}/{hedef}</Yazi>
        </IlerlemeHalkasi>
        <View style={{ flex: 1 }}>
          <Yazi tur="altBaslik" rtl={ar}>{a('haftaHedef')}</Yazi>
          <Yazi tur="kucuk" renk={r.ikincil} rtl={ar}>
            {hafta.sahne >= hedef ? a('hedefeUlastin') : haftaAlt}
          </Yazi>
          {g('haftaHedef') ? <Yazi tur="kucuk" renk={r.ikincil} rtl={rtl} style={rtl ? { textAlign: 'left' } : undefined}>{g('haftaHedef')}</Yazi> : null}
        </View>
      </Kart>
    </ScrollView>
  );
}

const GEREKCE_ANAHTAR: Record<Gerekce, MetinAnahtari> = {
  devam: 'gerekceDevam', tekrarVakti: 'gerekceTekrarVakti', izledigin: 'gerekceIzledigin',
  sevdiginTur: 'gerekceSevdiginTur', seviyene: 'gerekceSeviyene', takip: 'gerekceTakip',
};

const s = StyleSheet.create({
  gerekceler: { flexDirection: 'row', flexWrap: 'wrap', gap: BOSLUK.xs, paddingHorizontal: BOSLUK.xs },
  gerekce: { borderRadius: KOSE.tam, borderWidth: 1, paddingHorizontal: BOSLUK.s, paddingVertical: 2 },
  icerik: { padding: BOSLUK.l, paddingTop: BOSLUK.xl, gap: BOSLUK.m, paddingBottom: 120, maxWidth: 720, width: '100%', alignSelf: 'center' },
  satir: { flexDirection: 'row', alignItems: 'center', gap: BOSLUK.l },
  daire: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
});
