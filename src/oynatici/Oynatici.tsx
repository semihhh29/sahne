// Telefon: kendi WebView'ımız + YouTube IFrame Player API.
// Komutlar injectJavaScript ile gider, olaylar postMessage ile gelir.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Image, Pressable, Text, View } from 'react-native';
import { Simge } from '@/tasarim';
import { useYerel } from '@/yerel';
import { WebView } from 'react-native-webview';
import { OynaticiKomut, OynaticiOlay, ORIGIN, oynaticiHtml } from './oynaticiHtml';
import { OynaticiProps } from './tip';

// Paket tipi WebView<undefined> ile tüm propları never yapıyor; boş nesneyle düzeltiyoruz.
type Web = WebView<object>;
const WebViewBilesen = WebView as unknown as React.ComponentType<React.ComponentProps<typeof WebView<object>> & { ref?: React.Ref<Web> }>;

// Not: video değişince bileşen key={videoId} ile yeniden kurulur (SahneEkrani).

export default function Oynatici({ videoId, bas, son, oynatSayaci, hiz, genislik, onBitti, onDurum, onHata, onDokun }: OynaticiProps) {
  const { a } = useYerel();
  const ref = useRef<Web>(null);
  const [hazir, setHazir] = useState(false);
  const [hata, setHata] = useState<number | null>(null);
  const [durum, setDurum] = useState(-1);
  // Son değerleri efektlere bağımlılık eklemeden okumak için
  const guncel = useRef({ bas, son, hiz, onBitti, onDurum, onHata });
  useLayoutEffect(() => {
    guncel.current = { bas, son, hiz, onBitti, onDurum, onHata };
  });

  // Sayfa yalnızca video değişince yeniden kurulur
  const html = useMemo(() => oynaticiHtml(videoId, bas), [videoId]); // eslint-disable-line react-hooks/exhaustive-deps

  const gonder = (k: OynaticiKomut) => {
    console.log('[oynatici] komut', JSON.stringify(k));
    ref.current?.injectJavaScript(`window.komut&&window.komut(${JSON.stringify(k)});true;`);
  };

  // Yalnızca oynatSayaci artınca (veya oynatıcı yeni hazır olunca) parçayı baştan oynat
  useEffect(() => {
    if (!hazir || oynatSayaci === 0) return;
    const { bas: b, son: s, hiz: h } = guncel.current;
    gonder({ t: 'oynat', bas: b, son: s, hiz: h });
  }, [hazir, oynatSayaci]);

  useEffect(() => {
    if (hazir) gonder({ t: 'hiz', d: hiz });
  }, [hiz]); // eslint-disable-line react-hooks/exhaustive-deps

  const yukseklik = (genislik * 9) / 16;
  return (
    <View style={{ width: genislik, height: yukseklik, backgroundColor: '#000' }}>
      <WebViewBilesen
        ref={ref}
        source={{ html, baseUrl: ORIGIN }}
        originWhitelist={['*']}
        javaScriptEnabled
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        allowsFullscreenVideo={false}
        scrollEnabled={false}
        bounces={false}
        style={{ width: genislik, height: yukseklik, backgroundColor: '#000' }}
        onMessage={(e) => {
          let o: OynaticiOlay;
          try {
            o = JSON.parse(e.nativeEvent.data);
          } catch {
            return;
          }
          console.log('[oynatici] olay', e.nativeEvent.data);
          if (o.t === 'hazir') setHazir(true);
          else if (o.t === 'bitti') guncel.current.onBitti?.(Math.round((o.d - o.s) * 1000));
          else if (o.t === 'hata') {
            setHata(o.d);
            guncel.current.onHata?.(o.d);
          }
          else if (o.t === 'durum') {
            setDurum(o.d);
            guncel.current.onDurum?.(o.d);
          }
        }}
        onError={(e) => console.log('[oynatici] webview hata', e.nativeEvent.description)}
      />
      {/* Video oynamıyorken YouTube başlığı ve "diğer videolar" önerileri çıkıyor; kendi örtümüzle kapatıyoruz. */}
      {hata === null && durum !== 1 && (
        <Pressable
          onPress={onDokun}
          disabled={!onDokun || !hazir || durum === 3}
          accessibilityRole="button"
          accessibilityLabel={a('sahneyiYenidenOynat')}
          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', backgroundColor: '#0E1626' }}
        >
          <Image source={{ uri: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` }} resizeMode="cover" style={{ position: 'absolute', width: genislik, height: yukseklik, opacity: 0.3 }} />
          {!hazir || durum === 3 || durum === -1 ? (
            <ActivityIndicator color="#F3C969" />
          ) : (
            <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: 'rgba(14,22,38,0.8)', alignItems: 'center', justifyContent: 'center' }}>
              <Simge ad="yinele" renk="#F3C969" boyut={24} />
            </View>
          )}
        </Pressable>
      )}
      {hata !== null && !onHata && (
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: 8, backgroundColor: 'rgba(0,0,0,0.75)' }}>
          <Text style={{ color: '#fff', fontSize: 13 }}>{a('hataKodu', { k: hata })}</Text>
        </View>
      )}
    </View>
  );
}
