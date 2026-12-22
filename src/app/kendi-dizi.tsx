// Kapalı deneme: YouTube bağlantısı + 30–90 sn kesit → 3 soru. Yalnızca geliştirme modunda açılır.
// Hazırlık bilgisayardaki scripts/kendi-dizi.mjs'de yapılır. Sonuç ilerlemeye ve tekrara yazılmaz: içerik insan onaylı değil.
import Constants from 'expo-constants';
import { Redirect } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';
import { aralikUygun, baglantiCoz, HataKodu, KendiSahne, sikSirasi, zamanCoz } from '@/kendi-dizi';
import Oynatici from '@/oynatici/Oynatici';
import { BOSLUK, Dugme, Kart, KOSE, titret, useRenk, Yazi } from '@/tasarim';
import { useYerel } from '@/yerel';

const HATA: Record<HataKodu | 'ulasilamadi', string> = {
  baglanti: 'Bu bir YouTube video bağlantısı değil.',
  aralik: 'Kesit 30–90 saniye olmalı. Zamanı 1:14 gibi yaz.',
  gomme: 'Bu videonun sahibi başka uygulamalarda oynatmayı kapatmış. Başka bir video dene.',
  video: 'Video bulunamadı; kaldırılmış ya da gizli olabilir.',
  kota: 'Bugünkü ücretsiz Gemini hakkı bitti. Yarın yeniden dene.',
  yogun: 'Gemini şu an çok yoğun. Birkaç dakika sonra yeniden dene; tamamlanan dinleme saklandı.',
  uyusmadi: 'İki dinleme yeterince uyuşmadı; yanlış soru sormamak için durduk. Sesi daha net bir kesit dene.',
  soru: 'Güvenilir 3 soru çıkmadı. Başka bir kesit dene.',
  anahtar: 'Bilgisayarda Gemini anahtarı yok: bash scripts/gemini-anahtari.sh',
  mesgul: 'Başka bir kesit hazırlanıyor. Bitince yeniden dene.',
  servis: 'Hazırlanamadı. Ayrıntı bilgisayardaki pencerede yazıyor.',
  ulasilamadi: 'Bilgisayardaki hazırlayıcıya ulaşılamadı. Bilgisayarda çalıştır: npm run kendi-dizi -- --ag',
};

/** Geliştirme sunucusunun çalıştığı bilgisayar */
const bilgisayar = () => (Platform.OS === 'web' ? 'localhost' : Constants.expoConfig?.hostUri?.split(':')[0] ?? 'localhost');

