import { useState } from 'react';
// Ben: ilerleme, "Türkçe hayatım" (yapabildiklerim), karakterler ve ayarlar.
import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Alert, Pressable, ScrollView, Share, StyleSheet, TextInput, View } from 'react-native';
import { ogretmenRaporu } from '@/rapor';
import EkranBasligi from '@/bilesenler/EkranBasligi';
import { DILLER } from '@/diller';
import { PILOT_TASLAK, useDurum } from '@/durum';
import { ekSayilari, kelimeSayilari, SURUM, yetkinlik } from '@/kayit';
import { KARAKTERLER, SAHNELER } from '@/sahneler';
import { aynala, Bolumcuk, BOSLUK, Cip, Dugme, Kart, KOSE, satirYonu, Simge, SimgeAdi, titret, useRenk, Yazi } from '@/tasarim';
import { METIN } from '@/arayuz';
import SaatSecici, { saatMetni } from '@/bilesenler/SaatSecici';
import type { MetinAnahtari } from '@/arayuz';
import { DIZILER, TURLER, turIcerikVar } from '@/icerik';
import { seviyeAyari } from '@/seviye';
import { hatalariOku } from '@/hata-gunlugu';
import { toplamAnlasilan } from '@/olcum';
import { useYerel } from '@/yerel';

