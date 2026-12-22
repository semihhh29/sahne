// Telefon: kendi WebView'ımız + YouTube IFrame Player API.
// Komutlar injectJavaScript ile gider, olaylar postMessage ile gelir.
// YouTube kuralı: oynatıcının hiçbir yerinin üstüne bir şey konmaz (video dururken de); kendi düğmelerimiz altındadır.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { useYerel } from '@/yerel';
import { WebView } from 'react-native-webview';
import { OynaticiKomut, OynaticiOlay, ORIGIN, oynaticiHtml, oynaticiYuksekligi } from './oynaticiHtml';
import { OynaticiProps } from './tip';

// Paket tipi WebView<undefined> ile tüm propları never yapıyor; boş nesneyle düzeltiyoruz.
type Web = WebView<object>;
const WebViewBilesen = WebView as unknown as React.ComponentType<React.ComponentProps<typeof WebView<object>> & { ref?: React.Ref<Web> }>;

// Not: video değişince bileşen key={videoId} ile yeniden kurulur (SahneEkrani).

export default function Oynatici({ videoId, bas, son, oynatSayaci, hiz, genislik, onBitti, onDurum, onHata }: OynaticiProps) {
  const { a, dil } = useYerel();
  const ref = useRef<Web>(null);
  const [hazir, setHazir] = useState(false);
  const [hata, setHata] = useState<number | null>(null);
  // Son değerleri efektlere bağımlılık eklemeden okumak için
  const guncel = useRef({ bas, son, hiz, onBitti, onDurum, onHata });
  useLayoutEffect(() => {
    guncel.current = { bas, son, hiz, onBitti, onDurum, onHata };
  });

  // Sayfa yalnızca video (ya da öğrencinin dili) değişince yeniden kurulur
  const html = useMemo(() => oynaticiHtml(videoId, bas, dil), [videoId, dil]); // eslint-disable-line react-hooks/exhaustive-deps

  const gonder = (k: OynaticiKomut) => {
    console.log('[oynatici] komut', JSON.stringify(k));
    ref.current?.injectJavaScript(`window.komut&&window.komut(${JSON.stringify(k)});true;`);
  };

  // Yalnızca oynatSayaci artınca (veya oynatıcı yeni hazır olunca) parçayı baştan oynat
  useEffect(() => {
    if (!hazir) return;
    // Sonuç sayfası: öğrenci oynatıcıdan devam ettirdiyse video arkada çalmasın
    if (oynatSayaci === 0) return gonder({ t: 'dur' });
    const { bas: b, son: s, hiz: h } = guncel.current;
    gonder({ t: 'oynat', bas: b, son: s, hiz: h });
  }, [hazir, oynatSayaci]);

  useEffect(() => {
    if (hazir) gonder({ t: 'hiz', d: hiz });
  }, [hiz]); // eslint-disable-line react-hooks/exhaustive-deps

  const yukseklik = oynaticiYuksekligi(genislik);
  return (
    <View style={{ width: genislik }}>
      {/* Yükseklik bu kutuda: WebView'ın kendi kabı esnek, sabit yükseklik olmazsa sıfıra çöker */}
      <View style={{ height: yukseklik, backgroundColor: '#000' }}>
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
            guncel.current.onDurum?.(o.d);
          }
        }}
        onError={(e) => console.log('[oynatici] webview hata', e.nativeEvent.description)}
      />
      </View>
      {hata !== null && !onHata && (
        <View style={{ padding: 8, backgroundColor: '#000' }}>
          <Text style={{ color: '#fff', fontSize: 13 }}>{a('hataKodu', { k: hata })}</Text>
        </View>
      )}
    </View>
  );
}