export default function KendiDizi() {
  const r = useRenk();
  const { dil, rtl } = useYerel();
  const { width } = useWindowDimensions();
  const [baglanti, setBaglanti] = useState('');
  const [bas, setBas] = useState('');
  const [son, setSon] = useState('');
  const [bekliyor, setBekliyor] = useState(false);
  const [hata, setHata] = useState<keyof typeof HATA | null>(null);
  const [sahne, setSahne] = useState<KendiSahne | null>(null);
  /** -1: kesitin tamamı izleniyor; sorular.length: bitti */
  const [adim, setAdim] = useState(-1);
  const [secilen, setSecilen] = useState<number | null>(null);
  const [dogru, setDogru] = useState(0);
  const [oynat, setOynat] = useState(0);
  const [videoHatasi, setVideoHatasi] = useState(false);

  if (!__DEV__) return <Redirect href="/" />;

  const baglantiYaz = (y: string) => {
    setBaglanti(y);
    const sn = baglantiCoz(y)?.sn;
    // Bağlantıda başlangıç anı varsa kesiti öner
    if (sn != null && !bas && !son) {
      const yaz = (t: number) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
      setBas(yaz(sn));
      setSon(yaz(sn + 60));
    }
  };

  const hazirla = async () => {
    const b = zamanCoz(bas), s = zamanCoz(son);
    if (!baglantiCoz(baglanti)) return setHata('baglanti');
    if (b === null || s === null || !aralikUygun(b, s)) return setHata('aralik');
    setHata(null);
    setBekliyor(true);
    try {
      const y = await fetch(`http://${bilgisayar()}:8788/hazirla`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ baglanti, bas: b, son: s, dil }),
      });
      const j = await y.json();
      if (!y.ok) return setHata(j.hata in HATA ? j.hata : 'servis');
      setSahne(j);
      setAdim(-1);
      setSecilen(null);
      setDogru(0);
      setVideoHatasi(false);
      setOynat(1);
    } catch {
      setHata('ulasilamadi');
    } finally {
      setBekliyor(false);
    }
  };

  const gec = (yeni: number) => {
    setAdim(yeni);
    setSecilen(null);
    setOynat((n) => (sahne && yeni < sahne.sorular.length ? n + 1 : 0));
  };

  if (sahne) {
    const soru = sahne.sorular[adim];
    const bitti = adim >= sahne.sorular.length;
    return (
      <ScrollView style={{ backgroundColor: r.zemin }} contentContainerStyle={{ paddingBottom: BOSLUK.xxl }}>
        <View style={{ alignItems: 'center' }}>
          <Oynatici
            key={sahne.videoId}
            videoId={sahne.videoId}
            bas={soru?.bas ?? sahne.bas}
            son={soru?.son ?? sahne.son}
            oynatSayaci={oynat}
            hiz={1}
            genislik={Math.min(width, 720)}
            onHata={() => setVideoHatasi(true)}
          />
        </View>
        <View style={s.icerik}>
          {videoHatasi && <Yazi renk={r.visne} accessibilityRole="alert">{HATA.gomme}</Yazi>}
          <Yazi tur="kucuk" renk={r.ikincil}>{sahne.baslik} · {sahne.kanal}</Yazi>
          <Yazi tur="kucuk" renk={r.ikincil}>{'Otomatik hazırlandı, bir insan kontrol etmedi.'}</Yazi>
          {adim === -1 && (
            <>
              <Yazi tur="altBaslik">{'Önce kesiti izle.'}</Yazi>
              <Dugme etiket={'Sorulara geç'} onPress={() => gec(0)} />
            </>
          )}
          {soru && (
            <>
              <Yazi tur="altBaslik">{`${adim + 1}/${sahne.sorular.length} · Ne dedi?`}</Yazi>
              {sikSirasi(soru.metin).map((k) => {
                const renk = secilen === null ? r.cizgi : k === 0 ? r.dogru : k === secilen ? r.visne : r.cizgi;
                return (
                  <Kart
                    key={k}
                    erisim={soru.secenekler[k]}
                    style={{ borderColor: renk }}
                    onPress={() => {
                      if (secilen !== null) return;
                      setSecilen(k);
                      if (k === 0) { setDogru((n) => n + 1); titret.basari(); } else titret.uyari();
                    }}
                  >
                    <Yazi rtl={rtl}>{soru.secenekler[k]}</Yazi>
                  </Kart>
                );
              })}
              {secilen !== null && (
                <Yazi tur="altBaslik" tr accessibilityRole="alert" renk={secilen === 0 ? r.dogru : r.metin}>{soru.metin}</Yazi>
              )}
              <Dugme tur="cizgi" simge="yinele" etiket={'Yeniden dinle'} onPress={() => setOynat((n) => n + 1)} />
              {secilen !== null && <Dugme etiket={'Devam'} onPress={() => gec(adim + 1)} />}
            </>
          )}
          {bitti && (
            <>
              <Yazi tur="baslik">{`${dogru}/${sahne.sorular.length} doğru`}</Yazi>
              <Dugme etiket={'Başka kesit ekle'} onPress={() => { setSahne(null); setBas(''); setSon(''); }} />
            </>
          )}
        </View>
      </ScrollView>
    );
  }

  const girdi = [s.girdi, { color: r.metin, borderColor: r.cizgi, backgroundColor: r.yuzey }];
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={{ backgroundColor: r.zemin }} contentContainerStyle={s.icerik} keyboardShouldPersistTaps="handled">
        <Yazi tur="baslik">{'Kendi dizini ekle'}</Yazi>
        <Yazi renk={r.ikincil}>{'Dizinin resmî YouTube kanalından bir bağlantı yapıştır ve 30–90 saniyelik kesiti yaz. Uygulama o kesitten 3 soru hazırlar.'}</Yazi>
        <TextInput
          value={baglanti} onChangeText={baglantiYaz} style={girdi} placeholder="https://youtu.be/…" placeholderTextColor={r.ikincil}
          autoCapitalize="none" autoCorrect={false} inputMode="url" accessibilityLabel={'YouTube bağlantısı'}
        />
        <View style={{ flexDirection: 'row', gap: BOSLUK.m }}>
          {([['Başlangıç', bas, setBas, '1:14'], ['Bitiş', son, setSon, '2:14']] as const).map(([ad, deger, yaz, ornek]) => (
            <View key={ad} style={{ flex: 1, gap: BOSLUK.xs }}>
              <Yazi tur="etiket">{ad}</Yazi>
              <TextInput value={deger} onChangeText={yaz} style={girdi} placeholder={ornek} placeholderTextColor={r.ikincil} keyboardType="numbers-and-punctuation" accessibilityLabel={ad} />
            </View>
          ))}
        </View>
        {hata && <Yazi renk={r.visne} accessibilityRole="alert">{HATA[hata]}</Yazi>}
        <Dugme etiket={'Soruları hazırla'} yukleniyor={bekliyor} devreDisi={!baglanti.trim()} onPress={hazirla} />
        {bekliyor && <Yazi tur="kucuk" renk={r.ikincil}>{'Kesit iki kez ayrı ayrı dinleniyor. Birkaç dakika sürebilir.'}</Yazi>}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  icerik: { padding: BOSLUK.l, gap: BOSLUK.m, maxWidth: 720, width: '100%', alignSelf: 'center' },
  girdi: { borderWidth: 1, borderRadius: KOSE.kucuk, paddingHorizontal: BOSLUK.m, paddingVertical: 12, fontSize: 16 },
});