export default function Ben() {
  const r = useRenk();
  const router = useRouter();
  const d = useDurum();
  const { ilerleme, olaylar, profil } = d;
  const { a, g, y, ar, rtl, turkce } = useYerel();
  const yt = yetkinlik(olaylar, ilerleme.hafiza);
  const ekler = ekSayilari(olaylar);
  const kendi = kelimeSayilari(ilerleme.hafiza);
  const kendiToplam = kendi.yeni + kendi.ogreniliyor + kendi.oturdu;
  const kutuToplam = yt.yeni + yt.ogreniliyor + yt.oturdu;
  const anlasilan = toplamAnlasilan(ilerleme.karakterler);
  const yapabildiklerim = SAHNELER.filter((s) => ilerleme.biten.includes(s.id));
  const karakterler = KARAKTERLER.filter((k) => ilerleme.karakterler[k.id]);

  // Veri dosya olarak paylaşılır: büyük günlük metin mesajına sığmayabilir (Android Binder sınırı, konsey)
  const disaAktar = async () => {
    // Hata günlüğü de dosyaya girer (pilotta hatanın kaynağını görmenin tek yolu; yalnızca JS hataları)
    const hatalar = await hatalariOku();
    const veri = JSON.stringify({ surum: SURUM, uygulamaSurumu: Constants.expoConfig?.version, profil, ilerleme, olaylar, hatalar });
    try {
      if (!(await Sharing.isAvailableAsync())) throw new Error('paylasim yok');
      const tarih = new Date().toISOString().slice(0, 10);
      const dosya = new File(Paths.cache, `sahne-veri-${profil?.ogrenciId ?? 'ogrenci'}-${tarih}.json`);
      if (dosya.exists) dosya.delete();
      dosya.create();
      dosya.write(veri);
      await Sharing.shareAsync(dosya.uri, { mimeType: 'application/json', UTI: 'public.json', dialogTitle: a('verimBaslik') });
    } catch {
      // Dosya paylaşılamazsa eski yol: metin olarak
      Share.share({ title: a('verimBaslik'), message: veri });
    }
  };

  const [kod, setKod] = useState(profil?.sinifKodu ?? '');
  const [saatAcik, setSaatAcik] = useState(false);
  // Geliştirici: ekran hatası tetikler (ErrorBoundary ve hata günlüğü doğrulaması için)
  const [hataDene, setHataDene] = useState(false);
  if (hataDene) throw new Error('Deneme hatası (geliştirici)');
  const kodKaydet = () => {
    const temiz = kod.trim().slice(0, 24);
    if (profil && temiz !== (profil.sinifKodu ?? '')) d.profilAyarla({ ...profil, sinifKodu: temiz || undefined });
  };

  // Öğretmen raporu: CSV dosyası, öğrencinin kendi paylaşımıyla gider (sunucu yok)
  const ogretmeneGonder = async () => {
    if (!profil) return;
    kodKaydet();
    const csv = ogretmenRaporu(olaylar, kod.trim(), profil.ogrenciId, Date.now(), 4, profil);
    d.olay('ogretmen_rapor', { deger: kod.trim() || undefined });
    try {
      const tarih = new Date().toISOString().slice(0, 10);
      const dosya = new File(Paths.cache, `sahne-rapor-${kod.trim().replace(/[^\w-]/g, '') || 'sinif'}-${tarih}.csv`);
      if (dosya.exists) dosya.delete();
      dosya.create();
      dosya.write(csv);
      await Sharing.shareAsync(dosya.uri, { mimeType: 'text/csv', UTI: 'public.comma-separated-values-text', dialogTitle: a('ogretmeneGonder') });
    } catch {
      Share.share({ title: a('ogretmeneGonder'), message: csv });
    }
  };

  const sil = () => {
    titret.uyari();
    // Geri alınamaz işlem: metin hem öğrencinin dilinde hem Türkçe, eksiksiz.
    Alert.alert(a('veriyiSil'), `${y('silOnay')}\n\n${METIN.silOnay.tr}`, [
      { text: a('iptal'), style: 'cancel' },
      { text: a('sil'), style: 'destructive', onPress: () => d.hepsiniSifirla() },
    ]);
  };

  return (
    <ScrollView style={{ backgroundColor: r.zemin }} contentInsetAdjustmentBehavior="automatic" contentContainerStyle={s.icerik}>
      <EkranBasligi baslik={a('ben')} yerel={g('ben')} rtl={rtl} ar={ar} />

      <View style={[s.sayilar, satirYonu(rtl)]}>
        <Sayi deger={anlasilan} etiket={a('anlasilan')} alt={g('anlasilan')} rtl={ar} />
        <Sayi deger={yt.altyazisiz} etiket={a('altyazisizAnlasilan')} alt={g('altyazisizAnlasilan')} rtl={ar} />
        <Sayi deger={ilerleme.biten.length} etiket={a('bitenSahne')} alt={g('bitenSahne')} rtl={ar} />
      </View>

      {kutuToplam > 0 && (
        <>
          <Bolumcuk baslik={a('hafizan')} alt={a('hafizanAlt')} rtl={ar} />
          <Kart style={{ gap: BOSLUK.m }}>
            <View style={s.dagilim} accessibilityLabel={`${a('kutuYeni')} ${yt.yeni}, ${a('kutuOgreniliyor')} ${yt.ogreniliyor}, ${a('kutuOturdu')} ${yt.oturdu}`}>
              {yt.yeni > 0 && <View style={{ flex: yt.yeni, backgroundColor: r.visne }} />}
              {yt.ogreniliyor > 0 && <View style={{ flex: yt.ogreniliyor, backgroundColor: r.sari }} />}
              {yt.oturdu > 0 && <View style={{ flex: yt.oturdu, backgroundColor: r.dogru }} />}
            </View>
            <View style={s.lejant}>
              <Lejant renk={r.visne} metin={a('kutuYeni')} sayi={yt.yeni} />
              <Lejant renk={r.sari} metin={a('kutuOgreniliyor')} sayi={yt.ogreniliyor} />
              <Lejant renk={r.dogru} metin={a('kutuOturdu')} sayi={yt.oturdu} />
            </View>
          </Kart>
        </>
      )}

      {ekler.length > 0 && (
        <>
          <Bolumcuk baslik={a('ekBeceri')} alt={a('ekBeceriAlt')} rtl={ar} />
          <Kart style={{ gap: BOSLUK.s }}>
            {ekler.map((e) => (
              <View key={e.ek} style={s.ekSatir}>
                <Yazi tur="etiket" style={{ flex: 1 }}>{e.ek}</Yazi>
                <Yazi tur="kucuk" renk={r.ikincil} rtl={ar}>{a('ekSayisi', { n: e.deneme, d: e.dogru })}</Yazi>
              </View>
            ))}
          </Kart>
        </>
      )}

      {kendiToplam > 0 && (
        <>
          <Bolumcuk baslik={a('kendiKelimelerin')} alt={g('kendiKelimelerin')} rtl={ar} />
          <Kart>
            <View style={s.lejant}>
              <Lejant renk={r.visne} metin={a('kutuYeni')} sayi={kendi.yeni} />
              <Lejant renk={r.sari} metin={a('kutuOgreniliyor')} sayi={kendi.ogreniliyor} />
              <Lejant renk={r.dogru} metin={a('kutuOturdu')} sayi={kendi.oturdu} />
            </View>
            {/* Kelime defteri: son eklenenler önde */}
            <View style={{ gap: 6, marginTop: BOSLUK.m }}>
              {[...ilerleme.kendiKelimeleri].reverse().slice(0, 30).map((k) => (
                <Yazi key={k.id} tur="kucuk" rtl={rtl}>
                  <Yazi tur="kucuk" tr style={{ fontWeight: '700' }}>{k.tr}</Yazi>{k.anlam ? `  ${k.anlam}` : ''}
                </Yazi>
              ))}
            </View>
          </Kart>
        </>
      )}

      <Bolumcuk baslik={a('turkceHayatim')} alt={g('turkceHayatim')} rtl={ar} />
      <Kart style={{ gap: BOSLUK.m }}>
        {yapabildiklerim.length === 0 ? (
          <Yazi tur="kucuk" renk={r.ikincil} rtl={ar}>{a('turkceHayatimBos')}</Yazi>
        ) : (
          yapabildiklerim.map((s) => (
            <View key={s.id} style={{ flexDirection: 'row', gap: BOSLUK.s, alignItems: 'flex-start' }}>
              <Simge ad="tamamDaire" renk={r.dogru} boyut={18} />
              <Yazi tur="govde" style={{ flex: 1 }}>{s.yapabilirim}</Yazi>
            </View>
          ))
        )}
      </Kart>

      {karakterler.length > 0 && (
        <>
          <Bolumcuk baslik={a('karakterler')} alt={g('karakterler')} rtl={ar} />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: BOSLUK.s }}>
            {karakterler.map((k) => (
              <View key={k.id} style={[s.karakter, { backgroundColor: r.yuzey, borderColor: r.cizgi }]}>
                <Yazi tur="etiket">{k.ad}</Yazi>
                <Yazi tur="kucuk" renk={r.ikincil}>{k.dizi} · {a('cumleSayisi', { n: (ilerleme.karakterler[k.id] ?? []).length })}</Yazi>
              </View>
            ))}
          </View>
        </>
      )}

      <Bolumcuk baslik={a('ayarlar')} alt={g('ayarlar')} rtl={ar} />
      <Kart style={{ gap: BOSLUK.m }}>
        <Yazi tur="etiket" rtl={ar}>{a('anaDil')}{g('anaDil') ? ` · ${g('anaDil')}` : ''}</Yazi>
        <View style={[s.cipler, satirYonu(rtl)]}>
          {DILLER.map((dl) => (
            <Cip key={dl.kod} metin={dl.ad} secili={profil?.dil === dl.kod} onPress={() => profil && d.profilAyarla({ ...profil, dil: dl.kod })} />
          ))}
        </View>
        <Yazi tur="etiket" rtl={ar} style={{ marginTop: BOSLUK.s }}>{a('arayuzDili')}{g('arayuzDili') ? ` · ${g('arayuzDili')}` : ''}</Yazi>
        <View style={[s.cipler, satirYonu(rtl)]}>
          <Cip metin={y('arayuzBenimDilim')} secili={!turkce} onPress={() => profil && d.profilAyarla({ ...profil, arayuzDili: 'yerel' })} />
          <Cip metin="Türkçe" alt={y('arayuzTurkce') === 'Türkçe' ? undefined : y('arayuzTurkce')} rtl={rtl} secili={turkce} onPress={() => profil && d.profilAyarla({ ...profil, arayuzDili: 'turkce' })} />
        </View>
        <Yazi tur="kucuk" renk={r.ikincil} rtl={rtl}>{y('arayuzNot')}</Yazi>
        <Yazi tur="etiket" rtl={ar} style={{ marginTop: BOSLUK.s }}>{a('haftalikHedef')}{g('haftalikHedef') ? ` · ${g('haftalikHedef')}` : ''}</Yazi>
        <View style={[s.cipler, satirYonu(rtl)]}>
          {[1, 2, 3, 5].map((n) => (
            <Cip key={n} metin={a('sahneSayisi', { n })} secili={ilerleme.haftalikHedef === n} onPress={() => d.hedefAyarla(n)} />
          ))}
        </View>
        <Yazi tur="etiket" rtl={ar} style={{ marginTop: BOSLUK.s }}>{a('seviye')}{g('seviye') ? ` · ${g('seviye')}` : ''}</Yazi>
        <View style={[s.cipler, satirYonu(rtl)]}>
          {(['A1', 'A2', 'B1', 'B2'] as const).map((sv) => (
            <Cip key={sv} metin={sv} secili={profil?.seviye === sv} onPress={() => d.seviyeDegistir(sv, 'ben')} />
          ))}
        </View>
        <Yazi tur="kucuk" renk={profil && seviyeAyari(profil.seviye).icerikNotu ? r.metin : r.ikincil} rtl={ar}>
          {a(profil && seviyeAyari(profil.seviye).icerikNotu === 'zorlayici' ? 'seviyeNotZorlayici' : profil && seviyeAyari(profil.seviye).icerikNotu === 'meydanOkuma' ? 'seviyeNotMeydan' : 'seviyeEtki')}
        </Yazi>
      </Kart>

      {/* Seçimlerin: sıralamayı ve hatırlatmayı değiştiren cevaplar; kurulumda verilenler burada düzeltilir */}
      {profil && (
        <Kart style={{ gap: BOSLUK.s, marginTop: BOSLUK.m }}>
          <Yazi tur="altBaslik" rtl={ar}>{a('secimlerin')}</Yazi>
          <Yazi tur="kucuk" renk={r.ikincil} rtl={ar}>{a('secimlerinAlt')}</Yazi>
          <Yazi tur="etiket" rtl={ar} style={{ marginTop: BOSLUK.s }}>{a('izlediginBaslik')}</Yazi>
          <View style={[s.cipler, satirYonu(rtl)]}>
            {DIZILER.map((dz) => {
              const izl = profil.izledigiDiziler ?? [];
              const secili = izl.includes(dz.id);
              return (
                <Cip key={dz.id} metin={dz.ad} secili={secili} onPress={() => d.secimleriAyarla({
                  izledigiDiziler: secili ? izl.filter((x) => x !== dz.id) : [...izl, dz.id],
                  sevdigiTurler: profil.sevdigiTurler ?? [], hicIzlemedim: false,
                })} />
              );
            })}
          </View>
          <Yazi tur="etiket" rtl={ar} style={{ marginTop: BOSLUK.s }}>{a('turBaslik')}</Yazi>
          <View style={[s.cipler, satirYonu(rtl)]}>
            {TURLER.map((t) => {
              const tl = profil.sevdigiTurler ?? [];
              const secili = tl.includes(t);
              return (
                <Cip key={t} metin={a(`tur_${t}` as MetinAnahtari)} alt={turIcerikVar(t) ? undefined : a('yakinda')} secili={secili} onPress={() => d.secimleriAyarla({
                  izledigiDiziler: profil.izledigiDiziler ?? [], hicIzlemedim: profil.hicIzlemedim ?? false,
                  sevdigiTurler: secili ? tl.filter((x) => x !== t) : [...tl, t],
                })} />
              );
            })}
          </View>
          {profil.hatirlatma !== undefined && (
            <Yazi tur="etiket" rtl={ar} style={{ marginTop: BOSLUK.s }}>
              {profil.hatirlatma ? a('hatirlatmaSaat', { saat: saatMetni(profil.hatirlatma) }) : a('hatirlatmaKapali')}
            </Yazi>
          )}
          {saatAcik ? (
            <SaatSecici baslikGoster={false} baslangic={profil.hatirlatma}
              onKaydet={(h) => { d.hatirlatmaAyarla(h); setSaatAcik(false); }}
              onIstemiyorum={() => { d.hatirlatmaAyarla(null); setSaatAcik(false); }} />
          ) : (
            <Dugme tur="cizgi" etiket={a('hatirlatmaSec')} onPress={() => setSaatAcik(true)} />
          )}
          <Pressable
            accessibilityRole="button"
            style={{ minHeight: 44, justifyContent: 'center', marginTop: BOSLUK.s }}
            onPress={() => d.secimleriAyarla({ izledigiDiziler: [], sevdigiTurler: [], hicIzlemedim: false })}
          >
            <Yazi tur="etiket" renk={r.visne} rtl={ar}>{a('secimleriSifirla')}</Yazi>
          </Pressable>
        </Kart>
      )}

      {d.kayitHatasi && (
        <Yazi tur="kucuk" renk={r.visne} rtl={ar} style={{ marginTop: BOSLUK.m }} accessibilityRole="alert">{a('kayitHatasi')}</Yazi>
      )}
      <Kart style={{ gap: BOSLUK.s, marginTop: BOSLUK.m }}>
        <Yazi tur="etiket" rtl={ar}>{a('sinifKodu')}</Yazi>
        <Yazi tur="kucuk" renk={r.ikincil} rtl={ar}>{a('sinifKoduAlt')}</Yazi>
        <TextInput
          value={kod}
          onChangeText={setKod}
          onEndEditing={kodKaydet}
          autoCapitalize="characters"
          autoCorrect={false}
          maxLength={24}
          accessibilityLabel={a('sinifKodu')}
          style={[s.girdi, { borderColor: r.cizgi, color: r.metin, backgroundColor: r.zemin }]}
        />
      </Kart>
      <Kart style={{ paddingVertical: 0, marginTop: BOSLUK.m }}>
        <Satir simge="mesaj" metin={a('ogretmeneGonder')} alt={a('ogretmeneGonderAlt')} rtl={ar} onPress={ogretmeneGonder} />
      </Kart>

      <Kart style={{ paddingVertical: 0, marginTop: BOSLUK.m }}>
        <Satir simge="kilit" metin={a('aydinlatmaMetni')} alt={g('aydinlatmaMetni') ?? a('verilerCihazda')} rtl={ar} onPress={() => router.push('/aydinlatma')} />
        <Satir simge="disari" metin={a('veriyiDisaAktar')} alt={g('veriyiDisaAktar')} rtl={ar} onPress={disaAktar} ust />
        <Satir simge="cop" metin={a('veriyiSil')} alt={g('veriyiSil')} rtl={ar} onPress={sil} ust tehlikeli />
      </Kart>

      <Yazi tur="kucuk" renk={r.ikincil} style={{ textAlign: 'center', marginTop: BOSLUK.l }}>
        Sahne {Constants.expoConfig?.version ?? ''}{PILOT_TASLAK ? ' · pilot' : ''} · v{SURUM}{'\n'}{a('ogrenciKimligi', { id: profil?.ogrenciId.slice(0, 8) ?? '' })}
        {profil?.arastirmaOnayi ? `\n${a('pilottasin')}` : ''}
      </Yazi>
      {__DEV__ && (
        <Pressable onPress={() => router.push('/zamanlama')} accessibilityRole="link" style={{ alignSelf: 'center', padding: BOSLUK.s }}>
          <Yazi tur="kucuk" renk={r.visne}>Zamanlama aracı (geliştirici)</Yazi>
        </Pressable>
      )}
      {__DEV__ && (
        <Pressable onPress={() => setHataDene(true)} accessibilityRole="button" style={{ alignSelf: 'center', padding: BOSLUK.s }}>
          <Yazi tur="kucuk" renk={r.visne}>Hata günlüğünü dene (geliştirici)</Yazi>
        </Pressable>
      )}
    </ScrollView>
  );
}

function Lejant({ renk, metin, sayi }: { renk: string; metin: string; sayi: number }) {
  const r = useRenk();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: renk }} />
      <Yazi tur="kucuk" renk={r.ikincil}>{metin} · {sayi}</Yazi>
    </View>
  );
}

function Sayi({ deger, etiket, alt, rtl }: { deger: number; etiket: string; alt?: string; rtl?: boolean }) {
  const r = useRenk();
  return (
    <View style={[s.sayi, { backgroundColor: r.yuzey, borderColor: r.cizgi }]}>
      <Yazi tur="baslik" style={rtl && { textAlign: 'right' }}>{deger}</Yazi>
      <Yazi tur="kucuk" renk={r.ikincil} rtl={rtl}>{etiket}</Yazi>
      {alt ? <Yazi tur="kucuk" renk={r.ikincil} style={{ fontSize: 12 }}>{alt}</Yazi> : null}
    </View>
  );
}

function Satir({ simge, metin, alt, onPress, ust, tehlikeli, rtl }: {
  simge: SimgeAdi; metin: string; alt?: string; onPress: () => void; ust?: boolean; tehlikeli?: boolean; rtl?: boolean;
}) {
  const r = useRenk();
  const renk = tehlikeli ? r.visne : r.metin;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [s.satir, satirYonu(rtl), ust && { borderTopWidth: 1, borderColor: r.cizgi }, pressed && { opacity: 0.6 }]}
    >
      <Simge ad={simge} renk={renk} boyut={20} />
      <View style={{ flex: 1 }}>
        <Yazi tur="govde" renk={renk} rtl={rtl} style={{ fontWeight: '600' }}>{metin}</Yazi>
        {alt ? <Yazi tur="kucuk" renk={r.ikincil} rtl={rtl}>{alt}</Yazi> : null}
      </View>
      <View style={aynala(rtl)}><Simge ad="ileri" renk={r.ikincil} boyut={14} /></View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  girdi: { borderWidth: 1, borderRadius: 12, minHeight: 48, paddingHorizontal: BOSLUK.m, fontSize: 17 },
  ekSatir: { flexDirection: 'row', alignItems: 'center', gap: BOSLUK.s, minHeight: 32 },
  icerik: { padding: BOSLUK.l, paddingTop: BOSLUK.xl, paddingBottom: 120, maxWidth: 720, width: '100%', alignSelf: 'center' },
  sayilar: { flexDirection: 'row', gap: BOSLUK.s },
  sayi: { flex: 1, borderWidth: 1, borderRadius: KOSE.orta, padding: BOSLUK.m },
  karakter: { borderRadius: KOSE.orta, borderWidth: 1, padding: BOSLUK.m, minWidth: 140, flexGrow: 1 },
  cipler: { flexDirection: 'row', flexWrap: 'wrap', gap: BOSLUK.s },
  dagilim: { flexDirection: 'row', height: 12, borderRadius: 6, overflow: 'hidden', gap: 2 },
  lejant: { flexDirection: 'row', flexWrap: 'wrap', columnGap: BOSLUK.l, rowGap: 4 },
  satir: { flexDirection: 'row', alignItems: 'center', gap: BOSLUK.m, paddingVertical: BOSLUK.m, minHeight: 56 },
});
